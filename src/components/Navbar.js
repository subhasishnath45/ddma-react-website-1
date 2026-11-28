/**
 * Navbar.js — Top Navigation Bar
 * --------------------------------
 * Learning goals:
 * 1. useState for UI open/close state (mobile menu)
 * 2. Conditional class names based on state
 * 3. Passing callback props to child components (onClose)
 * 4. Rendering lists with .map()
 * 5. Callback props: onLoginClick opens the AuthModal owned by App
 *
 * Mobile menu flow:
 * - showLinks starts as false → menu is hidden (CSS height: 0)
 * - Hamburger click → setShowLinks(true) → adds "show-links" class
 * - Close button (in PageLinks) → setShowLinks(false)
 */

import { useState } from 'react'
import logo from '../images/logo.svg'
import { socialLinks } from '../data'
import PageLinks from './PageLinks'
import SocialLink from './SocialLink'
import '../scss/components/_navbar.scss'

const Navbar = ({ onLoginClick }) => {
  // Local component state: is the mobile nav open?
  // let showLinks = false;
  const [showLinks, setShowLinks] = useState(false)

  /**
   * Login CTA — only Login is on the page (Register lives inside the modal).
   * Close the mobile overlay first so it does not sit on top of the portal.
   */
  const handleLoginClick = () => {
    setShowLinks(false)
    onLoginClick()
  }

  return (
    <nav className='navbar'>
      <div className='nav-center'>
        {/* Logo + Login (mobile) + hamburger (hamburger is CSS-hidden on large screens) */}
        <div className='nav-header'>
          <img src={logo} className='nav-logo' alt='backroads' />

          <div className='nav-header-actions'>
            <button type='button' className='nav-login' onClick={handleLoginClick}>
              Login
            </button>
            <button
              type='button'
              className='nav-toggle'
              id='nav-toggle'
              // Toggle between open and closed on each click
              onClick={() => setShowLinks(!showLinks)}
            >
              <i className='fas fa-bars'></i>
            </button>
          </div>
        </div>

        {/*
          parentClass is dynamic:
          - closed: "nav-links"
          - open:   "nav-links show-links"
          onClose tells PageLinks how to close the menu from inside the overlay.
        */}
        <PageLinks
          parentClass={`${showLinks ? 'nav-links show-links' : 'nav-links'}`}
          itemClass='nav-link'
          onClose={() => setShowLinks(false)}
        />

        {/* Desktop: Login CTA sits with the social icons on the right */}
        <div className='nav-end'>
          <button type='button' className='nav-login nav-login-desktop' onClick={handleLoginClick}>
            Login
          </button>
          <ul className='nav-icons'>
            {socialLinks.map((link) => {
              // {...link} spreads id, href, icon as individual props
              return <SocialLink {...link} key={link.id} itemClass='nav-icon' />
            })}
          </ul>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
