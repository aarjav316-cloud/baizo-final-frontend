import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../config.js'

const PaymentMethods = ({ onBack }) => {
  const [cards, setCards] = useState([])
  const [upis, setUpis] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  
  const [showAddCard, setShowAddCard] = useState(false)
  const [showAddUpi, setShowAddUpi] = useState(false)
  const [cardForm, setCardForm] = useState({ cardNumber: '', expiry: '', name: '' })
  const [upiForm, setUpiForm] = useState({ upiId: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const getHeaders = () => {
    const token = localStorage.getItem('token')
    return { 'Content-Type': 'application/json', ...(token ? { 'Authorization': `Bearer ${token}` } : {}) }
  }

  useEffect(() => {
    loadPaymentMethods()
  }, [])

  const loadPaymentMethods = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('user') || '{}')
      const userId = userData.id

      if (!userId) {
        setIsLoading(false)
        return
      }

      const response = await fetch(`${API_BASE_URL}/api/payment/methods/${userId}`, { headers: getHeaders() })
      const data = await response.json()

      if (data.success) {
        setCards(data.data.cards || [])
        setUpis(data.data.upi || [])
      }
    } catch (error) {
      console.error('Failed to load payment methods:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddCard = async () => {
    if (!cardForm.cardNumber || !cardForm.expiry || !cardForm.name) {
      alert('Please fill all card details')
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/payment/card/add`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          cardNumber: cardForm.cardNumber,
          expiry: cardForm.expiry,
          name: cardForm.name
        })
      })

      const data = await response.json()

      if (data.success) {
        await loadPaymentMethods()
        setCardForm({ cardNumber: '', expiry: '', name: '' })
        setShowAddCard(false)
        alert('Card added successfully!')
      } else {
        alert('Failed to add card: ' + data.message)
      }
    } catch (error) {
      console.error('Add card error:', error)
      alert('Unable to connect to server')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRemoveCard = async (cardId) => {
    if (!confirm('Are you sure you want to remove this card?')) return

    try {
      const response = await fetch(`${API_BASE_URL}/api/payment/card/remove`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ cardId })
      })

      const data = await response.json()

      if (data.success) {
        await loadPaymentMethods()
        alert('Card removed successfully!')
      } else {
        alert('Failed to remove card: ' + data.message)
      }
    } catch (error) {
      console.error('Remove card error:', error)
      alert('Unable to connect to server')
    }
  }

  const handleAddUpi = async () => {
    if (!upiForm.upiId) {
      alert('Please enter UPI ID')
      return
    }

    if (!upiForm.upiId.includes('@')) {
      alert('Invalid UPI ID format')
      return
    }

    setIsSubmitting(true)
    try {
      const response = await fetch(`${API_BASE_URL}/api/payment/upi/add`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ upiId: upiForm.upiId })
      })

      const data = await response.json()

      if (data.success) {
        await loadPaymentMethods()
        setUpiForm({ upiId: '' })
        setShowAddUpi(false)
        alert('UPI added successfully!')
      } else {
        alert('Failed to add UPI: ' + data.message)
      }
    } catch (error) {
      console.error('Add UPI error:', error)
      alert('Unable to connect to server')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleRemoveUpi = async (upiId) => {
    if (!confirm('Are you sure you want to remove this UPI?')) return

    try {
      const response = await fetch(`${API_BASE_URL}/api/payment/upi/remove`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ upiId })
      })

      const data = await response.json()

      if (data.success) {
        await loadPaymentMethods()
        alert('UPI removed successfully!')
      } else {
        alert('Failed to remove UPI: ' + data.message)
      }
    } catch (error) {
      console.error('Remove UPI error:', error)
      alert('Unable to connect to server')
    }
  }

  const styles = {
    container: { minHeight: '100vh', background: '#1a1a1a', display: 'flex', flexDirection: 'column' },
    header: {padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' },
    backButton: { width: '40px', height: '40px', borderRadius: '50%', background: 'transparent', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
    backIcon: { width: '24px', height: '24px', fill: 'none', stroke: '#ffffff', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' },
    headerTitle: { fontSize: '20px', fontWeight: '600', color: '#ffffff', fontFamily: "'Okra', sans-serif" },
    content: { padding: '16px', flex: 1, overflowY: 'auto' },
    
    sectionTitle: { 
      fontSize: '11px', 
      fontWeight: '600', 
      color: '#666', 
      textTransform: 'uppercase', 
      marginBottom: '12px', 
      letterSpacing: '1px',
      fontFamily: "'Okra', sans-serif"
    },
    
    card: { 
      background: 'rgba(30,30,30,0.8)', 
      borderRadius: '8px', 
      padding: '16px', 
      marginBottom: '8px', 
      display: 'flex', 
      alignItems: 'center', 
      gap: '16px', 
      border: '1px solid rgba(255,255,255,0.06)',
      transition: 'all 0.2s ease'
    },
    
    cardIconWrapper: { 
      width: '40px', 
      height: '40px', 
      borderRadius: '6px', 
      background: 'rgba(255, 255, 255, 0.04)', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      flexShrink: 0
    },
    
    cardIcon: {
      width: '20px',
      height: '20px',
      fill: 'none',
      stroke: '#999',
      strokeWidth: '1.5',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    
    info: { flex: 1, minWidth: 0 },
    
    title: { 
      fontSize: '14px', 
      fontWeight: '500', 
      color: '#fff', 
      fontFamily: "'Okra', sans-serif",
      marginBottom: '4px'
    },
    
    subtitle: { 
      fontSize: '12px', 
      color: '#666', 
      fontFamily: "'Okra', sans-serif",
      fontWeight: '400'
    },
    
    actionBtn: { 
      background: 'transparent', 
      border: 'none', 
      color: '#888', 
      fontSize: '11px', 
      fontWeight: '600', 
      cursor: 'pointer',
      fontFamily: "'Okra', sans-serif",
      padding: '6px 10px',
      borderRadius: '4px',
      transition: 'all 0.2s ease',
      flexShrink: 0,
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    
    addButton: { 
      width: '100%', 
      padding: '12px', 
      background: 'rgba(30, 30, 30, 0.8)', 
      border: '1px solid rgba(255, 255, 255, 0.1)', 
      borderRadius: '8px', 
      color: '#999', 
      fontSize: '12px', 
      fontWeight: '600', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      gap: '8px', 
      cursor: 'pointer',
      fontFamily: "'Okra', sans-serif",
      transition: 'all 0.2s ease',
      marginBottom: '24px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    
    addIcon: {
      width: '16px',
      height: '16px',
      fill: 'none',
      stroke: '#999',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    
    upiText: {
      color: '#999',
      fontWeight: '600',
      fontSize: '10px',
      letterSpacing: '0.5px'
    },

    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.7)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    },

    modal: {
      background: '#2a2a2a',
      borderRadius: '12px',
      padding: '24px',
      width: '100%',
      maxWidth: '400px',
      border: '1px solid rgba(255, 255, 255, 0.1)'
    },

    modalTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#fff',
      marginBottom: '20px',
      fontFamily: "'Okra', sans-serif"
    },

    inputGroup: {
      marginBottom: '16px'
    },

    label: {
      fontSize: '12px',
      fontWeight: '600',
      color: '#999',
      marginBottom: '8px',
      display: 'block',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      fontFamily: "'Okra', sans-serif"
    },

    input: {
      width: '100%',
      padding: '12px',
      background: 'rgba(255, 255, 255, 0.05)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '8px',
      color: '#fff',
      fontSize: '14px',
      fontFamily: "'Okra', sans-serif",
      outline: 'none',
      transition: 'all 0.2s ease'
    },

    modalButtons: {
      display: 'flex',
      gap: '12px',
      marginTop: '24px'
    },

    cancelBtn: {
      flex: 1,
      padding: '12px',
      background: 'transparent',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '8px',
      color: '#999',
      fontSize: '13px',
      fontWeight: '600',
      cursor: 'pointer',
      fontFamily: "'Okra', sans-serif",
      transition: 'all 0.2s ease',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },

    saveBtn: {
      flex: 1,
      padding: '12px',
      background: '#fff',
      border: 'none',
      borderRadius: '8px',
      color: '#1a1a1a',
      fontSize: '13px',
      fontWeight: '700',
      cursor: 'pointer',
      fontFamily: "'Okra', sans-serif",
      transition: 'all 0.2s ease',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },

    emptyState: {
      textAlign: 'center',
      padding: '40px 20px',
      color: '#666'
    },

    emptyText: {
      fontSize: '14px',
      marginBottom: '8px',
      fontFamily: "'Okra', sans-serif"
    },

    emptySubtext: {
      fontSize: '12px',
      color: '#555',
      fontFamily: "'Okra', sans-serif"
    }
  }

  // Lock background scroll when modal is open
  useEffect(() => {
    if (showAddCard || showAddUpi) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'auto'
    }
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [showAddCard, showAddUpi])

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={styles.backButton} onClick={onBack}>
          <svg style={styles.backIcon} viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
        </button>
        <div style={styles.headerTitle}>Payment Methods</div>
      </div>

      <div style={styles.content}>
        <div style={styles.sectionTitle}>Cards</div>
        
        {isLoading ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyText}>Loading...</div>
          </div>
        ) : cards.length > 0 ? (
          cards.map(card => (
            <div 
              key={card._id} 
              style={styles.card}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(35,35,35,0.9)'
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(30,30,30,0.8)'
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
              }}
            >
              <div style={styles.cardIconWrapper}>
                <svg style={styles.cardIcon} viewBox="0 0 24 24">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                  <line x1="1" y1="10" x2="23" y2="10"/>
                </svg>
              </div>
              <div style={styles.info}>
                <div style={styles.title}>{card.name}</div>
                <div style={styles.subtitle}>{card.cardNumber} • {card.expiry}</div>
              </div>
              <button 
                style={styles.actionBtn}
                onClick={() => handleRemoveCard(card._id)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'
                  e.currentTarget.style.color = '#fff'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent'
                  e.currentTarget.style.color = '#888'
                }}
              >
                Remove
              </button>
            </div>
          ))
        ) : (
          <div style={styles.emptyState}>
            <div style={styles.emptyText}>No cards added</div>
            <div style={styles.emptySubtext}>Add a card to make payments easier</div>
          </div>
        )}

        <button 
          style={styles.addButton}
          onClick={() => setShowAddCard(true)}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(35, 35, 35, 0.9)'
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
            e.currentTarget.style.color = '#fff'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(30, 30, 30, 0.8)'
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
            e.currentTarget.style.color = '#999'
          }}
        >
          <svg style={styles.addIcon} viewBox="0 0 24 24">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add Card
        </button>

        <div style={styles.sectionTitle}>UPI</div>
        
        {isLoading ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyText}>Loading...</div>
          </div>
        ) : upis.length > 0 ? (
          upis.map(upi => (
            <div 
              key={upi._id} 
              style={styles.card}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(35,35,35,0.9)'
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(30,30,30,0.8)'
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
              }}
            >
              <div style={styles.cardIconWrapper}>
                <div style={styles.upiText}>UPI</div>
              </div>
              <div style={styles.info}>
                <div style={styles.title}>{upi.upiId}</div>
                <div style={styles.subtitle}>Verified</div>
              </div>
              <button 
                style={styles.actionBtn}
                onClick={() => handleRemoveUpi(upi._id)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'
                  e.currentTarget.style.color = '#fff'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent'
                  e.currentTarget.style.color = '#888'
                }}
              >
                Remove
              </button>
            </div>
          ))
        ) : (
          <div style={styles.emptyState}>
            <div style={styles.emptyText}>No UPI added</div>
            <div style={styles.emptySubtext}>Add a UPI ID for quick payments</div>
          </div>
        )}
        
        <button 
          style={styles.addButton}
          onClick={() => setShowAddUpi(true)}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'rgba(35, 35, 35, 0.9)'
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)'
            e.currentTarget.style.color = '#fff'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(30, 30, 30, 0.8)'
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'
            e.currentTarget.style.color = '#999'
          }}
        >
          <svg style={styles.addIcon} viewBox="0 0 24 24">
            <line x1="12" y1="5" x2="12" y2="19"/>
            <line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add UPI
        </button>
      </div>

      {/* Add Card Modal */}
      {showAddCard && (
        <div style={styles.modalOverlay} onClick={() => setShowAddCard(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalTitle}>Add New Card</div>
            
            <div style={styles.inputGroup}>
              <label style={styles.label}>Card Number (16 digits)</label>
              <input
                type="text"
                style={styles.input}
                placeholder="1234567890123456"
                maxLength="16"
                value={cardForm.cardNumber}
                onChange={(e) => setCardForm({...cardForm, cardNumber: e.target.value.replace(/\D/g, '')})}
                onFocus={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.3)'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Expiry (MM/YY)</label>
              <input
                type="text"
                style={styles.input}
                placeholder="12/25"
                maxLength="5"
                value={cardForm.expiry}
                onChange={(e) => {
                  let val = e.target.value.replace(/[^\d/]/g, '')
                  if (val.length === 2 && !val.includes('/') && cardForm.expiry.length < 3) val += '/'
                  setCardForm({...cardForm, expiry: val})
                }}
                onFocus={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.3)'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
              />
            </div>

            <div style={styles.inputGroup}>
              <label style={styles.label}>Cardholder Name</label>
              <input
                type="text"
                style={styles.input}
                placeholder="John Doe"
                value={cardForm.name}
                onChange={(e) => setCardForm({...cardForm, name: e.target.value})}
                onFocus={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.3)'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
              />
            </div>

            <div style={styles.modalButtons}>
              <button 
                style={styles.cancelBtn}
                onClick={() => setShowAddCard(false)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'
                  e.currentTarget.style.color = '#fff'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent'
                  e.currentTarget.style.color = '#999'
                }}
              >
                Cancel
              </button>
              <button 
                style={styles.saveBtn}
                onClick={handleAddCard}
                disabled={isSubmitting}
                onMouseEnter={(e) => {
                  if (!isSubmitting) e.currentTarget.style.background = '#f0f0f0'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#fff'
                }}
              >
                {isSubmitting ? 'Adding...' : 'Add Card'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add UPI Modal */}
      {showAddUpi && (
        <div style={styles.modalOverlay} onClick={() => setShowAddUpi(false)}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalTitle}>Add UPI ID</div>
            
            <div style={styles.inputGroup}>
              <label style={styles.label}>UPI ID</label>
              <input
                type="text"
                style={styles.input}
                placeholder="yourname@bank"
                value={upiForm.upiId}
                onChange={(e) => setUpiForm({...upiForm, upiId: e.target.value})}
                onFocus={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.3)'}
                onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
              />
            </div>

            <div style={styles.modalButtons}>
              <button 
                style={styles.cancelBtn}
                onClick={() => setShowAddUpi(false)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'
                  e.currentTarget.style.color = '#fff'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent'
                  e.currentTarget.style.color = '#999'
                }}
              >
                Cancel
              </button>
              <button 
                style={styles.saveBtn}
                onClick={handleAddUpi}
                disabled={isSubmitting}
                onMouseEnter={(e) => {
                  if (!isSubmitting) e.currentTarget.style.background = '#f0f0f0'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#fff'
                }}
              >
                {isSubmitting ? 'Adding...' : 'Add UPI'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PaymentMethods
