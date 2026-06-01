import React, { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { EntryProvider } from './context/EntryContext'
import AuthForm from './components/AuthForm'
import Dashboard from './pages/Dashboard'
import EntryWorkspace from './pages/EntryWorkspace'
import WeeklyReport from './pages/WeeklyReport'
import JournalList from './pages/JournalList'
import Settings from './pages/Settings'
import Onboarding from './pages/Onboarding'

function AppContent() {
  const { user, loading } = useAuth()
  const [activeTab, setActiveTab] = useState('Home') // Home | Journal | Reflect | You
  const [inWorkspace, setInWorkspace] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col justify-center items-center space-y-4">
        <div className="animate-spin h-10 w-10 border-4 border-amber border-t-transparent rounded-full"></div>
        <p className="text-sm font-serif italic text-charcoal/60">Opening Citadel Gatehouse...</p>
      </div>
    )
  }

  if (!user) {
    return <AuthForm />
  }

  const needsOnboarding = user && (!user.displayName || !user.desiredIdentity)
  if (needsOnboarding) {
    return <Onboarding />
  }

  // Render workspace overlay if active
  if (inWorkspace) {
    return (
      <EntryWorkspace
        onBack={() => setInWorkspace(false)}
      />
    )
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'Home':
        return (
          <Dashboard
            setActiveTab={setActiveTab}
            onBeginEntry={() => setInWorkspace(true)}
          />
        )
      case 'Journal':
        return (
          <JournalList
            onWriteFirstEntry={() => setInWorkspace(true)}
          />
        )
      case 'Reflect':
        return <WeeklyReport />
      case 'You':
        return <Settings />
      default:
        return <Dashboard setActiveTab={setActiveTab} onBeginEntry={() => setInWorkspace(true)} />
    }
  }

  return (
    <div className="min-h-screen bg-transparent text-charcoal flex flex-col md:flex-row pb-20 md:pb-0 md:pl-64">
      {/* Sidebar Navigation for Desktop */}
      <aside className="hidden md:flex flex-col justify-between fixed top-0 left-0 bottom-0 w-64 bg-white/45 border-r border-charcoal/5 p-6 backdrop-blur-md z-20 font-sans">
        <div className="space-y-8">
          {/* Logo */}
          <div className="space-y-1">
            <p className="text-[9px] font-bold tracking-[0.3em] text-amber uppercase">Havendew</p>
            <div className="flex items-center gap-1.5">
              <h2 className="text-xl font-serif text-charcoal tracking-wide">SOVEREIGN</h2>
              <svg className="w-4 h-4 text-[#75C9C8] animate-pulse shrink-0" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 3 C12 8.5 15.5 12 21 12 C15.5 12 12 15.5 12 21 C12 15.5 8.5 12 3 12 C8.5 12 12 8.5 12 3 Z" />
              </svg>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-2">
            {[
              { id: 'Home', label: 'Today', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /> },
              { id: 'Journal', label: 'Chapters', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /> },
              { id: 'Reflect', label: 'Soul Report', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2m0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /> },
              { id: 'You', label: 'Identity', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /> }
            ].map(tab => {
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                    active
                      ? 'bg-charcoal text-[#FAF9F6] shadow-sm font-semibold'
                      : 'text-charcoal/60 hover:bg-charcoal/5 hover:text-charcoal'
                  }`}
                >
                  <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    {tab.icon}
                  </svg>
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* User Card */}
        <div className="border-t border-charcoal/5 pt-4">
          <p className="text-[10px] font-bold tracking-wider text-charcoal/30 uppercase">Vault Session</p>
          <p className="text-xs text-charcoal font-medium mt-1 truncate">{user.name}</p>
          <p className="text-[10px] text-charcoal/50 mt-0.5 truncate">{user.email}</p>
        </div>
      </aside>

      {/* Main Tab Render Space */}
      <main className="flex-1 w-full relative">
        {renderTabContent()}
      </main>

      {/* Bottom Navigation for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-16 bg-white/40 border-t border-charcoal/5 flex justify-around items-center z-20 backdrop-blur-md px-2 font-sans">
        {[
          { id: 'Home', label: 'Today', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /> },
          { id: 'Journal', label: 'Chapters', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /> },
          { id: 'Reflect', label: 'Soul Report', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2m0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /> },
          { id: 'You', label: 'Identity', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /> }
        ].map(tab => {
          const active = activeTab === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center justify-center flex-1 h-full py-2 transition-all duration-300"
            >
              <svg className={`h-5.5 w-5.5 transition-colors ${active ? 'text-charcoal' : 'text-amber/60'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {tab.icon}
              </svg>
              <span className={`text-[10px] mt-0.5 transition-colors ${active ? 'text-charcoal font-semibold' : 'text-amber/60 font-light'}`}>
                {tab.label}
              </span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <EntryProvider>
        <AppContent />
      </EntryProvider>
    </AuthProvider>
  )
}
