import { useState } from 'react'
import { User, Lock, AlertCircle } from 'lucide-react'

interface LoginProps {
  onLogin: (username: string) => void
}

export function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isShaking, setIsShaking] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (username === 'admin' && password === 'admin') {
      onLogin(username)
    } else {
      setError('Invalid credentials. Try admin/admin')
      setIsShaking(true)
      setTimeout(() => setIsShaking(false), 500)
    }
  }

  return (
    <div className="login-bg flex items-center justify-center p-4">
      {/* Floating background shapes */}
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="floating-shape"
          style={{
            width: `${100 + i * 80}px`,
            height: `${100 + i * 80}px`,
            left: `${10 + i * 15}%`,
            top: `${20 + (i % 3) * 25}%`,
            background: i % 2 === 0 ? 'rgba(107, 196, 202, 0.2)' : 'rgba(84, 233, 141, 0.15)',
            animationDelay: `${i * 2}s`,
          }}
        />
      ))}

      {/* Floating particles */}
      {[...Array(12)].map((_, i) => (
        <div
          key={`particle-${i}`}
          className="particle"
          style={{
            left: `${5 + i * 8}%`,
            animationDelay: `${i * 0.7}s`,
            animationDuration: `${6 + Math.random() * 4}s`,
          }}
        />
      ))}

      <div className="relative z-10 flex flex-col lg:flex-row items-center gap-12 max-w-5xl w-full">
        {/* Robot Character */}
        <div className="flex-1 flex flex-col items-center">
          <div className="robot-float">
            <div className="robot-container">
              {/* Antenna */}
              <div className="robot-antenna" style={{ position: 'absolute', top: '15px', left: '50%', transform: 'translateX(-50%)' }}>
                <div className="robot-antenna" style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '-8px', left: '50%', transform: 'translateX(-50%)', width: '12px', height: '12px', background: '#ffd000', borderRadius: '50%', animation: 'antennaGlow 1.5s ease-in-out infinite' }} />
                </div>
              </div>

              {/* Head */}
              <div className="robot-head" style={{ position: 'absolute', top: '30px', left: '50%', transform: 'translateX(-50%)' }}>
                <div className="robot-eye left" />
                <div className="robot-eye right" />
                <div className="robot-mouth" />
              </div>

              {/* Body */}
              <div className="robot-body" style={{ position: 'absolute', top: '100px', left: '50%', transform: 'translateX(-50%)' }}>
                {/* Chest light */}
                <div style={{ position: 'absolute', top: '20px', left: '50%', transform: 'translateX(-50%)', width: '20px', height: '20px', background: '#ffd000', borderRadius: '50%', animation: 'antennaGlow 2s ease-in-out infinite' }} />
              </div>

              {/* Arms */}
              <div className="robot-arm left" style={{ position: 'absolute', top: '130px', left: '25px' }}>
                <div className="robot-hand" />
              </div>
              <div className="robot-arm right" style={{ position: 'absolute', top: '130px', right: '25px' }}>
                <div className="robot-hand" />
              </div>

              {/* Legs */}
              <div className="robot-leg left" style={{ position: 'absolute', top: '240px', left: '60px' }} />
              <div className="robot-leg right" style={{ position: 'absolute', top: '240px', right: '60px' }} />

              {/* Shadow */}
              <div className="robot-shadow" style={{ position: 'absolute', top: '290px', left: '50%', transform: 'translateX(-50%)' }} />
            </div>
          </div>

          <div className="mt-8 text-center">
            <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Welcome to Stingg</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Your smart POS solution</p>
          </div>
        </div>

        {/* Login Form */}
        <div className={`flex-1 max-w-md w-full ${isShaking ? 'animate-shake' : ''}`}>
          <div className="glass rounded-3xl p-8 backdrop-blur-xl">
            <div className="text-center mb-8">
              <img src="/stingg-logo.svg" alt="Stingg" className="h-12 mx-auto mb-4" />
              <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Teller Login</h1>
              <p className="mt-2" style={{ color: 'var(--text-secondary)' }}>Enter your credentials to continue</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm mb-2 font-medium" style={{ color: 'var(--text-secondary)' }}>Username</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2" size={20} style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => { setUsername(e.target.value); setError('') }}
                    className="w-full pl-12 pr-4 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6bc4ca]/50 transition-all"
                    style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                    placeholder="Enter username"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm mb-2 font-medium" style={{ color: 'var(--text-secondary)' }}>Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2" size={20} style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError('') }}
                    className="w-full pl-12 pr-4 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#6bc4ca]/50 transition-all"
                    style={{ background: 'var(--input-bg)', border: '1px solid var(--border-color)', color: 'var(--text-primary)' }}
                    placeholder="Enter password"
                    autoComplete="current-password"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-red-400 bg-red-400/10 px-4 py-3 rounded-xl">
                  <AlertCircle size={18} />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-4 rounded-xl bg-gradient-to-r from-[#6bc4ca] to-[#54e98d] text-black font-bold text-lg hover:opacity-90 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
              >
                Sign In
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                Demo: admin / admin
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  )
}
