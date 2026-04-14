import { useState, useEffect, useCallback } from 'react'
import { Note, NoteColor, AppSettings } from '@shared/types'

export function useNotes() {
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)

  const loadNotes = useCallback(async () => {
    try {
      const data = await window.electronAPI.getNotes()
      setNotes(data)
    } catch (error) {
      console.error('Failed to load notes:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  const saveNote = useCallback(async (note: Note) => {
    const updatedNote = { ...note, updatedAt: Date.now() }
    await window.electronAPI.saveNote(updatedNote)
    setNotes(prev => {
      const index = prev.findIndex(n => n.id === note.id)
      if (index >= 0) {
        const newNotes = [...prev]
        newNotes[index] = updatedNote
        return newNotes
      }
      return [...prev, updatedNote]
    })
  }, [])

  const createNote = useCallback(async (color: NoteColor = 'blue') => {
    const maxOrder = Math.max(0, ...notes.map(n => n.order))
    const newNote: Note = {
      id: `note-${Date.now()}`,
      title: '',
      content: '',
      color,
      isPinned: false,
      isDeleted: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      order: maxOrder + 1
    }
    await saveNote(newNote)
    return newNote
  }, [notes, saveNote])

  const deleteNote = useCallback(async (id: string) => {
    await window.electronAPI.deleteNote(id)
    setNotes(prev => prev.map(n => 
      n.id === id ? { ...n, isDeleted: true, updatedAt: Date.now() } : n
    ))
  }, [])

  const permanentlyDeleteNote = useCallback(async (id: string) => {
    await window.electronAPI.permanentlyDeleteNote(id)
    setNotes(prev => prev.filter(n => n.id !== id))
  }, [])

  const restoreNote = useCallback(async (id: string) => {
    await window.electronAPI.restoreNote(id)
    setNotes(prev => prev.map(n => 
      n.id === id ? { ...n, isDeleted: false, updatedAt: Date.now() } : n
    ))
  }, [])

  return {
    notes,
    loading,
    saveNote,
    createNote,
    deleteNote,
    permanentlyDeleteNote,
    restoreNote,
    refreshNotes: loadNotes
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<AppSettings>({
    theme: 'light',
    fontSize: 'medium',
    viewMode: 'grid',
    sortBy: 'updatedAt',
    sortOrder: 'desc'
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const data = await window.electronAPI.getSettings()
        setSettings(data)
      } catch (error) {
        console.error('Failed to load settings:', error)
      } finally {
        setLoading(false)
      }
    }
    loadSettings()
  }, [])

  useEffect(() => {
    if (!loading) {
      document.body.className = settings.theme === 'dark' ? 'dark' : ''
    }
  }, [settings.theme, loading])

  const updateSettings = useCallback(async (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings }
    await window.electronAPI.saveSettings(updated)
    setSettings(updated)
  }, [settings])

  return { settings, updateSettings, loading }
}
