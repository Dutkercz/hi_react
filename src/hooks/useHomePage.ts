import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { roomService } from "@/service/room"
import { useAuth } from "./useAuth"

const roomNumberCollator = new Intl.Collator("pt-BR", { numeric: true })

export const useHomePage = () => {
  const { isLogged } = useAuth()
  const { data, isError, isFetching, isLoading, refetch } = useQuery({
    queryKey: ["rooms"],
    queryFn: () => roomService.getAll(),
    retry: false,
  })
  const dashboard = Array.isArray(data?.rooms) ? data : undefined

  const orderedRooms = useMemo(() => {
    if (!dashboard) return []

    return [...dashboard.rooms].sort((first, second) => {
      const occupancyOrder =
        Number(second.status === "OCCUPIED") -
        Number(first.status === "OCCUPIED")
      if (occupancyOrder !== 0) return occupancyOrder

      const firstNumber = first.roomNumber?.trim() ?? ""
      const secondNumber = second.roomNumber?.trim() ?? ""
      const missingNumberOrder = Number(!firstNumber) - Number(!secondNumber)

      return (
        missingNumberOrder || roomNumberCollator.compare(firstNumber, secondNumber)
      )
    })
  }, [dashboard])

  return {
    isLogged,
    dashboard,
    isError,
    isFetching,
    isLoading,
    orderedRooms,
    refetch,
  }
}
