import { useProducts } from "@/hooks/useProducts"
import { Card, CardContent, CardDescription, CardTitle } from "../ui/card"
import { Button } from "../ui/button"

const StockOverviewCard = () => {
  const stock = useProducts()

  return (
    <CardContent>
      <section aria-labelledby="stock-overview-title" className="space-y-2">
        <h2
          id="stock-overview-title"
          className="text-center text-xl font-semibold"
        >
          Estoque de produtos
        </h2>
        {stock.isPending && (
          <p
            role="status"
            className="text-center text-sm text-muted-foreground"
          >
            Carregando estoque…
          </p>
        )}
        {stock.isError && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <p role="alert" className="text-sm text-destructive">
              Não foi possível carregar o estoque.
            </p>
            <Button
              type="button"
              variant="link"
              onClick={() => void stock.refetch()}
            >
              Recarregar
            </Button>
          </div>
        )}
        {stock.data?.length === 0 && (
          <p className="text-center text-sm text-muted-foreground">
            Nenhum produto cadastrado.
          </p>
        )}
        {!!stock.data?.length && (
          <ul className="grid grid-cols-1 gap-2 rounded-lg border bg-muted p-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {stock.data.map(({ id, productName, stockQuantity }) => (
              <li key={id} className="min-w-0">
                <Card className="h-full justify-center">
                  <CardContent className="flex items-center justify-around gap-3">
                    <CardTitle className="shrink-0 tabular-nums">
                      {stockQuantity}
                    </CardTitle>
                    <CardDescription className="min-w-0 wrap-break-word">
                      {productName}
                    </CardDescription>
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </CardContent>
  )
}

export default StockOverviewCard
