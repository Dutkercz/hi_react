import { useRef, type FormEvent } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { getErrorDetail } from "@/lib/backendError"
import { productService } from "@/service/product"
import { productsQuery } from "./useProducts"

export const useCreateProduct = () => {
  const formRef = useRef<HTMLFormElement>(null)
  const queryClient = useQueryClient()
  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: productService.create,
    onSuccess: async (product) => {
      await queryClient.cancelQueries({ queryKey: productsQuery.queryKey })
      queryClient.setQueryData(
        productsQuery.queryKey,
        (current) =>
          current && [...current.filter(({ id }) => id !== product.id), product]
      )
      formRef.current?.reset()
      void queryClient.invalidateQueries({ queryKey: productsQuery.queryKey })
      toast.success("Produto cadastrado com sucesso!")
    },
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isPending) return

    const fields = new FormData(event.currentTarget)
    mutate({
      productName: String(fields.get("productName")).trim(),
      price: Number(fields.get("price")),
      stockQuantity: Number(fields.get("stockQuantity")),
    })
  }

  const formError = isError
    ? (getErrorDetail(error) ??
      "Não foi possível cadastrar o produto. Tente novamente.")
    : null

  return { formRef, handleSubmit, isPending, formError }
}
