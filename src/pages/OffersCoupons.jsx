import { useState } from 'react'

const OffersCoupons = ({ onBack }) => {
  const [copiedCode, setCopiedCode] = useState(null)

  const coupons = []

  const handleCopy = async (code) => {
    try {
      // Try modern clipboard API first
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code)
        setCopiedCode(code)
        setTimeout(() => setCopiedCode(null), 2000)
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea')
        textArea.value = code
        textArea.style.position = 'fixed'
        textArea.style.left = '-999999px'
        document.body.appendChild(textArea)
        textArea.select()
        document.execCommand('copy')
        document.body.removeChild(textArea)
        setCopiedCode(code)
        setTimeout(() => setCopiedCode(null), 2000)
      }
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const styles = {
    container: { minHeight: '100vh', background: '#1a1a1a', display: 'flex', flexDirection: 'column' },
    header: {padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' },
    backButton: { width: '40px', height: '40px', borderRadius: '50%', background: 'transparent', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
    backIcon: { width: '24px', height: '24px', fill: 'none', stroke: '#ffffff', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' },
    headerTitle: { fontSize: '20px', fontWeight: '600', color: '#ffffff', fontFamily: "'Okra', sans-serif" },
    content: { padding: '16px', flex: 1, overflowY: 'auto' },
    couponCard: { background: 'rgba(40,40,40,0.8)', borderRadius: '12px', padding: '16px', marginBottom: '16px', border: '1px dashed #7c6ef5', position: 'relative', overflow: 'hidden' },
    codeLabel: { display: 'inline-block', background: 'rgba(124, 110, 245, 0.2)', color: '#7c6ef5', padding: '4px 10px', borderRadius: '4px', fontSize: '14px', fontWeight: '700', marginBottom: '12px', letterSpacing: '1px' },
    title: { fontSize: '16px', fontWeight: '600', color: '#fff', marginBottom: '6px', fontFamily: "'Okra', sans-serif" },
    desc: { fontSize: '13px', color: '#aaaaaa', marginBottom: '12px', lineHeight: '1.4', fontFamily: "'Okra', sans-serif" },
    bottomRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' },
    expiry: { fontSize: '12px', color: '#ffc107', fontFamily: "'Okra', sans-serif" },
    copyBtn: { 
      background: 'transparent', 
      border: 'none', 
      color: '#7c6ef5', 
      fontSize: '14px', 
      fontWeight: '600', 
      cursor: 'pointer',
      transition: 'color 0.2s ease',
      fontFamily: "'Okra', sans-serif"
    },
    
    emptyState: { 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      padding: '60px 20px', 
      textAlign: 'center',
      flex: 1,
      minHeight: '60vh',
      opacity: 0.4
    },
    emptyIcon: {
      width: '64px',
      height: '64px',
      fill: 'none',
      stroke: '#666',
      strokeWidth: '1.5',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      marginBottom: '16px'
    },
    emptyTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#999',
      marginBottom: '8px',
      fontFamily: "'Okra', sans-serif"
    },
    emptyText: {
      fontSize: '13px',
      color: '#666',
      fontFamily: "'Okra', sans-serif"
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={styles.backButton} onClick={onBack}>
          <svg style={styles.backIcon} viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
        </button>
        <div style={styles.headerTitle}>Offers & Coupons</div>
      </div>

      <div style={styles.content}>
        {coupons.length > 0 ? (
          coupons.map((c, i) => (
            <div key={i} style={styles.couponCard}>
              <div style={styles.codeLabel}>{c.code}</div>
              <div style={styles.title}>{c.title}</div>
              <div style={styles.desc}>{c.desc}</div>
              <div style={styles.bottomRow}>
                <div style={styles.expiry}>{c.expiry}</div>
                <button 
                  style={styles.copyBtn}
                  onClick={() => handleCopy(c.code)}
                >
                  {copiedCode === c.code ? 'COPIED!' : 'COPY'}
                </button>
              </div>
            </div>
          ))
        ) : (
          <div style={styles.emptyState}>
            <svg style={styles.emptyIcon} viewBox="0 0 24 24">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
              <polyline points="7.5 4.21 12 6.81 16.5 4.21"/>
              <polyline points="7.5 19.79 7.5 14.6 3 12"/>
              <polyline points="21 12 16.5 14.6 16.5 19.79"/>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
              <line x1="12" y1="22.08" x2="12" y2="12"/>
            </svg>
            <div style={styles.emptyTitle}>No Coupons Found</div>
            <div style={styles.emptyText}>Come back later for exciting deals & discounts</div>
          </div>
        )}
      </div>
    </div>
  )
}

export default OffersCoupons
