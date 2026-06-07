import { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react'

const AllBookings = ({ onBack, initialTab = 'Hostels' }) => {
  const [activeTab, setActiveTab] = useState(initialTab)
  const tabs = ['All', 'Hostels', 'Maids', 'Tiffins', 'Chefs', 'Flats']
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 })
  const tabRefs = useRef({})
  const tabContainerRef = useRef(null)

  // Color scheme for each tab (matching Services page)
  const getTabColor = (tab) => {
    const colors = {
      'All': { glow: 'rgba(156, 39, 176, 0.5)', active: '#9c27b0' },
      'Hostels': { glow: 'rgba(124, 110, 245, 0.5)', active: '#5f4dee' },
      'Maids': { glow: 'rgba(33, 150, 243, 0.5)', active: '#2196f3' },
      'Tiffins': { glow: 'rgba(255, 193, 7, 0.5)', active: '#ffc107' },
      'Chefs': { glow: 'rgba(76, 175, 80, 0.5)', active: '#4caf50' },
      'Flats': { glow: 'rgba(255, 87, 34, 0.5)', active: '#ff5722' }
    }
    return colors[tab] || colors['All']
  }

  const currentColor = getTabColor(activeTab)

  const updateIndicator = useCallback(() => {
    const activeEl = tabRefs.current[activeTab]
    const container = tabContainerRef.current
    if (activeEl && container) {
      const containerRect = container.getBoundingClientRect()
      const tabRect = activeEl.getBoundingClientRect()
      const scrollLeft = container.scrollLeft
      setIndicatorStyle({
        left: tabRect.left - containerRect.left + scrollLeft,
        width: tabRect.width
      })
    }
  }, [activeTab])

  useEffect(() => {
    updateIndicator()
    // Add scroll listener to update indicator on scroll
    const container = tabContainerRef.current
    if (container) {
      container.addEventListener('scroll', updateIndicator)
      return () => container.removeEventListener('scroll', updateIndicator)
    }
  }, [activeTab, updateIndicator])

  useLayoutEffect(() => {
    const timer = setTimeout(updateIndicator, 50)
    return () => clearTimeout(timer)
  }, [updateIndicator])

  const mockBookings = {
    'Hostels': [],
    'Maids': [],
    'Tiffins': [],
    'Chefs': [],
    'Flats': []
  }

  const styles = {
    container: { minHeight: '100vh', background: '#1a1a1a', display: 'flex', flexDirection: 'column', position: 'relative' },
    topGlow: {
      position: 'fixed',
      top: '-30px',
      left: '50%',
      transform: 'translateX(-50%)',
      width: '400px',
      height: '200px',
      background: `radial-gradient(ellipse at top, ${currentColor.glow} 0%, ${currentColor.glow.replace('0.5', '0.35')} 30%, ${currentColor.glow.replace('0.5', '0.2')} 50%, ${currentColor.glow.replace('0.5', '0.1')} 70%, transparent 100%)`,
      zIndex: 9999,
      pointerEvents: 'none',
      filter: 'blur(40px)',
      opacity: 1,
      transition: 'background 0.5s ease'
    },
    header: {padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' },
    backButton: { width: '40px', height: '40px', borderRadius: '50%', background: 'transparent', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
    backIcon: { width: '24px', height: '24px', fill: 'none', stroke: '#ffffff', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' },
    headerTitle: { fontSize: '20px', fontWeight: '600', color: '#ffffff', fontFamily: "'Okra', sans-serif" },
    tabsContainer: { display: 'flex', overflowX: 'auto', padding: '0 16px', borderBottom: '1px solid rgba(255,255,255,0.1)', scrollbarWidth: 'none', position: 'relative' },
    tab: { padding: '12px 16px', fontSize: '14px', fontWeight: '500', color: '#999', cursor: 'pointer', whiteSpace: 'nowrap', transition: 'color 0.3s ease', fontFamily: "'Okra', sans-serif", position: 'relative' },
    activeTab: { color: '#ffffff', textShadow: '0 0 1px rgba(255, 255, 255, 0.4)' },
    tabIndicator: {
      position: 'absolute',
      bottom: '0',
      height: '2.5px',
      borderRadius: '2px 2px 0 0',
      background: currentColor.active,
      transition: 'left 0.35s cubic-bezier(0.4, 0, 0.2, 1), width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.5s ease',
      boxShadow: `0 0 8px ${currentColor.active}80`,
      zIndex: 2
    },
    content: { padding: '16px', flex: 1, overflowY: 'auto' },
    
    bookingCard: { 
      background: 'rgba(30,30,30,0.8)', 
      borderRadius: '8px', 
      padding: '14px', 
      marginBottom: '10px', 
      border: '1px solid rgba(255,255,255,0.06)',
      transition: 'all 0.2s ease'
    },
    
    cardTop: { 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'flex-start', 
      marginBottom: '10px' 
    },
    
    cardLeft: { 
      flex: 1, 
      minWidth: 0 
    },
    
    categoryBadge: { 
      padding: '0', 
      borderRadius: '0', 
      fontSize: '9px', 
      fontWeight: '600', 
      textTransform: 'uppercase', 
      marginBottom: '8px', 
      display: 'inline-block',
      letterSpacing: '1px',
      borderLeft: '2px solid',
      paddingLeft: '6px'
    },
    categoryHostels: { color: '#7c6ef5', borderColor: '#7c6ef5' },
    categoryMaids: { color: '#42a5f5', borderColor: '#42a5f5' },
    categoryTiffins: { color: '#ffb300', borderColor: '#ffb300' },
    categoryChefs: { color: '#66bb6a', borderColor: '#66bb6a' },
    categoryFlats: { color: '#ff7043', borderColor: '#ff7043' },
    
    statusBadge: { 
      padding: '0', 
      fontSize: '9px', 
      fontWeight: '600', 
      textTransform: 'uppercase',
      letterSpacing: '1px',
      flexShrink: 0,
      background: 'transparent',
      opacity: 0.7
    },
    statusActive: { color: '#66bb6a' },
    statusCompleted: { color: '#666' },
    statusUpcoming: { color: '#42a5f5' },
    
    title: { 
      fontSize: '15px', 
      fontWeight: '600', 
      color: '#fff', 
      marginBottom: '6px', 
      fontFamily: "'Okra', sans-serif",
      lineHeight: '1.3'
    },
    
    location: { 
      fontSize: '12px', 
      color: '#888', 
      marginBottom: '10px', 
      fontFamily: "'Okra', sans-serif",
      fontWeight: '400'
    },
    
    cardBottom: { 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center', 
      paddingTop: '10px', 
      borderTop: '1px solid rgba(255,255,255,0.04)' 
    },
    
    date: { 
      fontSize: '11px', 
      color: '#666', 
      fontWeight: '500', 
      fontFamily: "'Okra', sans-serif",
      textTransform: 'uppercase',
      letterSpacing: '0.3px'
    },
    
    price: { 
      fontSize: '15px', 
      fontWeight: '700', 
      color: '#fff', 
      fontFamily: "'Okra', sans-serif" 
    },
    emptyState: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, minHeight: '60vh', textAlign: 'center', opacity: 0.4 },
    emptyText: { color: '#888', fontSize: '18px', fontWeight: '600', marginTop: '16px', fontFamily: "'Okra', sans-serif" },
    emptySubText: { color: '#555', fontSize: '13px', marginTop: '8px', fontFamily: "'Okra', sans-serif" }
  }

  const getStatusStyle = (status) => {
    if (status === 'Active') return styles.statusActive;
    if (status === 'Upcoming') return styles.statusUpcoming;
    return styles.statusCompleted;
  }

  const getAllBookings = () => {
    const allBookings = []
    Object.keys(mockBookings).forEach(category => {
      mockBookings[category].forEach(booking => {
        allBookings.push({ ...booking, category })
      })
    })
    return allBookings.sort((a, b) => {
      // Sort by status priority: Active > Upcoming > Completed
      const statusOrder = { 'Active': 1, 'Upcoming': 2, 'Completed': 3 }
      return statusOrder[a.status] - statusOrder[b.status]
    })
  }

  const currentBookings = activeTab === 'All' ? getAllBookings() : (mockBookings[activeTab] || [])

  return (
    <div style={styles.container}>
      {/* Top Glowing Background Effect */}
      <div style={styles.topGlow} />
      
      <div style={styles.header}>
        <button style={styles.backButton} onClick={onBack}>
          <svg style={styles.backIcon} viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
        </button>
        <div style={styles.headerTitle}>My Bookings</div>
      </div>

      <div style={styles.tabsContainer} ref={tabContainerRef}>
        {tabs.map(tab => (
          <div 
            key={tab} 
            ref={(el) => { tabRefs.current[tab] = el }}
            style={{...styles.tab, ...(activeTab === tab ? styles.activeTab : {})}} 
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </div>
        ))}
        {/* Sliding Indicator */}
        <div style={{
          ...styles.tabIndicator,
          left: indicatorStyle.left,
          width: indicatorStyle.width
        }} />
      </div>

      <div style={styles.content}>
        {currentBookings.length > 0 ? (
          currentBookings.map(booking => (
            <div 
              key={booking.id} 
              style={styles.bookingCard}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(35,35,35,0.9)'
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(30,30,30,0.8)'
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
              }}
            >
              <div style={styles.cardTop}>
                <div style={styles.cardLeft}>
                  {activeTab === 'All' && (
                    <div style={{
                      ...styles.categoryBadge,
                      ...(booking.category === 'Hostels' ? styles.categoryHostels :
                          booking.category === 'Maids' ? styles.categoryMaids :
                          booking.category === 'Tiffins' ? styles.categoryTiffins :
                          booking.category === 'Chefs' ? styles.categoryChefs :
                          styles.categoryFlats)
                    }}>
                      {booking.category}
                    </div>
                  )}
                  <div style={styles.title}>{booking.name}</div>
                  <div style={styles.location}>{booking.location}</div>
                </div>
                <div style={{...styles.statusBadge, ...getStatusStyle(booking.status)}}>{booking.status}</div>
              </div>
              <div style={styles.cardBottom}>
                <div style={styles.date}>{booking.date}</div>
                <div style={styles.price}>{booking.price}</div>
              </div>
            </div>
          ))
        ) : (
          <div style={styles.emptyState}>
            <svg style={{width: '72px', height: '72px', fill: 'none', stroke: '#666', strokeWidth: '1'}} viewBox="0 0 24 24">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            <div style={styles.emptyText}>No Bookings Found</div>
            <div style={styles.emptySubText}>Book your first service to see it here</div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AllBookings
