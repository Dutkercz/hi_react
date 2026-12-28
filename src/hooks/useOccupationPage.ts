import { roomService } from "@/service/room";
import { stayService } from "@/service/stay";
import { useQuery } from "@tanstack/react-query";
import { useState, type BaseSyntheticEvent } from "react";

export const useOccupationPage = () => {
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth() + 1;
  const [selectedDate, setSelectedDate] = useState<string>(
    `${currentYear}-${String(currentMonth).padStart(2, "0")}`
  )

  const [selectedMonth, setSelectedMonth] = useState<number>(currentMonth)
  const [selectedYear, setSelectedYear] = useState<number>(currentYear)
  //define o inicio e o fim do mes
  const monthStart = new Date(selectedYear, selectedMonth - 1, 1)
  //O dia 0 no construtor de Date representa o último dia do mês anterior ao mês informado.
  const monthEnd = new Date(selectedYear, selectedMonth, 0, 23, 59, 59, 999)

  //Armazena quais dias cada quarto está ocupado. 
  // Set<number> conjunto de dias ocupados sem permitir valores duplicados. -> Map{"1", {1, 2 , 3, 4...}}
  // para verificar se o Ap 1 ta ocupado em dia x usa occupiedDaysByRoom.get("1")?.has(x)
  const occupiedDaysByRoom = new Map<string, Set<number>>()

  //Armazena o nome do hóspede por quarto e por dia.
  // Map{"1" => Map{  5 => "Cristian"}} para verifica quem está no quarto 1 no dia 5
  //clientNamesByRoomAndDay.get("1")?.get(5) -> "Cristian"
  const clientNamesByRoomAndDay = new Map<string, Map<number, string>>()

  const handleChangeDate = (e: BaseSyntheticEvent) => {
    const inputValue = e.target.value;
    setSelectedDate(inputValue);
    if (inputValue) {
      const [year, month] = inputValue.split("-").map(Number)
      setSelectedMonth(month)
      setSelectedYear(year)
    }

  }

  const { data: roomDashboard } = useQuery({
    queryKey: ["rooms"],
    queryFn: () => roomService.getAll()
  })

  const { data: monthOccupation } = useQuery({
    queryKey: ["rooms-status", selectedYear, selectedMonth],
    queryFn: () => stayService.monthlyStatusBoard(selectedYear, selectedMonth),

  })

  monthOccupation?.forEach((stay) => {
    const roomKey = String(stay.roomNumber)
    const start = new Date(stay.checkIn)


    const end = new Date(stay.checkOut)
    end.setDate(end.getDate() -1); //pinta o quarto como ocupado até o dia anterior ao checkout

    //Verifica se a estadia pertence ao mês selecionado
    if (start > monthEnd || end < monthStart) {
      return
    }

    //Limitando a estadia ao mês selecionado
    //O Math.max() escolhe a data mais recente entre início da estadia e o inicio do mes
    const iterationStart = new Date(Math.max(start.getTime(), monthStart.getTime()))
    //Math.min() escolhe  a data mais antiga entre o fim da ocupação eo fim do mês selecionado.
    const iterationEnd = new Date(Math.min(end.getTime(), monthEnd.getTime()))
    const current = new Date(iterationStart)

    current.setHours(0, 0, 0, 0)
    iterationEnd.setHours(0, 0, 0, 0)

    //Verifica se aquele quarto já existe no Map 
    //Caso não exista, adiciona o quarto com um conjunto vazio de dias.
    if (!occupiedDaysByRoom.has(roomKey)) {
      occupiedDaysByRoom.set(roomKey, new Set())
    }

    //O mesmo acontece para o armazenamento dos nomes dos hóspedes:
    if (!clientNamesByRoomAndDay.has(roomKey)) {
      clientNamesByRoomAndDay.set(roomKey, new Map())
    }

    //Enquanto a data atual for menor ou igual à data final da ocupação, o loop continuará executando.
    while (current <= iterationEnd) {
      //busca o conjunto de dias daquele quarto, extrai o dia do mês e add(): adiciona o dia ao conjunto
      occupiedDaysByRoom.get(roomKey)?.add(current.getDate())
      //aqui o mesmo que o de cima, só que adiciona o dia atrelado ao nome do cliente
      clientNamesByRoomAndDay.get(roomKey)?.set(current.getDate(), stay.clientName)

      //Avança a data em um dia para a próxima execução do while.
      current.setDate(current.getDate() + 1)
    }
  })

  //gera os dias do calendario
  //pega o total de dias, ex dezembro = 31
  const totalDias = new Date(selectedYear, selectedMonth, 0).getDate();
  //cria um array de size 31
  const days = Array.from({ length: totalDias }, (_, i) => i + 1);
  const monthLabel = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(selectedYear, selectedMonth - 1, 1));


  return {
    monthLabel, days, selectedDate, handleChangeDate, roomDashboard,
    occupiedDaysByRoom, clientNamesByRoomAndDay, selectedMonth, selectedYear
  }
}