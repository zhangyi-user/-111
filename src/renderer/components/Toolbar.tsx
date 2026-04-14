import { NoteColor } from '@shared/types'

interface ToolbarProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  sortBy: 'createdAt' | 'updatedAt'
  sortOrder: 'asc' | 'desc'
  onSortChange: (sortBy: 'createdAt' | 'updatedAt', sortOrder: 'asc' | 'desc') => void
  viewMode: 'grid' | 'list'
  onViewModeChange: (viewMode: 'grid' | 'list') => void
  showTrash: boolean
  onRestore: (id: string) => void
  onDelete: (id: string) => void
}

export default function Toolbar({
  searchQuery,
  onSearchChange,
  sortBy,
  sortOrder,
  onSortChange,
  viewMode,
  onViewModeChange,
  showTrash,
  onRestore,
  onDelete
}: ToolbarProps) {
  return (
    <div className="toolbar">
      <input
        type="text"
        className="search-input"
        placeholder="搜索便签..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      
      {!showTrash && (
        <>
          <select
            className="toolbar-select"
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split('-') as ['createdAt' | 'updatedAt', 'asc' | 'desc']
              onSortChange(sortBy, sortOrder)
            }}
          >
            <option value="updatedAt-desc">最近修改 ↓</option>
            <option value="updatedAt-asc">最早修改 ↑</option>
            <option value="createdAt-desc">最新创建 ↓</option>
            <option value="createdAt-asc">最早创建 ↑</option>
          </select>
          
          <button
            className="toolbar-btn"
            onClick={() => onViewModeChange(viewMode === 'grid' ? 'list' : 'grid')}
          >
            {viewMode === 'grid' ? '📋 列表' : '🔲 网格'}
          </button>
        </>
      )}
      
      {showTrash && (
        <button
          className="toolbar-btn"
          onClick={async () => {
            if (confirm('确定要清空回收站吗？此操作不可恢复！')) {
              const notes = await window.electronAPI.getNotes()
              notes.filter((n: any) => n.isDeleted).forEach((n: any) => onDelete(n.id))
            }
          }}
        >
          🗑️ 清空回收站
        </button>
      )}
    </div>
  )
}
