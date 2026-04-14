import { app, BrowserWindow, ipcMain, dialog, screen } from 'electron'
import { join } from 'path'
import Store from 'electron-store'
import { Note, AppSettings } from '../shared/types'

const store = new Store<{
  notes: Note[]
  settings: AppSettings
}>({
  defaults: {
    notes: [],
    settings: {
      theme: 'light',
      fontSize: 'medium',
      viewMode: 'grid',
      sortBy: 'updatedAt',
      sortOrder: 'desc'
    }
  }
})

let mainWindow: BrowserWindow | null = null
let floatWindow: BrowserWindow | null = null

function createMainWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize
  
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    minWidth: 800,
    minHeight: 600,
    x: Math.floor((width - 1000) / 2),
    y: Math.floor((height - 700) / 2),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    show: false
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function createFloatWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize
  
  floatWindow = new BrowserWindow({
    width: 300,
    height: 400,
    x: width - 320,
    y: 20,
    frame: false,
    alwaysOnTop: true,
    resizable: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    show: false
  })

  floatWindow.on('ready-to-show', () => {
    floatWindow?.show()
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    floatWindow.loadURL(process.env.VITE_DEV_SERVER_URL + '#/float')
  } else {
    floatWindow.loadFile(join(__dirname, '../renderer/index.html'), { hash: '/float' })
  }
}

app.whenReady().then(() => {
  createMainWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

ipcMain.handle('get-notes', () => {
  return store.get('notes')
})

ipcMain.handle('save-note', (_event, note: Note) => {
  const notes = store.get('notes')
  const index = notes.findIndex(n => n.id === note.id)
  if (index >= 0) {
    notes[index] = note
  } else {
    notes.push(note)
  }
  store.set('notes', notes)
})

ipcMain.handle('delete-note', (_event, id: string) => {
  const notes = store.get('notes')
  const index = notes.findIndex(n => n.id === id)
  if (index >= 0) {
    notes[index].isDeleted = true
    notes[index].updatedAt = Date.now()
    store.set('notes', notes)
  }
})

ipcMain.handle('permanently-delete-note', (_event, id: string) => {
  const notes = store.get('notes')
  const filtered = notes.filter(n => n.id !== id)
  store.set('notes', filtered)
})

ipcMain.handle('restore-note', (_event, id: string) => {
  const notes = store.get('notes')
  const index = notes.findIndex(n => n.id === id)
  if (index >= 0) {
    notes[index].isDeleted = false
    notes[index].updatedAt = Date.now()
    store.set('notes', notes)
  }
})

ipcMain.handle('get-settings', () => {
  return store.get('settings')
})

ipcMain.handle('save-settings', (_event, settings: AppSettings) => {
  store.set('settings', settings)
})

ipcMain.handle('export-data', async (_event, format: 'json' | 'markdown') => {
  const result = await dialog.showSaveDialog(mainWindow!, {
    defaultPath: `notes-backup.${format === 'json' ? 'json' : 'md'}`,
    filters: [
      { name: format === 'json' ? 'JSON' : 'Markdown', extensions: [format === 'json' ? 'json' : 'md'] }
    ]
  })

  if (!result.canceled && result.filePath) {
    const notes = store.get('notes').filter(n => !n.isDeleted)
    const fs = await import('fs')
    
    if (format === 'json') {
      fs.writeFileSync(result.filePath, JSON.stringify(notes, null, 2))
    } else {
      let md = '# 笔记备份\n\n'
      notes.forEach(note => {
        md += `## ${note.title}\n\n`
        md += `${note.content}\n\n`
        md += `---\n`
        md += `*创建于: ${new Date(note.createdAt).toLocaleString()}*\n`
        md += `*更新于: ${new Date(note.updatedAt).toLocaleString()}*\n\n`
      })
      fs.writeFileSync(result.filePath, md)
    }
  }
})

ipcMain.handle('import-data', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    filters: [
      { name: 'JSON', extensions: ['json'] }
    ],
    properties: ['openFile']
  })

  if (!result.canceled && result.filePaths.length > 0) {
    const fs = await import('fs')
    const data = fs.readFileSync(result.filePaths[0], 'utf-8')
    const importedNotes: Note[] = JSON.parse(data)
    
    const existingNotes = store.get('notes')
    const maxOrder = Math.max(0, ...existingNotes.map(n => n.order))
    
    const newNotes = importedNotes.map((note, index) => ({
      ...note,
      id: note.id + '-' + Date.now(),
      order: maxOrder + index + 1,
      createdAt: note.createdAt || Date.now(),
      updatedAt: Date.now()
    }))
    
    store.set('notes', [...existingNotes, ...newNotes])
  }
})

ipcMain.on('minimize-window', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  win?.minimize()
})

ipcMain.on('maximize-window', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  if (win?.isMaximized()) {
    win.unmaximize()
  } else {
    win?.maximize()
  }
})

ipcMain.on('close-window', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender)
  win?.close()
})

ipcMain.on('open-float-window', () => {
  if (floatWindow) {
    floatWindow.focus()
  } else {
    createFloatWindow()
  }
})
