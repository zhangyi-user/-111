export type NoteColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'gray'

export interface Note {
  id: string
  title: string
  content: string
  color: NoteColor
  isPinned: boolean
  isDeleted: boolean
  createdAt: number
  updatedAt: number
  order: number
}

export interface AppSettings {
  theme: 'light' | 'dark'
  fontSize: 'small' | 'medium' | 'large'
  viewMode: 'grid' | 'list'
  sortBy: 'createdAt' | 'updatedAt'
  sortOrder: 'asc' | 'desc'
}

export interface ElectronAPI {
  getNotes: () => Promise<Note[]>
  saveNote: (note: Note) => Promise<void>
  deleteNote: (id: string) => Promise<void>
  permanentlyDeleteNote: (id: string) => Promise<void>
  restoreNote: (id: string) => Promise<void>
  getSettings: () => Promise<AppSettings>
  saveSettings: (settings: AppSettings) => Promise<void>
  exportData: (format: 'json' | 'markdown') => Promise<void>
  importData: () => Promise<void>
  minimizeWindow: () => void
  maximizeWindow: () => void
  closeWindow: () => void
  openFloatWindow: () => void
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
