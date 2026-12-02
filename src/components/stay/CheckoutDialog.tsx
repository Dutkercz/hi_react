import { LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Spinner } from "@/components/ui/spinner"
import { useCheckout } from "@/hooks/useCheckout"
import CheckoutSummary from "./CheckoutSummary"

type CheckoutDialogProps = {
  stayId: number
  roomNumber: string | null
  canManageStay: boolean
}

const CheckoutDialog = ({
  stayId,
  roomNumber,
  canManageStay,
}: CheckoutDialogProps) => {
  const {
    open,
    changeOpen,
    details,
    canConfirm,
    confirm,
    checkoutError,
    isSubmitting,
  } = useCheckout(stayId, canManageStay)

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger
        render={
          <Button type="button" className="flex-1" variant="destructive" />
        }
      >
        Checkout
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden p-0 sm:max-w-2xl"
      >
        <DialogHeader className="border-b px-4 py-4 sm:px-5">
          <DialogTitle className="text-xl font-semibold">
            Resumo do checkout
          </DialogTitle>
          <DialogDescription>Apartamento {roomNumber ?? "—"}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 space-y-3 overflow-y-auto p-4 sm:px-5">
          {!canManageStay ? (
            <p className="text-sm text-muted-foreground">
              Faça login para consultar o resumo e confirmar o checkout.
            </p>
          ) : (
            <>
              {details.isPending && (
                <p
                  role="status"
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <Spinner aria-hidden="true" /> Carregando resumo…
                </p>
              )}
              {details.isError && (
                <div className="flex flex-wrap items-center gap-2">
                  <p role="alert" className="text-sm text-destructive">
                    Não foi possível carregar o resumo da hospedagem.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void details.refetch()}
                  >
                    Recarregar resumo
                  </Button>
                </div>
              )}
              {details.data && <CheckoutSummary stay={details.data} />}
            </>
          )}
        </div>

        <DialogFooter className="mx-0 mb-0 px-4 sm:px-5">
          {checkoutError && (
            <p
              role="alert"
              className="self-center text-sm text-destructive sm:mr-auto"
            >
              {checkoutError}
            </p>
          )}
          <DialogClose
            render={
              <Button type="button" variant="outline" disabled={isSubmitting} />
            }
          >
            Voltar
          </DialogClose>
          <Button
            type="button"
            variant="destructive"
            disabled={!canConfirm}
            onClick={confirm}
          >
            {isSubmitting ? (
              <Spinner aria-hidden="true" />
            ) : (
              <LogOut aria-hidden="true" />
            )}
            {isSubmitting ? "Finalizando…" : "Confirmar checkout"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default CheckoutDialog
