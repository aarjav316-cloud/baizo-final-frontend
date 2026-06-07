import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../config.js'

const Login = ({ onSubmit, onSkip }) => {
  const [phoneNumber, setPhoneNumber] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [modalContent, setModalContent] = useState(null)
  const [isClosing, setIsClosing] = useState(false)

  useEffect(() => {
    // Reset scroll position when login page mounts
    window.scrollTo(0, 0)
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
    
    // Reset body styles
    document.body.style.overflow = 'hidden'
    document.body.style.position = 'fixed'
    document.body.style.width = '100%'
    document.body.style.height = '100%'
    
    return () => {
      document.body.style.overflow = ''
      document.body.style.position = ''
      document.body.style.width = ''
      document.body.style.height = ''
    }
  }, [])

  const handleChange = (e) => {
    const value = e.target.value.replace(/\D/g, '')
    if (value.length <= 10) {
      setPhoneNumber(value)
      setError('')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (phoneNumber.length !== 10) {
      setError('Please enter a valid 10-digit phone number')
      return
    }

    setIsLoading(true)
    setError('')
    
    try {
      console.log('🔗 Connecting to:', API_BASE_URL);
      
      // Call backend API
      const response = await fetch(`${API_BASE_URL}/api/users/request-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone: phoneNumber })
      })

      const data = await response.json()

      if (data.success) {
        console.log('✅ OTP Requested successfully:', data.message)
        
        // Proceed to next step (OTP verification screen)
        // Real user data will be stored after OTP verification
        onSubmit(phoneNumber)
      } else {
        setError(data.message || 'Login failed. Please try again.')
      }
    } catch (error) {
      console.error('Login error:', error)
      setError('Unable to connect to server. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const openModal = (type) => {
    setModalContent(type)
    setIsClosing(false)
  }

  const closeModal = () => {
    setIsClosing(true)
    setTimeout(() => {
      setModalContent(null)
      setIsClosing(false)
    }, 300)
  }

  const handleSkip = () => {
    // Skip login and go directly to dashboard
    if (onSkip) {
      onSkip()
    }
  }

  const styles = {
    container: {
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: '#1a1a1a',
      overflow: 'hidden',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: '100%',
      paddingTop: 'env(safe-area-inset-top)',
      paddingBottom: 'env(safe-area-inset-bottom)',
      paddingLeft: 'env(safe-area-inset-left)',
      paddingRight: 'env(safe-area-inset-right)'
    },
    skipButton: {
      position: 'absolute',
      top: 'max(16px, env(safe-area-inset-top, 16px))',
      right: '16px',
      padding: '8px 16px',
      background: 'rgba(255, 255, 255, 0.15)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: '20px',
      color: '#ffffff',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      zIndex: 10,
      backdropFilter: 'blur(10px)',
      transition: 'all 0.2s ease'
    },
    spacer: {
      flex: 1
    },
    contentWrapper: {
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'flex-end',
      padding: '0 20px',
      paddingBottom: 'max(40px, calc(env(safe-area-inset-bottom, 20px) + 20px))',
      maxWidth: '480px',
      margin: '0 auto',
      width: '100%'
    },
    logoContainer: {
      marginBottom: '16px'
    },
    logo: {
      width: '56px',
      height: '56px',
      background: 'linear-gradient(135deg, #2d2d2d 0%, #1a1a1a 100%)',
      borderRadius: '14px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)'
    },
    logoText: {
      fontSize: '18px',
      fontWeight: '700',
      color: '#ffffff',
      textTransform: 'lowercase'
    },
    textContainer: {
      textAlign: 'center',
      marginBottom: '24px'
    },
    mainHeading: {
      fontSize: '22px',
      fontWeight: '600',
      color: '#ffffff',
      marginBottom: '4px',
      lineHeight: '1.2'
    },
    subHeading: {
      fontSize: '16px',
      color: '#cccccc',
      fontWeight: '400'
    },
    form: {
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    },
    inputWrapper: {
      position: 'relative',
      width: '100%'
    },
    countryCode: {
      position: 'absolute',
      left: '16px',
      top: '50%',
      transform: 'translateY(-50%)',
      fontSize: '16px',
      color: '#ffffff',
      fontWeight: '500',
      pointerEvents: 'none',
      letterSpacing: '0.3px',
      zIndex: 2,
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    input: {
      width: '100%',
      padding: '15px 16px 15px 88px',
      fontSize: '17px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '10px',
      background: 'rgba(40, 40, 40, 0.8)',
      transition: 'all 0.2s ease',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      color: '#ffffff',
      fontWeight: '500',
      letterSpacing: '0.3px',
      backdropFilter: 'blur(10px)'
    },
    error: {
      color: '#ff3b30',
      fontSize: '13px',
      marginTop: '-8px',
      textAlign: 'left'
    },
    button: {
      background: 'rgba(60, 60, 60, 0.6)',
      color: '#999999',
      fontWeight: '600',
      fontSize: '16px',
      padding: '14px',
      border: 'none',
      borderRadius: '10px',
      width: '100%',
      cursor: 'not-allowed',
      transition: 'all 0.2s ease',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    buttonActive: {
      background: '#ffffff',
      color: '#000000',
      cursor: 'pointer'
    },
    linksContainer: {
      marginTop: '16px',
      textAlign: 'center',
      fontSize: '10px',
      color: '#999999',
      lineHeight: '1.5'
    },
    link: {
      color: '#999999',
      textDecoration: 'underline',
      cursor: 'pointer'
    },
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.5)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'flex-end',
      animation: 'fadeIn 0.3s ease'
    },
    modalContent: {
      background: '#1a1a1a',
      width: '100%',
      maxHeight: '80vh',
      borderRadius: '20px 20px 0 0',
      padding: '0',
      paddingBottom: 'max(40px, calc(env(safe-area-inset-bottom, 20px) + 20px))',
      animation: 'slideUp 0.3s ease',
      overflowY: 'auto',
      position: 'relative'
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '0',
      position: 'sticky',
      top: 0,
      background: '#1a1a1a',
      padding: '20px 20px 20px 20px',
      zIndex: 10,
      borderRadius: '20px 20px 0 0'
    },
    modalTitle: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#ffffff'
    },
    closeButton: {
      width: '32px',
      height: '32px',
      borderRadius: '50%',
      background: 'rgba(255, 255, 255, 0.1)',
      border: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      fontSize: '20px',
      color: '#ffffff'
    },
    modalBody: {
      color: '#cccccc',
      fontSize: '14px',
      lineHeight: '1.6',
      padding: '0 20px 20px 20px'
    }
  }

  const keyframes = `
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes slideUp {
      from { transform: translateY(100%); }
      to { transform: translateY(0); }
    }
  `

  const isButtonActive = phoneNumber.length === 10 && !isLoading

  const getModalContent = () => {
    if (modalContent === 'terms') {
      return {
        title: 'Terms of Service',
        content: `Welcome to Baiso! These terms and conditions outline the rules and regulations for the use of our services.

By accessing this app, we assume you accept these terms and conditions. Do not continue to use Baiso if you do not agree to all of the terms and conditions stated on this page.

1. License
Unless otherwise stated, Baiso and/or its licensors own the intellectual property rights for all material on Baiso. All intellectual property rights are reserved.

2. User Account
When you create an account with us, you must provide accurate and complete information. You are responsible for maintaining the confidentiality of your account.

3. Services
Baiso provides a platform to connect users with various service providers including maids, chefs, tiffin services, and accommodation options.

4. Payment Terms
All payments are processed securely through our payment gateway. Prices are subject to change without notice.

5. Cancellation Policy
Cancellation policies vary by service provider. Please review the specific cancellation terms before booking.

6. Limitation of Liability
Baiso shall not be held liable for any indirect, consequential, or special liability arising out of or in any way related to your use of the service.

7. Changes to Terms
We reserve the right to modify these terms at any time. We will notify users of any changes by updating the date at the top of these terms.

Contact us if you have any questions about these Terms of Service.`
      }
    } else if (modalContent === 'privacy') {
      return {
        title: 'Privacy Policy',
        content: `At Baiso, we take your privacy seriously. This Privacy Policy describes how we collect, use, and protect your personal information.

Information We Collect:
- Personal identification information (Name, phone number, email address)
- Location data
- Payment information
- Service preferences and booking history

How We Use Your Information:
- To provide and maintain our services
- To process your bookings and payments
- To communicate with you about your bookings
- To improve our services
- To send promotional communications (with your consent)

Data Security:
We implement appropriate security measures to protect your personal information. However, no method of transmission over the internet is 100% secure.

Information Sharing:
We do not sell your personal information. We may share your information with:
- Service providers necessary to complete your bookings
- Payment processors
- Legal authorities when required by law

Your Rights:
- Access your personal data
- Correct inaccurate data
- Request deletion of your data
- Opt-out of marketing communications

Cookies:
We use cookies to enhance your experience. You can choose to disable cookies through your browser settings.

Children's Privacy:
Our services are not intended for users under 18 years of age.

Changes to Privacy Policy:
We may update this policy from time to time. We will notify you of any changes by posting the new policy on this page.

Contact Us:
If you have questions about this Privacy Policy, please contact us through the app.

Last updated: April 2026`
      }
    }
    return null
  }

  const modalData = getModalContent()

  return (
    <>
      <style>{keyframes}</style>
      <div style={styles.container}>
        <button 
          style={styles.skipButton}
          onClick={handleSkip}
          onMouseEnter={(e) => {
            e.target.style.background = 'rgba(255, 255, 255, 0.25)'
          }}
          onMouseLeave={(e) => {
            e.target.style.background = 'rgba(255, 255, 255, 0.15)'
          }}
        >
          Skip
        </button>
        <div style={styles.contentWrapper}>
        <div style={styles.logoContainer}>
          <div style={styles.logo}>
            <span style={styles.logoText}>baiso</span>
          </div>
        </div>

        <div style={styles.textContainer}>
          <h1 style={styles.mainHeading}>Find your perfect service</h1>
          <p style={styles.subHeading}>Log in or Sign up</p>
        </div>

        <form style={styles.form} onSubmit={handleSubmit}>
          <div style={styles.inputWrapper}>
            <span style={styles.countryCode}>🇮🇳 +91</span>
            <input
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              style={styles.input}
              maxLength={10}
              placeholder="9876543210"
              value={phoneNumber}
              onChange={handleChange}
              aria-label="Mobile number"
              onFocus={(e) => {
                e.target.style.borderColor = '#ffffff'
                e.target.style.boxShadow = '0 0 0 3px rgba(255, 255, 255, 0.1)'
              }}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                e.target.style.boxShadow = 'none'
              }}
            />
          </div>
          {error && <p style={styles.error}>{error}</p>}
          <button 
            type="submit" 
            style={{
              ...styles.button,
              ...(isButtonActive ? styles.buttonActive : {})
            }}
            disabled={!isButtonActive}
            onMouseEnter={(e) => {
              if (isButtonActive) e.target.style.background = '#e0e0e0'
            }}
            onMouseLeave={(e) => {
              if (isButtonActive) {
                e.target.style.background = '#ffffff'
                e.target.style.color = '#000000'
              } else {
                e.target.style.background = 'rgba(60, 60, 60, 0.6)'
                e.target.style.color = '#999999'
              }
            }}
          >
            {isLoading ? 'Loading...' : 'Continue'}
          </button>
        </form>

        <div style={styles.linksContainer}>
          By continuing, you agree to our{' '}
          <span onClick={() => openModal('terms')} style={styles.link}>Terms of service</span>
          {' & '}
          <span onClick={() => openModal('privacy')} style={styles.link}>Privacy policy</span>
        </div>
      </div>

      {modalContent && (
        <div style={styles.modalOverlay} onClick={closeModal}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>{modalData.title}</h2>
              <button style={styles.closeButton} onClick={closeModal}>×</button>
            </div>
            <div style={styles.modalBody}>
              {modalData.content.split('\n').map((paragraph, index) => (
                <p key={index} style={{ marginBottom: '12px' }}>{paragraph}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  )
}

export default Login
