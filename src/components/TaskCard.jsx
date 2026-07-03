import React, { useState } from 'react'

export default function TaskCard({ task, column, onDelete, onMove, onUpdate }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState(task.text)
  const [description, setDescription] = useState(task.description || '')
  const [priority, setPriority] = useState(task.priority || 'Medium')

  function save() {
    const trimmed = text.trim()
    if (!trimmed) return
    onUpdate(task.id, { text: trimmed, priority, description: description.trim() })
    setEditing(false)
  }

  return (
    <div draggable onDragStart={e => e.dataTransfer.setData('text/plain', `${column}:${task.id}`)} className={`card ${priority.toLowerCase()}`}>
      <div className="drag-handle" title="Drag">☰</div>

      {editing ? (
        <div className="editor">
          <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && save()} />
          <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="Description" />
          <select value={priority} onChange={e => setPriority(e.target.value)}>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <div className="editor-actions">
            <button onClick={save}>Save</button>
            <button onClick={() => { setText(task.text); setPriority(task.priority); setDescription(task.description || ''); setEditing(false) }}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="view" onDoubleClick={() => setEditing(true)}>
          <div style={{display:'flex',alignItems:'center',gap:12}}>
            <div>
              <div className="text">{task.text}</div>
              {task.description ? <div className="task-description">{task.description}</div> : null}
            </div>
            <div>
              <span className={`priority-pill priority-${(task.priority || priority).toLowerCase()}`}>{(task.priority || priority)}</span>
            </div>
          </div>
          {task.history && task.history.length > 0 ? (
            <div className="activity">
              <div className="activity-title">Activity</div>
              <ul>
                {task.history.slice(-4).reverse().map((event, idx) => (
                  <li key={idx}>
                    <span>{new Date(event.time).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                    <strong>{event.text}</strong>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      )}

      <div className="actions">
        <button onClick={() => onMove(task.id, 'left')}>◀</button>
        <button onClick={() => onMove(task.id, 'right')}>▶</button>
        <button className="del" onClick={() => onDelete(task.id)}>✕</button>
      </div>
    </div>
  )
}
