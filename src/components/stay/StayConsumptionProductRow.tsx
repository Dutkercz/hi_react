import { Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useFormatCurrency } from "@/hooks/useFormatCurrency"
import type { BarProduct } from "@/types/product"

type StayConsumptionProductRowProps = {
  product: BarProduct
  quantity: number
  isSubmitting: boolean
  catalogUnavailable: boolean
  changeQuantity: (productId: number, delta: -1 | 1) => void
}

const StayConsumptionProductRow = ({
  product,
  quantity,
  isSubmitting,
  catalogUnavailable,
  changeQuantity,
}: StayConsumptionProductRowProps) => {
  const formatCurrency = useFormatCurrency()
  const { id, productName: label, stockQuantity: stock } = product

  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p className="font-medium wrap-break-word">{label}</p>
        <p className="text-xs text-muted-foreground">
          {formatCurrency(product.price)} ·{" "}
          {stock > 0 ? `${stock} em estoque` : "Sem estoque"}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label={`Remover uma unidade de ${label}`}
          disabled={quantity === 0 || isSubmitting}
          onClick={() => changeQuantity(id, -1)}
        >
          <Minus aria-hidden="true" />
        </Button>
        <output
          aria-label={`Quantidade de ${label}`}
          className="min-w-5 text-center tabular-nums"
        >
          {quantity}
        </output>
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label={`Adicionar uma unidade de ${label}`}
          disabled={quantity >= stock || catalogUnavailable || isSubmitting}
          onClick={() => changeQuantity(id, 1)}
        >
          <Plus aria-hidden="true" />
        </Button>
      </div>
    </li>
  )
}

export default StayConsumptionProductRow
