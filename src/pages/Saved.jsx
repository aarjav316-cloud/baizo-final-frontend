import { useState, useEffect, useRef, useLayoutEffect, useCallback } from 'react'
import { HostelCard, MaidCard, ChefCard, TiffinCard, FlatCard } from '../components/ServiceCards'
import { fetchSavedItemsAPI, removeSavedItemAPI } from '../services/api'

const SkeletonPulse = ({ width, height, borderRadius = '4px', style = {} }) => (
  <div style={{
    width, height, borderRadius,
    background: 'linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.5s infinite linear',
    ...style
  }} />
)

const HostelSkeleton = () => (
  <div style={{ background: 'rgba(40, 40, 40, 0.95)', borderRadius: '16px', marginBottom: '16px', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}>
    <SkeletonPulse width="100%" height="240px" borderRadius="0" />
    <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <SkeletonPulse width="75%" height="16px" />
      <SkeletonPulse width="50%" height="12px" />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <SkeletonPulse width="80px" height="16px" />
        <SkeletonPulse width="90px" height="26px" borderRadius="6px" />
      </div>
    </div>
  </div>
)

const MaidSkeleton = () => (
  <div style={{ background: 'rgba(40, 40, 40, 0.95)', borderRadius: '12px', padding: '12px', marginBottom: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
    <div style={{ display: 'flex', gap: '12px' }}>
      <SkeletonPulse width="70px" height="70px" borderRadius="10px" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <SkeletonPulse width="100px" height="16px" />
            <SkeletonPulse width="70px" height="11px" />
          </div>
          <SkeletonPulse width="40px" height="22px" borderRadius="5px" />
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          <SkeletonPulse width="55px" height="18px" borderRadius="5px" />
          <SkeletonPulse width="55px" height="18px" borderRadius="5px" />
        </div>
      </div>
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
      <SkeletonPulse width="80px" height="16px" />
      <SkeletonPulse width="32px" height="32px" borderRadius="50%" />
    </div>
  </div>
)

const TiffinSkeleton = () => (
  <div style={{ background: 'rgba(40, 40, 40, 0.95)', borderRadius: '14px', marginBottom: '14px', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}>
    <SkeletonPulse width="100%" height="200px" borderRadius="0" />
    <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <SkeletonPulse width="60%" height="18px" />
        <SkeletonPulse width="40px" height="20px" borderRadius="4px" />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <SkeletonPulse width="80px" height="16px" />
        <SkeletonPulse width="60px" height="11px" />
      </div>
    </div>
  </div>
)

const FlatSkeleton = () => (
  <div style={{ background: 'rgba(30, 30, 30, 0.9)', borderRadius: '16px', marginBottom: '16px', border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden' }}>
    <SkeletonPulse width="100%" height="240px" borderRadius="0" />
    <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <SkeletonPulse width="70%" height="18px" />
      <SkeletonPulse width="55%" height="13px" />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <SkeletonPulse width="90px" height="18px" />
        <SkeletonPulse width="90px" height="26px" borderRadius="6px" />
      </div>
    </div>
  </div>
)

const SavedSkeletons = ({ type, count = 3 }) => {
  const Skeleton = type === 'Maid' ? MaidSkeleton
    : type === 'Chef' ? MaidSkeleton
    : type === 'Tiffin' ? TiffinSkeleton
    : type === 'Flats' ? FlatSkeleton
    : HostelSkeleton
  return Array.from({ length: count }, (_, i) => <Skeleton key={i} />)
}

const Saved = ({ onBack, initialTab }) => {
  const tabMap = { 'Flat': 'Flats' }
  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem('savedActiveTab')
    return saved || tabMap[initialTab] || initialTab || 'Hostel'
  })
  const [isScrolled, setIsScrolled] = useState(false)
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 })
  const hasInitialPosition = useRef(false)
  const [savedItems, setSavedItems] = useState({ hostels: [], maids: [], chefs: [], tiffins: [], flats: [] })
  const [isLoading, setIsLoading] = useState(true)
  const [minSkeletonDone, setMinSkeletonDone] = useState(false)
  const tabRefs = useRef({})
  const navContainerRef = useRef(null)

  const navigationTabs = ['Tiffin', 'Maid', 'Hostel', 'Flats', 'Chef']

  const getTabColor = (tab) => {
    const colors = {
      'Tiffin': { glow: 'rgba(255, 193, 7, 0.5)', active: '#ffc107' },
      'Maid': { glow: 'rgba(33, 150, 243, 0.5)', active: '#2196f3' },
      'Hostel': { glow: 'rgba(124, 110, 245, 0.5)', active: '#5f4dee' },
      'Flats': { glow: 'rgba(255, 87, 34, 0.5)', active: '#ff5722' },
      'Chef': { glow: 'rgba(76, 175, 80, 0.5)', active: '#4caf50' }
    }
    return colors[tab] || colors['Hostel']
  }

  const currentColor = getTabColor(activeTab)

  // Persist active tab
  useEffect(() => {
    localStorage.setItem('savedActiveTab', activeTab)
  }, [activeTab])

  // Minimum skeleton display so content fades in smoothly
  useEffect(() => {
    const timer = setTimeout(() => setMinSkeletonDone(true), 400)
    return () => clearTimeout(timer)
  }, [])
  const showSkeleton = isLoading || !minSkeletonDone

  // Clean up body styles on mount
  useEffect(() => {
    document.body.style.overflow = ''
    document.body.style.position = ''
    document.body.style.top = ''
    document.body.style.width = ''
    document.body.style.paddingRight = ''
  }, [])

  // Load saved items from API securely
  const loadSavedItems = async () => {
    try {
      // First try local cache instantly
      const dbSavedStr = localStorage.getItem('dbSavedItems')
      if (dbSavedStr) {
        setSavedItems(JSON.parse(dbSavedStr))
      }
      
      // Then fetch live truth from DB
      const userStr = localStorage.getItem('user')
      if (userStr) {
        const user = JSON.parse(userStr)
        const apiSaved = await fetchSavedItemsAPI(user.id)
        if (apiSaved) {
          setSavedItems(apiSaved)
          localStorage.setItem('dbSavedItems', JSON.stringify(apiSaved))
        }
      }
    } catch (e) {
      setSavedItems({ hostels: [], maids: [], chefs: [], tiffins: [], flats: [] })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadSavedItems()

    // Listen for storage changes (when items are saved from Services page)
    const handleStorage = () => loadSavedItems()
    window.addEventListener('savedItemsUpdated', handleStorage)
    return () => window.removeEventListener('savedItemsUpdated', handleStorage)
  }, [])

  const handleRemoveBookmark = async (type, item) => {
    const itemId = item._id || item.id;
    // Optimistic UI removing item
    setSavedItems(prev => ({
      ...prev,
      [type]: prev[type].filter(i => (i._id || i.id) !== itemId)
    }))
    
    // Optimistic removing from flat ID array used by cards instantly
    try {
      const flatArray = JSON.parse(localStorage.getItem('savedItems') || '[]')
      localStorage.setItem('savedItems', JSON.stringify(flatArray.filter(i => i !== itemId)))
    } catch(e) {}
    
    // Sync backend
    const userStr = localStorage.getItem('user')
    if (userStr) {
      const user = JSON.parse(userStr)
      await removeSavedItemAPI(user.id, type, itemId)
      // fetch back to ensure sync
      loadSavedItems()
    }
  }

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 20
      setIsScrolled(scrolled)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const updateIndicator = useCallback(() => {
    const activeEl = tabRefs.current[activeTab]
    const container = navContainerRef.current
    if (activeEl && container) {
      const containerRect = container.getBoundingClientRect()
      const tabRect = activeEl.getBoundingClientRect()
      setIndicatorStyle({
        left: tabRect.left - containerRect.left,
        width: tabRect.width
      })
    }
  }, [activeTab])

  useEffect(() => {
    updateIndicator()
  }, [activeTab, updateIndicator])

  useLayoutEffect(() => {
    updateIndicator()
    requestAnimationFrame(() => {
      hasInitialPosition.current = true
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const keyframes = `
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .hide-scrollbar::-webkit-scrollbar {
      display: none;
    }

    .hide-scrollbar {
      -ms-overflow-style: none;
      scrollbar-width: none;
    }

    .image-dots {
      display: flex;
      gap: 4px;
      position: absolute;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 2;
    }

    .image-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.5);
      transition: all 0.3s ease;
    }

    .image-dot.active {
      background: #ffffff;
      width: 20px;
      border-radius: 3px;
    }
  `

  const styles = {
    container: {
      minHeight: '100vh',
      width: '100%',
      background: '#1a1a1a',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative'
    },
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
    header: {
      padding: '16px 16px 8px',
      position: 'relative',
      zIndex: 10
    },
    headerTop: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      marginBottom: '8px'
    },
    backButton: {
      background: 'transparent',
      border: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      padding: 0
    },
    icon: {
      width: '24px',
      height: '24px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    pageTitle: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    navigationBar: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-around',
      padding: '8px 16px',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: isScrolled ? 'rgba(26, 26, 26, 0.95)' : 'transparent',
      backdropFilter: isScrolled ? 'blur(20px)' : 'none',
      boxShadow: isScrolled ? '0 2px 16px rgba(0, 0, 0, 0.3)' : 'none',
      transition: 'all 0.3s ease'
    },
    navTab: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: 'pointer',
      transition: 'color 0.3s ease, text-shadow 0.3s ease',
      whiteSpace: 'nowrap',
      padding: '6px 12px 8px',
      position: 'relative',
      textAlign: 'center'
    },
    navTabActive: {
      color: '#ffffff',
      fontWeight: '600',
      textShadow: '0 0 1px rgba(255, 255, 255, 0.4)'
    },
    navIndicator: {
      position: 'absolute',
      bottom: '-1px',
      height: '2.5px',
      borderRadius: '2px 2px 0 0',
      background: currentColor.active,
      transition: hasInitialPosition.current
        ? 'left 0.35s cubic-bezier(0.4, 0, 0.2, 1), width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.5s ease'
        : 'none',
      boxShadow: `0 0 8px ${currentColor.active}80`,
      zIndex: 2
    },
    content: {
      padding: '16px',
      flex: 1
    },
    emptyState: {
      textAlign: 'center',
      padding: '60px 20px',
      color: '#999999'
    },
    emptyIcon: {
      fontSize: '48px',
      marginBottom: '16px'
    },
    emptyText: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', sans-serif",
      marginBottom: '8px'
    },
    emptySubtext: {
      fontSize: '14px',
      color: '#999999',
      fontFamily: "'Okra', sans-serif"
    }
  }

  const renderContent = (tab, items, type, emptyIcon, emptyLabel, CardComponent) => {
    if (activeTab !== tab) return null
    if (showSkeleton) return <SavedSkeletons type={tab} count={3} />
    if (items && items.length > 0) {
      return items.map((item) => (
        <CardComponent key={item._id || item.id} item={item} initialSaved={true} onBookmark={(i) => handleRemoveBookmark(type, i)} />
      ))
    }
    return (
      <div style={styles.emptyState}>
        <div style={styles.emptyIcon}>{emptyIcon}</div>
        <div style={styles.emptyText}>No saved {emptyLabel}</div>
        <div style={styles.emptySubtext}>Bookmark {emptyLabel} from the Services page</div>
      </div>
    )
  }

  return (
    <div style={styles.container} className="hide-scrollbar">
      <style>{keyframes}</style>
      
      {/* Top Glowing Effect */}
      <div style={styles.topGlow} />
      
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerTop}>
          <button 
            style={styles.backButton}
            onClick={onBack}
          >
            <svg style={styles.icon} viewBox="0 0 24 24">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 style={styles.pageTitle}>Saved</h1>
        </div>
      </div>

      {/* Navigation Bar */}
      <div ref={navContainerRef} style={styles.navigationBar} className="hide-scrollbar">
        {navigationTabs.map((tab) => (
          <div
            key={tab}
            ref={(el) => (tabRefs.current[tab] = el)}
            style={{
              ...styles.navTab,
              ...(activeTab === tab ? styles.navTabActive : {})
            }}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </div>
        ))}
        <div style={{...styles.navIndicator, left: `${indicatorStyle.left}px`, width: `${indicatorStyle.width}px`}}></div>
      </div>

      {/* Content */}
      <div style={styles.content}>
        {renderContent('Hostel', savedItems.hostels, 'hostels', '🏠', 'hostels', HostelCard)}
        {renderContent('Maid', savedItems.maids, 'maids', '👤', 'maids', MaidCard)}
        {renderContent('Chef', savedItems.chefs, 'chefs', '👨‍🍳', 'chefs', ChefCard)}
        {renderContent('Flats', savedItems.flats, 'flats', '🏠', 'flats', FlatCard)}
        {renderContent('Tiffin', savedItems.tiffins, 'tiffins', '🍱', 'tiffins', TiffinCard)}
      </div>
    </div>
  )
}

export default Saved
