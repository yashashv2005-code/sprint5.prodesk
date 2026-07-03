import React, { useEffect, useState } from 'react'
import Column from './components/Column'

const STORAGE_KEY = 'kanbanData_v1'

export default function App() {
  const [board, setBoard] = useState({ todo: [], inprogress: [], done: [] })
  const [text, setText] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [filter, setFilter] = useState('')

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      try {
        setBoard(JSON.parse(raw))
      } catch (e) {
        console.warn('Failed to parse localStorage, resetting')
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(board))
  }, [board])

  function addTask(e) {
    e && e.preventDefault()
    if (!text.trim()) return
    const now = new Date().toISOString()
    const task = {
      id: Date.now(),
      text: text.trim(),
      description: description.trim(),
      priority,
      createdAt: now,
      history: [{ time: now, text: 'Task created' }]
    }
    setBoard(prev => ({ ...prev, todo: [task, ...prev.todo] }))
    setText('')
    setDescription('')
    setPriority('Medium')
  }

  function deleteTask(id) {
    setBoard(prev => {
      const map = {}
      for (const k of Object.keys(prev)) {
        map[k] = prev[k].filter(t => t.id !== id)
      }
      return map
    })
  }

  function moveTask(id, direction) {
    setBoard(prev => {
      const cols = ['todo', 'inprogress', 'done']
      const map = { ...prev }
      let from = null
      for (const k of cols) {
        if (map[k].some(t => t.id === id)) { from = k; break }
      }
      if (!from) return prev
      const idx = cols.indexOf(from)
      const toIdx = direction === 'right' ? Math.min(cols.length - 1, idx + 1) : Math.max(0, idx - 1)
      const to = cols[toIdx]
      const task = map[from].find(t => t.id === id)
      const now = new Date().toISOString()
      map[from] = map[from].filter(t => t.id !== id)
      map[to] = [{
        ...task,
        history: [...(task.history || []), { time: now, text: `Moved from ${from} to ${to}` }]
      }, ...map[to]]
      return map
    })
  }

  function handleDrop(id, toCol) {
    const idNum = Number(id)
    setBoard(prev => {
      const cols = ['todo', 'inprogress', 'done']
      const map = { ...prev }
      let from = null
      for (const k of cols) {
        if (map[k].some(t => t.id === idNum)) { from = k; break }
      }
      if (!from || from === toCol) return prev
      const task = map[from].find(t => t.id === idNum)
      const now = new Date().toISOString()
      map[from] = map[from].filter(t => t.id !== idNum)
      map[toCol] = [{
        ...task,
        history: [...(task.history || []), { time: now, text: `Dropped from ${from} to ${toCol}` }]
      }, ...map[toCol]]
      return map
    })
  }

  function updateTask(id, updates) {
    setBoard(prev => {
      const map = {}
      for (const k of Object.keys(prev)) {
        map[k] = prev[k].map(t => {
          if (t.id !== id) return t
          const eventParts = []
          if (updates.text && updates.text !== t.text) eventParts.push('title updated')
          if (updates.priority && updates.priority !== t.priority) eventParts.push(`priority changed to ${updates.priority}`)
          if (updates.description !== undefined && updates.description !== t.description) eventParts.push('description updated')
          const history = eventParts.length ? [...(t.history || []), { time: new Date().toISOString(), text: eventParts.join(', ') }] : t.history
          return { ...t, ...updates, history }
        })
      }
      return map
    })
  }

  return (
    <div className="app">
      <header>
        <h1>Kanban Board</h1>
        <div className="controls">
          <form onSubmit={addTask} className="add-form">
            <input placeholder="New task" value={text} onChange={e => setText(e.target.value)} />
            <textarea placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} rows={1} />
            <select value={priority} onChange={e => setPriority(e.target.value)}>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
            <button type="submit">Add</button>
          </form>
          <input className="search" placeholder="Search tasks" value={filter} onChange={e => setFilter(e.target.value)} />
        </div>
      </header>

      <main className="board">
        <Column title="To Do" name="todo" tasks={board.todo} filter={filter} onDelete={deleteTask} onMove={moveTask} onUpdate={updateTask} onDrop={handleDrop} />
        <Column title="In Progress" name="inprogress" tasks={board.inprogress} filter={filter} onDelete={deleteTask} onMove={moveTask} onUpdate={updateTask} onDrop={handleDrop} />
        <Column title="Done" name="done" tasks={board.done} filter={filter} onDelete={deleteTask} onMove={moveTask} onUpdate={updateTask} onDrop={handleDrop} />
      </main>
      {/* palette legend removed - colors now applied via CSS variables */}
    </div>
  )
}
