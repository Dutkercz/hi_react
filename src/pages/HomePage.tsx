import RoomDetailsDialog from "@/components/room/RoomDetailsDialog"
import RoomOverview from "@/components/room/RoomOverview"
import SpinnerComp from "@/components/spinner/Spinner"
import StockOverviewCard from "@/components/stock/StockOverviewCard"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useHomePage } from "@/hooks/useHomePage"

const HomePage = () => {
  const { isLogged, dashboard, isLoading, orderedRooms } = useHomePage()

  if (isLoading) return <SpinnerComp />

  return (
    <Card className="min-h-screen bg-background">
      <div className="mx-auto">
        <RoomOverview dashboard={dashboard} />
        {isLogged && <StockOverviewCard />}
        <Separator className="m-4" />
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {orderedRooms.map((room) => (
              <RoomDetailsDialog
                key={room.id}
                room={room}
                canManageConsumptions={isLogged}
              />
            ))}
          </div>
        </CardContent>
      </div>
    </Card>
  )
}

export default HomePage
