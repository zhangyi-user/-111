import { Note } from '@shared/types'

interface NotesListProps {
  notes: Note[]
  viewMode: 'grid' | 'list'
  selectedNote: Note | null
  onSelectNote: (note: Note) => void
  onCreateNote: () => void
  onTogglePin: (note: Note) => void
  searchQuery?: string
}

function HighlightText({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>
  
  const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'))
  
  return (
    <>
      {parts.map((part, i) => 
        part.toLowerCase() === query.toLowerCase() ? (
          <span key={i} className="search-highlight">{part}</span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  )
}

export default function NotesList({
  notes,
  viewMode,
  selectedNote,
  onSelectNote,
  onCreateNote,
  onTogglePin,
  searchQuery = ''
}: NotesListProps) {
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
              <div className="note-title">
                {searchQuery ? (
                  <HighlightText text={note.title || '无标题'} query={searchQuery} />
                ) : (
                  note.title || '无标题'
                )}
              </div>
              <button
                className={`pin-btn ${note.isPinned ? 'active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation()
                  onTogglePin(note)
                }}
                title={note.isPinned ? '取消置顶' : '置顶'}
              >
                📌
              </button>
            </div>
            <div className="note-content">
              {searchQuery ? (
                <HighlightText text={note.content || '暂无内容'} query={searchQuery} />
              ) : (
                note.content || '暂无内容'
              )}
            </div>
            <div className="note-date">
              {new Date(note.updatedAt).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
