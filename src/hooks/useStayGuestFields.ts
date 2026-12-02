import { useEffect } from "react"
import { useFieldArray, type UseFormReturn } from "react-hook-form"
import type { StayRequest } from "@/types/stays"

export const useStayGuestFields = (form: UseFormReturn<StayRequest>) => {
  const {
    fields: stayGuestFields,
    append,
    remove,
  } = useFieldArray({
    control: form.control,
    name: "stayGuests",
  })
  const totalGuests = form.watch("totalGuests")

  useEffect(() => {
    const currentCount = stayGuestFields.length
    const desiredCount = Math.max(0, (totalGuests ?? 1) - 1)

    if (desiredCount > currentCount) {
      for (let index = currentCount; index < desiredCount; index += 1) {
        append({ name: "" })
      }
    }

    if (desiredCount < currentCount) {
      for (let index = currentCount; index > desiredCount; index -= 1) {
        remove(index - 1)
      }
    }
  }, [totalGuests, stayGuestFields.length, append, remove])

  return { totalGuests, stayGuestFields }
}
