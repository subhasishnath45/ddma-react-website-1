/**
 * AuthModal.js — Login / Register overlay (React Portal)
 * -------------------------------------------------------
 * W3Schools idea: a portal lets React render this modal OUTSIDE #root.
 * We paint into <div id="portal"> (a sibling of #root in index.html) so the
 * overlay can cover the whole page — including the fixed navbar (z-index: 2).
 *
 * Teaching points:
 * 1. createPortal(jsx, domNode)  →  "paint this HTML somewhere else"
 * 2. The PARENT (App) owns isOpen. This child only calls onClose().
 * 3. One modal, two forms: `view` switches login ↔ register without unmounting.
 * 4. useEffect for Escape-to-close and locking page scroll.
 *
 * Props:
 *   onClose → function from App that sets isOpen to false
 */

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import '../scss/components/_auth-modal.scss'

/** Empty fields for both views. Shared so typing a User ID is kept when switching. */
const initialAuthData = {
  userId: '',
  password: '',
  confirmPassword: '',
  fullName: '',
  email: '',
  keepLoggedIn: false,
}

const AuthModal = ({ onClose }) => {
  // 'login' or 'register' — changing this re-renders a different form in the SAME modal
  const [view, setView] = useState('login')
  const [formData, setFormData] = useState(initialAuthData)
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [submittedMessage, setSubmittedMessage] = useState('')
  const [forgotHint, setForgotHint] = useState('')

  /**
   * Portal host node
   * -----------------
   * We create a real <div> and attach it to #portal (see public/index.html).
   * createPortal then paints into THAT div, not into #root.
   *
   * Why a useEffect (not createElement during render)?
   * - Touching the DOM is a side effect
   * - The cleanup function removes the div on close
   * - React.StrictMode (dev) mounts twice; cleanup prevents TWO overlays
   */
  const [portalHost, setPortalHost] = useState(null)

  useEffect(() => {
    const parent = document.getElementById('portal') || document.body
    // Keep a single host. StrictMode (dev) can run this effect twice.
    parent.replaceChildren()
    const node = document.createElement('div')
    node.className = 'auth-portal-host'
    parent.appendChild(node)
    setPortalHost(node)

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    // Hide the page scrollbar while the overlay is open
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      // Always clear the inline style. Do NOT restore a saved value —
      // StrictMode (dev) can run this effect twice, so the "previous"
      // value may already be "hidden" and the scrollbar would stay gone.
      document.body.style.overflow = ''
      setPortalHost(null)
      if (node.parentNode) {
        node.parentNode.removeChild(node)
      }
    }
  }, [onClose])

  /**
   * Shared change handler (same pattern as Form.js).
   * Checkboxes use `checked`; text inputs use `value`.
   */
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  /** Rules depend on which form is showing. */
  const validate = (data) => {
    const nextErrors = {}

    if (view === 'register') {
      if (!data.fullName.trim()) {
        nextErrors.fullName = 'Full name is required.'
      }
      if (!data.email.trim()) {
        nextErrors.email = 'Email is required.'
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        nextErrors.email = 'Enter a valid email address.'
      }
    }

    if (!data.userId.trim()) {
      nextErrors.userId = 'User ID / Reg No is required.'
    }

    if (!data.password) {
      nextErrors.password = 'Password is required.'
    } else if (data.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.'
    }

    if (view === 'register') {
      if (!data.confirmPassword) {
        nextErrors.confirmPassword = 'Please confirm your password.'
      } else if (data.confirmPassword !== data.password) {
        nextErrors.confirmPassword = 'Passwords do not match.'
      }
    }

    return nextErrors
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate(formData)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setSubmittedMessage('')
      return
    }

    // Demo only — no real API. We show a success line inside the card.
    if (view === 'login') {
      setSubmittedMessage(`Welcome back, ${formData.userId}. You are signed in (demo).`)
    } else {
      setSubmittedMessage(`Account created for ${formData.fullName}. You can now log in (demo).`)
    }
  }

  /**
   * Switch forms WITHOUT closing the overlay.
   * We clear errors / success / hints so the new form starts clean.
   */
  const switchView = (nextView) => {
    setView(nextView)
    setErrors({})
    setSubmittedMessage('')
    setForgotHint('')
    setShowPassword(false)
  }

  const isLogin = view === 'login'

  /**
   * overlay = the JSX we want on screen.
   * createPortal (below) is what actually attaches it to document.body.
   *
   * Clicking the DARK backdrop closes the modal.
   * Clicking the WHITE card must NOT close it — stopPropagation on the card.
   */
  const overlay = (
    <div
      className='auth-modal'
      role='dialog'
      aria-modal='true'
      aria-labelledby='auth-modal-title'
      onClick={onClose}
    >
      <article className='auth-card' onClick={(event) => event.stopPropagation()}>
        {/* × — required close control, top-right of the card */}
        <button
          type='button'
          className='auth-close'
          onClick={onClose}
          aria-label='Close login form'
        >
          <i className='fas fa-times'></i>
        </button>

        {/* Circular brand mark — "BR" for Backroads, teal gradient instead of purple */}
        <div className='auth-avatar' aria-hidden='true'>
          BR
        </div>

        <h2 id='auth-modal-title' className='auth-title'>
          {isLogin ? 'Welcome to Backroads' : 'Join Backroads'}
        </h2>
        <p className='auth-subtitle'>
          {isLogin ? 'Enter your details to login.' : 'Create an account to get started.'}
        </p>

        <hr className='auth-divider' />

        <form className='auth-form' onSubmit={handleSubmit} noValidate>
          {/* Register-only fields appear above User ID */}
          {!isLogin && (
            <>
              <div className='auth-row'>
                <label htmlFor='auth-fullName' className='auth-label'>
                  Full name
                </label>
                <div className='auth-input-wrap'>
                  <i className='fas fa-id-card' aria-hidden='true'></i>
                  <input
                    id='auth-fullName'
                    name='fullName'
                    type='text'
                    className='auth-input'
                    placeholder='Your name'
                    value={formData.fullName}
                    onChange={handleChange}
                    autoComplete='name'
                  />
                </div>
                {errors.fullName && <p className='auth-error'>{errors.fullName}</p>}
              </div>

              <div className='auth-row'>
                <label htmlFor='auth-email' className='auth-label'>
                  Email
                </label>
                <div className='auth-input-wrap'>
                  <i className='fas fa-envelope' aria-hidden='true'></i>
                  <input
                    id='auth-email'
                    name='email'
                    type='email'
                    className='auth-input'
                    placeholder='you@example.com'
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete='email'
                  />
                </div>
                {errors.email && <p className='auth-error'>{errors.email}</p>}
              </div>
            </>
          )}

          <div className='auth-row'>
            <label htmlFor='auth-userId' className='auth-label'>
              User ID / Reg No
            </label>
            <div className='auth-input-wrap'>
              <i className='fas fa-user' aria-hidden='true'></i>
              <input
                id='auth-userId'
                name='userId'
                type='text'
                className='auth-input'
                placeholder='CS12345679'
                value={formData.userId}
                onChange={handleChange}
                autoComplete='username'
              />
            </div>
            {errors.userId && <p className='auth-error'>{errors.userId}</p>}
          </div>

          <div className='auth-row'>
            <label htmlFor='auth-password' className='auth-label'>
              Password
            </label>
            <div className='auth-input-wrap'>
              <i className='fas fa-lock' aria-hidden='true'></i>
              <input
                id='auth-password'
                name='password'
                type={showPassword ? 'text' : 'password'}
                className='auth-input'
                placeholder='••••••••••'
                value={formData.password}
                onChange={handleChange}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
              />
              {/* Eye icon toggles type="password" ↔ type="text" */}
              <button
                type='button'
                className='auth-eye'
                onClick={() => setShowPassword((open) => !open)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                <i className={showPassword ? 'fas fa-eye-slash' : 'fas fa-eye'}></i>
              </button>
            </div>
            {errors.password && <p className='auth-error'>{errors.password}</p>}
          </div>

          {!isLogin && (
            <div className='auth-row'>
              <label htmlFor='auth-confirmPassword' className='auth-label'>
                Confirm password
              </label>
              <div className='auth-input-wrap'>
                <i className='fas fa-lock' aria-hidden='true'></i>
                <input
                  id='auth-confirmPassword'
                  name='confirmPassword'
                  type={showPassword ? 'text' : 'password'}
                  className='auth-input'
                  placeholder='••••••••••'
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete='new-password'
                />
              </div>
              {errors.confirmPassword && <p className='auth-error'>{errors.confirmPassword}</p>}
            </div>
          )}

          {isLogin && (
            <div className='auth-options'>
              <label className='auth-check'>
                <input
                  type='checkbox'
                  name='keepLoggedIn'
                  checked={formData.keepLoggedIn}
                  onChange={handleChange}
                />
                Keep me logged in
              </label>
              <button
                type='button'
                className='auth-text-btn'
                onClick={() =>
                  setForgotHint('Password reset is a demo only — no email is sent.')
                }
              >
                Forgot password?
              </button>
            </div>
          )}

          {forgotHint && <p className='auth-hint'>{forgotHint}</p>}

          <button type='submit' className='auth-submit'>
            {isLogin ? 'Login' : 'Register'}
          </button>
        </form>

        {submittedMessage && <p className='auth-success'>{submittedMessage}</p>}

        {/*
          Footer switch: Register / Login stay INSIDE this overlay.
          We call switchView, not onClose.
        */}
        <p className='auth-footer'>
          {isLogin ? (
            <>
              Don&apos;t have an account?{' '}
              <button type='button' className='auth-switch' onClick={() => switchView('register')}>
                Register
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button type='button' className='auth-switch' onClick={() => switchView('login')}>
                Login
              </button>
            </>
          )}
        </p>
      </article>
    </div>
  )

  /**
   * createPortal(jsx, domNode)
   * ---------------------------
   * First argument  = what to paint (our overlay JSX)
   * Second argument = WHERE in the real page to paint it
   *
   * Until the host div exists we return null (nothing on screen yet).
   */
  if (!portalHost) {
    return null
  }

  return createPortal(overlay, portalHost)
}

export default AuthModal
