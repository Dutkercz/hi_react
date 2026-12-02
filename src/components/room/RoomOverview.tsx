import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import type { RoomDashboardDto } from "@/types/room"

type RoomOverviewProps = {
  dashboard?: RoomDashboardDto
}

const RoomOverview = ({ dashboard }: RoomOverviewProps) => {
  return (
    <CardHeader className="mb-4">
      <CardTitle className="text-center text-xl">Visão geral</CardTitle>
      <div className="grid grid-cols-1 gap-2 rounded-lg border bg-muted p-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <Card className="justify-center">
          <CardContent className="flex items-center justify-around">
            <CardTitle>{dashboard?.totalRooms}</CardTitle>
            <CardDescription>Apartamentos</CardDescription>
          </CardContent>
        </Card>

        <Card>
          <div className="flex items-center justify-around">
            <CardTitle>{dashboard?.availableRooms}</CardTitle>
            <CardDescription>Livres</CardDescription>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-around">
            <CardTitle>{dashboard?.occupiedRooms}</CardTitle>
            <CardDescription>Ocupados</CardDescription>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-around">
            <CardTitle>{dashboard?.roomsWithPendingPayment}</CardTitle>
            <CardDescription>Pendente de Acerto</CardDescription>
          </div>
        </Card>
      </div>
    </CardHeader>
  )
}

export default RoomOverview
