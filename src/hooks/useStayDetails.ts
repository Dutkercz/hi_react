import { useQuery } from "@tanstack/react-query"
import { stayService } from "@/service/stay"

export const stayDetailsKey = (stayId: number) =>
  ["stay-details", stayId] as const

export const useStayDetails = (stayId: number, enabled = true) =>
  useQuery({
    queryKey: stayDetailsKey(stayId),
    queryFn: ({ signal }) => stayService.getStay(stayId, signal),
    enabled,
  })
