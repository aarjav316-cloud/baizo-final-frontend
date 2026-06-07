import { useState } from 'react'
import { API_BASE_URL } from '../config.js'

const DeleteAccount = ({ onBack, onLogout }) => {
  const [agreed, setAgreed] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const styles = {
    container: { minHeight: '100vh', background: '#1a1a1a', display: 'flex', flexDirection: 'column' },
    header: {padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' },
    backButton: { width: '40px', height: '40px', borderRadius: '50%', background: 'transparent', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
    backIcon: { width: '24px', height: '24px', fill: 'none', stroke: '#ffffff', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' },
    headerTitle: { fontSize: '20px', fontWeight: '600', color: '#ffffff', fontFamily: "'Okra', sans-serif" },
    content: { padding: '20px 16px', flex: 1 },
    warningIconWrapper: {
      width: '60px',
      height: '60px',
      margin: '0 auto 20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(95, 77, 238, 0.1)',
      borderRadius: '12px',
      border: '1px solid rgba(95, 77, 238, 0.3)'
    },
    warningIcon: { 
      width: '32px', 
      height: '32px', 
      fill: 'none', 
      stroke: '#5f4dee', 
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    title: { fontSize: '18px', fontWeight: '700', color: '#fff', textAlign: 'center', marginBottom: '8px', fontFamily: "'Okra', sans-serif" },
    text: { fontSize: '13px', color: '#999', textAlign: 'center', lineHeight: '1.5', marginBottom: '24px', fontFamily: "'Okra', sans-serif", maxWidth: '360px', margin: '0 auto 24px' },
    list: { background: 'rgba(40,40,40,0.6)', padding: '16px', borderRadius: '12px', marginBottom: '24px', border: '1px solid rgba(255, 255, 255, 0.08)' },
    listItem: { display: 'flex', gap: '12px', marginBottom: '14px', alignItems: 'center' },
    iconWrapper: {
      width: '36px',
      height: '36px',
      borderRadius: '8px',
      background: 'rgba(95, 77, 238, 0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      border: '1px solid rgba(95, 77, 238, 0.2)'
    },
    bulletIcon: { width: '20px', height: '20px', fill: 'none', stroke: '#5f4dee', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' },
    listText: { fontSize: '13px', color: '#ccc', fontFamily: "'Okra', sans-serif", lineHeight: '1.4', flex: 1, paddingTop: '0px' },
    checkboxContainer: { 
      display: 'flex', 
      alignItems: 'center', 
      gap: '12px', 
      marginBottom: '24px', 
      cursor: 'pointer',
      padding: '14px',
      background: 'rgba(40, 40, 40, 0.6)',
      borderRadius: '10px',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      transition: 'all 0.2s ease'
    },
    checkbox: { 
      width: '20px', 
      height: '20px', 
      borderRadius: '4px', 
      border: '2px solid #666', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      flexShrink: 0, 
      transition: 'all 0.2s ease', 
      background: agreed ? '#5f4dee' : 'transparent', 
      borderColor: agreed ? '#5f4dee' : '#666'
    },
    checkIcon: {
      width: '14px',
      height: '14px',
      fill: 'none',
      stroke: '#fff',
      strokeWidth: '3',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    checkboxText: { fontSize: '13px', color: '#ccc', fontFamily: "'Okra', sans-serif", lineHeight: '1.4', fontWeight: '500' },
    deleteBtn: { 
      width: '100%', 
      padding: '14px', 
      borderRadius: '10px', 
      border: 'none', 
      fontSize: '14px', 
      fontWeight: '700', 
      fontFamily: "'Okra', sans-serif", 
      color: '#fff', 
      transition: 'all 0.2s ease'
    },
    btnDisabled: { background: '#444', cursor: 'not-allowed', opacity: 0.5 },
    btnEnabled: { background: '#5f4dee', cursor: 'pointer' }
  }

  const handleDelete = async () => {
    if (agreed && !isDeleting) {
      const confirmDelete = confirm('Are you absolutely sure? This action cannot be undone!')
      if (!confirmDelete) return

      setIsDeleting(true)
      try {
        const userData = JSON.parse(localStorage.getItem('user') || '{}')
        const userId = userData.id

        if (!userId) {
          alert('Please login again')
          setIsDeleting(false)
          return
        }

        const token = localStorage.getItem('token')
        const response = await fetch(`${API_BASE_URL}/api/users/account`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json', ...(token ? { 'Authorization': `Bearer ${token}` } : {}) },
          body: JSON.stringify({ userId })
        })

        const data = await response.json()

        if (data.success) {
          localStorage.clear()
          alert('Account deleted successfully')
          if (onLogout) onLogout()
        } else {
          alert('Failed to delete account: ' + data.message)
          setIsDeleting(false)
        }
      } catch (error) {
        console.error('Delete account error:', error)
        alert('Unable to connect to server')
        setIsDeleting(false)
      }
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={styles.backButton} onClick={onBack}>
          <svg style={styles.backIcon} viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
        </button>
        <div style={styles.headerTitle}>Delete Account</div>
      </div>

      <div style={styles.content}>
        <div style={styles.warningIconWrapper}>
          <svg style={styles.warningIcon} viewBox="0 0 24 24">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>

        <div style={styles.title}>Delete Your Account</div>
        <div style={styles.text}>Please review what happens when you delete your account.</div>

        <div style={styles.list}>
          <div style={styles.listItem}>
            <div style={styles.iconWrapper}>
              <svg style={styles.bulletIcon} viewBox="0 0 24 24">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                <line x1="10" y1="11" x2="10" y2="17"/>
                <line x1="14" y1="11" x2="14" y2="17"/>
              </svg>
            </div>
            <div style={styles.listText}>All your bookings and saved items will be permanently deleted.</div>
          </div>
          <div style={styles.listItem}>
            <div style={styles.iconWrapper}>
              <svg style={styles.bulletIcon} viewBox="0 0 24 24">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/>
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
              </svg>
            </div>
            <div style={styles.listText}>Any active subscription or Baiso Wallet balance will be forfeited.</div>
          </div>
          <div style={{...styles.listItem, marginBottom: 0}}>
            <div style={styles.iconWrapper}>
              <svg style={styles.bulletIcon} viewBox="0 0 24 24">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            </div>
            <div style={styles.listText}>You will not be able to reactivate this account or recover any data.</div>
          </div>
        </div>

        <div 
          style={styles.checkboxContainer} 
          onClick={() => setAgreed(!agreed)}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(50, 50, 50, 0.8)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(40, 40, 40, 0.6)'
          }}
        >
          <div style={styles.checkbox}>
            {agreed && (
              <svg style={styles.checkIcon} viewBox="0 0 24 24">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
            )}
          </div>
          <div style={styles.checkboxText}>I understand that account deletion is permanent and cannot be undone.</div>
        </div>

        <button 
          style={{...styles.deleteBtn, ...(agreed ? styles.btnEnabled : styles.btnDisabled), ...(isDeleting ? {opacity: 0.7} : {})}}
          onClick={handleDelete}
          onMouseEnter={(e) => {
            if (agreed && !isDeleting) {
              e.currentTarget.style.background = '#4a3ab8'
            }
          }}
          onMouseLeave={(e) => {
            if (agreed && !isDeleting) {
              e.currentTarget.style.background = '#5f4dee'
            }
          }}
        >
          {isDeleting ? 'DELETING...' : 'DELETE MY ACCOUNT'}
        </button>
      </div>
    </div>
  )
}

export default DeleteAccount
