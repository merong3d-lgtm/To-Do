"use client"

import { useState, useEffect, useRef } from "react"
import {
  collection,
  onSnapshot,
  doc,
  setDoc,
  deleteDoc,
  writeBatch,
} from "firebase/firestore"
import { db } from "@/lib/firebase"
import { Calendar } from "@/components/calendar"
import { TodoList } from "@/components/todo-list"
import type { Todo } from "@/types/todo"
import { CalendarDays } from "lucide-react"

const COLLECTION = "todos"

export default function TodoCalendarApp() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [todos, setTodos] = useState<Todo[]>([])
  const [isLoaded, setIsLoaded] = useState(false)
  const isAccentInverted = currentDate.getMonth() % 2 === 1

  // Firestore 실시간 구독
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, COLLECTION),
      (snapshot) => {
        const raw = snapshot.docs.map((d) => d.data() as Todo)

        // 날짜별로 order 정규화
        const groupedByDate = new Map<string, Todo[]>()
        for (const todo of raw) {
          const list = groupedByDate.get(todo.date) ?? []
          list.push(todo)
          groupedByDate.set(todo.date, list)
        }

        const normalized: Todo[] = []
        for (const [, list] of groupedByDate) {
          list
            .sort((a, b) => {
              const aOrder = a.order ?? Number.MAX_SAFE_INTEGER
              const bOrder = b.order ?? Number.MAX_SAFE_INTEGER
              if (aOrder !== bOrder) return aOrder - bOrder
              return a.priority - b.priority
            })
            .forEach((todo, index) => {
              normalized.push({
                id: todo.id,
                text: todo.text,
                completed: todo.completed,
                priority: todo.priority,
                date: todo.date,
                order: index,
                time: todo.time ?? "",
                place: todo.place ?? "",
              })
            })
        }

        setTodos(normalized)
        setIsLoaded(true)
      },
      (error) => {
        console.error("Firestore 구독 오류:", error)
        setIsLoaded(true)
      }
    )

    return () => unsubscribe()
  }, [])

  // Firestore에 todo 저장
  const saveTodo = async (todo: Todo) => {
    await setDoc(doc(db, COLLECTION, todo.id), todo)
  }

  // Firestore에서 todo 삭제
  const removeTodo = async (id: string) => {
    await deleteDoc(doc(db, COLLECTION, id))
  }

  const handleAddTodo = async (todoData: Omit<Todo, "id" | "order">) => {
    const nextOrder =
      todos
        .filter((t) => t.date === todoData.date)
        .reduce((max, t) => Math.max(max, t.order), -1) + 1

    const newTodo: Todo = {
      ...todoData,
      id: crypto.randomUUID(),
      order: nextOrder,
      time: "",
      place: "",
    }
    await saveTodo(newTodo)
  }

  const handleToggleTodo = async (id: string) => {
    const todo = todos.find((t) => t.id === id)
    if (!todo) return
    await saveTodo({ ...todo, completed: !todo.completed })
  }

  const handleDeleteTodo = async (id: string) => {
    await removeTodo(id)
  }

  const handleUpdatePriority = async (id: string, priority: 1 | 2 | 3) => {
    const todo = todos.find((t) => t.id === id)
    if (!todo) return
    await saveTodo({ ...todo, priority })
  }

  const handleReorderTodos = async (date: string, orderedIds: string[]) => {
    const batch = writeBatch(db)
    orderedIds.forEach((id, index) => {
      const todo = todos.find((t) => t.id === id)
      if (!todo) return
      batch.set(doc(db, COLLECTION, id), { ...todo, order: index })
    })
    await batch.commit()
  }

  const handleUpdateTodoDetails = async (
    id: string,
    details: { text?: string; time?: string; place?: string }
  ) => {
    const todo = todos.find((t) => t.id === id)
    if (!todo) return
    await saveTodo({ ...todo, ...details })
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">로딩 중...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
        {/* 헤더 */}
        <header className="mb-6 md:mb-8">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center shadow-lg ${isAccentInverted ? "bg-secondary shadow-secondary/25" : "bg-primary shadow-primary/20"}`}>
              <CalendarDays className={`h-5 w-5 md:h-6 md:w-6 ${isAccentInverted ? "text-secondary-foreground" : "text-primary-foreground"}`} />
            </div>
            <div>
              <h1 className="cute-heading-font text-xl md:text-2xl font-bold text-foreground">
                오늘 할 일
              </h1>
              <p className="text-xs md:text-sm text-muted-foreground">
                매일매일 확인하는 나의 할 일 캘린더
              </p>
            </div>
          </div>
        </header>

        {/* 메인 컨텐츠 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          {/* 캘린더 */}
          <div className="lg:col-span-2">
            <Calendar
              currentDate={currentDate}
              selectedDate={selectedDate}
              onDateSelect={setSelectedDate}
              onMonthChange={setCurrentDate}
              todos={todos}
              accentInverted={isAccentInverted}
            />
          </div>

          {/* 할 일 목록 */}
          <div className="lg:col-span-1 h-[500px] md:h-[600px]">
            <TodoList
              selectedDate={selectedDate}
              todos={todos}
              onAddTodo={handleAddTodo}
              onToggleTodo={handleToggleTodo}
              onDeleteTodo={handleDeleteTodo}
              onUpdatePriority={handleUpdatePriority}
              onReorderTodos={handleReorderTodos}
              onUpdateTodoDetails={handleUpdateTodoDetails}
              accentInverted={isAccentInverted}
            />
          </div>
        </div>

        {/* 푸터 */}
        <footer className="mt-8 text-center text-xs text-muted-foreground">
          <p>클릭하여 날짜를 선택하고, 할 일을 추가해보세요 ✨</p>
        </footer>
      </div>
    </main>
  )
}
