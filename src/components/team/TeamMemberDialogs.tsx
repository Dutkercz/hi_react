import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  useDeleteTeamMember,
  useEditTeamMember,
} from "@/hooks/useTeamMemberDialogs"
import type { TeamMember } from "@/types/user"

const selectClassName =
  "h-8 w-full rounded-lg border border-input bg-background px-2 text-sm focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"

export const EditTeamMemberDialog = ({
  member,
  isCurrentUser,
  onClose,
  onSaved,
}: {
  member: TeamMember
  isCurrentUser: boolean
  onClose: () => void
  onSaved: (member: TeamMember) => void
}) => {
  const { form, change, submit, isPending, error } = useEditTeamMember(
    member,
    onSaved
  )

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isPending) onClose()
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>Editar funcionário</DialogTitle>
          <DialogDescription>{member.fullName}</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4" onSubmit={submit}>
          <fieldset disabled={isPending} className="grid min-w-0 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="team-full-name">Nome completo</Label>
              <Input
                id="team-full-name"
                value={form.fullName}
                maxLength={255}
                required
                onChange={(event) => change({ fullName: event.target.value })}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="team-email">E-mail</Label>
              <Input
                id="team-email"
                type="email"
                value={form.email}
                maxLength={255}
                required
                onChange={(event) => change({ email: event.target.value })}
              />
              {isCurrentUser && (
                <p className="text-xs text-muted-foreground">
                  Ao alterar seu e-mail, entre novamente com o novo endereço.
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label htmlFor="team-role">Nível de acesso</Label>
                <select
                  id="team-role"
                  className={selectClassName}
                  disabled={isCurrentUser}
                  value={form.role}
                  onChange={(event) =>
                    change({
                      role: event.target.value === "ADMIN" ? "ADMIN" : "USER",
                    })
                  }
                >
                  <option value="USER">Funcionário</option>
                  <option value="ADMIN">Administrador</option>
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="team-status">Situação</Label>
                <select
                  id="team-status"
                  className={selectClassName}
                  disabled={isCurrentUser}
                  value={String(form.active)}
                  onChange={(event) =>
                    change({ active: event.target.value === "true" })
                  }
                >
                  <option value="true">Ativo</option>
                  <option value="false">Inativo</option>
                </select>
              </div>
            </div>
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={onClose}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Salvando…" : "Salvar alterações"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export const DeleteTeamMemberDialog = ({
  member,
  onClose,
  onDeleted,
}: {
  member: TeamMember
  onClose: () => void
  onDeleted: (id: number) => void
}) => {
  const { confirmDeletion, isPending, error } = useDeleteTeamMember(
    member.id,
    onDeleted
  )

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && !isPending) onClose()
      }}
    >
      <AlertDialogContent className="max-w-[calc(100%-2rem)]">
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir funcionário?</AlertDialogTitle>
          <AlertDialogDescription>
            A conta de {member.fullName} será excluída permanentemente e perderá
            o acesso ao sistema.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            type="button"
            variant="destructive"
            disabled={isPending}
            onClick={confirmDeletion}
          >
            {isPending ? "Excluindo…" : "Confirmar exclusão"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
