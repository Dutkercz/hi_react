import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { productService } from "@/service/product"
import type { BarProduct } from "@/types/product"
import type { UserRole } from "@/types/user"
import AdminProducts from "./AdminProducts"

const account = vi.hoisted(() => ({ role: "ADMIN" as UserRole }))
vi.mock("@/hooks/useUser", () => ({
  useUser: () => ({ data: account, isPending: false, isError: false }),
}))

const renderAdmin = (role: UserRole = "ADMIN") => {
  account.role = role
  const user = userEvent.setup()
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={client}>
      <AdminProducts />
    </QueryClientProvider>
  )
  return user
}

describe("Cadastro de produtos", () => {
  afterEach(() => vi.restoreAllMocks())

  it("cadastra um nome livre com preço e estoque e mostra o produto salvo", async () => {
    let catalog: BarProduct[] = []
    vi.spyOn(productService, "getAll").mockImplementation(async () => catalog)
    const create = vi
      .spyOn(productService, "create")
      .mockImplementation(async (values) => {
        const product = { id: 32, ...values }
        catalog = [product]
        return product
      })
    const user = renderAdmin()
    await screen.findByText("Nenhum produto cadastrado.")
    await user.type(
      screen.getByLabelText("Nome do produto"),
      "  Suco de maçã  "
    )
    await user.type(screen.getByLabelText("Preço unitário (R$)"), "6.25")
    await user.clear(screen.getByLabelText("Estoque inicial"))
    await user.type(screen.getByLabelText("Estoque inicial"), "12")
    await user.click(screen.getByRole("button", { name: "Cadastrar produto" }))

    expect(await screen.findByText("Suco de maçã")).toBeInTheDocument()
    expect(screen.getByText("12 em estoque")).toBeInTheDocument()
    expect(create).toHaveBeenCalledWith(
      { productName: "Suco de maçã", price: 6.25, stockQuantity: 12 },
      expect.anything()
    )
    await waitFor(() =>
      expect(screen.getByLabelText("Nome do produto")).toHaveValue("")
    )
  })

  it("mantém o formulário preenchido se o nome já estiver cadastrado", async () => {
    vi.spyOn(productService, "getAll").mockResolvedValue([])
    vi.spyOn(productService, "create").mockRejectedValue({
      isAxiosError: true,
      response: { data: { detail: "Já existe um produto com esse nome" } },
    })
    const user = renderAdmin()
    await user.type(screen.getByLabelText("Nome do produto"), "Água sem gás")
    await user.type(screen.getByLabelText("Preço unitário (R$)"), "4")
    await user.click(screen.getByRole("button", { name: "Cadastrar produto" }))

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Já existe um produto com esse nome"
    )
    expect(screen.getByLabelText("Nome do produto")).toHaveValue("Água sem gás")
  })

  it("rejeita preço fora do intervalo permitido", async () => {
    const create = vi.spyOn(productService, "create")
    vi.spyOn(productService, "getAll").mockResolvedValue([])
    const user = renderAdmin()

    await user.type(screen.getByLabelText("Nome do produto"), "Água sem gás")
    await user.type(screen.getByLabelText("Preço unitário (R$)"), "0")
    await user.click(screen.getByRole("button", { name: "Cadastrar produto" }))

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Informe um preço entre R$ 0,01 e R$ 99.999.999,99."
    )
    expect(create).not.toHaveBeenCalled()
  })

  it("atualiza o estoque do produto selecionado e reflete a nova quantidade", async () => {
    let catalog: BarProduct[] = [
      { id: 10, productName: "Água com gás", price: 5, stockQuantity: 2 },
      { id: 12, productName: "Coca-Cola lata", price: 7, stockQuantity: 3 },
    ]
    vi.spyOn(productService, "getAll").mockImplementation(async () => catalog)
    const updateStock = vi
      .spyOn(productService, "updateStock")
      .mockImplementation(async (id, stockQuantity) => {
        catalog = catalog.map((product) =>
          product.id === id ? { ...product, stockQuantity } : product
        )
        return catalog.find((product) => product.id === id)!
      })
    const user = renderAdmin()

    await screen.findByText("2 em estoque")
    await user.click(
      screen.getByRole("button", {
        name: "Atualizar estoque de Água com gás",
      })
    )
    const quantity = screen.getByLabelText("Quantidade em estoque")
    await user.clear(quantity)
    await user.type(quantity, "8")
    await user.click(screen.getByRole("button", { name: "Salvar estoque" }))

    expect(updateStock).toHaveBeenCalledWith(10, 8)
    expect(await screen.findByText("8 em estoque")).toBeInTheDocument()
    expect(screen.getByText("3 em estoque")).toBeInTheDocument()
  })

  it("mantém o diálogo aberto e apresenta o erro se a atualização falhar", async () => {
    vi.spyOn(productService, "getAll").mockResolvedValue([
      { id: 10, productName: "Água com gás", price: 5, stockQuantity: 2 },
    ])
    vi.spyOn(productService, "updateStock").mockRejectedValue(new Error("offline"))
    const user = renderAdmin()

    await screen.findByText("2 em estoque")
    await user.click(
      screen.getByRole("button", {
        name: "Atualizar estoque de Água com gás",
      })
    )
    await user.clear(screen.getByLabelText("Quantidade em estoque"))
    await user.type(screen.getByLabelText("Quantidade em estoque"), "8")
    await user.click(screen.getByRole("button", { name: "Salvar estoque" }))

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível atualizar o estoque. Tente novamente."
    )
    expect(screen.getByLabelText("Quantidade em estoque")).toHaveValue(8)
  })

  it("exibe o cadastro apenas para administradores", () => {
    const getAll = vi.spyOn(productService, "getAll")
    renderAdmin("USER")
    expect(screen.getByRole("alert")).toHaveTextContent(
      "exclusivo para administradores"
    )
    expect(
      screen.queryByRole("button", { name: "Cadastrar produto" })
    ).not.toBeInTheDocument()
    expect(getAll).not.toHaveBeenCalled()
  })
})
