import { Note } from '@shared/types'

interface NotesListProps {
  notes: Note[]
  viewMode: 'grid' | 'list'
  selectedNote: Note | null
  onSelectNote: (note: Note) => void
  onCreateNote: () => void
  onTogglePin: (note: Note) => void
  searchQuery: string
}

export default function NotesList({
  notes,
  viewMode,
  selectedNote,
  onSelectNote,
  onCreateNote,
  onTogglePin,
  searchQuery
}: NotesListProps) {

  const highlightText = (text: string, query: string) => {
    if (!query || !text) return <>{text}</>
    const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const regex = new RegExp(`(${escapedQuery})`, 'gi')
    const parts = text.split(regex)
    return (
      <>
        {parts.map((part, index) =>
          part.toLowerCase() === query.toLowerCase()
            ? <mark key={index} className="highlight">{part}</mark>
            : part
        )}
      </>
    )
  }

  if (notes.length === 0) {
    return (
      <div className="notes-container">
        <div className="empty-state">
          <div className="empty-state-icon">📝</div>
          <div className="empty-state-text">暂无便签，点击下方按钮创建</div>
        </div>
      </div>
    )
  }

  return (
    <div className="notes-container">
      <div className={viewMode === 'grid' ? 'notes-grid' : 'notes-list'}>
        {notes.map(note => (
          <div
            key={note.id}
            className={`note-card ${note.color} ${note.isPinned ? 'pinned' : ''} ${selectedNote?.id === note.id ? 'selected' : ''}`}
            onClick={() => onSelectNote(note)}
          >
            <div className="note-card-header">
              <div className="note-title">{highlightText(note.title || '无标题', searchQuery)}</div>
              <button
                className="pin-btn"
                onClick={(e) => {
                  e.stopPropagation()
                  onTogglePin(note)
                }}
                title={note.isPinned ? '取消置顶' : '置顶'}
              >
                📌
              </button>
            </div>
            <div className="note-content">{highlightText(note.content || '暂无内容', searchQuery)}</div>
            <div className="note-date">
              {new Date(note.updatedAt).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
