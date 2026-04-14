import { useState, useMemo } from 'react'
import { useNotes, useSettings } from './hooks'
import { Note, NoteColor } from '@shared/types'
import Sidebar from './components/Sidebar'
import Toolbar from './components/Toolbar'
import NotesList from './components/NotesList'
import Editor from './components/Editor'
import SettingsModal from './components/SettingsModal'
import TrashView from './components/TrashView'

export default function App() {
  const { notes, loading, saveNote, createNote, deleteNote, permanentlyDeleteNote, restoreNote } = useNotes()
  const { settings, updateSettings } = useSettings()
  
  const [selectedNote, setSelectedNote] = useState<Note | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterColor, setFilterColor] = useState<NoteColor | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [showTrash, setShowTrash] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  const isFloatMode = window.location.hash === '#/float'

  const filteredNotes = useMemo(() => {
    let result = notes.filter(n => n.isDeleted === showTrash)
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(n => 
        n.title.toLowerCase().includes(query) || 
        n.content.toLowerCase().includes(query)
      )
    }
    
    if (filterColor) {
      result = result.filter(n => n.color === filterColor)
    }
    
    result.sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1
      const aTime = a[settings.sortBy]
      const bTime = b[settings.sortBy]
      return settings.sortOrder === 'asc' ? aTime - bTime : bTime - aTime
    })
    
    return result
  }, [notes, searchQuery, filterColor, settings.sortBy, settings.sortOrder, showTrash])

  const activeNotes = notes.filter(n => !n.isDeleted)
  const deletedNotes = notes.filter(n => n.isDeleted)

  const handleCreateNote = async () => {
    const newNote = await createNote(filterColor || 'blue')
    setSelectedNote(newNote)
    setIsEditing(true)
    setShowTrash(false)
  }

  const handleSaveNote = async (note: Note) => {
    await saveNote(note)
  }

  const handleDeleteNote = async (id: string) => {
    if (showTrash) {
      await permanentlyDeleteNote(id)
    } else {
      await deleteNote(id)
    }
    if (selectedNote?.id === id) {
      setSelectedNote(null)
      setIsEditing(false)
    }
  }

  const handleRestoreNote = async (id: string) => {
    await restoreNote(id)
    if (selectedNote?.id === id) {
      setSelectedNote(null)
      setIsEditing(false)
    }
  }

  const handleTogglePin = async (id: string) => {
    const note = notes.find(n => n.id === id)
    if (note) {
      await saveNote({ ...note, isPinned: !note.isPinned })
    }
  }

  const fontSizeClass = `font-${settings.fontSize}`

  if (isFloatMode) {
    return (
      <div className={`float-window ${fontSizeClass}`}>
        <div className="float-header">
          <span className="float-title">便签</span>
          <div className="float-actions">
            <button className="float-action-btn" onClick={handleCreateNote}>+</button>
            <button className="float-action-btn" onClick={() => window.electronAPI.closeWindow()}>✕</button>
          </div>
        </div>
        <div className="float-content">
          <div className="float-notes">
            {activeNotes.slice(0, 5).map(note => (
              <div 
                key={note.id} 
                className={`float-note note-card ${note.color}`}
                onClick={() => {
                  setSelectedNote(note)
                  setIsEditing(true)
                }}
              >
                <div className="float-note-title">{note.title || '无标题'}</div>
                <div className="float-note-content">{note.content}</div>
              </div>
            ))}
          </div>
        </div>
        {selectedNote && isEditing && (
          <Editor
            note={selectedNote}
            onSave={handleSaveNote}
            onClose={() => {
              setSelectedNote(null)
              setIsEditing(false)
            }}
          />
        )}
      </div>
    )
  }

  if (loading) {
    return <div className="app-container">加载中...</div>
  }

  return (
    <div className={`app-container ${fontSizeClass}`}>
      <Sidebar
        activeCount={activeNotes.length}
        trashCount={deletedNotes.length}
        filterColor={filterColor}
        onFilterColor={setFilterColor}
        onShowTrash={() => setShowTrash(false)}
        onShowTrashView={() => setShowTrash(true)}
        onShowSettings={() => setShowSettings(true)}
        colorStats={{
          red: activeNotes.filter(n => n.color === 'red').length,
          orange: activeNotes.filter(n => n.color === 'orange').length,
          yellow: activeNotes.filter(n => n.color === 'yellow').length,
          green: activeNotes.filter(n => n.color === 'green').length,
          blue: activeNotes.filter(n => n.color === 'blue').length,
          purple: activeNotes.filter(n => n.color === 'purple').length,
          gray: activeNotes.filter(n => n.color === 'gray').length,
        }}
      />
      
      <div className="main-content">
        <Toolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={settings.sortBy}
          sortOrder={settings.sortOrder}
          onSortChange={(sortBy, sortOrder) => updateSettings({ sortBy, sortOrder })}
          viewMode={settings.viewMode}
          onViewModeChange={(viewMode) => updateSettings({ viewMode })}
          showTrash={showTrash}
          onRestore={(id) => handleRestoreNote(id)}
          onDelete={(id) => handleDeleteNote(id)}
        />
        
        {showTrash ? (
          <TrashView
            notes={deletedNotes}
            onRestore={handleRestoreNote}
            onPermanentDelete={handleDeleteNote}
          />
        ) : (
          <NotesList
            notes={filteredNotes}
            viewMode={settings.viewMode}
            selectedNote={selectedNote}
            searchQuery={searchQuery}
            onSelectNote={(note) => {
              setSelectedNote(note)
              setIsEditing(true)
            }}
            onCreateNote={handleCreateNote}
            onTogglePin={handleTogglePin}
          />
        )}
      </div>

      {selectedNote && isEditing && !showTrash && (
        <Editor
          note={selectedNote}
          onSave={handleSaveNote}
          onClose={() => {
            setSelectedNote(null)
            setIsEditing(false)
          }}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdate={updateSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {!showTrash && !selectedNote && (
        <button className="add-note-btn" onClick={handleCreateNote}>+</button>
      )}
    </div>
  )
}
