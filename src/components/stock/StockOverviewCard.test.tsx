import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, it, vi } from "vitest"
import { productService } from "@/service/product"
import type { BarProduct } from "@/types/product"
import StockOverviewCard from "./StockOverviewCard"

const products: BarProduct[] = [
  { id: 10, productName: "Água com gás", price: 5, stockQuantity: 2 },
  { id: 12, productName: "Coca-Cola lata", price: 7, stockQuantity: 0 },
]

const renderStockOverview = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <StockOverviewCard />
    </QueryClientProvider>
  )
}

describe("Visão geral do estoque", () => {
  afterEach(() => vi.restoreAllMocks())

  it("mostra os produtos cadastrados e suas quantidades", async () => {
    vi.spyOn(productService, "getAll").mockResolvedValue(products)
    renderStockOverview()

    const stock = within(
      await screen.findByRole("region", { name: "Estoque de produtos" })
    )
    const sparklingWater = await stock.findByText("Água com gás")
    const cola = await stock.findByText("Coca-Cola lata")
    expect(
      within(sparklingWater.closest("li")!).getByText("2")
    ).toBeInTheDocument()
    expect(
      within(cola.closest("li")!).getByText("0")
    ).toBeInTheDocument()
  })

  it("informa quando não há produtos cadastrados", async () => {
    vi.spyOn(productService, "getAll").mockResolvedValue([])
    renderStockOverview()

    expect(
      await screen.findByText("Nenhum produto cadastrado.")
    ).toBeInTheDocument()
  })

  it("mostra carregamento e permite tentar novamente após uma falha", async () => {
    const getAll = vi
      .spyOn(productService, "getAll")
      .mockRejectedValueOnce(new Error("Falha ao carregar"))
      .mockResolvedValue(products)
    const user = userEvent.setup()
    renderStockOverview()

    expect(screen.getByRole("status")).toHaveTextContent(
      "Carregando estoque"
    )
    await screen.findByRole("alert")
    await user.click(screen.getByRole("button", { name: "Recarregar" }))

    expect(await screen.findByText("Água com gás")).toBeInTheDocument()
    expect(getAll).toHaveBeenCalledTimes(2)
  })
})
