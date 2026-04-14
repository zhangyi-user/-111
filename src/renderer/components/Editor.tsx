import { useState, useEffect, useCallback, useMemo } from 'react'
import { Note, NoteColor } from '@shared/types'

interface EditorProps {
  note: Note
  onSave: (note: Note) => void
  onClose: () => void
}

const colors: NoteColor[] = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'gray']

function getCharCount(text: string): number {
  return text.length
}

function getWordCount(text: string): number {
  const cleanText = text.replace(/\s/g, '')
  return cleanText.length
}

export default function Editor({ note, onSave, onClose }: EditorProps) {
  const [title, setTitle] = useState(note.title)
  const [content, setContent] = useState(note.content)
  const [color, setColor] = useState<NoteColor>(note.color)
  const [isPinned, setIsPinned] = useState(note.isPinned)

  useEffect(() => {
    setTitle(note.title)
    setContent(note.content)
    setColor(note.color)
    setIsPinned(note.isPinned)
  }, [note])

  const stats = useMemo(() => {
    const fullText = title + content
    return {
      charCount: getCharCount(fullText),
      wordCount: getWordCount(fullText)
    }
  }, [title, content])

  const handleSave = useCallback(() => {
    onSave({
      ...note,
      title,
      content,
      color,
      isPinned
    })
  }, [note, title, content, color, isPinned, onSave])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (title !== note.title || content !== note.content || color !== note.color || isPinned !== note.isPinned) {
        handleSave()
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [title, content, color, isPinned, handleSave, note.title, note.content, note.color, note.isPinned])

  const handleDelete = async () => {
    if (confirm('确定要删除这条便签吗？')) {
      await window.electronAPI.deleteNote(note.id)
      onClose()
    }
  }

  return (
    <div className="editor-panel">
      <div className="editor-header">
        <input
          type="text"
          className="editor-title-input"
          placeholder="标题"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="editor-actions">
          <button
            className={`editor-btn ${isPinned ? 'primary' : 'secondary'}`}
            onClick={() => setIsPinned(!isPinned)}
            title={isPinned ? '取消置顶' : '置顶'}
          >
            📌
          </button>
          <button className="editor-btn danger" onClick={handleDelete}>
            🗑️
          </button>
          <button className="editor-btn secondary" onClick={onClose}>
            ✕
          </button>
        </div>
      </div>

      <div className="editor-body">
        <div className="editor-toolbar">
          <button onClick={() => setContent(content + '**粗体**')} title="粗体">
            <strong>B</strong>
          </button>
          <button onClick={() => setContent(content + '*斜体*')} title="斜体">
            <em>I</em>
          </button>
          <button onClick={() => setContent(content + '\n- 列表项')} title="列表">
            ☰
          </button>
        </div>
        <textarea
          className="editor-textarea"
          placeholder="开始写笔记..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>

      <div className="editor-footer">
        <div className="color-picker">
          <span className="color-picker-label">颜色:</span>
          {colors.map(c => (
            <button
              key={c}
              className={`color-option ${c} ${color === c ? 'active' : ''}`}
              onClick={() => setColor(c)}
            />
          ))}
        </div>
        <div className="word-count">
          <span>字数: {stats.wordCount}</span>
          <span className="count-separator">|</span>
          <span>字符: {stats.charCount}</span>
        </div>
      </div>
    </div>
  )
}
