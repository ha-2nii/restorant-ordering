import React, { useState } from 'react'
import { useMenu } from '../hooks/useMenu.js'
import { useCart } from '../context/CartContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import MenuGrid from '../components/Menu/MenuGrid.jsx'
import DishModal from '../components/Menu/DishModal.jsx'

export default function HomePage() {
  const { menuData } = useMenu()
  const { quickAdd, addItem } = useCart()
  const { showToast } = useToast()
  const [activeDish, setActiveDish] = useState(null)

  function handleQuickAdd(dish) {
    quickAdd(dish)
    showToast(`✅ ${dish.name} added to your order!`, 'success')
  }

  function handleCustomize(dish) {
    setActiveDish(dish)
  }

  function handleConfirmAdd(cartItem) {
    addItem(
      { id: cartItem.dishId, name: cartItem.name, image: cartItem.image, price: cartItem.unitPrice - cartItem.addons.reduce((s, a) => s + a.price, 0) },
      cartItem.quantity,
      cartItem.spice,
      cartItem.addons,
      cartItem.notes
    )
    showToast(`✅ ${cartItem.quantity}x ${cartItem.name} added!`, 'success')
  }

  function handleDealClick(code) {
    navigator.clipboard.writeText(code).catch(() => {})
    showToast(`📋 Code "${code}" copied! Paste it in cart to apply.`, 'info')
  }

  return (
    <>
      {/* ===== HERO ===== */}
      <section className="hero-section" id="home">
        <div className="hero-bg-layer" aria-hidden="true">
          <img
            src="/images/hero-clean-bg.jpg"
            alt=""
            className="hero-bg-art"
            width="1024"
            height="576"
            loading="eager"
          />
        </div>
        <div className="hero-content-layer">
          <div className="hero-content-center">
            <div className="hero-pill-badge">
              <span className="hero-pill-fire">🔥</span>
              <span className="hero-pill-text">Hot &amp; Fresh Delivery in Addis Ababa</span>
            </div>
            <div className="hero-headline-wrap">
              <svg className="hero-accent-spark" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M34 10L24 20" stroke="#c41219" strokeWidth="4" strokeLinecap="round"/>
                <path d="M20 16L8 22" stroke="#c41219" strokeWidth="4" strokeLinecap="round"/>
                <path d="M18 32L7 34" stroke="#c41219" strokeWidth="3.5" strokeLinecap="round"/>
              </svg>
              <h1 className="hero-headline">
                <span className="hero-title-top">Delicious Food</span>
                <span className="hero-title-bottom">
                  <span className="hero-delivered-script">Delivered</span>
                  <span className="hero-to-you">To You</span>
                </span>
              </h1>
            </div>
            <p className="hero-subtitle">
              Fresh &amp; Fast! Order your favorite meals from the best restaurants in your area.
            </p>
            <div className="hero-cta-wrap">
              <a href="#explore" className="hero-order-btn" aria-label="Order Now">
                <span>Order Now</span>
                <i className="fa-solid fa-arrow-right"></i>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== RESTAURANTS ===== */}
      <section className="restaurants-section" id="restaurants">
        <div className="container">
          <div className="section-header-row">
            <div>
              <h2 className="section-title">Find Restaurants <span>Near You</span></h2>
              <p className="section-subtitle">Discover the best local restaurants that deliver to your location.</p>
            </div>
            <div className="restaurant-search-bar">
              <i className="fa-solid fa-location-dot"></i>
              <input type="text" defaultValue="Addis Ababa, Ethiopia" placeholder="Enter your city or area..." />
              <button className="btn-search">Search</button>
            </div>
            <a href="#explore" className="view-all-link">View all <i className="fa-solid fa-chevron-right"></i></a>
          </div>

          <div className="restaurants-grid">
            {[
              { name: 'Olive & Thyme', category: 'Mediterranean', rating: '4.5', time: '25–35 min', fee: '50 Birr', img: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80' },
              { name: 'Zest Kitchen', category: 'Healthy Food', rating: '4.6', time: '20–30 min', fee: '35 Birr', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80' },
              { name: 'Pizza Locale', category: 'Italian', rating: '4.4', time: '30–40 min', fee: '60 Birr', img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80' },
              { name: 'Sushi Kai', category: 'Japanese', rating: '4.7', time: '25–35 min', fee: '50 Birr', img: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80' },
            ].map(r => (
              <article key={r.name} className="restaurant-card">
                <div className="restaurant-thumb-wrap">
                  <img src={r.img} alt={r.name} className="restaurant-thumb" />
                  <span className="restaurant-badge-rating">
                    <i className="fa-solid fa-star"></i> {r.rating}
                  </span>
                </div>
                <div className="restaurant-info">
                  <h3 className="restaurant-name">{r.name}</h3>
                  <p className="restaurant-category">{r.category}</p>
                  <div className="restaurant-meta">
                    <span><i className="fa-regular fa-clock"></i> {r.time}</span>
                    <span>•</span>
                    <span><i className="fa-solid fa-bicycle"></i> {r.fee} delivery</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===== MENU GRID ===== */}
      <MenuGrid menuData={menuData} onQuickAdd={handleQuickAdd} onCustomize={handleCustomize} />

      {/* ===== REVIEWS ===== */}
      <section className="reviews-section" id="about-us">
        <div className="container">
          <div className="section-header-row">
            <div>
              <h2 className="section-title">What Our <span>Customers</span> Say</h2>
              <p className="section-subtitle">Real experiences from food lovers in your neighborhood.</p>
            </div>
          </div>
          <div className="reviews-grid">
            <div className="testimonials-row">
              {[
                { name: 'Sophia M.', img: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80', quote: '"The best Mediterranean platter I\'ve had in a while. Super fresh and delivered on time!"' },
                { name: 'James T.', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80', quote: '"Great variety, easy ordering and the food is consistently amazing."' },
                { name: 'Ava L.', img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80', quote: '"Love the tracking feature and exclusive offers. Highly recommended!"' },
              ].map(r => (
                <div key={r.name} className="review-card">
                  <div className="reviewer-meta">
                    <img src={r.img} alt={r.name} className="reviewer-avatar" />
                    <div className="reviewer-info">
                      <h5>{r.name}</h5>
                      <div className="star-rating-row">
                        {[1,2,3,4,5].map(i => <i key={i} className="fa-solid fa-star"></i>)}
                      </div>
                    </div>
                  </div>
                  <p className="review-quote">{r.quote}</p>
                </div>
              ))}
            </div>
            <div className="refer-card">
              <div className="refer-card-header">
                <h4>Refer &amp; Earn</h4>
                <p>Invite friends and earn 200 Birr credit!</p>
              </div>
              <button
                className="btn-invite"
                onClick={() => showToast('📤 Invite link copied to clipboard!', 'success')}
              >
                Invite Now
              </button>
              <div className="gift-illustration">
                <i className="fa-solid fa-gifts" style={{ fontSize: '4rem', color: 'rgba(255,255,255,0.85)' }}></i>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== DEALS ===== */}
      <section className="deals-section" id="offers">
        <div className="container">
          <div className="deals-grid">
            <div className="deal-banner-card deal-dark" onClick={() => handleDealClick('WELCOME20')}>
              <div className="deal-copy">
                <h4>Flat 20% Off</h4>
                <p>On your first order</p>
                <span className="promo-code-badge">Use Code: <strong>WELCOME20</strong></span>
              </div>
              <div className="deal-media">
                <img src="https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=300&q=80" alt="Food discount" />
              </div>
            </div>
            <div className="deal-banner-card deal-light" onClick={() => handleDealClick('FREESHIP')}>
              <div className="deal-copy">
                <h4>Free Delivery</h4>
                <p>On orders over 500 Birr</p>
                <span className="promo-code-badge">Use Code: <strong>FREESHIP</strong></span>
              </div>
              <div className="deal-media">
                <img src="https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=300&q=80" alt="Free delivery" />
              </div>
            </div>
            <div className="deal-banner-card deal-black" onClick={() => handleDealClick('WEEKEND30')}>
              <div className="deal-copy">
                <h4>Weekend Special</h4>
                <p>Up to 30% Off selected dishes</p>
                <span className="promo-code-badge">Use Code: <strong>WEEKEND30</strong></span>
              </div>
              <div className="deal-media">
                <img src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=300&q=80" alt="Weekend deal" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dish Modal */}
      <DishModal
        dish={activeDish}
        onClose={() => setActiveDish(null)}
        onConfirm={handleConfirmAdd}
      />
    </>
  )
}
