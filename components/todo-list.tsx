"use client"

import { useState } from "react"
import { Plus, X, GripVertical, Sparkles, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import type { Todo } from "@/types/todo"

interface TodoListProps {
  selectedDate: Date
  todos: Todo[]
  onAddTodo: (todo: Omit<Todo, "id" | "order">) => void
  onToggleTodo: (id: string) => void
  onDeleteTodo: (id: string) => void
  onUpdatePriority: (id: string, priority: 1 | 2 | 3) => void
  onReorderTodos: (date: string, orderedIds: string[]) => void
  onUpdateTodoDetails: (
    id: string,
    details: { text?: string; time?: string; place?: string }
  ) => void
}

export function TodoList({
  selectedDate,
  todos,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  onUpdatePriority,
  onReorderTodos,
  onUpdateTodoDetails,
}: TodoListProps) {
  const [newTodoText, setNewTodoText] = useState("")
  const [newTodoPriority, setNewTodoPriority] = useState<1 | 2 | 3>(2)
  const [draggingTodoId, setDraggingTodoId] = useState<string | null>(null)
  const [expandedTodoId, setExpandedTodoId] = useState<string | null>(null)
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null)
  const [editingText, setEditingText] = useState("")
  // 시간/장소는 로컬 state로 관리 후 blur 시에만 저장
  const [localTime, setLocalTime] = useState<Record<string, string>>({})
  const [localPlace, setLocalPlace] = useState<Record<string, string>>({})

  const formatDateKey = (date: Date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
  }

  const formatDisplayDate = (date: Date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const selected = new Date(date)
    selected.setHours(0, 0, 0, 0)

    const isToday = today.getTime() === selected.getTime()
    const weekDays = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"]

    return {
      date: `${date.getMonth() + 1}월 ${date.getDate()}일`,
      day: weekDays[date.getDay()],
      isToday,
    }
  }

  const dateDisplay = formatDisplayDate(selectedDate)
  const dateKey = formatDateKey(selectedDate)
  const filteredTodos = todos
    .filter((todo) => todo.date === dateKey)
    .sort((a, b) => a.order - b.order)

  const handleAddTodo = () => {
    if (newTodoText.trim()) {
      onAddTodo({
        text: newTodoText.trim(),
        completed: false,
        priority: newTodoPriority,
        date: dateKey,
      })
      setNewTodoText("")
      setNewTodoPriority(2)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleAddTodo()
    }
  }

  const handleDragStart = (todoId: string) => {
    setDraggingTodoId(todoId)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = (targetTodoId: string) => {
    if (!draggingTodoId || draggingTodoId === targetTodoId) return

    const currentOrder = filteredTodos.map((todo) => todo.id)
    const draggingIndex = currentOrder.indexOf(draggingTodoId)
    const targetIndex = currentOrder.indexOf(targetTodoId)
    if (draggingIndex === -1 || targetIndex === -1) return

    const nextOrder = [...currentOrder]
    nextOrder.splice(draggingIndex, 1)
    nextOrder.splice(targetIndex, 0, draggingTodoId)
    onReorderTodos(dateKey, nextOrder)
    setDraggingTodoId(null)
  }

  const handleDragEnd = () => {
    setDraggingTodoId(null)
  }

  const handleStartEdit = (todo: Todo) => {
    setEditingTodoId(todo.id)
    setEditingText(todo.text)
  }

  const handleSaveEdit = (todoId: string) => {
    const nextText = editingText.trim()
    if (!nextText) return
    onUpdateTodoDetails(todoId, { text: nextText })
    setEditingTodoId(null)
    setEditingText("")
  }

  const handleCancelEdit = () => {
    setEditingTodoId(null)
    setEditingText("")
  }

  const priorityLabels = {
    1: { label: "높음", color: "bg-red-100 text-red-600 border-red-200" },
    2: { label: "중간", color: "bg-yellow-100 text-yellow-600 border-yellow-200" },
    3: { label: "낮음", color: "bg-green-100 text-green-600 border-green-200" },
  }
  const priorityOptionStyles = {
    1: { backgroundColor: "#fee2e2", color: "#b91c1c" },
    2: { backgroundColor: "#fef9c3", color: "#a16207" },
    3: { backgroundColor: "#dcfce7", color: "#166534" },
  } as const

  const completedCount = filteredTodos.filter((t) => t.completed).length
  const totalCount = filteredTodos.length
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <div className="bg-card rounded-2xl shadow-sm p-4 md:p-6 h-full flex flex-col">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          {dateDisplay.isToday && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-primary/10 text-primary text-xs font-medium rounded-full">
              <Sparkles className="h-3 w-3" />
              오늘
            </span>
          )}
        </div>
        <div className="flex items-end justify-between gap-3">
          <h2 className="cute-heading-font text-xl md:text-2xl font-bold text-foreground">
            {dateDisplay.date}
          </h2>
          <p className="cute-heading-font text-xl md:text-2xl font-bold text-primary">
            {dateDisplay.day}
          </p>
        </div>
        <p className="mt-1 text-xs md:text-sm text-muted-foreground">
          {completedCount} / {totalCount}
        </p>
        {totalCount > 0 && (
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300 rounded-full"
                style={{ width: `${(completedCount / totalCount) * 100}%` }}
              />
            </div>
            <span className="text-xs text-muted-foreground">
              {completionRate}%
            </span>
          </div>
        )}
      </div>

      <div className="flex gap-2 mb-4">
        <Input
          placeholder="할 일을 입력하세요"
          value={newTodoText}
          onChange={(e) => setNewTodoText(e.target.value)}
          onKeyDown={handleKeyPress}
          className="flex-1 bg-background border-border"
        />
        <select
          value={newTodoPriority}
          onChange={(e) => setNewTodoPriority(Number(e.target.value) as 1 | 2 | 3)}
          className={cn(
            "px-2 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-ring",
            priorityLabels[newTodoPriority].color
          )}
        >
          <option value={1} style={priorityOptionStyles[1]}>높음</option>
          <option value={2} style={priorityOptionStyles[2]}>중간</option>
          <option value={3} style={priorityOptionStyles[3]}>낮음</option>
        </select>
        <Button
          onClick={handleAddTodo}
          size="icon"
          className="bg-primary hover:bg-primary/90 text-primary-foreground shrink-0"
        >
          <Plus className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
        {filteredTodos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
            <div className="w-16 h-16 mb-4 rounded-full bg-muted flex items-center justify-center">
              <span className="text-2xl">✨</span>
            </div>
            <p className="text-sm">할 일이 없어요</p>
            <p className="text-xs mt-1">새로운 할 일을 추가해보세요</p>
          </div>
        ) : (
          filteredTodos.map((todo, index) => (
            <div
              key={todo.id}
              draggable
              onDragStart={() => handleDragStart(todo.id)}
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(todo.id)}
              onDragEnd={handleDragEnd}
              className={cn(
                "group flex items-center gap-3 p-3 rounded-xl border transition-all duration-200",
                todo.completed
                  ? "bg-muted/50 border-transparent opacity-60"
                  : "bg-background border-border hover:border-primary/30 hover:shadow-sm",
                index === 0 && !todo.completed && "border-primary/30 bg-primary/5",
                draggingTodoId === todo.id && "opacity-40"
              )}
            >
              <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab active:cursor-grabbing shrink-0" />
              <button
                onClick={() => onToggleTodo(todo.id)}
                className={cn(
                  "shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                  todo.completed
                    ? "bg-primary border-primary"
                    : "border-muted-foreground/40 hover:border-primary"
                )}
              >
                {todo.completed && (
                  <svg
                    className="w-3 h-3 text-primary-foreground"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </button>

              <div className="flex-1 min-w-0">
                {editingTodoId === todo.id ? (
                  <div className="space-y-1">
                    <Input
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleSaveEdit(todo.id)
                        }
                        if (e.key === "Escape") {
                          handleCancelEdit()
                        }
                      }}
                      className="h-10 text-sm bg-background w-full"
                      autoFocus
                    />
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="secondary"
                        className="h-7 px-2 text-[10px]"
                        onClick={() => handleSaveEdit(todo.id)}
                      >
                        저장
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-[10px]"
                        onClick={handleCancelEdit}
                      >
                        취소
                      </Button>
                    </div>
                  </div>
                ) : (
                  <p
                    onClick={() =>
                      setExpandedTodoId((prev) => (prev === todo.id ? null : todo.id))
                    }
                    className={cn(
                      "text-xs md:text-sm transition-all cursor-pointer",
                      todo.completed
                        ? "line-through text-muted-foreground"
                        : "text-foreground"
                    )}
                  >
                    {todo.text}
                  </p>
                )}
                {expandedTodoId === todo.id && (
                  <div
                    className="mt-2 flex flex-col gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Input
                      type="time"
                      value={localTime[todo.id] ?? todo.time ?? ""}
                      onChange={(e) =>
                        setLocalTime((prev) => ({ ...prev, [todo.id]: e.target.value }))
                      }
                      onBlur={() => {
                        const val = localTime[todo.id]
                        if (val !== undefined) {
                          onUpdateTodoDetails(todo.id, { time: val })
                        }
                      }}
                      className="h-8 text-xs bg-background"
                    />
                    <Input
                      placeholder="장소"
                      value={localPlace[todo.id] ?? todo.place ?? ""}
                      onChange={(e) =>
                        setLocalPlace((prev) => ({ ...prev, [todo.id]: e.target.value }))
                      }
                      onBlur={() => {
                        const val = localPlace[todo.id]
                        if (val !== undefined) {
                          onUpdateTodoDetails(todo.id, { place: val })
                        }
                      }}
                      className="h-8 text-xs bg-background"
                    />
                  </div>
                )}
              </div>

              {editingTodoId !== todo.id && (
                <div className="flex items-center gap-2">
                  <select
                    value={todo.priority}
                    onChange={(e) =>
                      onUpdatePriority(todo.id, Number(e.target.value) as 1 | 2 | 3)
                    }
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] md:text-xs font-medium border transition-colors bg-transparent cursor-pointer",
                      priorityLabels[todo.priority].color
                    )}
                  >
                    <option value={1} style={priorityOptionStyles[1]}>높음</option>
                    <option value={2} style={priorityOptionStyles[2]}>중간</option>
                    <option value={3} style={priorityOptionStyles[3]}>낮음</option>
                  </select>

                  <div className="flex flex-col items-center gap-1">
                    <button
                      onClick={() => handleStartEdit(todo)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDeleteTodo(todo.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
