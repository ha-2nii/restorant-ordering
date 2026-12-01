import React from 'react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top-grid">
          {/* Col 1: Brand & Social */}
          <div className="footer-brand-col">
            <div className="brand-logo">
              <div className="brand-icon"><i className="fa-solid fa-location-dot"></i></div>
              <div className="brand-text">
                <span className="brand-name" style={{ color: 'white' }}>
                  Habesha<span style={{ color: 'var(--accent)' }}>Bites</span>
                </span>
                <span className="brand-slogan" style={{ color: 'rgba(255,255,255,0.6)' }}>Good food delivered</span>
              </div>
            </div>
            <p>Delicious meals from your favorite restaurants, delivered fast and fresh.</p>
            <div className="social-links">
              <a href="#" className="social-btn" aria-label="Facebook"><i className="fa-brands fa-facebook-f"></i></a>
              <a href="#" className="social-btn" aria-label="Instagram"><i className="fa-brands fa-instagram"></i></a>
              <a href="#" className="social-btn" aria-label="Twitter"><i className="fa-brands fa-x-twitter"></i></a>
              <a href="#" className="social-btn" aria-label="TikTok"><i className="fa-brands fa-tiktok"></i></a>
            </div>
          </div>

          {/* Col 2: Company */}
          <div className="footer-col">
            <h5>Company</h5>
            <ul>
              <li><a href="#about-us">About Us</a></li>
              <li><Link to="/profile">My Account</Link></li>
              <li><Link to="/login">Sign In / Register</Link></li>
              <li>
                <Link to="/admin" style={{ color: '#f59e0b', fontWeight: 700 }}>
                  <i className="fa-solid fa-shield-halved"></i> Restaurant Admin
                </Link>
              </li>
              <li><a href="#">Careers</a></li>
              <li><a href="#">Press</a></li>
              <li><a href="#">Blog</a></li>
            </ul>
          </div>

          {/* Col 3: Support */}
          <div className="footer-col">
            <h5>Support</h5>
            <ul>
              <li><a href="#">Help Center</a></li>
              <li><a href="#">Terms of Service</a></li>
              <li><a href="#">Privacy Policy</a></li>
              <li><a href="#">Refund Policy</a></li>
            </ul>
          </div>

          {/* Col 4: For Partners */}
          <div className="footer-col">
            <h5>For Partners</h5>
            <ul>
              <li><a href="#">Partner With Us</a></li>
              <li><a href="#">Restaurant Signup</a></li>
              <li><a href="#">Delivery Jobs</a></li>
            </ul>
          </div>

          {/* Col 5: Download App */}
          <div className="footer-col">
            <h5>Download Our App</h5>
            <div className="app-download-badges">
              <a href="#" className="store-badge-btn">
                <i className="fa-brands fa-apple"></i>
                <div>
                  <small>Download on the</small>
                  <strong>App Store</strong>
                </div>
              </a>
              <a href="#" className="store-badge-btn">
                <i className="fa-brands fa-google-play"></i>
                <div>
                  <small>GET IT ON</small>
                  <strong>Google Play</strong>
                </div>
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom-row">
          <span>© 2026 Habesha Bites. All rights reserved.</span>
          <span>Made with love for foodies in Ethiopia and beyond.</span>
        </div>
      </div>
    </footer>
  )
}
