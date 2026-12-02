import { Card, CardContent, CardHeader } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useFormatCurrency } from "@/hooks/useFormatCurrency"
import { paymentLabels } from "@/lib/stayConsumptionPayment"
import type { StayConsumption } from "@/types/stays"

const CheckoutConsumptionTable = ({
  consumptions,
}: {
  consumptions: StayConsumption[]
}) => {
  const formatCurrency = useFormatCurrency()

  return (
    <Card size="sm">
      <CardHeader>
        <h3 className="text-sm font-semibold">Consumos da estadia</h3>
      </CardHeader>
      <CardContent>
        {consumptions.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Nenhum consumo lançado.
          </p>
        ) : (
          <Table aria-label="Consumos da estadia">
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Produto</TableHead>
                <TableHead scope="col" className="text-right">
                  Qtd.
                </TableHead>
                <TableHead scope="col" className="text-right">
                  Valor
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {consumptions.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="whitespace-normal">
                    <p className="font-medium wrap-break-word">
                      {item.productName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(item.unitPrice)} / un. ·{" "}
                      {item.paymentMethod
                        ? `Pago na hora (${paymentLabels[item.paymentMethod]})`
                        : "Lançado na conta"}
                    </p>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {item.quantity}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCurrency(item.totalPrice)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}

export default CheckoutConsumptionTable
