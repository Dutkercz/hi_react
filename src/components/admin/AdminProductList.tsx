import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useFormatCurrency } from "@/hooks/useFormatCurrency"
import { useProducts } from "@/hooks/useProducts"

export default function AdminProductList() {
  const formatCurrency = useFormatCurrency()
  const catalog = useProducts()

  return (
    <Card className="self-start">
      <CardHeader>
        <CardTitle>Produtos cadastrados</CardTitle>
      </CardHeader>
      <CardContent>
        {catalog.isPending && (
          <p role="status" className="text-sm text-muted-foreground">
            Carregando produtos…
          </p>
        )}
        {catalog.isError && (
          <div className="flex flex-wrap items-center gap-2">
            <p role="alert" className="text-sm text-destructive">
              Não foi possível carregar os produtos.
            </p>
            <Button
              type="button"
              variant="link"
              onClick={() => void catalog.refetch()}
            >
              Recarregar
            </Button>
          </div>
        )}
        {catalog.data?.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Nenhum produto cadastrado.
          </p>
        )}
        {!!catalog.data?.length && (
          <ul className="divide-y divide-border/70">
            {catalog.data.map((product) => (
              <li
                key={product.id}
                className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="font-medium wrap-break-word">
                    {product.productName}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(product.price)} / un.
                  </p>
                </div>
                <p className="shrink-0 text-sm tabular-nums">
                  {product.stockQuantity} em estoque
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
