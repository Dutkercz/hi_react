import { isAxiosError } from "axios"
import type { BackendError } from "@/types/backendError"

export const getErrorDetail = (error: unknown) => {
  if (!isAxiosError<BackendError | BackendError[]>(error)) return undefined

  const problem = error.response?.data
  return Array.isArray(problem)
    ? problem.find(({ detail }) => detail)?.detail
    : problem?.detail
}
