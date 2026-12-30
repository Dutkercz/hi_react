import { Edit, Trash } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAdminProductList } from "@/hooks/useAdminProductList"
import { useFormatCurrency } from "@/hooks/useFormatCurrency"
import { Spinner } from "../ui/spinner"
import { Field, FieldGroup } from "../ui/field"
import { Button } from "../ui/button"

const AdminProductList = () => {
  const formatCurrency = useFormatCurrency()
  const { catalog, selectedProduct, stockQuantity, openUpdateDialog, changeUpdateDialog, changeStockQuantity,
    handleUpdateStock, isPending, error } = useAdminProductList()

  return (
    <Card className="self-start">
      <CardHeader>
        <CardTitle>Produtos cadastrados</CardTitle>
      </CardHeader>
      <CardContent>
        {catalog.isPending && (
          <div className="flex items-center justify-center">
            <Spinner />
          </div>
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
          <FieldGroup className="divide-y divide-border/70 grid grid-cols-2 gap-2">
            {catalog.data.map((product) => (
              <Field
                key={product.id}
                className="flex items-start justify-between rounded-lg p-2 border bg-background/60"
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
                <div className="flex items-center justify-center gap-2">
                  <Button
                  className="flex-1"
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label={`Atualizar estoque de ${product.productName}`}
                    onClick={() => openUpdateDialog(product)}
                  >
                    <Edit />
                    Atualizar
                  </Button>
                  <Button
                    className="flex-1"
                    type="button"
                    size="sm"
                    variant="outline"
                    aria-label={`Deletar produto ${product.productName}`}
                    onClick={() => openUpdateDialog(product)}
                  >
                    <Trash/>
                    Excluir
                  </Button>
                </div>
              </Field>
            ))}
          </FieldGroup>
        )}
      </CardContent>
      <Dialog
        open={selectedProduct !== null}
        onOpenChange={changeUpdateDialog}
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
                onChange={(event) => changeStockQuantity(event.target.value)}
                disabled={isPending}
              />
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvando…" : "Salvar estoque"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  )
}

export default AdminProductList
