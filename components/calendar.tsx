"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Todo } from "@/types/todo"

interface CalendarProps {
  currentDate: Date
  selectedDate: Date
  onDateSelect: (date: Date) => void
  onMonthChange: (date: Date) => void
  todos: Todo[]
}

export function Calendar({
  currentDate,
  selectedDate,
  onDateSelect,
  onMonthChange,
  todos,
}: CalendarProps) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const firstDayOfMonth = new Date(year, month, 1)
  const lastDayOfMonth = new Date(year, month + 1, 0)
  const startDay = firstDayOfMonth.getDay()
  const daysInMonth = lastDayOfMonth.getDate()

  const prevMonth = () => {
    onMonthChange(new Date(year, month - 1, 1))
  }

  const nextMonth = () => {
    onMonthChange(new Date(year, month + 1, 1))
  }

  const goToToday = () => {
    const todayDate = new Date()
    onMonthChange(new Date(todayDate.getFullYear(), todayDate.getMonth(), 1))
    onDateSelect(todayDate)
  }

  const formatDateKey = (date: Date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
  }

  const getTodosForDate = (date: Date) => {
    const dateKey = formatDateKey(date)
    return todos
      .filter((todo) => todo.date === dateKey)
      .sort((a, b) => a.priority - b.priority)
  }

  const getMostImportantTodo = (date: Date) => {
    const dateTodos = getTodosForDate(date)
    const incompleteTodos = dateTodos.filter((t) => !t.completed)
    if (incompleteTodos.length > 0) {
      return incompleteTodos[0]
    }
    return dateTodos.length > 0 ? dateTodos[0] : null
  }

  const isToday = (day: number) => {
    const date = new Date(year, month, day)
    date.setHours(0, 0, 0, 0)
    return date.getTime() === today.getTime()
  }

  const isSelected = (day: number) => {
    const date = new Date(year, month, day)
    return (
      date.getDate() === selectedDate.getDate() &&
      date.getMonth() === selectedDate.getMonth() &&
      date.getFullYear() === selectedDate.getFullYear()
    )
  }

  const weekDays = ["일", "월", "화", "수", "목", "금", "토"]
  const monthNames = [
    "1월", "2월", "3월", "4월", "5월", "6월",
    "7월", "8월", "9월", "10월", "11월", "12월"
  ]

  const days = []
  for (let i = 0; i < startDay; i++) {
    days.push(<div key={`empty-${i}`} className="p-1 md:p-2" />)
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day)
    const mostImportantTodo = getMostImportantTodo(date)
    const todosForDay = getTodosForDate(date)
    const hasIncompleteTodos = todosForDay.some((t) => !t.completed)
    const isTodayDate = isToday(day)
    const isSelectedDate = isSelected(day)

    days.push(
      <button
        key={day}
        onClick={() => onDateSelect(date)}
        className={cn(
          "relative p-1 md:p-2 rounded-xl transition-all duration-200 min-h-[70px] md:min-h-[100px] flex flex-col items-start text-left hover:bg-card/80 border border-transparent",
          isTodayDate && "min-h-[85px] md:min-h-[120px] bg-primary/5 border-primary/20 shadow-sm",
          isSelectedDate && "bg-card border-primary scale-[1.1] md:scale-[1.12] -translate-y-0.5 z-10 ring-2 ring-primary/30 shadow-[0_10px_30px_rgba(59,130,246,0.25)]",
          !isTodayDate && !isSelectedDate && "hover:border-border"
        )}
      >
        <span
          className={cn(
            "text-sm md:text-base font-medium rounded-full w-7 h-7 md:w-8 md:h-8 flex items-center justify-center transition-colors",
            isTodayDate && "bg-primary text-primary-foreground",
            isSelectedDate && !isTodayDate && "bg-secondary text-secondary-foreground"
          )}
        >
          {day}
        </span>
        {mostImportantTodo && (
          <div className="mt-1 w-full">
            <p
              className={cn(
                "text-[10px] md:text-xs line-clamp-2 leading-tight",
                mostImportantTodo.completed
                  ? "text-muted-foreground line-through opacity-50"
                  : "text-foreground"
              )}
            >
              {mostImportantTodo.text}
            </p>
          </div>
        )}
        {hasIncompleteTodos && todosForDay.filter(t => !t.completed).length > 1 && (
          <span className="absolute bottom-1 right-1 text-[10px] text-muted-foreground">
            +{todosForDay.filter(t => !t.completed).length - 1}
          </span>
        )}
      </button>
    )
  }

  return (
    <div className="bg-card rounded-2xl shadow-sm p-4 md:p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <h2 className="cute-heading-font text-2xl md:text-3xl font-bold text-primary tracking-tight">
            {year}년 {monthNames[month]}
          </h2>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={goToToday}
            className="text-xs md:text-sm text-primary hover:text-primary hover:bg-primary/10"
          >
            오늘
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={prevMonth}
            className="h-8 w-8 md:h-9 md:w-9 text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={nextMonth}
            className="h-8 w-8 md:h-9 md:w-9 text-muted-foreground hover:text-foreground hover:bg-muted"
          >
            <ChevronRight className="h-4 w-4 md:h-5 md:w-5" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((day, index) => (
          <div
            key={day}
            className={cn(
              "text-center text-xs md:text-sm font-medium py-2",
              index === 0 && "text-red-400",
              index === 6 && "text-blue-400",
              index !== 0 && index !== 6 && "text-muted-foreground"
            )}
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">{days}</div>
    </div>
  )
}
