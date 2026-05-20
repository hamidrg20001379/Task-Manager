import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { initialTasks } from './data'
import type { Task, TaskPriority, TaskStatus } from './types'
import './App.css'

const COLUMNS: { key: TaskStatus; title: string }[] = [
  { key: 'todo', title: 'Todo' },
  { key: 'in-progress', title: 'In Progress' },
  { key: 'done', title: 'Done' },
]

const STORAGE_KEY = 'kanban-tasks'
const THEME_KEY = 'kanban-theme'

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null') ?? initialTasks)
  const [query, setQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all')
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem(THEME_KEY) as 'light' | 'dark') || 'light')
  const [isModalOpen, setModalOpen] = useState(false)
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null)

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)), [tasks])
  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme)
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const matchesQuery = [task.title, task.description, task.tags.join(' ')].join(' ').toLowerCase().includes(query.toLowerCase())
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter
    return matchesQuery && matchesPriority
  }), [tasks, query, priorityFilter])

  const handleCreateTask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const title = String(formData.get('title') || '').trim()
    const description = String(formData.get('description') || '').trim()
    const status = String(formData.get('status') || 'todo') as TaskStatus
    const priority = String(formData.get('priority') || 'medium') as TaskPriority
    const tags = String(formData.get('tags') || '').split(',').map((v) => v.trim()).filter(Boolean)
    if (!title) return
    setTasks((prev) => [{ id: crypto.randomUUID(), title, description, status, priority, tags, createdAt: new Date().toISOString() }, ...prev])
    setModalOpen(false)
    event.currentTarget.reset()
  }

  const handleDrop = (status: TaskStatus) => {
    if (!draggedTaskId) return
    setTasks((prev) => prev.map((task) => (task.id === draggedTaskId ? { ...task, status } : task)))
    setDraggedTaskId(null)
  }

  return (
    <main className="app-shell">
      <header className="header">
        <h1>Kanban Task Manager</h1>
        <div className="actions">
          <input placeholder="Search tasks" value={query} onChange={(e) => setQuery(e.target.value)} />
          <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}>
            <option value="all">All priorities</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
          </select>
          <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? '🌙' : '☀️'}</button>
          <button onClick={() => setModalOpen(true)}>+ Add task</button>
        </div>
      </header>

      <section className="board">
        {COLUMNS.map((column) => {
          const columnTasks = filteredTasks.filter((task) => task.status === column.key)
          return (
            <article key={column.key} className="column" onDragOver={(e) => e.preventDefault()} onDrop={() => handleDrop(column.key)}>
              <h2>{column.title}</h2>
              <p>{columnTasks.length} tasks</p>
              <div className="cards">
                {columnTasks.map((task) => (
                  <div key={task.id} className={`task priority-${task.priority}`} draggable onDragStart={() => setDraggedTaskId(task.id)}>
                    <h3>{task.title}</h3>
                    <p>{task.description}</p>
                    <div className="meta"><span>{task.priority}</span><span>{new Date(task.createdAt).toLocaleDateString()}</span></div>
                    <div className="tags">{task.tags.map((tag) => <em key={tag}>#{tag}</em>)}</div>
                  </div>
                ))}
                {columnTasks.length === 0 && <div className="empty">Drop tasks here</div>}
              </div>
            </article>
          )
        })}
      </section>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <form className="modal" onSubmit={handleCreateTask} onClick={(e) => e.stopPropagation()}>
            <h3>Create task</h3>
            <input name="title" required placeholder="Title" />
            <textarea name="description" placeholder="Description" rows={3} />
            <select name="status"><option value="todo">Todo</option><option value="in-progress">In Progress</option><option value="done">Done</option></select>
            <select name="priority"><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option></select>
            <input name="tags" placeholder="tags, comma-separated" />
            <button type="submit">Create task</button>
          </form>
        </div>
      )}
    </main>
  )
}

export default App
