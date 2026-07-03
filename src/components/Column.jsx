import React, { useState } from 'react'
import TaskCard from './TaskCard'

export default function Column({ title, name, tasks, filter = '', onDelete, onMove, onUpdate, onDrop }) {
  const shown = tasks.filter(t => t.text.toLowerCase().includes(filter.toLowerCase()))
  const [isOver, setIsOver] = useState(false)
  return (
    <section className={`column ${isOver ? 'drag-over' : ''}`} onDragOver={e => e.preventDefault()} onDragEnter={e => setIsOver(true)} onDragLeave={e => setIsOver(false)} onDrop={e => {
      setIsOver(false)
      const data = e.dataTransfer.getData('text/plain')
      if (!data) return
      const [fromCol, id] = data.split(':')
      if (!id) return
      onDrop && onDrop(id, name)
    }}>
      <h2>{title}</h2>
      <div className="list" data-column={name}>
        {shown.length === 0 && <div className="empty">No tasks</div>}
        {shown.map(task => (
          <TaskCard key={task.id} task={task} column={name} onDelete={onDelete} onMove={onMove} onUpdate={onUpdate} />
        ))}
      </div>
    </section>
  )
}
