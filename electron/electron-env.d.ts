/// <reference types="vite-plugin-electron/electron-env" />

declare namespace NodeJS {
  interface ProcessEnv {
    APP_ROOT: string
    VITE_PUBLIC: string
  }
}

type SandscriptSettings = {
  position: 'bottom-left' | 'bottom-right' | 'top-left' | 'top-right'
  size: 'small' | 'medium' | 'large'
  theme: 'midnight' | 'parchment' | 'ember' | 'slate' | 'forest' | 'ocean' | 'ivory' | 'dusk'
  mode: 'chronological' | 'random'
  bookIndex: number
  chapter: number
  textSize: 'small' | 'medium' | 'large' | 'xlarge'
  fontStyle: 'serif' | 'sans' | 'mono' | 'literary' | 'humanist' | 'round'
  displayId?: number
}

type DisplayInfo = {
  id: number
  label: string
  isPrimary: boolean
  bounds: { x: number; y: number; width: number; height: number }
  workArea: { x: number; y: number; width: number; height: number }
}

interface Window {
  ipcRenderer: import('electron').IpcRenderer
  sandscript: {
    onCursorStatus(callback: (status: 'active' | 'idle') => void): () => void
    checkHooksStatus(): Promise<{ hooksFileExists: boolean; hooksInstalled: boolean; existingHookCount: number }>
    installHooks(): Promise<{ success: boolean; error?: string }>
    getSettings(): Promise<SandscriptSettings>
    saveSettings(settings: SandscriptSettings): Promise<{ success: boolean }>
    getScrollPositions(): Promise<Record<string, number>>
    saveScrollPositions(positions: Record<string, number>): Promise<{ success: boolean }>
    dismissReader(): Promise<{ success: boolean }>
    snoozeReader(duration: string): Promise<{ success: boolean; snoozeUntil: number }>
    cancelSnooze(): Promise<{ success: boolean }>
    getDisplays(): Promise<DisplayInfo[]>
    onDisplaysChanged(callback: (displays: DisplayInfo[]) => void): () => void
  }
}
