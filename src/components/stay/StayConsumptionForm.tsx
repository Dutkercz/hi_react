import { useId } from "react"
import { Button } from "@/components/ui/button"
import { useFormatCurrency } from "@/hooks/useFormatCurrency"
import { useStayConsumptionForm } from "@/hooks/useStayConsumptionForm"
import {
  immediatePaymentMethods,
  paymentLabels,
} from "@/lib/stayConsumptionPayment"
import StayConsumptionProductRow from "./StayConsumptionProductRow"

type StayConsumptionFormProps = {
  stayId: number
  onClose: () => void
}

const StayConsumptionForm = ({
  stayId,
  onClose,
}: StayConsumptionFormProps) => {
  const paymentId = useId()
  const formatCurrency = useFormatCurrency()
  const {
    catalog,
    lines,
    subtotal,
    canSubmit,
    formError,
    payment,
    setPayment,
    isSubmitting,
    handleSubmit,
    changeQuantity,
  } = useStayConsumptionForm(stayId, onClose)

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-lg border border-border/70 bg-background p-3"
    >
      {catalog.isPending && (
        <p role="status" className="text-xs text-muted-foreground">
          Carregando produtos…
        </p>
      )}
      {catalog.isError && (
        <div className="flex flex-wrap items-center gap-2">
          <p role="alert" className="text-xs text-destructive">
            Não foi possível carregar os produtos.
          </p>
          <Button
            type="button"
            variant="link"
            size="xs"
            onClick={() => void catalog.refetch()}
          >
            Recarregar produtos
          </Button>
        </div>
      )}
      {catalog.isSuccess && lines.length === 0 && (
        <p className="text-xs text-muted-foreground">
          O catálogo ainda está vazio. Peça a um administrador para cadastrar os
          produtos.
        </p>
      )}
      {lines.length > 0 && (
        <ul aria-label="Produtos do bar" className="divide-y divide-border/60">
          {lines.map(({ product, quantity }) => (
            <StayConsumptionProductRow
              key={product.id}
              product={product}
              quantity={quantity}
              isSubmitting={isSubmitting}
              catalogUnavailable={catalog.isFetching || catalog.isError}
              changeQuantity={changeQuantity}
            />
          ))}
        </ul>
      )}

      <div className="space-y-1">
        <label htmlFor={paymentId} className="text-xs font-medium">
          Pagamento do consumo
        </label>
        <select
          id={paymentId}
          value={payment}
          disabled={isSubmitting}
          onChange={(event) => setPayment(event.target.value)}
          className="h-9 w-full rounded-lg border border-input bg-background px-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Pagar no checkout</option>
          {immediatePaymentMethods.map((method) => (
            <option key={method} value={method}>
              Pagar agora · {paymentLabels[method]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between border-t border-border/70 pt-2">
        <span>Subtotal</span>
        <span className="font-semibold tabular-nums">
          {formatCurrency(subtotal)}
        </span>
      </div>
      {formError && (
        <p role="alert" className="text-xs text-destructive">
          {formError}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="ghost"
          disabled={isSubmitting}
          onClick={onClose}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={!canSubmit}>
          {isSubmitting ? "Lançando…" : "Lançar consumo"}
        </Button>
      </div>
    </form>
  )
}

export default StayConsumptionForm
