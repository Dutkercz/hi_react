import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { roomService } from "@/service/room"
import { useAuth } from "./useAuth"

export const useHomePage = () => {
  const { isLogged } = useAuth()
  const { data, isLoading } = useQuery({
    queryKey: ["rooms"],
    queryFn: () => roomService.getAll(),
  })

  const orderedRooms = useMemo(() => {
    if (!data?.rooms) return []

    return [...data.rooms].sort(
      (first, second) =>
        Number(second.status === "OCCUPIED") -
        Number(first.status === "OCCUPIED")
    )
  }, [data])

  return { isLogged, dashboard: data, isLoading, orderedRooms }
}
