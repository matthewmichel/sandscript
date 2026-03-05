import { Monitor, Apple, Code2, Zap, Layout } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white selection:bg-blue-500/30">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/sandscript-logo-square.png"
              alt="Sandscript logo"
              className="w-8 h-8 rounded-md bg-white p-0.5 object-cover"
            />
            <span className="text-xl font-bold bg-linear-to-r from-white to-white/70 bg-clip-text text-transparent">
              Sandscript
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a href="#download" className="btn btn-sm btn-outline text-white hover:bg-white hover:text-black rounded-full px-6">
              Download
            </a>
          </div>
        </div>
      </nav>

      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <section className="px-6 py-20 text-center relative overflow-hidden">
          {/* Background Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-blue-500/10 rounded-full blur-[120px] -z-10" />

          <div className="max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm font-medium text-blue-400 mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-400"></span>
              </span>
              v1.0 is now live
            </div>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight">
              Stay Rooted While You <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-400 to-cyan-300">
                Build The Future.
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-white/60 mb-12 max-w-2xl mx-auto leading-relaxed">
              The ultimate Scripture overlay for the Cursor IDE. Seamlessly integrate the Word into your workflow without losing focus.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center" id="download">
              <a href="https://github.com/your-username/sandscript/releases/latest/download/Sandscript-mac.dmg" className="btn bg-white hover:bg-white/90 text-black border-none rounded-full px-8 h-14 text-base">
                <Apple className="w-5 h-5" />
                Download for Mac
              </a>
              <a href="https://github.com/your-username/sandscript/releases/latest/download/Sandscript-win.exe" className="btn bg-white/5 border-white/10 hover:bg-white/10 rounded-full px-8 h-14 text-base text-white">
                <Monitor className="w-5 h-5" />
                Download for Windows
              </a>
            </div>
          </div>
        </section>

        {/* Mockup Section */}
        <section className="px-6 py-12">
          <div className="max-w-6xl mx-auto">
            <div className="bg-[#1e1e1e] text-white/80 w-full shadow-2xl relative border border-white/10 rounded-2xl overflow-hidden">
              {/* Fake IDE Tabs */}
              <div className="flex items-center gap-2 px-4 py-2 border-b border-white/10 bg-[#181818]">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                </div>
                <div className="ml-4 text-xs text-white/40 font-mono">App.tsx</div>
              </div>

              <div className="relative h-[520px] bg-[#1a1a1a]">
                <div className="h-full grid grid-cols-[190px_1fr_280px]">
                  <aside className="border-r border-white/10 bg-[#171717] p-3">
                    <div className="text-[10px] text-white/40 uppercase tracking-[0.2em] mb-3">Explorer</div>
                    <div className="space-y-1 text-xs">
                      <div className="text-white/50">src</div>
                      <div className="pl-3 text-white/40">components</div>
                      <div className="pl-6 text-white/35">Overlay.tsx</div>
                      <div className="pl-6 text-white/35">Reader.tsx</div>
                      <div className="pl-3 text-white/40">hooks</div>
                      <div className="pl-6 text-white/35">usePassage.ts</div>
                      <div className="pl-3 text-blue-300">App.tsx</div>
                      <div className="pl-3 text-white/40">main.tsx</div>
                    </div>
                  </aside>

                  <div className="p-4 pt-6 font-mono text-sm leading-relaxed overflow-hidden bg-[#1e1e1e] border-r border-white/10">
                    <pre data-prefix="1" className="text-white/40"><code className="text-purple-400">import</code> <code className="text-blue-400">&#123; useState, useEffect &#125;</code> <code className="text-purple-400">from</code> <code className="text-green-400">'react'</code>;</pre>
                    <pre data-prefix="2" className="text-white/40"><code className="text-purple-400">import</code> <code className="text-blue-400">&#123; usePassage &#125;</code> <code className="text-purple-400">from</code> <code className="text-green-400">'@youversion/platform-react-hooks'</code>;</pre>
                    <pre data-prefix="3" className="text-white/40"><code></code></pre>
                    <pre data-prefix="4" className="text-white/40"><code className="text-purple-400">export function</code> <code className="text-yellow-200">ReaderView</code>() &#123;</pre>
                    <pre data-prefix="5" className="text-white/40"><code>  <code className="text-purple-400">const</code> <code className="text-blue-400">&#123; passage, loading &#125;</code> = <code className="text-yellow-200">usePassage</code>(&#123;</code></pre>
                    <pre data-prefix="6" className="text-white/40"><code>    versionId: <code className="text-orange-400">111</code>, usfm: <code className="text-green-400">'PSA.119'</code>, format: <code className="text-green-400">'html'</code>,</code></pre>
                    <pre data-prefix="7" className="text-white/40"><code>  &#125;);</code></pre>
                    <pre data-prefix="8" className="text-white/40"><code></code></pre>
                    <pre data-prefix="9" className="text-white/40"><code>  <code className="text-purple-400">return</code> &lt;<code className="text-blue-400">main</code>&gt;...&lt;/<code className="text-blue-400">main</code>&gt;;</code></pre>
                    <pre data-prefix="10" className="text-white/40"><code>&#125;</code></pre>
                  </div>

                  <aside className="bg-[#191919] p-3 flex flex-col">
                    <div className="text-[10px] text-white/40 uppercase tracking-[0.2em] mb-3">Agent</div>
                    <div className="flex-1 rounded-lg border border-white/10 bg-[#151515] p-3 overflow-hidden">
                      <p className="text-[11px] text-white/40 mb-3">Conversation</p>
                      <div className="space-y-2">
                        <div className="rounded-md bg-white/5 border border-white/10 p-2 text-[11px] text-white/70 max-w-[85%]">
                          Add a scripture reader overlay while agent runs.
                        </div>
                        <div className="message-send rounded-md bg-blue-500/15 border border-blue-300/30 p-2 text-[11px] text-blue-100 ml-auto max-w-[90%]">
                          Build a beautiful landing page mockup for this behavior.
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 rounded-lg border border-white/10 bg-[#151515] px-3 py-2 text-[11px] text-white/40">
                      Send message to Cursor...
                    </div>
                  </aside>
                </div>
              </div>

              {/* The Sandscript Overlay Mock */}
              <div className="overlay-pop absolute bottom-5 left-5 w-[360px] h-[310px] z-10 flex flex-col justify-between"
                    style={{
                      background: 'rgba(15, 15, 20, 0.92)',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      borderRadius: '14px',
                      padding: '20px 22px',
                      backdropFilter: 'blur(20px)',
                      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.55)',
                      overflow: 'hidden',
                    }}>
                
                {/* Header */}
                <div className="flex items-center justify-between mb-[6px]">
                  <div style={{
                    fontSize: 11, fontFamily: "'SF Mono', 'Fira Code', monospace", 
                    color: 'rgba(180, 160, 120, 0.7)', letterSpacing: 2, textTransform: 'uppercase'
                  }}>SandScript</div>
                  <div className="flex gap-[6px] items-center">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(235, 230, 220, 0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1 hover:stroke-white transition-colors cursor-pointer"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                    <div className="flex items-center rounded-md overflow-hidden cursor-pointer" style={{ border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                      <div style={{ padding: '4px 5px', display: 'flex' }} className="hover:bg-white/10 transition-colors">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(235, 230, 220, 0.5)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="hover:stroke-white transition-colors"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                      </div>
                      <div style={{ width: 1, height: 16, background: 'rgba(255, 255, 255, 0.1)' }} />
                      <div style={{ padding: '4px', display: 'flex' }} className="hover:bg-white/10 transition-colors">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="rgba(235, 230, 220, 0.5)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="hover:stroke-white transition-colors"><polyline points="6 9 12 15 18 9"/></svg>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{
                  fontSize: 13, fontFamily: "'Georgia', 'Times New Roman', serif", fontWeight: 600,
                  color: 'rgba(180, 160, 120, 0.7)', marginBottom: 6, letterSpacing: 0.3
                }}>
                  Psalm 119
                </div>

                <div className="custom-scrollbar" style={{
                  flex: 1, overflowY: 'auto', overflowX: 'hidden', marginBottom: 8, color: 'rgba(235, 230, 220, 0.95)',
                  fontSize: 13, lineHeight: 1.7, fontFamily: "'Georgia', 'Times New Roman', serif",
                  paddingRight: '10px'
                }}>
                  <div style={{ marginBottom: '1em' }}>
                    <sup style={{ fontSize: '0.7em', paddingRight: '4px', color: 'rgba(180, 160, 120, 0.7)', fontWeight: 'bold' }}>105</sup>
                    Your word is a lamp for my feet, a light on my path.
                  </div>
                  <div style={{ marginBottom: '1em' }}>
                    <sup style={{ fontSize: '0.7em', paddingRight: '4px', color: 'rgba(180, 160, 120, 0.7)', fontWeight: 'bold' }}>106</sup>
                    I have taken an oath and confirmed it, that I will follow your righteous laws.
                  </div>
                  <div style={{ marginBottom: '1em' }}>
                    <sup style={{ fontSize: '0.7em', paddingRight: '4px', color: 'rgba(180, 160, 120, 0.7)', fontWeight: 'bold' }}>107</sup>
                    I have suffered much; preserve my life, LORD, according to your word.
                  </div>
                </div>

                <div style={{
                  fontSize: 9, color: 'rgba(235, 230, 220, 0.5)', marginBottom: 4,
                  fontFamily: "'SF Mono', 'Fira Code', monospace", lineHeight: 1.4,
                }}>
                  Psa 119:105-107 (NIV)
                </div>

                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="hover:bg-white/10 hover:text-white transition-colors cursor-pointer" style={{
                    flex: 1, padding: '6px 0', borderRadius: 6, fontSize: 11, fontFamily: "'SF Mono', 'Fira Code', monospace",
                    background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.1)', color: 'rgba(235, 230, 220, 0.7)',
                  }}>Prev</button>
                  <button className="hover:bg-white/10 hover:text-white transition-colors cursor-pointer" style={{
                    flex: 1, padding: '6px 0', borderRadius: 6, fontSize: 11, fontFamily: "'SF Mono', 'Fira Code', monospace",
                    background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.1)', color: 'rgba(235, 230, 220, 0.7)',
                  }}>Next</button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="px-6 py-24">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Code with Purpose</h2>
              <p className="text-white/60 max-w-2xl mx-auto">Everything you need to keep your mind renewed while writing code, built specifically for the tools you already use.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white/5 border border-white/5 rounded-3xl p-8 hover:bg-white/10 transition-colors">
                <div className="w-12 h-12 bg-blue-500/20 rounded-2xl flex items-center justify-center mb-6">
                  <Code2 className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold mb-3">Cursor Native</h3>
                <p className="text-white/60 leading-relaxed">
                  Designed explicitly to overlay seamlessly on top of the Cursor IDE without breaking your workflow.
                </p>
              </div>

              <div className="bg-white/5 border border-white/5 rounded-3xl p-8 hover:bg-white/10 transition-colors">
                <div className="w-12 h-12 bg-blue-500/20 rounded-2xl flex items-center justify-center mb-6">
                  <Layout className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold mb-3">Unobtrusive UI</h3>
                <p className="text-white/60 leading-relaxed">
                  Gorgeous, translucent glassmorphism that feels like a native part of your operating system.
                </p>
              </div>

              <div className="bg-white/5 border border-white/5 rounded-3xl p-8 hover:bg-white/10 transition-colors">
                <div className="w-12 h-12 bg-blue-500/20 rounded-2xl flex items-center justify-center mb-6">
                  <Zap className="w-6 h-6 text-blue-400" />
                </div>
                <h3 className="text-xl font-bold mb-3">Always Fresh</h3>
                <p className="text-white/60 leading-relaxed">
                  Daily curated verses delivered right to your screen. Stay inspired and focused on what truly matters.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#050505] py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 opacity-80">
            <img
              src="/sandscript-logo-square.png"
              alt="Sandscript logo"
              className="w-5 h-5 rounded bg-white p-0.5 object-cover"
            />
            <span className="font-bold">Sandscript</span>
          </div>
          <p className="text-sm text-white/40">
            © {new Date().getFullYear()} Sandscript. Built with purpose.
          </p>
          <div className="flex gap-4 text-sm text-white/60">
            <a href="#" className="hover:text-white transition-colors">GitHub</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;