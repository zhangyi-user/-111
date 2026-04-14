import { Note } from '@shared/types'

interface TrashViewProps {
  notes: Note[]
  onRestore: (id: string) => void
  onPermanentDelete: (id: string) => void
}

export default function TrashView({ notes, onRestore, onPermanentDelete }: TrashViewProps) {
  if (notes.length === 0) {
    return (
      <div className="notes-container trash-view">
        <div className="empty-state">
          <div className="empty-state-icon">🗑️</div>
          <div className="empty-state-text">回收站是空的</div>
        </div>
      </div>
    )
  }

  return (
    <div className="notes-container trash-view">
      <div className="notes-list">
        {notes.map(note => (
          <div key={note.id} className={`note-card ${note.color}`}>
            <div className="note-card-header">
              <div className="note-title">{note.title || '无标题'}</div>
            </div>
            <div className="note-content">{note.content || '暂无内容'}</div>
            <div className="note-date">
              删除于: {new Date(note.updatedAt).toLocaleString()}
            </div>
            <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
              <button
                className="editor-btn primary"
                onClick={(e) => {
                  e.stopPropagation()
                  onRestore(note.id)
                }}
              >
                恢复
              </button>
              <button
                className="editor-btn danger"
                onClick={(e) => {
                  e.stopPropagation()
                  if (confirm('确定要永久删除这条便签吗？此操作不可恢复！')) {
                    onPermanentDelete(note.id)
                  }
                }}
              >
                永久删除
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
