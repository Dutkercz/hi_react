import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { stayService } from "@/service/stay"
import type { StayDetails } from "@/types/stays"
import CheckoutDialog from "./CheckoutDialog"

const stay: StayDetails = {
  id: 42,
  client: { id: 3, firstName: "Ana", lastName: "Silva" },
  room: { id: 1, roomNumber: "1" },
  checkIn: "2026-11-20T14:00:00",
  checkOut: "2026-11-21T12:00:00",
  dailyRates: 1,
  dailyPrice: 150,
  paidPrice: 160,
  remainingPrice: 0,
  totalPrice: 160,
  isPaid: true,
  stayStatus: "CURRENT",
  consumptions: [
    {
      id: 1,
      productId: 10,
      productName: "Água com gás",
      quantity: 2,
      unitPrice: 5,
      totalPrice: 10,
      paymentMethod: null,
    },
  ],
}

const openCheckout = async (canManageStay = true) => {
  const user = userEvent.setup()
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={client}>
      <CheckoutDialog
        stayId={42}
        roomNumber="1"
        canManageStay={canManageStay}
      />
    </QueryClientProvider>
  )
  await user.click(screen.getByRole("button", { name: "Checkout" }))
  const dialog = await screen.findByRole("dialog", {
    name: "Resumo do checkout",
  })
  return { dialog: within(dialog), user }
}

describe("Resumo do checkout", () => {
  afterEach(() => vi.restoreAllMocks())

  it.each([
    {
      paidPrice: 150,
      remainingPrice: 10,
      label: "Saldo a pagar",
      instruction: /Registre o pagamento/,
    },
    {
      paidPrice: 170,
      remainingPrice: -10,
      label: "Crédito do hóspede",
      instruction: /Devolva o crédito/,
    },
  ])(
    "exibe a cobrança completa e bloqueia o checkout com $label",
    async ({ paidPrice, remainingPrice, label, instruction }) => {
      vi.spyOn(stayService, "getStay").mockResolvedValue({
        ...stay,
        paidPrice,
        remainingPrice,
        isPaid: false,
      })
      const checkout = vi.spyOn(stayService, "checkOut")
      const { dialog } = await openCheckout()

      expect(await dialog.findByText("Ana Silva")).toBeInTheDocument()
      expect(dialog.getByText("Entrada")).toBeInTheDocument()
      expect(dialog.getByText("Saída prevista")).toBeInTheDocument()
      const table = within(
        dialog.getByRole("table", { name: "Consumos da estadia" })
      )
      expect(table.getByText("Água com gás")).toBeInTheDocument()
      expect(table.getByRole("cell", { name: "2" })).toBeInTheDocument()
      expect(
        dialog.getByText("Total da estadia").parentElement
      ).toHaveTextContent(/R\$\s*160,00/)
      expect(dialog.getByText(label).parentElement).toHaveTextContent(
        /R\$\s*10,00/
      )
      expect(dialog.getByText(instruction)).toBeInTheDocument()
      expect(
        dialog.getByRole("button", { name: "Confirmar checkout" })
      ).toBeDisabled()
      expect(checkout).not.toHaveBeenCalled()
    }
  )

  it("mantém o resumo aberto durante a confirmação e mostra o erro do servidor", async () => {
    vi.spyOn(stayService, "getStay").mockResolvedValue(stay)
    let rejectCheckout!: (reason: unknown) => void
    const checkout = vi.spyOn(stayService, "checkOut").mockImplementation(
      () =>
        new Promise((_, reject) => {
          rejectCheckout = reject
        })
    )
    const { dialog, user } = await openCheckout()
    const confirm = dialog.getByRole("button", { name: "Confirmar checkout" })
    await waitFor(() => expect(confirm).toBeEnabled())
    await user.click(confirm)
    expect(dialog.getByRole("button", { name: "Finalizando…" })).toBeDisabled()
    expect(dialog.getByRole("button", { name: "Voltar" })).toBeDisabled()

    const error = "O total de diárias não corresponde ao período da hospedagem"
    await act(async () =>
      rejectCheckout({
        isAxiosError: true,
        response: { data: { detail: error } },
      })
    )
    expect(await dialog.findByRole("alert")).toHaveTextContent(error)
    expect(dialog.getByText("Ana Silva")).toBeInTheDocument()
    expect(checkout).toHaveBeenCalledExactlyOnceWith(42)
  })

  it("permite recarregar os dados quando o resumo não carrega", async () => {
    const load = vi
      .spyOn(stayService, "getStay")
      .mockRejectedValueOnce(new Error("Falha de conexão"))
      .mockResolvedValue(stay)
    const { dialog, user } = await openCheckout()

    expect(await dialog.findByRole("alert")).toHaveTextContent(
      "Não foi possível carregar o resumo"
    )
    expect(
      dialog.getByRole("button", { name: "Confirmar checkout" })
    ).toBeDisabled()
    await user.click(dialog.getByRole("button", { name: "Recarregar resumo" }))
    expect(await dialog.findByText("Quitado")).toBeInTheDocument()
    expect(
      dialog.getByRole("button", { name: "Confirmar checkout" })
    ).toBeEnabled()
    expect(load).toHaveBeenCalledTimes(2)
  })

  it("pede login sem consultar dados da estadia quando a sessão é pública", async () => {
    const load = vi.spyOn(stayService, "getStay")
    const { dialog } = await openCheckout(false)

    expect(
      dialog.getByText(/Faça login para consultar o resumo/)
    ).toBeInTheDocument()
    expect(
      dialog.getByRole("button", { name: "Confirmar checkout" })
    ).toBeDisabled()
    expect(load).not.toHaveBeenCalled()
  })
})
