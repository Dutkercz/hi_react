import * as React from "react"
import { useIsMobile } from "./useMobile"

export const useChartRange = <T extends { date: string }>(chartData: T[]) => {
  const isMobile = useIsMobile()
  const [timeRange, setTimeRange] = React.useState("90d")

  React.useEffect(() => {
    const setRange = () => {
      if (isMobile) {
        setTimeRange("7d")
      }
    }
    setRange()
  }, [isMobile])

  const filteredData = chartData.filter((item) => {
    const date = new Date(item.date)
    const referenceDate = new Date("2024-06-30")

    let daysToSubtract = 90

    if (timeRange === "30d") {
      daysToSubtract = 30
    } else if (timeRange === "7d") {
      daysToSubtract = 7
    }
    const startDate = new Date(referenceDate)
    startDate.setDate(startDate.getDate() - daysToSubtract)
    return date >= startDate
  })

  return { timeRange, setTimeRange, filteredData }
}
