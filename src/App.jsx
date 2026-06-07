import { useState, useEffect } from 'react'
import Login from './pages/Login'
import OtpVerification from './pages/OtpVerification'
import Dashboard from './pages/Dashboard'
import MobileOnly from './components/MobileOnly'

function App() {
  const [currentPage, setCurrentPage] = useState(() => localStorage.getItem('currentPage') || 'login')
  const [phoneNumber, setPhoneNumber] = useState(() => localStorage.getItem('phoneNumber') || '')
  const [isGuest, setIsGuest] = useState(() => localStorage.getItem('phoneNumber') === 'guest')

  useEffect(() => {
    // Block right-click on images
    const handleContextMenu = (e) => {
      if (e.target.tagName === 'IMG') {
        e.preventDefault()
        return false
      }
    }

    // Block drag on images
    const handleDragStart = (e) => {
      if (e.target.tagName === 'IMG') {
        e.preventDefault()
        return false
      }
    }

    document.addEventListener('contextmenu', handleContextMenu)
    document.addEventListener('dragstart', handleDragStart)

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu)
      document.removeEventListener('dragstart', handleDragStart)
    }
  }, [])

  const handleLoginSubmit = (phone) => {
    setPhoneNumber(phone)
    setIsGuest(false)
    setCurrentPage('otp')
    localStorage.setItem('currentPage', 'otp')
    localStorage.setItem('phoneNumber', phone)
  }

  const handleSkipLogin = () => {
    // Clear any previous navigation states
    localStorage.removeItem('showProfile')
    localStorage.removeItem('showServices')
    localStorage.removeItem('showSaved')
    localStorage.removeItem('selectedItem')
    localStorage.removeItem('selectedCategory')
    localStorage.removeItem('selectedServiceTab')
    
    setIsGuest(true)
    setCurrentPage('dashboard')
    localStorage.setItem('currentPage', 'dashboard')
    localStorage.setItem('phoneNumber', 'guest')
    
    // Reset scroll position
    setTimeout(() => {
      window.scrollTo(0, 0)
    }, 0)
  }

  const handleGuestProfileClick = () => {
    // Redirect guest to login page
    setCurrentPage('login')
    setIsGuest(false)
    localStorage.setItem('currentPage', 'login')
  }

  const handleOtpSuccess = () => {
    setCurrentPage('dashboard')
    localStorage.setItem('currentPage', 'dashboard')
  }

  const handleLogout = () => {
    // Clear all navigation states
    localStorage.removeItem('showProfile')
    localStorage.removeItem('showServices')
    localStorage.removeItem('showSaved')
    localStorage.removeItem('selectedItem')
    localStorage.removeItem('selectedCategory')
    localStorage.removeItem('selectedServiceTab')
    
    setCurrentPage('login')
    setPhoneNumber('')
    setIsGuest(false)
    localStorage.removeItem('currentPage')
    localStorage.removeItem('phoneNumber')
    
    // Force scroll reset immediately and after render
    window.scrollTo(0, 0)
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
    
    requestAnimationFrame(() => {
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    })
    
    setTimeout(() => {
      window.scrollTo(0, 0)
      document.documentElement.scrollTop = 0
      document.body.scrollTop = 0
    }, 50)
  }

  return (
    <MobileOnly>
      {currentPage === 'dashboard' && (
        <Dashboard 
          onLogout={handleLogout} 
          isGuest={isGuest}
          onGuestProfileClick={handleGuestProfileClick}
        />
      )}
      
      {currentPage === 'otp' && (
        <OtpVerification 
          phoneNumber={phoneNumber}
          onSuccess={handleOtpSuccess}
          onBack={() => {
            setCurrentPage('login')
            localStorage.setItem('currentPage', 'login')
          }}
        />
      )}
      
      {currentPage === 'login' && <Login onSubmit={handleLoginSubmit} onSkip={handleSkipLogin} />}
    </MobileOnly>
  )
}

export default App
