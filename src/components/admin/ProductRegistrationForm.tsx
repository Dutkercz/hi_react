import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCreateProduct } from "@/hooks/useCreateProduct"
import { InputNumberFormat } from "@react-input/number-format"
import { Field, FieldError } from "../ui/field"
import { Controller } from "react-hook-form"

const ProductRegistrationForm = () => {
  const { form, submitProduct, isLoading } = useCreateProduct()

  return (
    <Card className="self-start">
      <CardHeader>
        <CardTitle>Cadastrar produto</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(submitProduct)} className="space-y-4">
          <fieldset disabled={isLoading} className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2 sm:col-span-2">
              <Controller
                control={form.control}
                name="productName"
                render={({ field, fieldState }) => (
                  <Field>
                    <Label htmlFor="product-name" data-invalid={fieldState.invalid}>
                      Nome do produto
                    </Label>
                    <Input
                      aria-invalid={fieldState.invalid}
                      {...field}
                      id="product-name"
                      name="productName"
                      maxLength={100}
                      pattern={".*\\S.*"}
                      required
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>
            <div className="grid gap-2">
              <Controller
                control={form.control}
                name="price"
                render={({ field, fieldState }) => (
                  <Field>
                    <Label htmlFor="price" data-invalid={fieldState.invalid}>
                      Preço unitário (R$)
                    </Label>
                    <InputNumberFormat
                      {...field}
                      value={field.value as string | number | undefined}
                      aria-invalid={fieldState.invalid}
                      component={Input}
                      id="price"
                      name="price"
                      locales="pt-BR"
                      format="currency"
                      currency="BRL"
                      maximumFractionDigits={2}
                      minimumFractionDigits={2}
                      autoComplete="off"
                      required
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>
            <div className="grid gap-2">
              <Controller
                control={form.control}
                name="stockQuantity"
                render={({ field, fieldState }) => (
                  <Field>
                    <Label htmlFor="product-stock" data-invalid={fieldState.invalid}>
                      Estoque inicial
                    </Label>
                    <Input
                      aria-invalid={fieldState.invalid}
                      {...field}
                      id="product-stock"
                      name="stockQuantity"
                      inputMode="numeric"
                      min="0"
                      max="2147483647"
                      required
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

            </div>
          </fieldset>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Cadastrando…" : "Cadastrar produto"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export default ProductRegistrationForm
