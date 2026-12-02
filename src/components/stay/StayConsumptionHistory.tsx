import { Button } from "@/components/ui/button"
import { useFormatCurrency } from "@/hooks/useFormatCurrency"
import { useStayDetails } from "@/hooks/useStayDetails"
import { paymentLabels } from "@/lib/stayConsumptionPayment"

const StayConsumptionHistory = ({ stayId }: { stayId: number }) => {
  const formatCurrency = useFormatCurrency()
  const details = useStayDetails(stayId)
  const consumptions = details.data?.consumptions ?? []

  return (
    <>
      {details.isPending && (
        <p role="status" className="text-xs text-muted-foreground">
          Carregando consumos…
        </p>
      )}
      {details.isError && (
        <div className="flex flex-wrap items-center gap-2">
          <p role="alert" className="text-xs text-destructive">
            Não foi possível carregar os consumos.
          </p>
          <Button
            type="button"
            variant="link"
            size="xs"
            onClick={() => void details.refetch()}
          >
            Recarregar histórico
          </Button>
        </div>
      )}
      {details.isSuccess && consumptions.length === 0 && (
        <p className="text-xs text-muted-foreground">Nenhum consumo lançado.</p>
      )}
      {consumptions.length > 0 && (
        <ul
          aria-label="Histórico de consumos"
          className="divide-y divide-border/60"
        >
          {consumptions.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-3 py-2 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="font-medium wrap-break-word">
                  {item.productName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.quantity} un. × {formatCurrency(item.unitPrice)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.paymentMethod
                    ? `Pago na hora · ${paymentLabels[item.paymentMethod]}`
                    : "Lançado na conta"}
                </p>
              </div>
              <span className="shrink-0 font-medium tabular-nums">
                {formatCurrency(item.totalPrice)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default StayConsumptionHistory
