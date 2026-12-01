import React, { useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { CartProvider } from './context/CartContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { ToastProvider } from './context/ToastContext.jsx'
import Toast from './components/UI/Toast.jsx'
import Header from './components/Layout/Header.jsx'
import Footer from './components/Layout/Footer.jsx'
import CartDrawer from './components/Cart/CartDrawer.jsx'

import HomePage from './pages/HomePage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import './styles/app.css'

function ConditionalLayout({ children, isCartOpen, setCartOpen }) {
  const location = useLocation()
  const isLogin = location.pathname === '/login'
  const isAdmin = location.pathname === '/admin'
  const hideChrome = isLogin || isAdmin

  return (
    <>
      {!hideChrome && <Header onCartOpen={() => setCartOpen(true)} />}
      {children}
      {!hideChrome && <Footer />}
      {!hideChrome && (
        <CartDrawer isOpen={isCartOpen} onClose={() => setCartOpen(false)} />
      )}
    </>
  )
}

export default function App() {
  const [isCartOpen, setCartOpen] = useState(false)

  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <ToastProvider>
            <ConditionalLayout isCartOpen={isCartOpen} setCartOpen={setCartOpen}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </ConditionalLayout>
            <Toast />
          </ToastProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
