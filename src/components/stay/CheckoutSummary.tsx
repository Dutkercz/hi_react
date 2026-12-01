import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useFormatCurrency } from "@/hooks/useFormatCurrency"
import type { StayDetails } from "@/types/stays"
import CheckoutConsumptionTable from "./CheckoutConsumptionTable"

const dateTimeFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
})

function formatDateTime(value: string | null) {
  if (!value) return "—"
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : dateTimeFormat.format(date)
}

export default function CheckoutSummary({ stay }: { stay: StayDetails }) {
  const formatCurrency = useFormatCurrency()
  const {
    client,
    checkIn,
    checkOut,
    dailyPrice,
    dailyRates,
    paidPrice,
    totalPrice,
    remainingPrice,
  } = stay
  const consumptions = stay.consumptions ?? []
  const consumptionTotal = consumptions.reduce(
    (total, { totalPrice }) => total + totalPrice,
    0
  )
  const hasCredit = remainingPrice < 0
  const settled = stay.isPaid && remainingPrice === 0
  const settlementMessage = hasCredit
    ? "Devolva o crédito no card da hospedagem antes de confirmar o checkout."
    : "Registre o pagamento no card da hospedagem antes de confirmar o checkout."

  return (
    <div className="space-y-3">
      <Card size="sm" className="bg-muted/35">
        <CardHeader>
          <h3 className="text-sm font-semibold">Hospedagem</h3>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-x-3 gap-y-3 sm:grid-cols-4">
            <div className="min-w-0">
              <dt className="text-xs text-muted-foreground">Hóspede</dt>
              <dd className="font-medium wrap-break-word">
                {client ? `${client.firstName} ${client.lastName}` : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Entrada</dt>
              <dd className="font-medium">{formatDateTime(checkIn)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Saída prevista</dt>
              <dd className="font-medium">{formatDateTime(checkOut)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Diárias</dt>
              <dd className="font-medium">
                {dailyRates} × {formatCurrency(dailyPrice)}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <CheckoutConsumptionTable consumptions={consumptions} />

      <Card size="sm">
        <CardHeader className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Acerto da estadia</h3>
          <Badge variant={settled ? "secondary" : "destructive"}>
            {settled
              ? "Quitado"
              : hasCredit
                ? "Crédito a devolver"
                : "Pagamento pendente"}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-3">
          <dl className="space-y-2 tabular-nums">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Subtotal de diárias</dt>
              <dd className="shrink-0">
                {formatCurrency(dailyPrice * dailyRates)}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Subtotal de consumos</dt>
              <dd className="shrink-0">{formatCurrency(consumptionTotal)}</dd>
            </div>
            <div className="flex justify-between gap-3 font-semibold">
              <dt>Total da estadia</dt>
              <dd className="shrink-0">{formatCurrency(totalPrice)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Valor pago</dt>
              <dd className="shrink-0">{formatCurrency(paidPrice)}</dd>
            </div>
          </dl>
          <Separator />
          <dl className="flex items-center justify-between gap-3 rounded-lg bg-muted/65 px-3 py-2.5 font-semibold tabular-nums">
            <dt>{hasCredit ? "Crédito do hóspede" : "Saldo a pagar"}</dt>
            <dd className="shrink-0">
              {formatCurrency(Math.abs(remainingPrice))}
            </dd>
          </dl>
          {stay.stayStatus !== "CURRENT" ? (
            <p role="status" className="text-xs text-muted-foreground">
              A hospedagem já foi encerrada.
            </p>
          ) : (
            !settled && (
              <p className="text-xs text-muted-foreground">
                {settlementMessage}
              </p>
            )
          )}
        </CardContent>
      </Card>
    </div>
  )
}
