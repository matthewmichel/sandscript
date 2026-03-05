import { useState, useEffect, useCallback, useRef } from 'react'
import { usePassage } from '@youversion/platform-react-hooks'
import {
  getNextChapter,
  getPreviousChapter,
  getRandomChapter,
  getChapterLabel,
  getUsfmRef,
} from './bible-books'

const NIV_VERSION_ID = 111

const TEXT_SIZE_MAP: Record<string, number> = {
  small: 11,
  medium: 13,
  large: 15,
  xlarge: 17,
}

const TEXT_SIZE_LABELS: Record<string, string> = {
  small: 'S',
  medium: 'M',
  large: 'L',
  xlarge: 'XL',
}

const FONT_FAMILY_MAP: Record<string, string> = {
  serif: "'Georgia', 'Times New Roman', serif",
  sans: "-apple-system, 'Helvetica Neue', Arial, sans-serif",
  mono: "'SF Mono', 'Fira Code', 'Courier New', monospace",
  literary: "'Palatino Linotype', 'Book Antiqua', Palatino, serif",
  humanist: "Optima, Candara, 'Segoe UI', sans-serif",
  round: "Verdana, Tahoma, Geneva, sans-serif",
}

const FONT_STYLE_LABELS: Record<string, string> = {
  serif: 'Serif',
  sans: 'Sans',
  mono: 'Mono',
  literary: 'Literary',
  humanist: 'Humanist',
  round: 'Round',
}

// --- Themes ---

type ThemeColors = {
  bg: string
  cardBorder: string
  text: string
  textMuted: string
  accent: string
  accentMuted: string
  btnBg: string
  btnBorder: string
  btnText: string
  btnHoverBg: string
  btnHoverText: string
  codeBg: string
  codeText: string
  swatch: string
}

const themes: Record<string, ThemeColors> = {
  midnight: {
    bg: 'rgba(15, 15, 20, 0.92)',
    cardBorder: 'rgba(255, 255, 255, 0.08)',
    text: 'rgba(235, 230, 220, 0.95)',
    textMuted: 'rgba(235, 230, 220, 0.5)',
    accent: 'rgba(180, 160, 120, 0.7)',
    accentMuted: 'rgba(180, 160, 120, 0.6)',
    btnBg: 'rgba(255, 255, 255, 0.06)',
    btnBorder: 'rgba(255, 255, 255, 0.1)',
    btnText: 'rgba(235, 230, 220, 0.7)',
    btnHoverBg: 'rgba(255, 255, 255, 0.1)',
    btnHoverText: 'rgba(235, 230, 220, 0.95)',
    codeBg: 'rgba(255, 255, 255, 0.06)',
    codeText: 'rgba(180, 160, 120, 0.8)',
    swatch: '#1a1a24',
  },
  parchment: {
    bg: 'rgba(240, 230, 210, 0.94)',
    cardBorder: 'rgba(160, 140, 100, 0.2)',
    text: 'rgba(60, 45, 30, 0.95)',
    textMuted: 'rgba(60, 45, 30, 0.5)',
    accent: 'rgba(140, 110, 60, 0.8)',
    accentMuted: 'rgba(140, 110, 60, 0.6)',
    btnBg: 'rgba(140, 110, 60, 0.1)',
    btnBorder: 'rgba(140, 110, 60, 0.2)',
    btnText: 'rgba(60, 45, 30, 0.7)',
    btnHoverBg: 'rgba(140, 110, 60, 0.2)',
    btnHoverText: 'rgba(60, 45, 30, 0.95)',
    codeBg: 'rgba(140, 110, 60, 0.08)',
    codeText: 'rgba(140, 110, 60, 0.8)',
    swatch: '#e8dcc8',
  },
  ember: {
    bg: 'rgba(45, 15, 15, 0.92)',
    cardBorder: 'rgba(200, 120, 80, 0.12)',
    text: 'rgba(245, 220, 190, 0.95)',
    textMuted: 'rgba(245, 220, 190, 0.5)',
    accent: 'rgba(200, 140, 80, 0.8)',
    accentMuted: 'rgba(200, 140, 80, 0.6)',
    btnBg: 'rgba(200, 140, 80, 0.08)',
    btnBorder: 'rgba(200, 140, 80, 0.15)',
    btnText: 'rgba(245, 220, 190, 0.7)',
    btnHoverBg: 'rgba(200, 140, 80, 0.18)',
    btnHoverText: 'rgba(245, 220, 190, 0.95)',
    codeBg: 'rgba(200, 140, 80, 0.08)',
    codeText: 'rgba(200, 140, 80, 0.8)',
    swatch: '#3d1818',
  },
  slate: {
    bg: 'rgba(30, 35, 42, 0.93)',
    cardBorder: 'rgba(140, 160, 190, 0.1)',
    text: 'rgba(210, 220, 235, 0.95)',
    textMuted: 'rgba(210, 220, 235, 0.45)',
    accent: 'rgba(130, 170, 220, 0.75)',
    accentMuted: 'rgba(130, 170, 220, 0.55)',
    btnBg: 'rgba(140, 160, 190, 0.08)',
    btnBorder: 'rgba(140, 160, 190, 0.12)',
    btnText: 'rgba(210, 220, 235, 0.65)',
    btnHoverBg: 'rgba(140, 160, 190, 0.15)',
    btnHoverText: 'rgba(210, 220, 235, 0.95)',
    codeBg: 'rgba(140, 160, 190, 0.08)',
    codeText: 'rgba(130, 170, 220, 0.8)',
    swatch: '#252a33',
  },
  forest: {
    bg: 'rgba(18, 30, 20, 0.93)',
    cardBorder: 'rgba(100, 160, 90, 0.1)',
    text: 'rgba(215, 230, 210, 0.95)',
    textMuted: 'rgba(215, 230, 210, 0.45)',
    accent: 'rgba(120, 180, 100, 0.75)',
    accentMuted: 'rgba(120, 180, 100, 0.55)',
    btnBg: 'rgba(100, 160, 90, 0.08)',
    btnBorder: 'rgba(100, 160, 90, 0.12)',
    btnText: 'rgba(215, 230, 210, 0.65)',
    btnHoverBg: 'rgba(100, 160, 90, 0.15)',
    btnHoverText: 'rgba(215, 230, 210, 0.95)',
    codeBg: 'rgba(100, 160, 90, 0.08)',
    codeText: 'rgba(120, 180, 100, 0.8)',
    swatch: '#1a2818',
  },
  ocean: {
    bg: 'rgba(12, 20, 35, 0.93)',
    cardBorder: 'rgba(80, 180, 200, 0.1)',
    text: 'rgba(200, 225, 240, 0.95)',
    textMuted: 'rgba(200, 225, 240, 0.45)',
    accent: 'rgba(80, 190, 210, 0.75)',
    accentMuted: 'rgba(80, 190, 210, 0.55)',
    btnBg: 'rgba(80, 180, 200, 0.08)',
    btnBorder: 'rgba(80, 180, 200, 0.12)',
    btnText: 'rgba(200, 225, 240, 0.65)',
    btnHoverBg: 'rgba(80, 180, 200, 0.15)',
    btnHoverText: 'rgba(200, 225, 240, 0.95)',
    codeBg: 'rgba(80, 180, 200, 0.08)',
    codeText: 'rgba(80, 190, 210, 0.8)',
    swatch: '#0e1828',
  },
  ivory: {
    bg: 'rgba(250, 248, 244, 0.95)',
    cardBorder: 'rgba(0, 0, 0, 0.08)',
    text: 'rgba(35, 35, 40, 0.92)',
    textMuted: 'rgba(35, 35, 40, 0.42)',
    accent: 'rgba(90, 80, 130, 0.8)',
    accentMuted: 'rgba(90, 80, 130, 0.6)',
    btnBg: 'rgba(0, 0, 0, 0.04)',
    btnBorder: 'rgba(0, 0, 0, 0.08)',
    btnText: 'rgba(35, 35, 40, 0.6)',
    btnHoverBg: 'rgba(0, 0, 0, 0.07)',
    btnHoverText: 'rgba(35, 35, 40, 0.92)',
    codeBg: 'rgba(90, 80, 130, 0.06)',
    codeText: 'rgba(90, 80, 130, 0.75)',
    swatch: '#f5f3ef',
  },
  dusk: {
    bg: 'rgba(25, 18, 38, 0.93)',
    cardBorder: 'rgba(160, 120, 200, 0.1)',
    text: 'rgba(225, 215, 240, 0.95)',
    textMuted: 'rgba(225, 215, 240, 0.45)',
    accent: 'rgba(170, 130, 220, 0.75)',
    accentMuted: 'rgba(170, 130, 220, 0.55)',
    btnBg: 'rgba(160, 120, 200, 0.08)',
    btnBorder: 'rgba(160, 120, 200, 0.12)',
    btnText: 'rgba(225, 215, 240, 0.65)',
    btnHoverBg: 'rgba(160, 120, 200, 0.15)',
    btnHoverText: 'rgba(225, 215, 240, 0.95)',
    codeBg: 'rgba(160, 120, 200, 0.08)',
    codeText: 'rgba(170, 130, 220, 0.8)',
    swatch: '#211430',
  },
}

const THEME_LABELS: Record<string, string> = {
  midnight: 'Midnight',
  parchment: 'Parchment',
  ember: 'Ember',
  slate: 'Slate',
  forest: 'Forest',
  ocean: 'Ocean',
  ivory: 'Ivory',
  dusk: 'Dusk',
}

type HooksStatus = {
  hooksFileExists: boolean
  hooksInstalled: boolean
  existingHookCount: number
}

type AppPhase = 'loading' | 'onboarding' | 'installing' | 'done' | 'reader' | 'settings'

// --- App ---

function App() {
  const [phase, setPhase] = useState<AppPhase>('loading')
  const [hooksStatus, setHooksStatus] = useState<HooksStatus | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [settings, setSettings] = useState<SandscriptSettings>({
    position: 'bottom-left',
    size: 'medium',
    theme: 'midnight',
    mode: 'chronological',
    bookIndex: 0,
    chapter: 1,
    textSize: 'medium',
    fontStyle: 'serif',
  })
  const [displays, setDisplays] = useState<DisplayInfo[]>([])
  const scrollPositions = useRef<Record<string, number>>({})
  const scrollSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const persistScrollPositions = useCallback(() => {
    if (scrollSaveTimer.current) clearTimeout(scrollSaveTimer.current)
    scrollSaveTimer.current = setTimeout(() => {
      window.sandscript.saveScrollPositions(scrollPositions.current)
    }, 500)
  }, [])

  useEffect(() => {
    Promise.all([
      window.sandscript.checkHooksStatus(),
      window.sandscript.getSettings(),
      window.sandscript.getScrollPositions(),
      window.sandscript.getDisplays(),
    ]).then(([status, savedSettings, savedScrollPositions, displayList]) => {
      setHooksStatus(status)
      const defaults: SandscriptSettings = {
        position: 'bottom-left',
        size: 'medium',
        theme: 'midnight',
        mode: 'chronological',
        bookIndex: 0,
        chapter: 1,
        textSize: 'medium',
        fontStyle: 'serif',
      }
      setSettings(Object.assign(defaults, savedSettings))
      scrollPositions.current = savedScrollPositions || {}
      setDisplays(displayList)
      setPhase(status.hooksInstalled ? 'reader' : 'onboarding')
    })
  }, [])

  useEffect(() => {
    const cleanup = window.sandscript.onCursorStatus(() => {})
    return cleanup
  }, [])

  useEffect(() => {
    const cleanup = window.sandscript.onDisplaysChanged((newDisplays) => {
      setDisplays(newDisplays)
    })
    return cleanup
  }, [])

  const handleInstall = useCallback(async () => {
    setPhase('installing')
    setError(null)
    const result = await window.sandscript.installHooks()
    if (result.success) {
      setPhase('done')
    } else {
      setError(result.error || 'Unknown error')
      setPhase('onboarding')
    }
  }, [])

  const handleSaveSettings = useCallback(async (next: SandscriptSettings) => {
    setSettings(next)
    await window.sandscript.saveSettings(next)
  }, [])

  const handleDismiss = useCallback(() => {
    window.sandscript.dismissReader()
  }, [])

  const handleNext = useCallback(() => {
    setSettings(prev => {
      const pos = getNextChapter(prev.bookIndex, prev.chapter)
      const next = { ...prev, ...pos }
      window.sandscript.saveSettings(next)
      return next
    })
  }, [])

  const handlePrev = useCallback(() => {
    setSettings(prev => {
      const pos = getPreviousChapter(prev.bookIndex, prev.chapter)
      const next = { ...prev, ...pos }
      window.sandscript.saveSettings(next)
      return next
    })
  }, [])

  const handleRandom = useCallback(() => {
    const pos = getRandomChapter()
    setSettings(prev => {
      const next = { ...prev, ...pos }
      window.sandscript.saveSettings(next)
      return next
    })
  }, [])

  const t = themes[settings.theme] || themes.midnight

  if (phase === 'loading') return <LoadingView t={t} />

  if (phase === 'onboarding' || phase === 'installing' || phase === 'done') {
    return (
      <OnboardingView
        phase={phase}
        hooksStatus={hooksStatus}
        error={error}
        onInstall={handleInstall}
        t={t}
      />
    )
  }

  if (phase === 'settings') {
    return (
      <SettingsView
        settings={settings}
        displays={displays}
        onSave={handleSaveSettings}
        onBack={() => setPhase('reader')}
        t={t}
      />
    )
  }

  return (
    <ReaderView
      bookIndex={settings.bookIndex}
      chapter={settings.chapter}
      mode={settings.mode}
      textSize={settings.textSize}
      fontStyle={settings.fontStyle}
      scrollPositions={scrollPositions}
      onScrollChange={persistScrollPositions}
      onNext={handleNext}
      onPrev={handlePrev}
      onRandom={handleRandom}
      onOpenSettings={() => setPhase('settings')}
      onDismiss={handleDismiss}
      t={t}
    />
  )
}

// --- Loading ---

function LoadingView({ t }: { t: ThemeColors }) {
  return (
    <div style={containerStyle}>
      <div style={cardS(t)}>
        <p style={{ color: t.textMuted, fontSize: 13, textAlign: 'center' as const }}>
          Loading...
        </p>
      </div>
    </div>
  )
}

// --- Onboarding ---

function OnboardingView({ phase, hooksStatus, error, onInstall, t }: {
  phase: 'onboarding' | 'installing' | 'done'
  hooksStatus: HooksStatus | null
  error: string | null
  onInstall: () => void
  t: ThemeColors
}) {
  return (
    <div style={containerStyle}>
      <div style={{ ...cardS(t), justifyContent: 'flex-start', gap: 0 }}>
        <div style={headerLabelS(t)}>SandScript</div>

        <p style={{ color: t.text, fontSize: 15, lineHeight: 1.5, margin: '8px 0 0 0', fontFamily: SERIF }}>
          Read scripture while Cursor works.
        </p>

        <p style={{ color: t.textMuted, fontSize: 12, lineHeight: 1.6, margin: '16px 0 0 0' }}>
          SandScript uses Cursor hooks to show a mini bible reader in the corner
          of your screen whenever the AI agent is actively working. When it finishes,
          the reader quietly tucks away.
        </p>

        <div style={{
          margin: '20px 0',
          padding: '12px 14px',
          background: t.btnBg,
          borderRadius: 8,
          border: `1px solid ${t.btnBorder}`,
        }}>
          <div style={{ ...sectionLabelS(t), marginBottom: 8 }}>What this will do</div>
          <ul style={{
            margin: 0, paddingLeft: 16, color: t.textMuted, fontSize: 12, lineHeight: 1.8, listStyleType: 'disc',
          }}>
            {!hooksStatus?.hooksFileExists && (
              <li>Create <code style={codeS(t)}>~/.cursor/hooks.json</code></li>
            )}
            {hooksStatus?.hooksFileExists && hooksStatus.existingHookCount > 0 && (
              <li>Merge with your existing hooks ({hooksStatus.existingHookCount} already configured)</li>
            )}
            {hooksStatus?.hooksFileExists && hooksStatus.existingHookCount === 0 && (
              <li>Add entries to <code style={codeS(t)}>~/.cursor/hooks.json</code></li>
            )}
            <li>Add <code style={codeS(t)}>sandscript-start.sh</code> and <code style={codeS(t)}>sandscript-stop.sh</code> to <code style={codeS(t)}>~/.cursor/hooks/</code></li>
          </ul>
        </div>

        {error && (
          <p style={{
            color: '#e87c7c', fontSize: 12, margin: '0 0 12px 0',
            padding: '8px 10px', background: 'rgba(232, 124, 124, 0.08)', borderRadius: 6,
          }}>
            {error}
          </p>
        )}

        {phase === 'done' ? (
          <div style={{ textAlign: 'center' as const, padding: '12px 0' }}>
            <p style={{ color: 'rgba(120, 200, 140, 0.9)', fontSize: 13, margin: '0 0 4px 0', fontWeight: 500 }}>
              Hooks installed
            </p>
            <p style={{ color: t.textMuted, fontSize: 11, margin: 0 }}>
              Restart Cursor to activate. This window will switch to overlay mode.
            </p>
          </div>
        ) : (
          <HoverButton
            label={phase === 'installing' ? 'Setting up...' : 'Set Up Cursor Hooks'}
            disabled={phase === 'installing'}
            onClick={onInstall}
            t={t}
            accent
          />
        )}
      </div>
    </div>
  )
}

// --- Reader ---

function ReaderView({ bookIndex, chapter, mode, textSize, fontStyle, scrollPositions, onScrollChange, onNext, onPrev, onRandom, onOpenSettings, onDismiss, t }: {
  bookIndex: number
  chapter: number
  mode: 'chronological' | 'random'
  textSize: string
  fontStyle: string
  scrollPositions: React.RefObject<Record<string, number>>
  onScrollChange: () => void
  onNext: () => void
  onPrev: () => void
  onRandom: () => void
  onOpenSettings: () => void
  onDismiss: () => void
  t: ThemeColors
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [cursorHidden, setCursorHidden] = useState(false)
  const chapterKey = `${bookIndex}-${chapter}`

  const usfm = getUsfmRef(bookIndex, chapter)
  const { passage, loading, error } = usePassage({
    versionId: NIV_VERSION_ID,
    usfm,
    format: 'html',
    include_headings: true,
    include_notes: false,
  })

  useEffect(() => {
    if (!loading && scrollRef.current) {
      const saved = scrollPositions.current?.[chapterKey] ?? 0
      scrollRef.current.scrollTop = saved
    }
  }, [chapterKey, loading, scrollPositions])

  const handleScroll = useCallback(() => {
    if (scrollRef.current && scrollPositions.current) {
      scrollPositions.current[chapterKey] = scrollRef.current.scrollTop
    }
    onScrollChange()
    setCursorHidden(true)
  }, [chapterKey, scrollPositions, onScrollChange])

  const handleMouseMove = useCallback(() => {
    if (cursorHidden) setCursorHidden(false)
  }, [cursorHidden])

  const label = getChapterLabel(bookIndex, chapter)

  return (
    <div style={containerStyle}>
      <div style={cardS(t)}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6,
        }}>
          <div style={headerLabelS(t)}>SandScript</div>
          <div style={{ display: 'flex', gap: 6 }}>
            <IconButton icon="gear" onClick={onOpenSettings} t={t} />
            <CloseWithSnooze onDismiss={onDismiss} t={t} />
          </div>
        </div>

        <div style={{
          fontSize: 13, fontFamily: SERIF, fontWeight: 600,
          color: t.accent, marginBottom: 6, letterSpacing: 0.3,
        }}>
          {label}
        </div>

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          onMouseMove={handleMouseMove}
          className={`reader-scroll${cursorHidden ? ' cursor-hidden' : ''}`}
          style={{
            flex: 1, overflow: 'auto', marginBottom: 8,
            scrollbarWidth: 'thin',
            scrollbarColor: `${t.btnBorder} transparent`,
          }}
        >
          {loading && (
            <p style={{ color: t.textMuted, fontSize: 12, fontFamily: MONO }}>
              Loading...
            </p>
          )}
          {error && (
            <p style={{ color: '#e87c7c', fontSize: 12 }}>
              Failed to load chapter
            </p>
          )}
          {passage?.content && (
            <div
              className="yv-passage"
              style={{
                color: t.text,
                fontSize: TEXT_SIZE_MAP[textSize] || 13,
                lineHeight: 1.7,
                fontFamily: FONT_FAMILY_MAP[fontStyle] || FONT_FAMILY_MAP.serif,
              }}
              dangerouslySetInnerHTML={{ __html: passage.content }}
            />
          )}
        </div>

        {passage?.reference && (
          <div style={{
            fontSize: 9, color: t.textMuted, marginBottom: 4,
            fontFamily: MONO, lineHeight: 1.4,
          }}>
            {passage.reference} (NIV)
          </div>
        )}

        <div style={{
          display: 'flex', gap: 6,
        }}>
          <NavButton label="Prev" onClick={onPrev} t={t} />
          {mode === 'random' && (
            <NavButton label="Random" onClick={onRandom} t={t} accent />
          )}
          <NavButton label="Next" onClick={onNext} t={t} />
        </div>
      </div>
    </div>
  )
}

// --- Settings ---

function SettingsView({ settings, displays, onSave, onBack, t }: {
  settings: SandscriptSettings
  displays: DisplayInfo[]
  onSave: (s: SandscriptSettings) => void
  onBack: () => void
  t: ThemeColors
}) {
  const update = (patch: Partial<SandscriptSettings>) => {
    onSave({ ...settings, ...patch })
  }

  const selectedDisplayId = settings.displayId ?? displays.find(d => d.isPrimary)?.id

  return (
    <div style={containerStyle}>
      <div style={cardS(t)}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexShrink: 0 }}>
          <div style={headerLabelS(t)}>Settings</div>
          <IconButton icon="x" onClick={onBack} t={t} />
        </div>

        <div style={{
          flex: 1, overflow: 'auto', scrollbarWidth: 'thin',
          scrollbarColor: `${t.btnBorder} transparent`,
        }}>
          {displays.length > 1 && (
            <div style={{ marginBottom: 16 }}>
              <div style={sectionLabelS(t)}>Display</div>
              <DisplayPicker
                displays={displays}
                selectedId={selectedDisplayId}
                position={settings.position}
                onSelect={(id) => update({ displayId: id })}
                t={t}
              />
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <div style={sectionLabelS(t)}>Reading Mode</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 6 }}>
              <ChoiceButton
                label="Chronological"
                active={settings.mode === 'chronological'}
                onClick={() => update({ mode: 'chronological' })}
                t={t}
              />
              <ChoiceButton
                label="Random"
                active={settings.mode === 'random'}
                onClick={() => update({ mode: 'random' })}
                t={t}
              />
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={sectionLabelS(t)}>Position</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginTop: 6 }}>
              {(['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const).map((pos) => (
                <ChoiceButton
                  key={pos}
                  label={pos.split('-').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')}
                  active={settings.position === pos}
                  onClick={() => update({ position: pos })}
                  t={t}
                />
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={sectionLabelS(t)}>Size</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 6 }}>
              {(['small', 'medium', 'large'] as const).map((sz) => (
                <ChoiceButton
                  key={sz}
                  label={sz === 'small' ? 'S' : sz === 'medium' ? 'M' : 'L'}
                  active={settings.size === sz}
                  onClick={() => update({ size: sz })}
                  t={t}
                />
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={sectionLabelS(t)}>Theme</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 6, marginTop: 6 }}>
              {(Object.keys(themes) as Array<keyof typeof themes>).map((key) => (
                <button
                  key={key}
                  onClick={() => update({ theme: key as SandscriptSettings['theme'] })}
                  style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
                    padding: '6px 2px', borderRadius: 8, cursor: 'pointer', transition: 'all 0.15s ease',
                    background: settings.theme === key ? t.btnHoverBg : 'transparent',
                    border: settings.theme === key ? `1px solid ${t.accent}` : `1px solid ${t.btnBorder}`,
                  }}
                >
                  <div style={{
                    width: 20, height: 20, borderRadius: 5,
                    background: themes[key].swatch,
                    border: `1px solid ${t.btnBorder}`,
                    boxShadow: settings.theme === key ? `0 0 6px ${themes[key].swatch}` : 'none',
                  }} />
                  <span style={{
                    fontSize: 8, fontFamily: MONO, color: settings.theme === key ? t.text : t.textMuted,
                    letterSpacing: 0.3,
                  }}>
                    {THEME_LABELS[key]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={sectionLabelS(t)}>Text Size</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 6, marginTop: 6 }}>
              {(['small', 'medium', 'large', 'xlarge'] as const).map((sz) => (
                <ChoiceButton
                  key={sz}
                  label={TEXT_SIZE_LABELS[sz]}
                  active={settings.textSize === sz}
                  onClick={() => update({ textSize: sz })}
                  t={t}
                />
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={sectionLabelS(t)}>Font</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginTop: 6 }}>
              {(['serif', 'sans', 'mono', 'literary', 'humanist', 'round'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => update({ fontStyle: f })}
                  style={{
                    padding: '6px 0', borderRadius: 6, cursor: 'pointer', transition: 'all 0.15s ease',
                    fontSize: 11,
                    fontFamily: FONT_FAMILY_MAP[f],
                    background: settings.fontStyle === f ? t.btnHoverBg : 'transparent',
                    border: settings.fontStyle === f ? `1px solid ${t.accent}` : `1px solid ${t.btnBorder}`,
                    color: settings.fontStyle === f ? t.text : t.textMuted,
                  }}
                >
                  {FONT_STYLE_LABELS[f]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ flexShrink: 0 }}>
          <HoverButton label="Done" onClick={onBack} t={t} accent />
        </div>
      </div>
    </div>
  )
}

// --- Shared components ---

function DisplayPicker({ displays, selectedId, position, onSelect, t }: {
  displays: DisplayInfo[]
  selectedId: number | undefined
  position: string
  onSelect: (id: number) => void
  t: ThemeColors
}) {
  const minX = Math.min(...displays.map(d => d.bounds.x))
  const minY = Math.min(...displays.map(d => d.bounds.y))
  const maxX = Math.max(...displays.map(d => d.bounds.x + d.bounds.width))
  const maxY = Math.max(...displays.map(d => d.bounds.y + d.bounds.height))
  const totalW = maxX - minX
  const totalH = maxY - minY

  const CONTAINER_WIDTH = 260
  const aspectRatio = totalH / totalW
  const containerHeight = Math.max(40, Math.min(100, CONTAINER_WIDTH * aspectRatio))
  const scale = Math.min(
    (CONTAINER_WIDTH - 8) / totalW,
    (containerHeight - 8) / totalH,
  )

  const posCorner = (() => {
    switch (position) {
      case 'top-left': return { alignX: 'left', alignY: 'top' }
      case 'top-right': return { alignX: 'right', alignY: 'top' }
      case 'bottom-right': return { alignX: 'right', alignY: 'bottom' }
      default: return { alignX: 'left', alignY: 'bottom' }
    }
  })()

  return (
    <div style={{
      marginTop: 8,
      padding: '10px 0',
      display: 'flex',
      justifyContent: 'center',
    }}>
      <div style={{
        position: 'relative',
        width: CONTAINER_WIDTH,
        height: containerHeight,
      }}>
        {displays.map((d) => {
          const isSelected = d.id === selectedId
          const x = (d.bounds.x - minX) * scale + 4
          const y = (d.bounds.y - minY) * scale + 4
          const w = d.bounds.width * scale
          const h = d.bounds.height * scale

          const dotSize = 4
          const dotMargin = Math.max(3, w * 0.08)
          const dotX = posCorner.alignX === 'left' ? dotMargin : w - dotMargin - dotSize
          const dotY = posCorner.alignY === 'top' ? dotMargin : h - dotMargin - dotSize

          return (
            <button
              key={d.id}
              onClick={() => onSelect(d.id)}
              title={d.isPrimary ? `${d.label} (Primary)` : d.label}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: w,
                height: h,
                borderRadius: 4,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                background: isSelected
                  ? t.accent.replace(/[\d.]+\)$/, '0.15)')
                  : t.btnBg,
                border: isSelected
                  ? `1.5px solid ${t.accent}`
                  : `1px solid ${t.btnBorder}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                gap: 1,
                padding: 0,
                overflow: 'hidden',
              }}
              onMouseEnter={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.background = t.btnHoverBg
                  e.currentTarget.style.borderColor = t.textMuted
                }
              }}
              onMouseLeave={(e) => {
                if (!isSelected) {
                  e.currentTarget.style.background = t.btnBg
                  e.currentTarget.style.borderColor = t.btnBorder.replace(/[\d.]+\)$/, '0.1)')
                }
              }}
            >
              {isSelected && (
                <div style={{
                  position: 'absolute',
                  left: dotX,
                  top: dotY,
                  width: dotSize,
                  height: dotSize,
                  borderRadius: '50%',
                  background: t.accent,
                  boxShadow: `0 0 4px ${t.accent}`,
                }} />
              )}
              <span style={{
                fontSize: Math.max(7, Math.min(9, w * 0.1)),
                fontFamily: MONO,
                color: isSelected ? t.text : t.textMuted,
                letterSpacing: 0.3,
                lineHeight: 1,
                pointerEvents: 'none',
              }}>
                {d.isPrimary ? d.label || 'Primary' : d.label || `Display`}
              </span>
              {d.isPrimary && (
                <span style={{
                  fontSize: Math.max(5, Math.min(7, w * 0.07)),
                  fontFamily: MONO,
                  color: t.accentMuted,
                  letterSpacing: 0.5,
                  lineHeight: 1,
                  textTransform: 'uppercase',
                  pointerEvents: 'none',
                }}>
                  primary
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function NavButton({ label, onClick, t, accent }: {
  label: string
  onClick: () => void
  t: ThemeColors
  accent?: boolean
}) {
  const baseBg = accent ? t.accentMuted.replace(/[\d.]+\)$/, '0.2)') : t.btnBg
  const hoverBg = accent ? t.accentMuted.replace(/[\d.]+\)$/, '0.3)') : t.btnHoverBg
  const baseText = accent ? t.text : t.btnText
  const hoverText = accent ? t.text : t.btnHoverText

  return (
    <button
      onClick={onClick}
      style={{
        flex: 1, padding: '6px 0', borderRadius: 6, cursor: 'pointer',
        transition: 'all 0.15s ease', fontSize: 11, fontFamily: MONO,
        background: baseBg,
        border: `1px solid ${accent ? t.accent : t.btnBorder}`,
        color: baseText,
      }}
      onMouseEnter={(e) => { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = hoverText }}
      onMouseLeave={(e) => { e.currentTarget.style.background = baseBg; e.currentTarget.style.color = baseText }}
    >
      {label}
    </button>
  )
}

function HoverButton({ label, onClick, t, disabled, accent }: {
  label: string
  onClick: () => void
  t: ThemeColors
  disabled?: boolean
  accent?: boolean
}) {
  const baseBg = accent ? t.accentMuted.replace(/[\d.]+\)$/, '0.2)') : t.btnBg
  const hoverBg = accent ? t.accentMuted.replace(/[\d.]+\)$/, '0.3)') : t.btnHoverBg
  const baseText = accent ? t.text : t.btnText
  const hoverText = accent ? t.text : t.btnHoverText

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        marginTop: 12, background: disabled ? t.btnBg : baseBg,
        border: `1px solid ${accent ? t.accent : t.btnBorder}`, borderRadius: 8,
        color: disabled ? t.textMuted : baseText,
        fontSize: 12, fontFamily: MONO, padding: '8px 0',
        cursor: disabled ? 'wait' : 'pointer', transition: 'all 0.15s ease', width: '100%',
      }}
      onMouseEnter={(e) => { if (!disabled) { e.currentTarget.style.background = hoverBg; e.currentTarget.style.color = hoverText } }}
      onMouseLeave={(e) => { if (!disabled) { e.currentTarget.style.background = baseBg; e.currentTarget.style.color = baseText } }}
    >
      {label}
    </button>
  )
}

function ChoiceButton({ label, active, onClick, t }: {
  label: string
  active: boolean
  onClick: () => void
  t: ThemeColors
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '6px 0', borderRadius: 6, cursor: 'pointer', transition: 'all 0.15s ease',
        fontSize: 11, fontFamily: MONO,
        background: active ? t.btnHoverBg : 'transparent',
        border: active ? `1px solid ${t.accent}` : `1px solid ${t.btnBorder}`,
        color: active ? t.text : t.textMuted,
      }}
    >
      {label}
    </button>
  )
}

const SNOOZE_OPTIONS = [
  { key: '30m', label: 'Hide for 30 minutes' },
  { key: '1h', label: 'Hide for 1 hour' },
  { key: '3h', label: 'Hide for 3 hours' },
  { key: 'rest-of-day', label: 'Hide for rest of day' },
] as const

function CloseWithSnooze({ onDismiss, t }: { onDismiss: () => void; t: ThemeColors }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  const handleSnooze = (duration: string) => {
    setOpen(false)
    window.sandscript.snoozeReader(duration)
  }

  return (
    <div ref={ref} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <div style={{
        display: 'flex', alignItems: 'center',
        border: `1px solid ${t.btnBorder}`, borderRadius: 6, overflow: 'hidden',
      }}>
        <button
          onClick={onDismiss}
          style={{
            background: 'transparent', border: 'none', cursor: 'pointer', padding: '4px 5px',
            color: t.textMuted, transition: 'color 0.15s ease', display: 'flex', alignItems: 'center',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = t.text }}
          onMouseLeave={(e) => { e.currentTarget.style.color = t.textMuted }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
        <div style={{ width: 1, height: 16, background: t.btnBorder }} />
        <button
          onClick={() => setOpen(prev => !prev)}
          style={{
            background: open ? t.btnHoverBg : 'transparent', border: 'none', cursor: 'pointer',
            padding: '4px 4px', color: t.textMuted, transition: 'all 0.15s ease',
            display: 'flex', alignItems: 'center',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = t.text; e.currentTarget.style.background = t.btnHoverBg }}
          onMouseLeave={(e) => { e.currentTarget.style.color = t.textMuted; if (!open) e.currentTarget.style.background = 'transparent' }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>
      </div>

      {open && (
        <div style={{
          position: 'absolute', top: '100%', right: 0, marginTop: 4,
          background: t.bg, border: `1px solid ${t.cardBorder}`,
          borderRadius: 8, padding: '4px 0', minWidth: 180,
          backdropFilter: 'blur(20px)',
          boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
          zIndex: 100,
        }}>
          {SNOOZE_OPTIONS.map(opt => (
            <button
              key={opt.key}
              onClick={() => handleSnooze(opt.key)}
              style={{
                display: 'block', width: '100%', textAlign: 'left',
                padding: '7px 14px', background: 'transparent', border: 'none',
                color: t.btnText, fontSize: 11, fontFamily: MONO,
                cursor: 'pointer', transition: 'all 0.12s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = t.btnHoverBg; e.currentTarget.style.color = t.btnHoverText }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = t.btnText }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function IconButton({ icon, onClick, t }: { icon: 'gear' | 'x'; onClick: () => void; t: ThemeColors }) {
  const svg = icon === 'gear'
    ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
    : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>

  return (
    <button
      onClick={onClick}
      style={{
        background: 'transparent', border: 'none', cursor: 'pointer', padding: 4,
        color: t.textMuted, transition: 'color 0.15s ease', display: 'flex', alignItems: 'center',
      }}
      onMouseEnter={(e) => { e.currentTarget.style.color = t.text }}
      onMouseLeave={(e) => { e.currentTarget.style.color = t.textMuted }}
    >
      {svg}
    </button>
  )
}

// --- Shared styles ---

const SERIF = "'Georgia', 'Times New Roman', serif"
const MONO = "'SF Mono', 'Fira Code', monospace"

const containerStyle: React.CSSProperties = {
  width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
  padding: 6, boxSizing: 'border-box', userSelect: 'none',
}

function cardS(t: ThemeColors): React.CSSProperties {
  return {
    background: t.bg, borderRadius: 14, padding: '20px 22px', width: '100%', height: '100%',
    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    border: `1px solid ${t.cardBorder}`, backdropFilter: 'blur(20px)', overflow: 'hidden',
  }
}

function headerLabelS(t: ThemeColors): React.CSSProperties {
  return {
    fontSize: 11, fontFamily: MONO, color: t.accent, letterSpacing: 2, textTransform: 'uppercase',
  }
}

function sectionLabelS(t: ThemeColors): React.CSSProperties {
  return {
    fontSize: 10, fontFamily: MONO, color: t.accentMuted, letterSpacing: 1.5, textTransform: 'uppercase' as const,
  }
}

function codeS(t: ThemeColors): React.CSSProperties {
  return {
    fontFamily: MONO, fontSize: 11, background: t.codeBg, padding: '1px 5px', borderRadius: 3, color: t.codeText,
  }
}

export default App
