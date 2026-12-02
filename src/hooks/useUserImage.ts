import { useQuery } from "@tanstack/react-query"
import { userService } from "@/service/user"

export const useUserImage = (email?: string, retry?: false) =>
  useQuery({
    queryKey: ["user-img", email],
    queryFn: userService.getImg,
    enabled: Boolean(email),
    staleTime: Infinity,
    retry,
  })
