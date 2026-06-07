import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../config.js'

const BaisoWallet = ({ onBack }) => {
  const [walletData, setWalletData] = useState({
    balance: 0,
    totalAdded: 0,
    totalSpent: 0,
    cashback: 0
  })
  const [transactions, setTransactions] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isAddingMoney, setIsAddingMoney] = useState(false)

  useEffect(() => {
    loadWalletData()
  }, [])

  const loadWalletData = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('user') || '{}')
      const userId = userData.id

      if (!userId) {
        setIsLoading(false)
        return
      }

      const token = localStorage.getItem('token')
      const headers = { 'Content-Type': 'application/json', ...(token ? { 'Authorization': `Bearer ${token}` } : {}) }
      const response = await fetch(`${API_BASE_URL}/api/users/wallet/balance/${userId}`, { headers })
      const data = await response.json()

      if (data.success) {
        const balance = data.data.wallet?.balance || 0
        const txns = data.data.transactions || []
        
        // Calculate stats from transactions
        let totalAdded = 0
        let totalSpent = 0
        let cashback = 0

        txns.forEach(t => {
          if (t.type === 'add') {
            if (t.title.includes('Cashback')) {
              cashback += t.amount
            } else {
              totalAdded += t.amount
            }
          } else if (t.type === 'spend') {
            totalSpent += Math.abs(t.amount)
          }
        })

        setWalletData({ balance, totalAdded, totalSpent, cashback })
        setTransactions(txns)
      }
    } catch (error) {
      console.error('Failed to load wallet data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddMoney = async () => {
    const amount = prompt('Enter amount to add (₹):')
    if (!amount || isNaN(amount) || amount <= 0) {
      alert('Please enter a valid amount')
      return
    }

    setIsAddingMoney(true)
    try {
      const userData = JSON.parse(localStorage.getItem('user') || '{}')
      const userId = userData.id

      const token = localStorage.getItem('token')
      const response = await fetch(`${API_BASE_URL}/api/users/wallet/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { 'Authorization': `Bearer ${token}` } : {}) },
        body: JSON.stringify({ userId, amount: parseFloat(amount) })
      })

      const data = await response.json()

      if (data.success) {
        alert('Money added successfully!')
        loadWalletData()
      } else {
        alert('Failed to add money: ' + data.message)
      }
    } catch (error) {
      console.error('Add money error:', error)
      alert('Unable to connect to server')
    } finally {
      setIsAddingMoney(false)
    }
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  const styles = {
    container: { minHeight: '100vh', background: '#1a1a1a', display: 'flex', flexDirection: 'column' },
    header: {padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' },
    backButton: { width: '40px', height: '40px', borderRadius: '50%', background: 'transparent', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
    backIcon: { width: '24px', height: '24px', fill: 'none', stroke: '#ffffff', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' },
    headerTitle: { fontSize: '20px', fontWeight: '600', color: '#ffffff', fontFamily: "'Okra', sans-serif" },
    content: { padding: '16px', flex: 1, overflowY: 'auto' },
    
    // Balance Card
    balanceCard: { 
      background: 'rgba(255, 255, 255, 0.05)', 
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderRadius: '20px', 
      padding: '24px', 
      color: '#fff', 
      marginBottom: '16px', 
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
      border: '1px solid rgba(255, 255, 255, 0.18)',
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      gap: '20px'
    },
    balanceCardGlow: {
      position: 'absolute',
      top: '-50%',
      left: '-50%',
      width: '200%',
      height: '200%',
      background: 'radial-gradient(circle, rgba(124, 110, 245, 0.08) 0%, transparent 70%)',
      pointerEvents: 'none'
    },
    balanceContent: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      position: 'relative',
      zIndex: 1
    },
    balanceTitle: { 
      fontSize: '11px', 
      opacity: 0.7, 
      fontFamily: "'Okra', sans-serif",
      fontWeight: '600',
      letterSpacing: '1px',
      textTransform: 'uppercase'
    },
    balanceAmount: { 
      fontSize: '42px', 
      fontWeight: '900', 
      fontFamily: "'Okra', sans-serif",
      letterSpacing: '-1.5px',
      background: 'linear-gradient(135deg, #ffffff 0%, #e0e0e0 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
      lineHeight: '1'
    },
    addMoneyBtn: {
      background: 'linear-gradient(135deg, #5f4dee 0%, #4a3ab8 50%, #1a1a1a 100%)',
      border: '1px solid rgba(95, 77, 238, 0.5)',
      borderRadius: '12px',
      padding: '16px 20px',
      fontSize: '15px',
      fontWeight: '900',
      color: '#ffffff',
      cursor: 'pointer',
      fontFamily: "'Okra', sans-serif",
      letterSpacing: '1px',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      position: 'relative',
      zIndex: 1,
      overflow: 'hidden'
    },
    gridPattern: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundImage: `
        linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
        linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)
      `,
      backgroundSize: '20px 20px',
      opacity: 0.6,
      zIndex: 1,
      pointerEvents: 'none'
    },
    
    // Quick Actions Grid
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '10px',
      marginBottom: '20px'
    },
    statCard: {
      background: 'rgba(40, 40, 40, 0.6)',
      borderRadius: '12px',
      padding: '14px 10px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '6px',
      border: '1px solid rgba(255, 255, 255, 0.08)'
    },
    statValue: {
      fontSize: '18px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', sans-serif"
    },
    statLabel: {
      fontSize: '10px',
      color: '#999',
      fontFamily: "'Okra', sans-serif",
      fontWeight: '500',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      textAlign: 'center'
    },
    
    // Transactions Section
    sectionHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '12px'
    },
    sectionTitle: { 
      fontSize: '16px', 
      fontWeight: '700', 
      color: '#fff', 
      fontFamily: "'Okra', sans-serif",
      letterSpacing: '0.3px'
    },
    viewAllBtn: {
      fontSize: '12px',
      color: '#7c6ef5',
      fontWeight: '600',
      fontFamily: "'Okra', sans-serif",
      cursor: 'pointer'
    },
    transactionsList: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px'
    },
    transactionItem: { 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      padding: '14px 16px', 
      background: 'rgba(40, 40, 40, 0.6)',
      borderRadius: '12px',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      transition: 'all 0.2s ease'
    },
    transactionLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      flex: 1
    },
    transactionIcon: { 
      width: '40px', 
      height: '40px', 
      borderRadius: '10px', 
      background: 'rgba(255,255,255,0.08)', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      flexShrink: 0
    },
    transactionInfo: {
      display: 'flex',
      flexDirection: 'column',
      gap: '3px',
      flex: 1,
      minWidth: 0
    },
    transactionTitle: { 
      fontSize: '14px', 
      color: '#fff', 
      fontWeight: '600', 
      fontFamily: "'Okra', sans-serif",
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    transactionDate: { 
      fontSize: '11px', 
      color: '#999', 
      fontFamily: "'Okra', sans-serif",
      fontWeight: '500'
    },
    transactionAmount: {
      fontSize: '15px',
      fontWeight: '700',
      fontFamily: "'Okra', sans-serif",
      flexShrink: 0
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button style={styles.backButton} onClick={onBack}>
          <svg style={styles.backIcon} viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
        </button>
        <div style={styles.headerTitle}>Baiso Wallet</div>
      </div>

      <div style={styles.content}>
        {/* Balance Card */}
        <div style={styles.balanceCard}>
          <div style={styles.balanceCardGlow}></div>
          <div style={styles.balanceContent}>
            <div style={styles.balanceTitle}>Available Balance</div>
            <div style={styles.balanceAmount}>₹{walletData.balance.toFixed(2)}</div>
          </div>
          <button 
            style={{...styles.addMoneyBtn, ...(isAddingMoney ? {opacity: 0.7, cursor: 'not-allowed'} : {})}}
            onClick={handleAddMoney}
            disabled={isAddingMoney}
            onMouseEnter={(e) => {
              if (!isAddingMoney) e.currentTarget.style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            <div style={styles.gridPattern}></div>
            <span style={{position: 'relative', zIndex: 2}}>
              {isAddingMoney ? 'PROCESSING...' : 'ADD MONEY'}
            </span>
          </button>
        </div>

        {/* Stats Grid */}
        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statValue}>₹{walletData.totalAdded.toFixed(0)}</div>
            <div style={styles.statLabel}>Total Added</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>₹{walletData.totalSpent.toFixed(0)}</div>
            <div style={styles.statLabel}>Total Spent</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>₹{walletData.cashback.toFixed(0)}</div>
            <div style={styles.statLabel}>Cashback</div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div style={styles.sectionHeader}>
          <div style={styles.sectionTitle}>Recent Transactions</div>
          <div style={styles.viewAllBtn}>View All</div>
        </div>
        
        <div style={styles.transactionsList}>
          {isLoading ? (
            <div style={{textAlign: 'center', padding: '40px', color: '#999'}}>Loading...</div>
          ) : transactions.length > 0 ? (
            transactions.map((t, i) => (
              <div key={i} style={styles.transactionItem}>
                <div style={styles.transactionLeft}>
                  <div style={styles.transactionIcon}>
                    {t.type === 'add' ? (
                      <svg style={{width:'20px', height:'20px', fill:'none', stroke:'#4caf50', strokeWidth:2.5}} viewBox="0 0 24 24">
                        <polyline points="18 15 12 9 6 15"/>
                      </svg>
                    ) : (
                      <svg style={{width:'20px', height:'20px', fill:'none', stroke:'#ff5252', strokeWidth:2.5}} viewBox="0 0 24 24">
                        <polyline points="6 9 12 15 18 9"/>
                      </svg>
                    )}
                  </div>
                  <div style={styles.transactionInfo}>
                    <div style={styles.transactionTitle}>{t.title}</div>
                    <div style={styles.transactionDate}>{formatDate(t.date)}</div>
                  </div>
                </div>
                <div style={{...styles.transactionAmount, color: t.type === 'add' ? '#4caf50' : '#ff5252'}}>
                  {t.type === 'add' ? '+' : '-'} ₹{Math.abs(t.amount).toFixed(0)}
                </div>
              </div>
            ))
          ) : (
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 20px', textAlign: 'center', opacity: 0.4}}>
              <svg style={{width: '64px', height: '64px', fill: 'none', stroke: '#666', strokeWidth: 1, strokeLinecap: 'round', strokeLinejoin: 'round'}} viewBox="0 0 24 24">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
                <line x1="1" y1="10" x2="23" y2="10"/>
              </svg>
              <div style={{fontSize: '18px', fontWeight: '600', color: '#888', marginTop: '16px', fontFamily: "'Okra', sans-serif"}}>No Transactions Yet</div>
              <div style={{fontSize: '13px', color: '#555', marginTop: '8px', fontFamily: "'Okra', sans-serif"}}>Add money to get started</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default BaisoWallet
