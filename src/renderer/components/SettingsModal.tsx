import { AppSettings } from '@shared/types'

interface SettingsModalProps {
  settings: AppSettings
  onUpdate: (settings: Partial<AppSettings>) => void
  onClose: () => void
}

export default function SettingsModal({ settings, onUpdate, onClose }: SettingsModalProps) {
  const handleExport = async (format: 'json' | 'markdown') => {
    await window.electronAPI.exportData(format)
  }

  const handleImport = async () => {
    await window.electronAPI.importData()
    window.location.reload()
  }

  return (
    <div className="settings-modal" onClick={onClose}>
      <div className="settings-content" onClick={e => e.stopPropagation()}>
        <h2 className="settings-title">设置</h2>

        <div className="settings-item">
          <span className="settings-label">主题</span>
          <div className="settings-options">
            <button
              className={`settings-option ${settings.theme === 'light' ? 'active' : ''}`}
              onClick={() => onUpdate({ theme: 'light' })}
            >
              ☀️ 浅色
            </button>
            <button
              className={`settings-option ${settings.theme === 'dark' ? 'active' : ''}`}
              onClick={() => onUpdate({ theme: 'dark' })}
            >
              🌙 深色
            </button>
          </div>
        </div>

        <div className="settings-item">
          <span className="settings-label">字体大小</span>
          <div className="settings-options">
            <button
              className={`settings-option ${settings.fontSize === 'small' ? 'active' : ''}`}
              onClick={() => onUpdate({ fontSize: 'small' })}
            >
              小
            </button>
            <button
              className={`settings-option ${settings.fontSize === 'medium' ? 'active' : ''}`}
              onClick={() => onUpdate({ fontSize: 'medium' })}
            >
              中
            </button>
            <button
              className={`settings-option ${settings.fontSize === 'large' ? 'active' : ''}`}
              onClick={() => onUpdate({ fontSize: 'large' })}
            >
              大
            </button>
          </div>
        </div>

        <div className="settings-item">
          <span className="settings-label">便签显示</span>
          <div className="settings-options">
            <button
              className={`settings-option ${settings.viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => onUpdate({ viewMode: 'grid' })}
            >
              🔲 网格
            </button>
            <button
              className={`settings-option ${settings.viewMode === 'list' ? 'active' : ''}`}
              onClick={() => onUpdate({ viewMode: 'list' })}
            >
              📋 列表
            </button>
          </div>
        </div>

        <div className="settings-item">
          <span className="settings-label">导出数据</span>
          <div className="settings-options">
            <button className="settings-option" onClick={() => handleExport('json')}>
              JSON
            </button>
            <button className="settings-option" onClick={() => handleExport('markdown')}>
              Markdown
            </button>
          </div>
        </div>

        <div className="settings-item">
          <span className="settings-label">导入数据</span>
          <button className="settings-option" onClick={handleImport}>
            📂 从文件导入
          </button>
        </div>

        <div className="settings-item">
          <span className="settings-label">悬浮窗</span>
          <button className="settings-option" onClick={() => window.electronAPI.openFloatWindow()}>
            🪟 打开悬浮窗
          </button>
        </div>

        <div style={{ marginTop: 20, textAlign: 'center' }}>
          <button className="editor-btn primary" onClick={onClose}>
            关闭
          </button>
        </div>
      </div>
    </div>
  )
}
