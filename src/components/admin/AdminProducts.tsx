import { useUser } from "@/hooks/useUser"
import AdminProductList from "./AdminProductList"
import ProductRegistrationForm from "./ProductRegistrationForm"

const AdminProducts = () => {
  const user = useUser()
  const isAdmin = user.data?.role === "ADMIN"

  if (user.isPending)
    return (
      <p role="status" className="p-4">
        Verificando acesso…
      </p>
    )
  if (user.isError)
    return (
      <p role="alert" className="p-4 text-destructive">
        Não foi possível verificar o acesso.
      </p>
    )
  if (!isAdmin)
    return (
      <p role="alert" className="p-4">
        O cadastro de produtos é exclusivo para administradores.
      </p>
    )

  return (
    <section
      className="mx-auto grid w-full max-w-5xl gap-4 p-4 lg:grid-cols-2"
      aria-label="Produtos e estoque"
    >
      <AdminProductList />
      <ProductRegistrationForm />
    </section>
  )
}

export default AdminProducts
