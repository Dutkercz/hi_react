import type { BackendError } from "@/types/backendError";
import type { AxiosError } from "axios";

export const useErrorResponse = () => {
    const response = (error: AxiosError<BackendError | BackendError[]>) => {
        const data = error.response?.data
        const detail = Array.isArray(data) ? data[0]?.detail : data?.detail
        return detail
    }
   return response
}
