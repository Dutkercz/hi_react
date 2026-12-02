import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { userService } from "@/service/user"

export const useTeamMemberPhoto = (id: number, hasPhoto: boolean) => {
  const { data: photo } = useQuery({
    queryKey: ["users", "photo", id],
    queryFn: ({ signal }) => userService.getTeamMemberPhoto(id, signal),
    enabled: hasPhoto,
    retry: false,
  })
  const [image, setImage] = useState<{ photo: Blob; src: string } | null>(null)

  useEffect(() => {
    if (!photo) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === "string")
        setImage({ photo, src: reader.result })
    }
    reader.readAsDataURL(photo)
    return () => {
      reader.onload = null
      if (reader.readyState === FileReader.LOADING) reader.abort()
    }
  }, [photo])

  return hasPhoto && image && image.photo === photo ? image.src : undefined
}
