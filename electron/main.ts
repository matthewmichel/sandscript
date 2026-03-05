import { app, BrowserWindow, screen, ipcMain } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import http from 'node:http'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

process.env.APP_ROOT = path.join(__dirname, '..')

export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

const HOOK_SERVER_PORT = 19578
const ONBOARDING_WIDTH = 420
const ONBOARDING_HEIGHT = 480
const EDGE_MARGIN = 16

const SIZE_MAP: Record<string, { width: number; height: number }> = {
  small:  { width: 280, height: 240 },
  medium: { width: 350, height: 300 },
  large:  { width: 420, height: 360 },
}

const CURSOR_DIR = path.join(app.getPath('home'), '.cursor')
const HOOKS_JSON_PATH = path.join(CURSOR_DIR, 'hooks.json')
const HOOKS_DIR = path.join(CURSOR_DIR, 'hooks')
const START_SCRIPT_PATH = path.join(HOOKS_DIR, 'sandscript-start.sh')
const STOP_SCRIPT_PATH = path.join(HOOKS_DIR, 'sandscript-stop.sh')

const HOOK_LOG = path.join(CURSOR_DIR, 'hooks', 'sandscript.log')

// beforeSubmitPrompt requires JSON output with { continue: true } to not block the prompt
const START_SCRIPT = `#!/bin/bash
LOG="${HOOK_LOG}"
echo "[$(date -Iseconds)] sandscript-start.sh fired (beforeSubmitPrompt)" >> "$LOG"
cat > /dev/null
RESP=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://127.0.0.1:${HOOK_SERVER_PORT}/hook/prompt-submit -H "Content-Type: application/json" -d '{}' 2>&1)
echo "[$(date -Iseconds)] curl response: $RESP" >> "$LOG"
echo '{"continue":true}'
exit 0
`

const STOP_SCRIPT = `#!/bin/bash
LOG="${HOOK_LOG}"
echo "[$(date -Iseconds)] sandscript-stop.sh fired (stop)" >> "$LOG"
cat > /dev/null
RESP=$(curl -s -o /dev/null -w "%{http_code}" -X POST http://127.0.0.1:${HOOK_SERVER_PORT}/hook/stop -H "Content-Type: application/json" -d '{}' 2>&1)
echo "[$(date -Iseconds)] curl response: $RESP" >> "$LOG"
exit 0
`

let win: BrowserWindow | null
let hookServer: http.Server | null
let isOverlayMode = false
let activeAgentCount = 0

const LOG_FILE = path.join(app.getPath('userData'), 'sandscript.log')

function log(msg: string) {
  const ts = new Date().toISOString()
  const line = `[SandScript ${ts}] ${msg}\n`
  console.log(line.trimEnd())
  try { fs.appendFileSync(LOG_FILE, line) } catch { /* ignore */ }
}

// --- Settings persistence ---

type Settings = {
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

const DEFAULT_SETTINGS: Settings = {
  position: 'bottom-left',
  size: 'medium',
  theme: 'midnight',
  mode: 'chronological',
  bookIndex: 0,
  chapter: 1,
  textSize: 'medium',
  fontStyle: 'serif',
}

const SETTINGS_PATH = path.join(app.getPath('userData'), 'settings.json')
const SCROLL_POSITIONS_PATH = path.join(app.getPath('userData'), 'scroll-positions.json')
const SNOOZE_PATH = path.join(app.getPath('userData'), 'snooze.json')

function loadSettings(): Settings {
  try {
    const raw = fs.readFileSync(SETTINGS_PATH, 'utf-8')
    const parsed = JSON.parse(raw)
    return { ...DEFAULT_SETTINGS, ...parsed }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

function saveSettingsToDisk(settings: Settings): void {
  fs.writeFileSync(SETTINGS_PATH, JSON.stringify(settings, null, 2) + '\n')
}

function loadScrollPositions(): Record<string, number> {
  try {
    const raw = fs.readFileSync(SCROLL_POSITIONS_PATH, 'utf-8')
    return JSON.parse(raw)
  } catch {
    return {}
  }
}

function saveScrollPositionsToDisk(positions: Record<string, number>): void {
  fs.writeFileSync(SCROLL_POSITIONS_PATH, JSON.stringify(positions) + '\n')
}

// --- Snooze persistence ---

function loadSnooze(): number {
  try {
    const raw = fs.readFileSync(SNOOZE_PATH, 'utf-8')
    const parsed = JSON.parse(raw)
    return typeof parsed.snoozeUntil === 'number' ? parsed.snoozeUntil : 0
  } catch {
    return 0
  }
}

function saveSnooze(snoozeUntil: number): void {
  fs.writeFileSync(SNOOZE_PATH, JSON.stringify({ snoozeUntil }) + '\n')
}

function clearSnooze(): void {
  try { fs.unlinkSync(SNOOZE_PATH) } catch { /* already gone */ }
}

function isCurrentlySnoozed(): boolean {
  const until = loadSnooze()
  if (until <= 0) return false
  if (Date.now() < until) return true
  clearSnooze()
  return false
}

function computeSnoozeExpiry(duration: string): number {
  const now = Date.now()
  switch (duration) {
    case '30m': return now + 30 * 60 * 1000
    case '1h':  return now + 60 * 60 * 1000
    case '3h':  return now + 3 * 60 * 60 * 1000
    case 'rest-of-day': {
      const tomorrow = new Date()
      tomorrow.setHours(23, 59, 59, 999)
      return tomorrow.getTime()
    }
    default: return now + 30 * 60 * 1000
  }
}

function resolveDisplay(displayId?: number): Electron.Display {
  if (displayId != null) {
    const all = screen.getAllDisplays()
    const match = all.find(d => d.id === displayId)
    if (match) return match
  }
  return screen.getPrimaryDisplay()
}

function getOverlayBounds(settings: Settings): { x: number; y: number; width: number; height: number } {
  const display = resolveDisplay(settings.displayId)
  const workArea = display.workArea
  const dims = SIZE_MAP[settings.size] || SIZE_MAP.medium
  const { width, height } = dims

  let x: number, y: number
  switch (settings.position) {
    case 'top-left':
      x = workArea.x + EDGE_MARGIN
      y = workArea.y + EDGE_MARGIN
      break
    case 'top-right':
      x = workArea.x + workArea.width - width - EDGE_MARGIN
      y = workArea.y + EDGE_MARGIN
      break
    case 'bottom-right':
      x = workArea.x + workArea.width - width - EDGE_MARGIN
      y = workArea.y + workArea.height - height - EDGE_MARGIN
      break
    case 'bottom-left':
    default:
      x = workArea.x + EDGE_MARGIN
      y = workArea.y + workArea.height - height - EDGE_MARGIN
      break
  }

  return { x, y, width, height }
}

function getDisplayInfoList(): DisplayInfo[] {
  const primary = screen.getPrimaryDisplay()
  return screen.getAllDisplays().map((d, i) => ({
    id: d.id,
    label: d.label || `Display ${i + 1}`,
    isPrimary: d.id === primary.id,
    bounds: d.bounds,
    workArea: d.workArea,
  }))
}

type DisplayInfo = {
  id: number
  label: string
  isPrimary: boolean
  bounds: { x: number; y: number; width: number; height: number }
  workArea: { x: number; y: number; width: number; height: number }
}

// --- Hook detection & installation ---

type HooksConfig = {
  version: number
  hooks: Record<string, Array<{ command: string; [k: string]: unknown }>>
}

function readHooksJson(): HooksConfig | null {
  try {
    const raw = fs.readFileSync(HOOKS_JSON_PATH, 'utf-8')
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function hookEntryExists(entries: Array<{ command: string }> | undefined, needle: string): boolean {
  return !!entries?.some(e => e.command.includes(needle))
}

function checkHooksStatus(): { hooksFileExists: boolean; hooksInstalled: boolean; existingHookCount: number } {
  const config = readHooksJson()
  if (!config) return { hooksFileExists: false, hooksInstalled: false, existingHookCount: 0 }

  const hooks = config.hooks || {}
  const existingHookCount = Object.values(hooks).reduce((sum, arr) => sum + arr.length, 0)

  const hasPrompt = hookEntryExists(hooks.beforeSubmitPrompt, 'sandscript-start')
  const hasStop = hookEntryExists(hooks.stop, 'sandscript-stop')

  return {
    hooksFileExists: true,
    hooksInstalled: hasPrompt && hasStop,
    existingHookCount,
  }
}

function removeOldHookEntries(hooks: Record<string, Array<{ command: string; [k: string]: unknown }>>) {
  if (hooks.sessionStart) {
    hooks.sessionStart = hooks.sessionStart.filter(e => !e.command.includes('sandscript'))
    if (hooks.sessionStart.length === 0) delete hooks.sessionStart
  }
  if (hooks.sessionEnd) {
    hooks.sessionEnd = hooks.sessionEnd.filter(e => !e.command.includes('sandscript'))
    if (hooks.sessionEnd.length === 0) delete hooks.sessionEnd
  }
}

function installHooks(): { success: boolean; error?: string } {
  try {
    fs.mkdirSync(HOOKS_DIR, { recursive: true })

    fs.writeFileSync(START_SCRIPT_PATH, START_SCRIPT, { mode: 0o755 })
    fs.writeFileSync(STOP_SCRIPT_PATH, STOP_SCRIPT, { mode: 0o755 })

    let config = readHooksJson()
    if (!config) {
      config = { version: 1, hooks: {} }
    }

    const hooks = config.hooks

    removeOldHookEntries(hooks)

    if (!hooks.beforeSubmitPrompt) hooks.beforeSubmitPrompt = []
    if (!hookEntryExists(hooks.beforeSubmitPrompt, 'sandscript-start')) {
      hooks.beforeSubmitPrompt.push({ command: './hooks/sandscript-start.sh' })
    }

    if (!hooks.stop) hooks.stop = []
    if (!hookEntryExists(hooks.stop, 'sandscript-stop')) {
      hooks.stop.push({ command: './hooks/sandscript-stop.sh' })
    }

    fs.writeFileSync(HOOKS_JSON_PATH, JSON.stringify(config, null, 2) + '\n')

    return { success: true }
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return { success: false, error: msg }
  }
}

// --- Window management ---

function createWindow() {
  const status = checkHooksStatus()
  const needsOnboarding = !status.hooksInstalled
  log(`createWindow — hooksInstalled=${status.hooksInstalled}, needsOnboarding=${needsOnboarding}`)

  const { width: screenW, height: screenH } = screen.getPrimaryDisplay().workAreaSize

  if (needsOnboarding) {
    win = new BrowserWindow({
      width: ONBOARDING_WIDTH,
      height: ONBOARDING_HEIGHT,
      x: Math.round((screenW - ONBOARDING_WIDTH) / 2),
      y: Math.round((screenH - ONBOARDING_HEIGHT) / 2),
      frame: false,
      transparent: true,
      resizable: false,
      hasShadow: true,
      show: true,
      webPreferences: {
        preload: path.join(__dirname, 'preload.mjs'),
      },
    })
    isOverlayMode = false
  } else {
    createOverlayWindow()
  }

  loadRenderer()
}

function createOverlayWindow() {
  log(`createOverlayWindow — closing existing=${!!win}`)
  if (win) {
    win.close()
    win = null
  }

  const settings = loadSettings()
  const bounds = getOverlayBounds(settings)
  log(`createOverlayWindow — bounds=${JSON.stringify(bounds)}, settings=${JSON.stringify(settings)}`)

  win = new BrowserWindow({
    ...bounds,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    focusable: false,
    resizable: false,
    hasShadow: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
    },
  })

  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
  isOverlayMode = true
  loadRenderer()
}

function loadRenderer() {
  if (!win) return
  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

function switchToOverlayMode() {
  createOverlayWindow()
}

function applySettingsBounds(settings: Settings) {
  if (!win || !isOverlayMode) return
  const bounds = getOverlayBounds(settings)
  win.setBounds(bounds)
}

function showReader() {
  log(`showReader — win=${!!win}, isOverlayMode=${isOverlayMode}, isVisible=${win?.isVisible()}, isDestroyed=${win?.isDestroyed()}`)
  if (!win) { log('showReader — ABORTED: no window'); return }
  if (isCurrentlySnoozed()) {
    log('showReader — ABORTED: currently snoozed')
    return
  }
  win.webContents.send('cursor-status', 'active')
  win.showInactive()
  log(`showReader — called showInactive, isVisible now=${win.isVisible()}`)
}

function hideReader() {
  log(`hideReader — win=${!!win}, isVisible=${win?.isVisible()}`)
  if (!win) { log('hideReader — ABORTED: no window'); return }
  win.webContents.send('cursor-status', 'idle')
  win.hide()
  log(`hideReader — called hide, isVisible now=${win.isVisible()}`)
}

// --- HTTP hook server ---

function startHookServer() {
  hookServer = http.createServer((req, res) => {
    log(`HTTP ${req.method} ${req.url}`)

    if (req.method !== 'POST') {
      log(`HTTP — rejected non-POST`)
      res.writeHead(404)
      res.end()
      return
    }

    let body = ''
    req.on('data', (chunk: Buffer) => { body += chunk.toString() })
    req.on('end', () => {
      const url = req.url || ''
      log(`HTTP — body received for ${url} (${body.length} bytes)`)

      if (url === '/hook/prompt-submit') {
        activeAgentCount++
        log(`HOOK EVENT: prompt-submit — activeAgentCount=${activeAgentCount}, showing reader`)
        showReader()
      } else if (url === '/hook/stop') {
        activeAgentCount = Math.max(0, activeAgentCount - 1)
        log(`HOOK EVENT: stop — activeAgentCount=${activeAgentCount}`)
        if (activeAgentCount === 0) {
          log(`All agents stopped — hiding reader`)
          hideReader()
        } else {
          log(`${activeAgentCount} agent(s) still active — keeping reader visible`)
        }
      } else {
        log(`HOOK EVENT: unknown url ${url}`)
      }

      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ ok: true }))
    })
  })

  hookServer.listen(HOOK_SERVER_PORT, '127.0.0.1', () => {
    log(`Hook server LISTENING on 127.0.0.1:${HOOK_SERVER_PORT}`)
  })

  hookServer.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      log(`FATAL: Port ${HOOK_SERVER_PORT} already in use — hook server NOT started`)
    } else {
      log(`Hook server error: ${err.message}`)
    }
  })
}

// --- IPC handlers ---

ipcMain.handle('check-hooks-status', () => checkHooksStatus())

ipcMain.handle('install-hooks', () => {
  const result = installHooks()
  if (result.success) {
    setTimeout(() => switchToOverlayMode(), 1500)
  }
  return result
})

ipcMain.handle('get-settings', () => loadSettings())

ipcMain.handle('save-settings', (_event, settings: Settings) => {
  saveSettingsToDisk(settings)
  applySettingsBounds(settings)
  return { success: true }
})

ipcMain.handle('get-scroll-positions', () => loadScrollPositions())

ipcMain.handle('save-scroll-positions', (_event, positions: Record<string, number>) => {
  saveScrollPositionsToDisk(positions)
  return { success: true }
})

ipcMain.handle('dismiss-reader', () => {
  if (win) win.hide()
  return { success: true }
})

ipcMain.handle('snooze-reader', (_event, duration: string) => {
  const snoozeUntil = computeSnoozeExpiry(duration)
  saveSnooze(snoozeUntil)
  log(`snooze-reader — duration=${duration}, snoozeUntil=${new Date(snoozeUntil).toISOString()}`)
  if (win) win.hide()
  return { success: true, snoozeUntil }
})

ipcMain.handle('cancel-snooze', () => {
  clearSnooze()
  log('cancel-snooze — snooze cleared')
  return { success: true }
})

ipcMain.handle('get-displays', () => getDisplayInfoList())

// --- App lifecycle ---

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.on('before-quit', () => {
  hookServer?.close()
})

app.whenReady().then(() => {
  log('=== SandScript starting ===')
  log(`Version: ${app.getVersion()}`)
  log(`userData: ${app.getPath('userData')}`)
  log(`Log file: ${LOG_FILE}`)
  log(`HOOKS_JSON_PATH: ${HOOKS_JSON_PATH}`)
  log(`START_SCRIPT_PATH: ${START_SCRIPT_PATH}`)
  log(`STOP_SCRIPT_PATH: ${STOP_SCRIPT_PATH}`)
  log(`HOOK_SERVER_PORT: ${HOOK_SERVER_PORT}`)
  log(`hooks.json exists: ${fs.existsSync(HOOKS_JSON_PATH)}`)
  try {
    const raw = fs.readFileSync(HOOKS_JSON_PATH, 'utf-8')
    log(`hooks.json contents: ${raw.trim()}`)
  } catch (e) {
    log(`hooks.json read error: ${e}`)
  }
  log(`start script exists: ${fs.existsSync(START_SCRIPT_PATH)}`)
  log(`stop script exists: ${fs.existsSync(STOP_SCRIPT_PATH)}`)
  const hooksStatus = checkHooksStatus()
  log(`checkHooksStatus: ${JSON.stringify(hooksStatus)}`)

  createWindow()
  startHookServer()

  const notifyDisplayChange = () => {
    if (win && !win.isDestroyed()) {
      win.webContents.send('displays-changed', getDisplayInfoList())
    }
    if (isOverlayMode) {
      const settings = loadSettings()
      const resolved = resolveDisplay(settings.displayId)
      if (settings.displayId != null && resolved.id !== settings.displayId) {
        log(`Display ${settings.displayId} disconnected — falling back to primary`)
        settings.displayId = undefined
        saveSettingsToDisk(settings)
        applySettingsBounds(settings)
      }
    }
  }

  screen.on('display-added', notifyDisplayChange)
  screen.on('display-removed', notifyDisplayChange)
  screen.on('display-metrics-changed', notifyDisplayChange)

  log(`Startup complete — isOverlayMode=${isOverlayMode}, win=${!!win}`)
})
