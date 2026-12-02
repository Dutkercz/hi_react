import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { getErrorDetail } from "@/lib/backendError"
import { stayService } from "@/service/stay"
import type { StayDetails } from "@/types/stays"
import { stayDetailsKey, useStayDetails } from "./useStayDetails"

const isBalanceSettled = (stay: StayDetails) =>
  stay.isPaid && stay.remainingPrice === 0

export const useCheckoutSummary = (stay: StayDetails) => {
  const consumptions = stay.consumptions ?? []
  const consumptionTotal = consumptions.reduce(
    (total, { totalPrice }) => total + totalPrice,
    0
  )
  const hasCredit = stay.remainingPrice < 0
  const settled = isBalanceSettled(stay)
  const settlementMessage = hasCredit
    ? "Devolva o crédito no card da hospedagem antes de confirmar o checkout."
    : "Registre o pagamento no card da hospedagem antes de confirmar o checkout."

  return { consumptions, consumptionTotal, hasCredit, settled, settlementMessage }
}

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
    isBalanceSettled(stay)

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
