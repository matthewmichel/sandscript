import { ipcRenderer, contextBridge } from 'electron'

contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },
})

contextBridge.exposeInMainWorld('sandscript', {
  onCursorStatus(callback: (status: 'active' | 'idle') => void) {
    const handler = (_event: Electron.IpcRendererEvent, status: 'active' | 'idle') => {
      callback(status)
    }
    ipcRenderer.on('cursor-status', handler)
    return () => {
      ipcRenderer.off('cursor-status', handler)
    }
  },

  checkHooksStatus() {
    return ipcRenderer.invoke('check-hooks-status')
  },

  installHooks() {
    return ipcRenderer.invoke('install-hooks')
  },

  getSettings() {
    return ipcRenderer.invoke('get-settings')
  },

  saveSettings(settings: Record<string, unknown>) {
    return ipcRenderer.invoke('save-settings', settings)
  },

  getScrollPositions() {
    return ipcRenderer.invoke('get-scroll-positions')
  },

  saveScrollPositions(positions: Record<string, number>) {
    return ipcRenderer.invoke('save-scroll-positions', positions)
  },

  dismissReader() {
    return ipcRenderer.invoke('dismiss-reader')
  },

  snoozeReader(duration: string) {
    return ipcRenderer.invoke('snooze-reader', duration)
  },

  cancelSnooze() {
    return ipcRenderer.invoke('cancel-snooze')
  },

  getDisplays() {
    return ipcRenderer.invoke('get-displays')
  },

  onDisplaysChanged(callback: (displays: DisplayInfo[]) => void) {
    const handler = (_event: Electron.IpcRendererEvent, displays: DisplayInfo[]) => {
      callback(displays)
    }
    ipcRenderer.on('displays-changed', handler)
    return () => {
      ipcRenderer.off('displays-changed', handler)
    }
  },
})
