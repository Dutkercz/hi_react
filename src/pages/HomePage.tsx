import { ServerOff } from "lucide-react"
import RoomDetailsDialog from "@/components/room/RoomDetailsDialog"
import RoomOverview from "@/components/room/RoomOverview"
import SpinnerComp from "@/components/spinner/Spinner"
import StockOverviewCard from "@/components/stock/StockOverviewCard"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useHomePage } from "@/hooks/useHomePage"

const HomePage = () => {
  const {
    isLogged,
    dashboard,
    isError,
    isFetching,
    isLoading,
    orderedRooms,
    refetch,
  } = useHomePage()

  if (isLoading) return <SpinnerComp title="Carregando apartamentos…" />

  if (isError || !dashboard) {
    return (
      <div className="flex min-h-64 items-center justify-center p-4 sm:p-6">
        <Card className="w-full max-w-md py-6 text-center">
          <CardContent className="flex flex-col items-center gap-4">
            <div className="rounded-full bg-muted p-3 text-muted-foreground">
              <ServerOff aria-hidden="true" className="size-6" />
            </div>
            <div role="alert" className="space-y-1">
              <h1 className="text-lg font-semibold">Painel indisponível</h1>
              <p className="text-sm text-muted-foreground">
                Não foi possível carregar os dados dos apartamentos.
              </p>
            </div>
            <Button
              type="button"
              disabled={isFetching}
              onClick={() => void refetch()}
            >
              {isFetching ? "Tentando novamente…" : "Tentar novamente"}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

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
                canManageStay={isLogged}
              />
            ))}
          </div>
        </CardContent>
      </div>
    </Card>
  )
}

export default HomePage
