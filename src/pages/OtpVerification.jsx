import { useState, useRef, useEffect } from 'react'
import { API_BASE_URL } from '../config.js'

const OtpVerification = ({ phoneNumber, onBack, onSuccess }) => {
  const [otp, setOtp] = useState(['', '', '', ''])
  const [timer, setTimer] = useState(19)
  const [canResend, setCanResend] = useState(false)
  const [status, setStatus] = useState('idle')
  const inputRefs = [useRef(), useRef(), useRef(), useRef()]

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(prev => prev - 1)
      }, 1000)
      return () => clearInterval(interval)
    } else {
      setCanResend(true)
    }
  }, [timer])

  const handleChange = (index, value) => {
    if (value.length > 1) {
      value = value.slice(-1)
    }

    if (!/^\d*$/.test(value)) return

    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    setStatus('idle')

    if (value && index < 3) {
      inputRefs[index + 1].current.focus()
    }

    if (newOtp.every(digit => digit !== '')) {
      const otpValue = newOtp.join('')
      console.log('OTP Complete:', otpValue)
      
      // Call backend to verify OTP and get real user data
      verifyOtp(otpValue)
    }
  }

  const verifyOtp = async (otpValue) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phoneNumber,
          otp: otpValue,
          name: 'Guest User',
          city: 'Indore'
        })
      })
      const data = await response.json()

      if (data.success) {
        setStatus('success')
        // Store complete user data from backend (includes all profile fields)
        localStorage.setItem('user', JSON.stringify(data.data.user))
        localStorage.setItem('token', data.data.token)
        setTimeout(() => {
          if (onSuccess) onSuccess()
        }, 800)
      } else {
        setStatus('error')
        setTimeout(() => {
          setOtp(['', '', '', ''])
          setStatus('idle')
          inputRefs[0].current.focus()
        }, 1000)
      }
    } catch (error) {
      console.error('OTP verification error:', error)
      setStatus('error')
      setTimeout(() => {
        setOtp(['', '', '', ''])
        setStatus('idle')
        inputRefs[0].current.focus()
      }, 1000)
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      const newOtp = [...otp]
      
      if (otp[index]) {
        newOtp[index] = ''
        setOtp(newOtp)
        setStatus('idle')
      } else if (index > 0) {
        newOtp[index - 1] = ''
        setOtp(newOtp)
        setStatus('idle')
        inputRefs[index - 1].current.focus()
      }
    } else if (e.key === 'Delete') {
      e.preventDefault()
      const newOtp = [...otp]
      newOtp[index] = ''
      setOtp(newOtp)
      setStatus('idle')
    }
  }

  const handleResend = () => {
    if (canResend) {
      setTimer(19)
      setCanResend(false)
      setOtp(['', '', '', ''])
      setStatus('idle')
      inputRefs[0].current.focus()
      console.log('Resending OTP...')
    }
  }

  const keyframes = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      10%, 30%, 50%, 70%, 90% { transform: translateX(-8px); }
      20%, 40%, 60%, 80% { transform: translateX(8px); }
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }
  `

  const getInputStyle = (hasValue) => {
    const baseStyle = {
      width: '60px',
      height: '60px',
      fontSize: '24px',
      fontWeight: '600',
      textAlign: 'center',
      border: '1px solid',
      borderRadius: '12px',
      background: 'rgba(40, 40, 40, 0.8)',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      transition: 'all 0.3s ease',
      outline: 'none',
      backdropFilter: 'blur(10px)'
    }

    if (status === 'error') {
      return {
        ...baseStyle,
        borderColor: '#ff3b30',
        color: '#ff3b30',
        animation: 'shake 0.5s ease-in-out',
        boxShadow: '0 0 0 3px rgba(255, 59, 48, 0.1)'
      }
    }

    if (status === 'success') {
      return {
        ...baseStyle,
        borderColor: '#00b207',
        color: '#00b207',
        animation: 'pulse 0.5s ease-in-out',
        boxShadow: '0 0 0 3px rgba(0, 178, 7, 0.1)'
      }
    }

    return {
      ...baseStyle,
      borderColor: hasValue ? '#ffffff' : 'rgba(255, 255, 255, 0.1)',
      color: '#ffffff'
    }
  }

  const styles = {
    container: {
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: '#1a1a1a',
      overflow: 'hidden',
      position: 'relative'
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      padding: '16px',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      position: 'relative'
    },
    backButton: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: 'rgba(40, 40, 40, 0.8)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      fontSize: '20px',
      color: '#ffffff',
      fontWeight: '600',
      transition: 'all 0.2s ease',
      boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
      backdropFilter: 'blur(10px)'
    },
    headerTitle: {
      position: 'absolute',
      left: '50%',
      transform: 'translateX(-50%)',
      fontSize: '18px',
      fontWeight: '500',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    content: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '40px 20px',
      maxWidth: '480px',
      margin: '0 auto',
      width: '100%'
    },
    message: {
      textAlign: 'center',
      marginBottom: '32px'
    },
    messageText: {
      fontSize: '15px',
      color: '#cccccc',
      marginBottom: '8px',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    phoneNumber: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    otpContainer: {
      display: 'flex',
      gap: '12px',
      marginBottom: '24px',
      justifyContent: 'center'
    },
    resendText: {
      fontSize: '14px',
      color: canResend ? '#00b207' : '#cccccc',
      cursor: canResend ? 'pointer' : 'not-allowed',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      userSelect: 'none',
      fontWeight: '500'
    },
    statusMessage: {
      marginTop: '16px',
      marginBottom: '16px',
      fontSize: '14px',
      fontWeight: '500',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      padding: '10px 16px',
      borderRadius: '8px',
      minHeight: '42px',
      boxSizing: 'border-box',
      opacity: status !== 'idle' ? 1 : 0,
      transform: status !== 'idle' ? 'translateY(0)' : 'translateY(-4px)',
      transition: 'all 0.3s ease',
      background: status === 'error' ? 'rgba(255, 59, 48, 0.1)' : 'rgba(0, 178, 7, 0.1)',
      color: status === 'error' ? '#ff3b30' : '#00b207',
      pointerEvents: 'none'
    }
  }

  return (
    <div style={styles.container}>
      <style>{keyframes}</style>
      
      <div style={styles.header}>
        <button 
          style={styles.backButton} 
          onClick={onBack}
          onMouseEnter={(e) => {
            e.target.style.transform = 'scale(1.05)'
            e.target.style.boxShadow = '0 6px 16px rgba(0,0,0,0.3)'
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'scale(1)'
            e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)'
          }}
        >
          <svg style={{width:'24px', height:'24px', stroke:'#ffffff', strokeWidth:'2', fill:'none', strokeLinecap:'round', strokeLinejoin:'round', pointerEvents:'none'}} viewBox="0 0 24 24">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
        </button>
        <h1 style={styles.headerTitle}>OTP Verification</h1>
      </div>

      <div style={styles.content}>
        <div style={styles.message}>
          <p style={styles.messageText}>We have sent a verification code to</p>
          <p style={styles.phoneNumber}>+91-{phoneNumber}</p>
        </div>

        <div style={styles.otpContainer}>
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={inputRefs[index]}
              type="tel"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              style={getInputStyle(digit !== '')}
              onFocus={(e) => {
                if (status === 'idle') {
                  e.target.style.borderColor = '#ffffff'
                  e.target.style.boxShadow = '0 0 0 3px rgba(255, 255, 255, 0.1)'
                }
              }}
              onBlur={(e) => {
                if (status === 'idle' && !digit) {
                  e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'
                  e.target.style.boxShadow = 'none'
                }
              }}
              disabled={status === 'success'}
            />
          ))}
        </div>

        <div style={styles.statusMessage}>
          {status === 'error' && (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
              <span>Invalid OTP. Please try again.</span>
            </>
          )}
          {status === 'success' && (
            <>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
              <span>OTP Verified Successfully!</span>
            </>
          )}
        </div>

        <p style={styles.resendText} onClick={handleResend}>
          {canResend ? 'Resend Code' : `Resend Code (in ${timer} secs)`}
        </p>
      </div>
    </div>
  )
}

export default OtpVerification
