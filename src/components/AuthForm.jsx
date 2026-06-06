import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function AuthForm() {
  const { login, register } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [mode, setMode] = useState('login')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all credentials.')
      return
    }
    if (mode === 'signup' && !name.trim()) {
      setError('Please specify your name.')
      return
    }

    setError('')
    setLoading(true)

    try {
      if (mode === 'login') {
        await login(email.trim(), password)
      } else {
        await register(name.trim(), email.trim(), password)
      }
    } catch (err) {
      console.error(err)
      setError(err.message || 'Authentication failed. Please verify credentials.')
      setLoading(false)
    }
  }

  const handleDemoLogin = async () => {
    setError('')
    setLoading(true)
    try {
      await login('demo@havendew.com', 'demo123')
    } catch (err) {
      try {
        await register('Demo User', 'demo@havendew.com', 'demo123')
      } catch (regErr) {
        setError('Demo login failed. ' + regErr.message)
      }
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] px-4 py-16 flex flex-col justify-center items-center font-sans">
      <div className="w-full max-w-md bg-white/70 border border-white/90 shadow-glass rounded-3xl p-8 space-y-8 backdrop-blur-md">
        
        {/* Logo Banner */}
        <div className="text-center">
          <p className="text-[11px] font-bold tracking-[0.3em] text-amber uppercase">Havendew</p>
          <h1 className="mt-2 text-4xl font-serif font-light text-charcoal tracking-wide">
            {mode === 'login' ? 'HAVENDEW 🌸' : 'BEGIN JOURNALING'}
          </h1>
          <p className="mt-2 text-xs text-charcoal/50 font-light max-w-xs mx-auto leading-relaxed">
            A beautiful space to write, reflect, and understand yourself.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200/50 text-red-600 rounded-xl p-3.5 text-xs text-center font-medium animate-fadeIn">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold tracking-[0.1em] text-charcoal/50 uppercase">Display Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                type="text"
                className="w-full bg-white/40 border border-charcoal/10 rounded-xl px-4 py-3 text-sm text-charcoal outline-none focus:border-amber focus:bg-white transition-all"
                placeholder="E.g. Katherine"
                required
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold tracking-[0.1em] text-charcoal/50 uppercase">Email Address</label>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              className="w-full bg-white/40 border border-charcoal/10 rounded-xl px-4 py-3 text-sm text-charcoal outline-none focus:border-amber focus:bg-white transition-all"
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold tracking-[0.1em] text-charcoal/50 uppercase">Password</label>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              className="w-full bg-white/40 border border-charcoal/10 rounded-xl px-4 py-3 text-sm text-charcoal outline-none focus:border-amber focus:bg-white transition-all"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-charcoal hover:bg-charcoal/90 text-[#FAF9F6] text-xs font-bold tracking-[0.2em] uppercase py-4 rounded-xl shadow-md transition-all transform active:scale-95 duration-200 mt-2 flex justify-center items-center"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-[#FAF9F6] border-t-transparent"></div>
            ) : (
              mode === 'login' ? 'Log In' : 'Sign Up'
            )}
          </button>

          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full bg-amber/10 hover:bg-amber/20 text-amber text-xs font-bold tracking-[0.2em] uppercase py-4 rounded-xl transition-all transform active:scale-95 duration-200 mt-3 flex justify-center items-center"
          >
            {mode === 'login' ? 'Try Demo Account' : 'Sign Up With Demo'}
          </button>
        </form>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login')
              setError('')
            }}
            className="text-xs text-amber font-bold tracking-wider hover:text-gold uppercase transition-colors"
          >
            {mode === 'login' ? 'Create an account' : 'Already have an account? Log In'}
          </button>
        </div>
      </div>
    </div>
  )
}
