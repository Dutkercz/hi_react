import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { clientService } from "@/service/client"

export const useClientDetails = (clientId: number) => {
  const [open, setOpen] = useState(false)
  const userDetail = useQuery({
    queryKey: ["userDetail", clientId],
    queryFn: () => clientService.clientDetails(clientId),
    enabled: open,
  })

  const latestStays =
    userDetail.data?.stays
      .slice()
      .sort(
        (first, second) =>
          new Date(second.checkIn).getTime() - new Date(first.checkIn).getTime()
      )
      .slice(0, 10) ?? []

  return { open, setOpen, userDetail, latestStays }
}
