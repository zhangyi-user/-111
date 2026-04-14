import { Note } from '@shared/types'

interface NotesListProps {
  notes: Note[]
  viewMode: 'grid' | 'list'
  selectedNote: Note | null
  onSelectNote: (note: Note) => void
  onCreateNote: () => void
}

export default function NotesList({
  notes,
  viewMode,
  selectedNote,
  onSelectNote,
  onCreateNote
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
              <div className="note-title">{note.title || '无标题'}</div>
            </div>
            <div className="note-content">{note.content || '暂无内容'}</div>
            <div className="note-date">
              {new Date(note.updatedAt).toLocaleString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
