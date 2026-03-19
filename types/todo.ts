export interface Todo {
  id: string
  text: string
  completed: boolean
  priority: 1 | 2 | 3 // 1: 높음, 2: 중간, 3: 낮음
  date: string // YYYY-MM-DD 형식
  order: number // 같은 날짜 내 정렬 순서
  time?: string // 예: 19:30
  place?: string // 예: 강남 테니스장
}
