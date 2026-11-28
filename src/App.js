/**
 * App.js — Root Layout Component
 * --------------------------------
 * App is the "page blueprint". It does not hold much logic itself.
 * Instead, it assembles smaller section components in the correct order.
 *
 * Page structure (top → bottom):
 *   Navbar  → sticky navigation / mobile menu + Login CTA
 *   Hero    → first viewport banner (#home)
 *   About   → company intro (#about)
 *   Services→ list of service cards (#services)
 *   Tours   → featured tour cards (#tours)
 *   Gallery → photo grid + lightbox (#gallery)
 *   Form    → controlled contact form (#contact)
 *   Review  → customer review carousel (#reviews)
 *   Footer  → links, social icons, copyright
 *   AuthModal (portal) → login / register overlay, painted on document.body
 *
 * Auth modal (lifted state):
 *   isAuthOpen lives HERE so both the 5-second timer and the Navbar Login
 *   button can open the same overlay. AuthModal itself only calls onClose.
 *
 * React idea to remember:
 * - Components are reusable building blocks
 * - Parent components compose children
 * - Fragment (<> or React.Fragment) groups siblings without adding an extra DOM node
 */

import React, { useCallback, useEffect, useRef, useState } from 'react'
import About from './components/About'
import Footer from './components/Footer'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import Services from './components/Services'
import Tours from './components/Tours'
import Form from './components/Form'
import Gallery from './components/Gallery'
import Review from './components/Review'
import AuthModal from './components/AuthModal'

function App() {
  const [isAuthOpen, setIsAuthOpen] = useState(false)

  /**
   * skipAutoOpen:
   * If the student already opened (or closed) the modal via the Login link
   * BEFORE the 5-second timer fires, we do not pop it open again.
   *
   * useRef does not cause a re-render when we change .current
   */
  const skipAutoOpen = useRef(false)

  useEffect(() => {
    const timerId = setTimeout(() => {
      if (!skipAutoOpen.current) {
        setIsAuthOpen(true)
      }
    }, 5000)

    // StrictMode (dev) mounts twice — cleanup clears the first timer
    return () => clearTimeout(timerId)
  }, [])

  const openAuthModal = useCallback(() => {
    skipAutoOpen.current = true
    setIsAuthOpen(true)
  }, [])

  const closeAuthModal = useCallback(() => {
    skipAutoOpen.current = true
    setIsAuthOpen(false)
  }, [])

  return (
    // Fragment avoids wrapping everything in an unnecessary <div>
    <React.Fragment>
      <Navbar onLoginClick={openAuthModal} />
      <main>
      <Hero />
      <About />
      <Services />
      <Tours />
      <Gallery />
      <Form />
      <Review />
      </main>
      <Footer />

      {/*
        Conditional render + portal:
        We only create AuthModal when it should be visible.
        Inside AuthModal, createPortal still moves the HTML to <body>.
      */}
      {isAuthOpen && <AuthModal onClose={closeAuthModal} />}
    </React.Fragment>
  )
}

// default export → other files can: import App from './App'
export default App
