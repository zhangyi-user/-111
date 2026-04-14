import { NoteColor } from '@shared/types'

interface SidebarProps {
  activeCount: number
  trashCount: number
  filterColor: NoteColor | null
  onFilterColor: (color: NoteColor | null) => void
  onShowTrash: () => void
  onShowTrashView: () => void
  onShowSettings: () => void
  colorStats: Record<NoteColor, number>
}

const colors: NoteColor[] = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'gray']

export default function Sidebar({
  activeCount,
  trashCount,
  filterColor,
  onFilterColor,
  onShowTrash,
  onShowTrashView,
  onShowSettings,
  colorStats
}: SidebarProps) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1 className="sidebar-title">📝 桌面便签</h1>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">我的便签</div>
        <ul className="stats-list">
          <li className="stats-item" onClick={onShowTrash}>
            <span>全部便签</span>
            <span>{activeCount}</span>
          </li>
          <li className="stats-item" onClick={onShowTrashView}>
            <span>🗑️ 回收站</span>
            <span>{trashCount}</span>
          </li>
        </ul>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">按颜色筛选</div>
        <div className="color-filters">
          <button
            className={`color-btn ${filterColor === null ? 'active' : ''}`}
            onClick={() => onFilterColor(null)}
            title="全部"
            style={{ background: 'linear-gradient(135deg, red, orange, yellow, green, blue, purple, gray)' }}
          />
          {colors.map(color => (
            <button
              key={color}
              className={`color-btn ${color} ${filterColor === color ? 'active' : ''}`}
              onClick={() => onFilterColor(color)}
              title={`${color} (${colorStats[color]})`}
            />
          ))}
        </div>
      </div>

      <div className="sidebar-footer">
        <button className="toolbar-btn" onClick={onShowSettings} style={{ width: '100%' }}>
          ⚙️ 设置
        </button>
      </div>
    </div>
  )
}
