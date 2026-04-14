import { contextBridge, ipcRenderer } from 'electron'
import { Note, AppSettings } from '../shared/types'

contextBridge.exposeInMainWorld('electronAPI', {
  getNotes: () => ipcRenderer.invoke('get-notes'),
  saveNote: (note: Note) => ipcRenderer.invoke('save-note', note),
  deleteNote: (id: string) => ipcRenderer.invoke('delete-note', id),
  permanentlyDeleteNote: (id: string) => ipcRenderer.invoke('permanently-delete-note', id),
  restoreNote: (id: string) => ipcRenderer.invoke('restore-note', id),
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings: AppSettings) => ipcRenderer.invoke('save-settings', settings),
  exportData: (format: 'json' | 'markdown') => ipcRenderer.invoke('export-data', format),
  importData: () => ipcRenderer.invoke('import-data'),
  minimizeWindow: () => ipcRenderer.send('minimize-window'),
  maximizeWindow: () => ipcRenderer.send('maximize-window'),
  closeWindow: () => ipcRenderer.send('close-window'),
  openFloatWindow: () => ipcRenderer.send('open-float-window')
})
