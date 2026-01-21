import { Fragment, useEffect, useRef, useState } from "react"
import Chart from "chart.js/auto"
import data from "../utils/data.js"

const METRICS = [
  { key: "revenue", label: "Выручка, руб" },
  { key: "cash", label: "Наличные" },
  { key: "non_cash", label: "Безналичный расчет" },
  { key: "credit_cards", label: "Кредитные карты" },
  { key: "average_check", label: "Средний чек, руб" },
  { key: "average_guest", label: "Средний гость, руб" },
  { key: "removed_after_payment", label: "Удаления из чека (после оплаты), руб" },
  { key: "removed_before_payment", label: "Удаления из чека (до оплаты), руб" },
  { key: "check_count", label: "Количество чеков" },
  { key: "guest_count", label: "Количество гостей" },
]

function getPercentChange(today, yesterday) {
  if (!Number.isFinite(today) || !Number.isFinite(yesterday) || yesterday === 0) {
    return 0
  }
  return ((today - yesterday) / yesterday) * 100
}

function formatNumber(value) {
  if (!Number.isFinite(value)) {
    return ""
  }
  return new Intl.NumberFormat("ru-RU").format(value)
}

export default function Table() {
  const [activeKey, setActiveKey] = useState(null)
  const chartRef = useRef(null)
  const chartInstanceRef = useRef(null)

  useEffect(() => {
    if (!activeKey || !chartRef.current) {
      return
    }

    const metric = METRICS.find((item) => item.key === activeKey)
    const values = data[activeKey] ?? []
    const labels = values.map((_, index) => `День ${index + 1}`)

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy()
    }

    chartInstanceRef.current = new Chart(chartRef.current, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: metric?.label ?? "",
            data: values,
            borderColor: "#2f8018",
            backgroundColor: "rgba(59, 130, 246, 0.2)",
            tension: 0.3,
            fill: false,
            pointRadius: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
          },
          y: {
            ticks: {
              precision: 0,
            },
          },
        },
      },
    })

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy()
        chartInstanceRef.current = null
      }
    }
  }, [activeKey])

  return (
    <table className="w-full table-auto">
      <thead>
        <tr>
          <th className="text-center">Показатель</th>
          <th className="text-center bg-[#edf8ff]!">Текущий день</th>
          <th className="text-center">Вчера</th>
          <th className="text-center">Этот день недели</th>
        </tr>
      </thead>
      <tbody>
        {METRICS.map(({ key, label }) => {
          const values = data[key] ?? []
          const current = values[values.length - 1]
          const yesterday = values[values.length - 2]
          const weekDay = values[0]
          const change = getPercentChange(current, yesterday)
          const isPositive = change >= 0
          const changeBgClass = isPositive ? "bg-[#ecf7e7]!" : "bg-[#fee6e5]!"
          const changeTextClass = isPositive ? "text-[#2f8018]" : "text-[#fe0019]"
          const changePrefix = isPositive ? "+" : "-"
          const changeText = `${changePrefix}${Math.abs(change).toFixed(2)}%`

          return (
            <Fragment key={key}>
              <tr
                className="cursor-pointer"
                onClick={() => setActiveKey((prev) => (prev === key ? null : key))}
              >
                <td>{label}</td>
                <td className="bg-[#edf8ff]! text-center">{formatNumber(current)}</td>
                <td className={`${changeBgClass} flex items-center justify-between`}>
                  {formatNumber(yesterday)}{" "}
                  <span className={changeTextClass}>{changeText}</span>
                </td>
                <td className="text-end">{formatNumber(weekDay)}</td>
              </tr>
              {activeKey === key ? (
                <tr>
                  <td colSpan={4} className="py-4">
                    <div className="h-40 w-full">
                      <canvas ref={chartRef} />
                    </div>
                  </td>
                </tr>
              ) : null}
            </Fragment>
          )
        })}
      </tbody>
    </table>
  )
}