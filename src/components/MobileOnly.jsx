import { useState, useEffect } from 'react'

const MobileOnly = ({ children }) => {
  const [isMobile, setIsMobile] = useState(true)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768)
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)

    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // On mobile, render children directly — no wrapper needed
  if (isMobile) {
    return children
  }

  // On desktop, render inside a phone-like container with glow effects
  return (
    <div style={{
      minHeight: '100vh',
      width: '100vw',
      background: '#0a0a0c',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      overflow: 'hidden',
      position: 'relative'
    }}>
      <style>{`
        @keyframes mobileWrapGlow1 {
          0%, 100% { opacity: 0.5; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 0.8; transform: translate(-50%, -50%) scale(1.15); }
        }
        @keyframes mobileWrapGlow2 {
          0%, 100% { opacity: 0.4; transform: translate(50%, -30%) scale(1); }
          50% { opacity: 0.7; transform: translate(50%, -30%) scale(1.1); }
        }
        @keyframes mobileWrapFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }

        /* Force inner app to behave as mobile */
        .mobile-viewport-wrap {
          overflow-y: auto;
          overflow-x: hidden;
          -webkit-overflow-scrolling: touch;
        }
        .mobile-viewport-wrap::-webkit-scrollbar {
          display: none;
        }
        .mobile-viewport-wrap {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* Left glow orb */}
      <div style={{
        position: 'fixed',
        left: '0',
        top: '30%',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(95, 77, 238, 0.2) 0%, rgba(95, 77, 238, 0.05) 40%, transparent 70%)',
        filter: 'blur(60px)',
        animation: 'mobileWrapGlow1 6s ease-in-out infinite',
        pointerEvents: 'none',
        zIndex: 0
      }}/>

      {/* Right glow orb */}
      <div style={{
        position: 'fixed',
        right: '0',
        top: '50%',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.18) 0%, rgba(139, 92, 246, 0.04) 40%, transparent 70%)',
        filter: 'blur(60px)',
        animation: 'mobileWrapGlow2 8s ease-in-out infinite',
        pointerEvents: 'none',
        zIndex: 0
      }}/>

      {/* Bottom glow */}
      <div style={{
        position: 'fixed',
        bottom: '-100px',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '600px',
        height: '300px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, transparent 70%)',
        filter: 'blur(40px)',
        pointerEvents: 'none',
        zIndex: 0
      }}/>

      {/* Phone Container */}
      <div style={{
        width: '480px',
        maxWidth: '480px',
        minWidth: '480px',
        height: '100vh',
        position: 'relative',
        zIndex: 1,
        boxShadow: '0 0 80px rgba(95, 77, 238, 0.08), -30px 0 60px rgba(0,0,0,0.4), 30px 0 60px rgba(0,0,0,0.4)',
        borderLeft: '1px solid rgba(255,255,255,0.04)',
        borderRight: '1px solid rgba(255,255,255,0.04)',
        background: '#111113',
        overflow: 'hidden'
      }}>
        <div
          className="mobile-viewport-wrap"
          style={{
            width: '100%',
            height: '100vh',
            position: 'relative',
            overflowY: 'auto',
            overflowX: 'hidden',
            transform: 'translateZ(0)',
            WebkitTransform: 'translateZ(0)'
          }}
        >
          {children}
        </div>
      </div>

      {/* Left side branding */}
      <div style={{
        position: 'fixed',
        left: '40px',
        bottom: '40px',
        zIndex: 2,
        pointerEvents: 'none',
        animation: 'mobileWrapFloat 4s ease-in-out infinite'
      }}>
        <div style={{
          fontSize: '32px',
          fontWeight: '900',
          background: 'linear-gradient(135deg, rgba(95,77,238,0.5) 0%, rgba(139,92,246,0.3) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          letterSpacing: '3px',
          marginBottom: '6px'
        }}>
          BAISO
        </div>
        <div style={{
          fontSize: '11px',
          color: 'rgba(255,255,255,0.15)',
          fontFamily: "'Okra', sans-serif",
          letterSpacing: '2px',
          textTransform: 'uppercase'
        }}>
          Services at your doorstep
        </div>
      </div>

      {/* Right side hint */}
      <div style={{
        position: 'fixed',
        right: '40px',
        bottom: '40px',
        zIndex: 2,
        pointerEvents: 'none',
        textAlign: 'right'
      }}>
        <div style={{
          fontSize: '11px',
          color: 'rgba(255,255,255,0.1)',
          fontFamily: "'Okra', sans-serif",
          letterSpacing: '0.5px',
          lineHeight: '1.6'
        }}>
          Best experienced on mobile<br />
          <span style={{ color: 'rgba(95,77,238,0.3)' }}>Resize for full-screen →</span>
        </div>
      </div>
    </div>
  )
}

export default MobileOnly
