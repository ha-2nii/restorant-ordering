import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import '../styles/login.css'

function passwordStrength(pw) {
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  return score
}

const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong']
const STRENGTH_COLORS = ['', '#ef4444', '#f59e0b', '#3b82f6', '#10b981']

export default function LoginPage() {
  const navigate = useNavigate()
  const { user, login, register } = useAuth()
  const { showToast } = useToast()

  const [activeTab, setActiveTab] = useState('login')
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [pwStrength, setPwStrength] = useState(0)

  useEffect(() => {
    if (user) navigate('/')
  }, [user, navigate])

  function handleRegisterPwChange(val) {
    setRegisterForm(f => ({ ...f, password: val }))
    setPwStrength(passwordStrength(val))
  }

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(loginForm.email, loginForm.password)
      showToast('Welcome back! 👋', 'success')
      navigate('/')
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  async function handleRegister(e) {
    e.preventDefault()
    setError('')
    if (registerForm.password !== registerForm.confirm) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      await register(registerForm.name, registerForm.email, registerForm.password, registerForm.phone)
      showToast('Account created! Please sign in.', 'success')
      setActiveTab('login')
    } catch (err) {
      setError(err.message || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page-container">
      <div className="auth-card-wrapper">

        {/* Left Promo Panel */}
        <section className="auth-promo-panel" aria-label="Habesha Bites Showcase">
          <div className="promo-doodles-bg" aria-hidden="true">
            <svg className="doodle doodle-burger" viewBox="0 0 120 100" fill="none" stroke="rgba(255,185,140,0.28)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 15,50 C 15,18 105,18 105,50 Z" />
              <path d="M 40,32 Q 43,30 46,32" /><path d="M 60,26 Q 63,24 66,26" /><path d="M 80,34 Q 83,32 86,34" />
              <path d="M 12,54 Q 22,48 32,54 Q 42,60 52,54 Q 62,48 72,54 Q 82,60 92,54 Q 102,48 108,54" />
              <rect x="16" y="62" width="88" height="11" rx="5.5" />
              <path d="M 20,78 C 20,90 100,90 100,78 Z" />
            </svg>
          </div>

          <div className="promo-swoosh-layer" aria-hidden="true"></div>

          <div className="promo-bottom-waves" aria-hidden="true">
            <svg viewBox="0 0 420 190" fill="none" preserveAspectRatio="none">
              <path d="M -15,190 C 45,115 170,95 295,145 C 345,168 385,182 420,190 L -15,190 Z" fill="url(#bwg1)" />
              <path d="M -15,190 C 25,135 120,125 210,160 C 255,175 290,185 330,190 L -15,190 Z" fill="url(#bwg2)" />
              <defs>
                <linearGradient id="bwg1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ff9800" stopOpacity="0.85" />
                  <stop offset="55%" stopColor="#ff5722" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#c62828" stopOpacity="0.05" />
                </linearGradient>
                <linearGradient id="bwg2" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ffb74d" stopOpacity="0.95" />
                  <stop offset="60%" stopColor="#ff6d00" stopOpacity="0.75" />
                  <stop offset="100%" stopColor="#e62b16" stopOpacity="0.1" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="promo-content-wrapper">
            {/* Brand */}
            <div className="promo-brand-header">
              <Link to="/" className="brand-link" aria-label="Habesha Bites Home">
                <div className="brand-badge-wrap">
                  <svg className="brand-accent-slashes" width="20" height="24" viewBox="0 0 20 24" fill="none" aria-hidden="true">
                    <rect x="6" y="2" width="13" height="3.5" rx="1.75" transform="rotate(35 6 2)" fill="#ffa726" />
                    <rect x="2" y="12" width="18" height="4" rx="2" transform="rotate(35 2 12)" fill="#ff5722" />
                  </svg>
                  <div className="brand-badge-icon"><i className="fa-solid fa-utensils"></i></div>
                </div>
                <div className="brand-text-col">
                  <span className="brand-title">Habesha<span>Bites</span></span>
                  <span className="brand-slogan-text">GOOD FOOD DELIVERED</span>
                </div>
              </Link>
            </div>

            {/* Copy */}
            <div className="promo-text-block">
              <div className="promo-pill-tag">
                <i className="fa-solid fa-fire"></i>
                <span>Hot &amp; Fresh Delivery in Addis Ababa</span>
              </div>
              <h1 className="promo-headline">
                <span className="headline-line headline-line-1">
                  <svg className="headline-accent-svg" width="26" height="24" viewBox="0 0 26 24" fill="none" aria-hidden="true">
                    <rect x="7" y="2" width="13" height="4" rx="2" transform="rotate(35 7 2)" fill="#ffa726" />
                    <rect x="2" y="12" width="22" height="4.5" rx="2.25" transform="rotate(35 2 12)" fill="#ff5722" />
                  </svg>
                  <span className="headline-text-italic">Authentic Flavor,</span>
                </span>
                <span className="headline-line headline-line-2">
                  <span className="headline-script">Right When</span>
                </span>
                <span className="headline-line headline-line-3">
                  <span className="headline-text-italic">You Want It.</span>
                  <svg className="headline-accent-svg" width="26" height="24" viewBox="0 0 26 24" fill="none" aria-hidden="true">
                    <rect x="4" y="4" width="22" height="4.5" rx="2.25" transform="rotate(35 4 4)" fill="#ff5722" />
                    <rect x="9" y="14" width="13" height="4" rx="2" transform="rotate(35 9 14)" fill="#ffa726" />
                  </svg>
                </span>
              </h1>
              <div className="headline-underline-arc-wrap" aria-hidden="true">
                <svg className="headline-underline-arc" viewBox="0 0 260 16" fill="none" preserveAspectRatio="none">
                  <path d="M 0,2 C 65,15 195,15 260,2 C 195,11 65,11 0,2 Z" fill="url(#arcG)" />
                  <defs>
                    <linearGradient id="arcG" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#ff5722" stopOpacity="0.1" />
                      <stop offset="30%" stopColor="#ffa726" />
                      <stop offset="70%" stopColor="#ff6b3d" />
                      <stop offset="100%" stopColor="#ff3d00" stopOpacity="0.1" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div className="promo-desc-wrapper">
                <div className="promo-desc-bar" aria-hidden="true"></div>
                <p className="promo-description">
                  Sign in to unlock personalized meal recommendations, re-order your favorite Ethiopian dishes, and track deliveries straight to your door.
                </p>
              </div>
            </div>

            {/* Hero Image */}
            <div className="promo-hero-visual-wrap">
              <img
                src="/images/delivery-hero-with-shadow.png"
                alt="Habesha Bites delivery"
                className="promo-hero-image"
                loading="eager"
              />
            </div>

            {/* Features */}
            <div className="promo-features-row">
              <div className="promo-feature-col">
                <div className="feature-icon-circle"><i className="fa-solid fa-bolt"></i></div>
                <div className="feature-text-stack">
                  <span className="feature-title">20–35 Min</span>
                  <span className="feature-subtitle">Delivery</span>
                </div>
              </div>
              <div className="feature-col-divider"></div>
              <div className="promo-feature-col">
                <div className="feature-icon-circle"><i className="fa-solid fa-location-dot"></i></div>
                <div className="feature-text-stack">
                  <span className="feature-title">Live Tracking</span>
                  <span className="feature-subtitle">Real-time</span>
                </div>
              </div>
              <div className="feature-col-divider"></div>
              <div className="promo-feature-col">
                <div className="feature-icon-circle"><i className="fa-solid fa-leaf"></i></div>
                <div className="feature-text-stack">
                  <span className="feature-title">100% Fresh</span>
                  <span className="feature-subtitle">Ingredients</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right Form Panel */}
        <div className="auth-form-panel">
          {/* S-curve divider */}
          <div className="split-curve-divider" aria-hidden="true">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              <path d="M 0,0 C 20,0 20,100 0,100 Z" fill="white" />
              <path className="s-curve-orange-line" d="M 0,10 C 18,25 18,75 0,90" stroke="#ff6b3d" strokeWidth="0.3" fill="none" />
            </svg>
          </div>

          <div className="auth-form-container">
            <div className="auth-top-nav">
              <span className="nav-location-tag">
                <i className="fa-solid fa-location-dot" style={{ color: 'var(--accent)' }}></i>
                Addis Ababa, ET
              </span>
              <Link to="/" className="btn-back-home">
                <i className="fa-solid fa-arrow-left"></i> Back to Home
              </Link>
            </div>

            {/* Tab Switcher */}
            <div className="auth-switcher">
              <button
                className={`auth-switch-btn${activeTab === 'login' ? ' active' : ''}`}
                onClick={() => { setActiveTab('login'); setError('') }}
              >
                Sign In
              </button>
              <button
                className={`auth-switch-btn${activeTab === 'register' ? ' active' : ''}`}
                onClick={() => { setActiveTab('register'); setError('') }}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: '0.9rem' }}>
                <i className="fa-solid fa-triangle-exclamation"></i> {error}
              </div>
            )}

            {/* Login Form */}
            {activeTab === 'login' && (
              <form className="auth-form active" onSubmit={handleLogin}>
                <div className="form-header">
                  <h2>Welcome back 👋</h2>
                  <p>Sign in to your Habesha Bites account</p>
                </div>

                <div className="auth-input-group">
                  <label>Email Address</label>
                  <div className="input-field-wrap">
                    <i className="field-icon fa-solid fa-envelope"></i>
                    <input
                      type="email"
                      className="auth-control"
                      placeholder="you@example.com"
                      value={loginForm.email}
                      onChange={e => setLoginForm(f => ({ ...f, email: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Password</label>
                  <div className="input-field-wrap">
                    <i className="field-icon fa-solid fa-lock"></i>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="auth-control"
                      placeholder="Your password"
                      value={loginForm.password}
                      onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))}
                      required
                    />
                    <button type="button" className="btn-toggle-password" onClick={() => setShowPassword(s => !s)}>
                      <i className={`fa-solid fa-${showPassword ? 'eye-slash' : 'eye'}`}></i>
                    </button>
                  </div>
                </div>

                <div className="form-extras-row">
                  <label className="checkbox-label">
                    <input type="checkbox" /> Remember me
                  </label>
                  <a href="#" className="forgot-link">Forgot Password?</a>
                </div>

                <button type="submit" className="btn-auth-submit" disabled={isLoading}>
                  {isLoading ? <><i className="fa-solid fa-spinner fa-spin"></i> Signing In...</> : 'Sign In'}
                </button>

                <div className="auth-divider"><span>or continue with</span></div>
                <div className="social-auth-grid">
                  <button type="button" className="btn-social-auth">
                    <i className="fa-brands fa-google"></i> Google
                  </button>
                  <button type="button" className="btn-social-auth">
                    <i className="fa-brands fa-apple"></i> Apple
                  </button>
                </div>
              </form>
            )}

            {/* Register Form */}
            {activeTab === 'register' && (
              <form className="auth-form active" onSubmit={handleRegister}>
                <div className="form-header">
                  <h2>Create Account</h2>
                  <p>Join thousands of food lovers in Ethiopia</p>
                </div>

                <div className="auth-input-group">
                  <label>Full Name</label>
                  <div className="input-field-wrap">
                    <i className="field-icon fa-solid fa-user"></i>
                    <input
                      type="text"
                      className="auth-control"
                      placeholder="Your full name"
                      value={registerForm.name}
                      onChange={e => setRegisterForm(f => ({ ...f, name: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Email Address</label>
                  <div className="input-field-wrap">
                    <i className="field-icon fa-solid fa-envelope"></i>
                    <input
                      type="email"
                      className="auth-control"
                      placeholder="you@example.com"
                      value={registerForm.email}
                      onChange={e => setRegisterForm(f => ({ ...f, email: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Phone Number</label>
                  <div className="input-field-wrap">
                    <i className="field-icon fa-solid fa-phone"></i>
                    <input
                      type="tel"
                      className="auth-control"
                      placeholder="+251 9XX XXX XXXX"
                      value={registerForm.phone}
                      onChange={e => setRegisterForm(f => ({ ...f, phone: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="auth-input-group">
                  <label>Password</label>
                  <div className="input-field-wrap">
                    <i className="field-icon fa-solid fa-lock"></i>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="auth-control"
                      placeholder="Create a strong password"
                      value={registerForm.password}
                      onChange={e => handleRegisterPwChange(e.target.value)}
                      required
                    />
                    <button type="button" className="btn-toggle-password" onClick={() => setShowPassword(s => !s)}>
                      <i className={`fa-solid fa-${showPassword ? 'eye-slash' : 'eye'}`}></i>
                    </button>
                  </div>
                  {registerForm.password && (
                    <>
                      <div className="password-strength-bar">
                        <div
                          className="strength-indicator"
                          style={{
                            width: `${(pwStrength / 4) * 100}%`,
                            backgroundColor: STRENGTH_COLORS[pwStrength],
                          }}
                        ></div>
                      </div>
                      <span className="strength-text" style={{ color: STRENGTH_COLORS[pwStrength] }}>
                        {STRENGTH_LABELS[pwStrength]}
                      </span>
                    </>
                  )}
                </div>

                <div className="auth-input-group">
                  <label>Confirm Password</label>
                  <div className="input-field-wrap">
                    <i className="field-icon fa-solid fa-lock"></i>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="auth-control"
                      placeholder="Confirm your password"
                      value={registerForm.confirm}
                      onChange={e => setRegisterForm(f => ({ ...f, confirm: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn-auth-submit" disabled={isLoading}>
                  {isLoading ? <><i className="fa-solid fa-spinner fa-spin"></i> Creating Account...</> : 'Create Account'}
                </button>
              </form>
            )}

            <div className="auth-switch-footer">
              {activeTab === 'login' ? (
                <>Don't have an account? <a onClick={() => setActiveTab('register')}>Sign Up</a></>
              ) : (
                <>Already have an account? <a onClick={() => setActiveTab('login')}>Sign In</a></>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
