import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCreateProduct } from "@/hooks/useCreateProduct"
import { InputNumberFormat } from "@react-input/number-format"

const ProductRegistrationForm = () => {
  const { formRef, handleSubmit, isPending, formError } = useCreateProduct()

  return (
    <Card className="self-start">
      <CardHeader>
        <CardTitle>Cadastrar produto</CardTitle>
      </CardHeader>
      <CardContent>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
          <fieldset disabled={isPending} className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2 sm:col-span-2">
              <Label htmlFor="product-name">Nome do produto</Label>
              <Input
                id="product-name"
                name="productName"
                maxLength={100}
                pattern={".*\\S.*"}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="product-price">Preço unitário (R$)</Label>
              <InputNumberFormat
                component={Input}
                id="product-price"
                name="price"
                locales="pt-BR"
                format="currency"
                currency="BRL"
                maximumFractionDigits={2}
                minimumFractionDigits={2}
                autoComplete="off"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="product-stock">Estoque inicial</Label>
              <Input
                id="product-stock"
                name="stockQuantity"
                type="number"
                inputMode="numeric"
                min="0"
                max="2147483647"
                step="1"
                defaultValue="0"
                required
              />
            </div>
          </fieldset>
          {formError && (
            <p role="alert" className="text-sm text-destructive">
              {formError}
            </p>
          )}
          <Button type="submit" disabled={isPending}>
            {isPending ? "Cadastrando…" : "Cadastrar produto"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export default ProductRegistrationForm
