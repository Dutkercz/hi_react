import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { adminService } from "@/service/admin"
import { axiosService } from "@/service/axiosService"
import { productService } from "@/service/product"
import { roomService } from "@/service/room"
import { stayService } from "@/service/stay"
import type { StayResponse } from "@/types/room"
import type { BarProduct } from "@/types/product"
import type { StayDetails } from "@/types/stays"
import HomePage from "./HomePage"

const session = vi.hoisted(() => ({ isLogged: true }))
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => session }))

const initialStay: StayResponse = {
  id: 42,
  client: { id: 3, firstName: "Ana", lastName: "Silva" },
  room: { id: 1, roomNumber: "1" },
  checkIn: "2026-11-20T14:00:00",
  checkOut: "2026-11-21T12:00:00",
  dailyRates: 1,
  dailyPrice: 150,
  paidPrice: 150,
  remainingPrice: 0,
  totalPrice: 150,
  isPaid: true,
  stayStatus: "CURRENT",
}

const products: BarProduct[] = [
  { id: 10, productName: "Água com gás", price: 5, stockQuantity: 2 },
  { id: 12, productName: "Água sem gás", price: 4, stockQuantity: 5 },
  { id: 15, productName: "Coca-Cola lata", price: 7, stockQuantity: 3 },
]

const renderHomePage = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={queryClient}>
      <HomePage />
    </QueryClientProvider>
  )
}

describe("Disponibilidade da tela inicial", () => {
  beforeEach(() => {
    session.isLogged = true
  })
  afterEach(() => vi.restoreAllMocks())

  it("exibe o aviso durante a falha e carrega os cards ao tentar novamente", async () => {
    const rooms = vi
      .spyOn(roomService, "getAll")
      .mockRejectedValueOnce(new Error("Network Error"))
      .mockResolvedValue({
        totalRooms: 1,
        occupiedRooms: 0,
        availableRooms: 1,
        roomsWithPendingPayment: 0,
        rooms: [
          {
            id: 1,
            roomNumber: "1",
            doubleBeds: 1,
            singleBeds: 0,
            status: "AVAILABLE",
            stay: null,
          },
        ],
      })
    const stock = vi.spyOn(productService, "getAll").mockResolvedValue([])
    const user = userEvent.setup()
    renderHomePage()

    expect(screen.getByText("Carregando apartamentos…")).toBeInTheDocument()
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Painel indisponível"
    )
    expect(screen.queryByText("Visão geral")).not.toBeInTheDocument()
    expect(stock).not.toHaveBeenCalled()

    await user.click(screen.getByRole("button", { name: "Tentar novamente" }))

    expect(
      await screen.findByRole("button", { name: /Apartamento 1/ })
    ).toBeInTheDocument()
    expect(screen.queryByRole("alert")).not.toBeInTheDocument()
    expect(rooms).toHaveBeenCalledTimes(2)
  })

  it("exibe o aviso quando o servidor retorna uma página no lugar dos dados", async () => {
    vi.spyOn(axiosService, "get").mockResolvedValue({ data: "<!doctype html>" })
    renderHomePage()

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Painel indisponível"
    )
    expect(screen.queryByText("Visão geral")).not.toBeInTheDocument()
  })
})

describe("Ordem dos apartamentos na tela inicial", () => {
  afterEach(() => vi.restoreAllMocks())

  it("mostra os ocupados primeiro e ordena cada grupo pelo número do apartamento", async () => {
    session.isLogged = false
    const roomDetails = { doubleBeds: 1, singleBeds: 0, stay: null }
    vi.spyOn(roomService, "getAll").mockResolvedValue({
      totalRooms: 5,
      occupiedRooms: 2,
      availableRooms: 2,
      roomsWithPendingPayment: 0,
      rooms: [
        { ...roomDetails, id: 1, roomNumber: "11", status: "RESERVED" },
        { ...roomDetails, id: 2, roomNumber: "10", status: "OCCUPIED" },
        { ...roomDetails, id: 3, roomNumber: null, status: "AVAILABLE" },
        { ...roomDetails, id: 4, roomNumber: "2", status: "OCCUPIED" },
        { ...roomDetails, id: 5, roomNumber: "1", status: "AVAILABLE" },
      ],
    })
    renderHomePage()

    const cards = await screen.findAllByRole("button", { name: /^Apartamento / })
    expect(cards).toEqual([
      screen.getByRole("button", { name: /^Apartamento 2 Ocupado/ }),
      screen.getByRole("button", { name: /^Apartamento 10 Ocupado/ }),
      screen.getByRole("button", { name: /^Apartamento 1 Disponível/ }),
      screen.getByRole("button", { name: /^Apartamento 11 Reservado/ }),
      screen.getByRole("button", { name: /^Apartamento — Disponível/ }),
    ])
  })
})

describe("Consumos no card da hospedagem", () => {
  let roomStay: StayResponse
  let stayDetails: StayDetails
  let inventory: BarProduct[]

  beforeEach(() => {
    session.isLogged = true
    roomStay = initialStay
    stayDetails = { ...initialStay, consumptions: [] }
    inventory = products
    vi.spyOn(roomService, "getAll").mockImplementation(async () => ({
      totalRooms: 1,
      occupiedRooms: 1,
      availableRooms: 0,
      roomsWithPendingPayment: roomStay.isPaid ? 0 : 1,
      rooms: [
        {
          id: 1,
          roomNumber: "1",
          doubleBeds: 1,
          singleBeds: 1,
          status: "OCCUPIED",
          stay: roomStay,
        },
      ],
    }))
    vi.spyOn(adminService, "getDailyPrices").mockResolvedValue({
      id: 1,
      oneGuestPrice: 150,
      twoGuestPrice: 200,
      threeGuestPrice: 250,
      fourGuestPrice: 300,
    })
    vi.spyOn(stayService, "getStay").mockImplementation(async () => stayDetails)
    vi.spyOn(productService, "getAll").mockImplementation(async () => inventory)
  })

  afterEach(() => vi.restoreAllMocks())

  const openApartment = async () => {
    const user = userEvent.setup()
    renderHomePage()
    const openCard = () =>
      user.click(screen.getByRole("button", { name: /Apartamento 1/ }))
    await screen.findByRole("button", { name: /Apartamento 1/ })
    await openCard()
    const card = await screen.findByRole("dialog", {
      name: "Detalhes do apartamento 1",
    })
    return { card: within(card), user, openCard }
  }

  it("lança os três produtos, atualiza o saldo e o estoque na home e mantém o histórico", async () => {
    const addConsumption = vi
      .spyOn(stayService, "addConsumption")
      .mockImplementation(async () => {
        roomStay = {
          ...initialStay,
          remainingPrice: 21,
          totalPrice: 171,
          isPaid: false,
        }
        stayDetails = {
          ...roomStay,
          consumptions: products.map(({ id, productName, price }, index) => ({
            id: index + 1,
            productId: id,
            productName,
            unitPrice: price,
            quantity: index === 0 ? 2 : 1,
            totalPrice: index === 0 ? 2 * price : price,
            paymentMethod: null,
          })),
        }
        inventory = products.map((product, index) => ({
          ...product,
          stockQuantity: product.stockQuantity - (index === 0 ? 2 : 1),
        }))
        return stayDetails
      })
    const { card, user, openCard } = await openApartment()
    await card.findByText("Nenhum consumo lançado.")
    await user.click(card.getByRole("button", { name: "Adicionar consumo" }))
    const sparklingWater = await card.findByRole("button", {
      name: "Adicionar uma unidade de Água com gás",
    })
    await user.dblClick(sparklingWater)
    expect(sparklingWater).toBeDisabled()
    await user.click(
      card.getByRole("button", {
        name: "Adicionar uma unidade de Água sem gás",
      })
    )
    await user.click(
      card.getByRole("button", {
        name: "Adicionar uma unidade de Coca-Cola lata",
      })
    )
    await user.click(card.getByRole("button", { name: "Lançar consumo" }))

    const history = within(
      await card.findByRole("list", { name: "Histórico de consumos" })
    )
    expect(addConsumption).toHaveBeenCalledWith(42, [
      { productId: 10, quantity: 2 },
      { productId: 12, quantity: 1 },
      { productId: 15, quantity: 1 },
    ])
    expect(history.getByText("Água com gás")).toBeInTheDocument()
    expect(history.getByText("Água sem gás")).toBeInTheDocument()
    expect(history.getByText("Coca-Cola lata")).toBeInTheDocument()
    expect(history.getByText(/2 un\. × R\$\s*5,00/)).toBeInTheDocument()
    expect(history.getAllByText("Lançado na conta")).toHaveLength(3)
    expect(card.getByText("A pagar").parentElement).toHaveTextContent(
      /R\$\s*21,00/
    )

    await user.keyboard("{Escape}")
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    )
    const stock = within(
      screen.getByRole("region", { name: "Estoque de produtos" })
    )
    const waterStock = within(stock.getByText("Água com gás").closest("li")!)
    expect(await waterStock.findByText("0")).toBeInTheDocument()
    await openCard()
    expect(
      await screen.findByRole("list", { name: "Histórico de consumos" })
    ).toBeInTheDocument()
    await waitFor(() => expect(stayService.getStay).toHaveBeenCalledTimes(2))
  })

  it("envia a forma de pagamento imediata e atualiza o valor pago", async () => {
    const addConsumption = vi
      .spyOn(stayService, "addConsumption")
      .mockImplementation(async () => {
        roomStay = { ...initialStay, paidPrice: 157, totalPrice: 157 }
        return {
          ...roomStay,
          consumptions: [
            {
              id: 1,
              productId: 15,
              productName: "Coca-Cola lata",
              quantity: 1,
              unitPrice: 7,
              totalPrice: 7,
              paymentMethod: "PIX",
            },
          ],
        }
      })
    const { card, user } = await openApartment()
    await user.click(card.getByRole("button", { name: "Adicionar consumo" }))
    await user.click(
      await card.findByRole("button", {
        name: "Adicionar uma unidade de Coca-Cola lata",
      })
    )
    await user.selectOptions(card.getByLabelText("Pagamento do consumo"), "PIX")
    await user.click(card.getByRole("button", { name: "Lançar consumo" }))

    expect(await card.findByText("Pago na hora · Pix")).toBeInTheDocument()
    expect(addConsumption).toHaveBeenCalledWith(42, [
      { productId: 15, quantity: 1, paymentMethod: "PIX" },
    ])
    expect(card.getByText("Valor pago").parentElement).toHaveTextContent(
      /R\$\s*157,00/
    )
    expect(card.getByText("A pagar").parentElement).toHaveTextContent(
      /R\$\s*0,00/
    )
  })

  it("impede seleção sem estoque e preserva a seleção se o lançamento falhar", async () => {
    vi.mocked(productService.getAll).mockResolvedValue(
      products.map((product) =>
        product.productName === "Coca-Cola lata"
          ? { ...product, stockQuantity: 0 }
          : product
      )
    )
    vi.spyOn(stayService, "addConsumption").mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 400,
        data: { detail: "Estoque insuficiente para o produto Água sem gás" },
      },
    })
    const { card, user } = await openApartment()
    await user.click(card.getByRole("button", { name: "Adicionar consumo" }))
    expect(await card.findByText(/Sem estoque/)).toBeInTheDocument()
    expect(
      card.getByRole("button", {
        name: "Adicionar uma unidade de Coca-Cola lata",
      })
    ).toBeDisabled()
    await user.click(
      card.getByRole("button", {
        name: "Adicionar uma unidade de Água sem gás",
      })
    )
    await user.click(card.getByRole("button", { name: "Lançar consumo" }))

    expect(await card.findByRole("alert")).toHaveTextContent(
      "Estoque insuficiente"
    )
    expect(card.getByLabelText("Quantidade de Água sem gás")).toHaveTextContent(
      "1"
    )
    expect(
      card.queryByRole("list", { name: "Histórico de consumos" })
    ).not.toBeInTheDocument()
  })

  it("mostra para seleção somente os produtos cadastrados, com seus nomes do catálogo", async () => {
    inventory = [
      { id: 20, productName: "Suco de maçã", price: 8.25, stockQuantity: 9 },
    ]
    const { card, user } = await openApartment()
    await user.click(card.getByRole("button", { name: "Adicionar consumo" }))

    const catalog = within(
      await card.findByRole("list", { name: "Produtos do bar" })
    )
    expect(catalog.getAllByRole("listitem")).toHaveLength(1)
    expect(
      catalog.getByRole("button", {
        name: "Adicionar uma unidade de Suco de maçã",
      })
    ).toBeInTheDocument()
    expect(catalog.queryByText("Água com gás")).not.toBeInTheDocument()
  })

  it("mantém os dados de consumo fora do painel público", async () => {
    session.isLogged = false
    const { card } = await openApartment()
    expect(card.queryByText("Consumos")).not.toBeInTheDocument()
    expect(stayService.getStay).not.toHaveBeenCalled()
    expect(productService.getAll).not.toHaveBeenCalled()
    expect(
      screen.queryByRole("region", { name: "Estoque de produtos" })
    ).not.toBeInTheDocument()
  })
})
