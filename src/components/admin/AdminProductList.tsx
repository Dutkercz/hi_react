import { useState, type FormEvent } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Edit } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useFormatCurrency } from "@/hooks/useFormatCurrency"
import { productsQuery, useProducts } from "@/hooks/useProducts"
import { getErrorDetail } from "@/lib/backendError"
import { productService } from "@/service/product"
import type { BarProduct } from "@/types/product"

export default function AdminProductList() {
  const formatCurrency = useFormatCurrency()
  const catalog = useProducts()
  const queryClient = useQueryClient()
  const [selectedProduct, setSelectedProduct] = useState<BarProduct | null>(null)
  const [stockQuantity, setStockQuantity] = useState("")
  const updateStock = useMutation({
    mutationFn: ({ id, quantity }: { id: number; quantity: number }) =>
      productService.updateStock(id, quantity),
    onSuccess: async (updatedProduct) => {
      await queryClient.cancelQueries({ queryKey: productsQuery.queryKey })
      queryClient.setQueryData<BarProduct[]>(
        productsQuery.queryKey,
        (current) =>
          current?.map((product) =>
            product.id === updatedProduct.id ? updatedProduct : product
          )
      )
      void queryClient.invalidateQueries({ queryKey: productsQuery.queryKey })
      setSelectedProduct(null)
      toast.success("Estoque atualizado com sucesso!")
    },
  })

  const openUpdateDialog = (product: BarProduct) => {
    setStockQuantity(String(product.stockQuantity))
    updateStock.reset()
    setSelectedProduct(product)
  }

  const handleUpdateStock = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedProduct || updateStock.isPending) return

    const quantity = Number(stockQuantity)
    if (!Number.isSafeInteger(quantity) || quantity < 0 || quantity > 2147483647)
      return

    updateStock.mutate({ id: selectedProduct.id, quantity })
  }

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
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label={`Atualizar estoque de ${product.productName}`}
                  onClick={() => openUpdateDialog(product)}
                >
                  <Edit />
                  Atualizar
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
      <Dialog
        open={selectedProduct !== null}
        onOpenChange={(open) => {
          if (!open && !updateStock.isPending) setSelectedProduct(null)
        }}
      >
        <DialogContent>
          <DialogTitle>
            Atualizar estoque
            {selectedProduct ? `: ${selectedProduct.productName}` : ""}
          </DialogTitle>
          <form onSubmit={handleUpdateStock} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="product-stock-quantity">Quantidade em estoque</Label>
              <Input
                id="product-stock-quantity"
                type="number"
                inputMode="numeric"
                min="0"
                max="2147483647"
                step="1"
                required
                value={stockQuantity}
                onChange={(event) => {
                  setStockQuantity(event.target.value)
                  updateStock.reset()
                }}
                disabled={updateStock.isPending}
              />
            </div>
            {updateStock.isError && (
              <p role="alert" className="text-sm text-destructive">
                {getErrorDetail(updateStock.error) ??
                  "Não foi possível atualizar o estoque. Tente novamente."}
              </p>
            )}
            <Button type="submit" disabled={updateStock.isPending}>
              {updateStock.isPending ? "Salvando…" : "Salvar estoque"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
