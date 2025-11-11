
import React, { useState } from 'react'
import Sidebar from './components/Sidebar'
import ChatWindow from './components/ChatWindow'
import { ChatProvider } from './context/ChatContext'

const Shell: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="h-screen w-screen flex flex-col">
      {/* Mobile top bar */}
      <div className="md:hidden flex items-center justify-between border-b bg-white px-4 py-3">
        <button
          className="rounded-lg border px-3 py-1"
          onClick={() => setMobileOpen(true)}
          aria-label="Open sessions"
        >
          ☰
        </button>
        <div className="font-semibold">AI Chat</div>
        <div className="w-8" />
      </div>

      <div className="flex-1 grid grid-cols-1 md:grid-cols-[280px,1fr] md:gap-0 h-full">
        {/* Sidebar (desktop) */}
        <aside className="hidden md:block border-r bg-neutral-50">
          <Sidebar />
        </aside>

        {/* Sidebar (mobile drawer) */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div className="absolute inset-0 bg-black/30" onClick={() => setMobileOpen(false)} />
            <div className="absolute left-0 top-0 h-full w-[80%] max-w-[320px] bg-white shadow-xl">
              <div className="flex items-center justify-between border-b px-3 py-2">
                <div className="font-semibold">Sessions</div>
                <button className="rounded-lg border px-3 py-1" onClick={() => setMobileOpen(false)}>✕</button>
              </div>
              <Sidebar onCloseMobile={() => setMobileOpen(false)} />
            </div>
          </div>
        )}

        {/* Chat */}
        <main className="h-full">
          <ChatWindow />
        </main>
      </div>
    </div>
  )
}

const App: React.FC = () => (
  <ChatProvider>
    <Shell />
  </ChatProvider>
)

export default App
