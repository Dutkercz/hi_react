import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { staySchema } from "../schemas/stayRequestSchema"
import type { StayRequest } from "@/types/stays"
import { clientService } from "@/service/client"
import type { ClientResponse } from "@/types/client"
import { useQueryClient, useMutation } from "@tanstack/react-query"
import { useState } from "react"
import { toast } from "sonner"
import { stayService } from "@/service/stay"
import type { AxiosError } from "axios"
import type { BackendError } from "@/types/backendError"

export const useStayRequest = (id: number, setOpen: (v: boolean) => void) => {

    const defaultdate = () => {
        const agora = new Date();
        const ano = agora.getFullYear();
        const mes = String(agora.getMonth() + 1).padStart(2, '0');
        const dia = String(agora.getDate()).padStart(2, '0');
        const horas = String(agora.getHours()).padStart(2, '0');
        const minutos = String(agora.getMinutes()).padStart(2, '0');
        return `${ano}-${mes}-${dia}T${horas}:${minutos}`;
    }

    const form = useForm<StayRequest>({
        resolver: zodResolver(staySchema),
        defaultValues: {
            clientId: undefined,
            roomId: id,
            checkIn: defaultdate(),
            checkOut: "",
            totalGuests: 1,
            isPaid: false,
            method:  "PIX" ,
            stayGuests: [],
        },
        shouldUnregister: true,
        mode: "onBlur"
    })


    const [cpfValue, setCpfValue] = useState("")
    const queryClient = useQueryClient()
    const [clientName, setClientName] = useState("")

    const { mutate: cpfFindMutation, isPending: cpfPending, reset: cpfReset } = useMutation({
        mutationKey: ["client"],
        mutationFn: (cpf: string) => clientService.findByCpf(cpf),
        onSuccess: (data: ClientResponse) => {
            queryClient.invalidateQueries({ queryKey: ["client"] })
            form.setValue("clientId", data.id)
            setClientName(data ? data.firstName + " " + data.lastName : "")
        },
        onError: (err : AxiosError<BackendError>) => {
            toast.error("Erro ao buscar cpf: " + err.response?.data.detail)
        }
    })

    const handleCpfChange = (value: string) => {
        setCpfValue(value)
        setClientName("")
        form.resetField("clientId")
        cpfReset()
    }

    const handleCpfSearch = () => {
        if (cpfValue) {
            cpfFindMutation(cpfValue)
        }
    }

    const handleClose = () => {
        setClientName("")
        setCpfValue("")
        cpfReset()
        form.reset()
        setOpen(false)
    }

    const { mutate: submitStay, isPending: stayPending } = useMutation({
        mutationFn: (data: StayRequest) => stayService.newStay(data),
        onSuccess: () => {
            handleClose()
            toast.success("Hospedagem registrada com sucesso")
            queryClient.invalidateQueries({ queryKey: ['rooms'] })
        },
        onError: (error: AxiosError<BackendError[] | BackendError>) => {
            const data = error.response?.data
            const detail = Array.isArray(data) ? data[0]?.detail : data?.detail

            toast.error("Falha ao registrar hospedagem: " + detail )
        }
    })

    const subtmitStay = (data: StayRequest) => {
        submitStay(data)
    }

    return {
        cpfValue, handleCpfChange, clientName, cpfPending,
        handleClose, handleCpfSearch, form, subtmitStay, stayPending
    }


} 