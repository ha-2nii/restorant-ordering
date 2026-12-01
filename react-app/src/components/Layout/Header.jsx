import React, { useState, useEffect } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../../context/CartContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import LocationModal from '../UI/LocationModal.jsx'

export default function Header({ onCartOpen }) {
  const { totalCount } = useCart()
  const { user } = useAuth()
  const { showToast } = useToast()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [deliveryCity, setDeliveryCity] = useState('Addis Ababa, Ethiopia')
  const [isLocationModalOpen, setLocationModalOpen] = useState(false)

  useEffect(() => {
    function onScroll() {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  function handleSelectCity(city) {
    setDeliveryCity(city)
    localStorage.setItem('habeshabites_delivery_city', city)
    setLocationModalOpen(false)
    showToast(`📍 Delivery location set to ${city}`, 'success')
  }

  const userInitial = user ? user.name?.[0]?.toUpperCase() || 'U' : null

  return (
    <>
      <header className={`site-header${isScrolled ? ' scrolled' : ''}`} id="siteHeader">
        <div className="container header-inner">
          {/* Brand Logo */}
          <Link to="/" className="brand-logo" aria-label="Habesha Bites Home">
            <div className="brand-icon">
              <i className="fa-solid fa-location-dot"></i>
            </div>
            <div className="brand-text">
              <span className="brand-name">Habesha<span>Bites</span></span>
              <span className="brand-slogan">Good food delivered</span>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="navbar-nav" aria-label="Main Navigation">
            <ul className={`navbar-links${isMobileMenuOpen ? ' open' : ''}`} id="navbarLinks">
              <li><a href="/#home" className="nav-item-link">Home</a></li>
              <li><a href="/#explore" className="nav-item-link">Explore</a></li>
              <li><a href="/#offers" className="nav-item-link">Offers</a></li>
              <li>
                <NavLink to="/profile" className={({ isActive }) => `nav-item-link${isActive ? ' active' : ''}`}>
                  Track Order
                </NavLink>
              </li>
              <li><a href="/#about-us" className="nav-item-link">About Us</a></li>
            </ul>
          </nav>

          {/* Header Actions */}
          <div className="header-actions">
            {/* Location Pill */}
            <button
              className="location-pill"
              onClick={() => setLocationModalOpen(true)}
              aria-label="Select delivery location"
            >
              <i className="fa-solid fa-location-dot"></i>
              <span>{deliveryCity}</span>
              <i className="fa-solid fa-chevron-down"></i>
            </button>

            {/* User Avatar */}
            <Link to="/profile" className="user-profile-btn" aria-label="User Profile">
              {userInitial ? (
                <div
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'var(--primary)',
                    color: 'white',
                    fontWeight: 800,
                    fontSize: '1rem',
                    borderRadius: '50%',
                  }}
                >
                  {userInitial}
                </div>
              ) : (
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                  alt="User Profile"
                />
              )}
            </Link>

            {/* Cart Button */}
            <button
              className="cart-icon-btn"
              onClick={onCartOpen}
              aria-label="View Shopping Cart"
            >
              <i className="fa-solid fa-cart-shopping"></i>
              <span className="cart-badge">{totalCount}</span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              className="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(o => !o)}
              aria-label="Toggle navigation menu"
            >
              <i className={`fa-solid fa-${isMobileMenuOpen ? 'xmark' : 'bars'}`}></i>
            </button>
          </div>
        </div>
      </header>

      <LocationModal
        isOpen={isLocationModalOpen}
        currentCity={deliveryCity}
        onClose={() => setLocationModalOpen(false)}
        onSelect={handleSelectCity}
      />
    </>
  )
}
