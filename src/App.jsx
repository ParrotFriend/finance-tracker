import React, { useState } from 'react'
import { useAuth } from './hooks/useAuth'
import { Login } from './pages/Login'
import { Summary } from './pages/Summary'
import { SalesExpenses } from './pages/SalesExpenses'
import { Orders } from './pages/Orders'
import { Resellers } from './pages/Resellers'
import { Transfers } from './pages/Transfers'
import { Reports } from './pages/Reports'
import { 
  LayoutDashboard, 
  TrendingUp, 
  Package, 
  Users, 
  ArrowRightLeft, 
  BarChart3,
  LogOut,
  Menu,
  X
} from 'lucide-react'

function App() {
  const { user, loading, signIn, signUp, signOut } = useAuth()
  const [activeTab, setActiveTab] = useState('summary')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Login onSignIn={signIn} onSignUp={signUp} />
  }

  const tabs = [
    { id: 'summary', label: 'Summary', icon: LayoutDashboard, component: Summary },
    { id: 'sales', label: 'Sales & Expenses', icon: TrendingUp, component: SalesExpenses },
    { id: 'orders', label: 'Orders', icon: Package, component: Orders },
    { id: 'resellers', label: 'Resellers', icon: Users, component: Resellers },
    { id: 'transfers', label: 'Transfers', icon: ArrowRightLeft, component: Transfers },
    { id: 'reports', label: 'Reports', icon: BarChart3, component: Reports },
  ]

  const ActiveComponent = tabs.find(t => t.id === activeTab)?.component || Summary

  const handleSignOut = async () => {
    if (confirm('Are you sure you want to sign out?')) {
      await signOut()
    }
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-primary-700 rounded-xl flex items-center justify-center">
                <LayoutDashboard className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-display font-bold text-slate-900">Finance Tracker</h1>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <button
                onClick={handleSignOut}
                className="hidden md:flex items-center gap-2 px-4 py-2 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
              
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:block border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex gap-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`tab ${activeTab === tab.id ? 'tab-active' : ''} flex items-center gap-2`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white animate-slide-down">
            <nav className="px-4 py-2 space-y-1">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id)
                    setIsMobileMenuOpen(false)
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === tab.id 
                      ? 'bg-primary-50 text-primary-700' 
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  {tab.label}
                </button>
              ))}
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-danger-600 hover:bg-danger-50 transition-colors"
              >
                <LogOut className="w-5 h-5" />
                Sign Out
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
        <ActiveComponent />
      </main>
    </div>
  )
}

export default App
