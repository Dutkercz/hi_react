import { productRequestSchema } from "@/schemas/productRequestSchema"
import { productService } from "@/service/product"
import type { BackendError } from "@/types/backendError"
import type { ProductRequest } from "@/types/product"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import type { AxiosError } from "axios"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { useErrorResponse } from "./errorResponse"

export const useCreateProduct = () => {
  const queryClient = useQueryClient()
  const errorResponse = useErrorResponse()

  const form = useForm({
    resolver: zodResolver(productRequestSchema),
    defaultValues:{
      productName: "",
      price: "",
      stockQuantity: ""
    }
  })

  const createProductMutation = useMutation({
    mutationFn: (product : ProductRequest) => {
      return productService.create(product)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({queryKey: ["bar-products"]})
      toast.success("Produto cadastrado com sucesso.")
    },
    onError(error: AxiosError<BackendError | BackendError[]>) {
      toast.error("Erro ao cadastrar o produto: " + errorResponse(error))
    }
  })

  const submitProduct = (product: ProductRequest) => {
    createProductMutation.mutate(product)
  }

  const isLoading = createProductMutation.isPending;
 

  return {form, submitProduct, isLoading}
}
