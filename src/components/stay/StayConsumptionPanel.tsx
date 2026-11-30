import { useId, useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import StayConsumptionForm from "./StayConsumptionForm"
import StayConsumptionHistory from "./StayConsumptionHistory"

type StayConsumptionPanelProps = {
  stayId: number
  active: boolean
}

export const StayConsumptionPanel = ({
  stayId,
  active,
}: StayConsumptionPanelProps) => {
  const titleId = useId()
  const [adding, setAdding] = useState(false)

  return (
    <section
      aria-labelledby={titleId}
      className="space-y-3 rounded-xl border border-border/70 bg-muted/20 p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={titleId} className="font-semibold">
          Consumos
        </h3>
        {active && !adding && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setAdding(true)}
          >
            <Plus aria-hidden="true" /> Adicionar consumo
          </Button>
        )}
      </div>

      {active && adding && (
        <StayConsumptionForm stayId={stayId} onClose={() => setAdding(false)} />
      )}

      <StayConsumptionHistory stayId={stayId} />
    </section>
  )
}

export default StayConsumptionPanel
