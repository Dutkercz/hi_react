import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { getErrorDetail } from "@/lib/backendError"
import { stayService } from "@/service/stay"
import { stayDetailsKey, useStayDetails } from "./useStayDetails"

export const useCheckout = (stayId: number, canManageStay: boolean) => {
  const [open, setOpen] = useState(false)
  const queryClient = useQueryClient()
  const details = useStayDetails(stayId, open && canManageStay)
  const checkout = useMutation({
    mutationFn: () => stayService.checkOut(stayId),
    onSuccess: () => {
      setOpen(false)
      void queryClient.invalidateQueries({ queryKey: ["rooms"] })
      void queryClient.invalidateQueries({ queryKey: stayDetailsKey(stayId) })
      toast.success("Sucesso ao realizar checkout")
    },
    onError: () => {
      void queryClient.invalidateQueries({ queryKey: ["rooms"] })
      void queryClient.invalidateQueries({ queryKey: stayDetailsKey(stayId) })
    },
  })

  const stay = details.data
  const canConfirm =
    open &&
    canManageStay &&
    details.isSuccess &&
    details.fetchStatus === "idle" &&
    !checkout.isPending &&
    stay?.stayStatus === "CURRENT" &&
    stay.isPaid &&
    stay.remainingPrice === 0

  const changeOpen = (next: boolean) => {
    if (checkout.isPending) return
    checkout.reset()
    setOpen(next)
  }

  const confirm = () => {
    if (canConfirm) checkout.mutate()
  }

  const checkoutError = checkout.isError
    ? (getErrorDetail(checkout.error) ??
      "Não foi possível realizar o checkout. Tente novamente.")
    : null

  return {
    open,
    changeOpen,
    details,
    canConfirm,
    confirm,
    checkoutError,
    isSubmitting: checkout.isPending,
  }
}
