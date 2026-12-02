import { Edit, Trash2 } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useTeamMemberPhoto } from "@/hooks/useTeamMemberPhoto"
import type { TeamMember } from "@/types/user"

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
})

const formatDate = (value: string) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date)
}

const TeamMemberAvatar = ({ member }: { member: TeamMember }) => {
  const photo = useTeamMemberPhoto(member.id, member.hasPhoto)

  const initials = member.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toLocaleUpperCase("pt-BR")

  return (
    <Avatar size="lg" className="size-11" aria-hidden="true">
      {photo && <AvatarImage src={photo} alt="" />}
      <AvatarFallback className="font-semibold">{initials}</AvatarFallback>
    </Avatar>
  )
}

type TeamMemberCardProps = {
  member: TeamMember
  isCurrentUser: boolean
  onEdit: () => void
  onDelete: () => void
}

export const TeamMemberCard = ({
  member,
  isCurrentUser,
  onEdit,
  onDelete,
}: TeamMemberCardProps) => {
  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-start gap-3">
          <TeamMemberAvatar member={member} />
          <div className="min-w-0 flex-1">
            <CardTitle className="wrap-break-word">
              <h2>{member.fullName}</h2>
            </CardTitle>
            <p className="text-sm wrap-break-word text-muted-foreground">
              {member.email}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge variant={member.role === "ADMIN" ? "default" : "secondary"}>
            {member.role === "ADMIN" ? "Administrador" : "Funcionário"}
          </Badge>
          <Badge variant={member.active ? "outline" : "destructive"}>
            {member.active ? "Ativo" : "Inativo"}
          </Badge>
          {isCurrentUser && <Badge variant="secondary">Sua conta</Badge>}
        </div>
        <dl className="grid gap-1 text-xs text-muted-foreground">
          <div className="flex flex-wrap justify-between gap-x-2">
            <dt>Cadastrado em</dt>
            <dd className="tabular-nums">{formatDate(member.createdAt)}</dd>
          </div>
          {member.updatedAt && (
            <div className="flex flex-wrap justify-between gap-x-2">
              <dt>Atualizado em</dt>
              <dd className="tabular-nums">{formatDate(member.updatedAt)}</dd>
            </div>
          )}
        </dl>
      </CardContent>
      <CardFooter className="mt-auto flex-wrap justify-end gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          aria-label={`Editar ${member.fullName}`}
          onClick={onEdit}
        >
          <Edit /> Editar
        </Button>
        {!isCurrentUser && (
          <Button
            type="button"
            size="sm"
            variant="destructive"
            aria-label={`Excluir ${member.fullName}`}
            onClick={onDelete}
          >
            <Trash2 /> Excluir
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
