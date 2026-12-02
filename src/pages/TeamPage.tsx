import { UserPlus, UsersIcon } from "lucide-react"
import { Link } from "react-router-dom"
import { TeamMemberCard } from "@/components/team/TeamMemberCard"
import {
  DeleteTeamMemberDialog,
  EditTeamMemberDialog,
} from "@/components/team/TeamMemberDialogs"
import { Button } from "@/components/ui/button"
import { useTeamDirectory } from "@/hooks/useTeamDirectory"
import { useUser } from "@/hooks/useUser"
import { getErrorDetail } from "@/lib/backendError"

const TeamDirectory = ({ accountEmail }: { accountEmail: string }) => {
  const {
    team,
    editing,
    setEditing,
    deleting,
    setDeleting,
    handleSaved,
    handleDeleted,
  } = useTeamDirectory(accountEmail)

  return (
    <>
      {team.isPending && (
        <p role="status" className="text-sm text-muted-foreground">
          Carregando equipe…
        </p>
      )}
      {team.isError && (
        <div className="flex flex-wrap items-center gap-2">
          <p role="alert" className="text-sm text-destructive">
            {getErrorDetail(team.error) ??
              "Não foi possível carregar a equipe."}
          </p>
          <Button
            type="button"
            variant="link"
            onClick={() => void team.refetch()}
          >
            Tentar novamente
          </Button>
        </div>
      )}
      {team.data?.length === 0 && (
        <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          Nenhum funcionário cadastrado.
        </div>
      )}
      {!!team.data?.length && (
        <ul
          aria-label="Funcionários cadastrados"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {team.data.map((member) => (
            <li key={member.id} className="min-w-0">
              <TeamMemberCard
                member={member}
                isCurrentUser={member.email === accountEmail}
                onEdit={() => setEditing(member)}
                onDelete={() => setDeleting(member)}
              />
            </li>
          ))}
        </ul>
      )}
      {editing && (
        <EditTeamMemberDialog
          member={editing}
          isCurrentUser={editing.email === accountEmail}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
      {deleting && (
        <DeleteTeamMemberDialog
          member={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={handleDeleted}
        />
      )}
    </>
  )
}

const TeamPage = () => {
  const account = useUser()
  const admin = account.data?.role === "ADMIN" ? account.data : undefined

  return (
    <section
      aria-labelledby="team-heading"
      className="mx-auto w-full max-w-6xl space-y-6 px-4 pb-8 sm:px-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <h1
          id="team-heading"
          className="flex items-center gap-2 text-2xl font-semibold"
        >
          <UsersIcon
            className="size-5 text-muted-foreground"
            aria-hidden="true"
          />
          Equipe
        </h1>
        {admin && (
          <Button
            nativeButton={false}
            render={<Link to="/admin/register-user" />}
          >
            <UserPlus /> Cadastrar funcionário
          </Button>
        )}
      </header>
      {account.isPending && (
        <p role="status" className="text-sm text-muted-foreground">
          Verificando acesso…
        </p>
      )}
      {account.isError && (
        <div className="flex flex-wrap items-center gap-2">
          <p role="alert" className="text-sm text-destructive">
            Não foi possível verificar o acesso.
          </p>
          <Button
            type="button"
            variant="link"
            onClick={() => void account.refetch()}
          >
            Tentar novamente
          </Button>
        </div>
      )}
      {account.isSuccess && !admin && (
        <p role="alert" className="text-sm">
          A gestão da equipe é exclusiva para administradores.
        </p>
      )}
      {account.isSuccess && admin && (
        <TeamDirectory accountEmail={admin.email} />
      )}
    </section>
  )
}

export default TeamPage
