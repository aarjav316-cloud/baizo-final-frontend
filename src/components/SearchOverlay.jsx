import { useState, useEffect } from 'react'
import { fetchDashboardListings } from '../services/api'

const SearchOverlay = ({ 
  isOpen, 
  onClose, 
  searchQuery, 
  setSearchQuery, 
  placeholders = ['Search...'],
  originBounds = null,
  themeColor = '#8e65ff',
  children,
  activeCategory = 'All',
  initialTab = 0,
  onTabChange,
  onItemClick
}) => {
  const [isClosingSearch, setIsClosingSearch] = useState(false)
  const [searchPlaceholderIndex, setSearchPlaceholderIndex] = useState(0)
  const [activeTab, setActiveTab] = useState(initialTab)
  const [liveData, setLiveData] = useState(null)

  useEffect(() => {
    if (isOpen) {
      fetchDashboardListings().then(data => data && setLiveData(data))
    }
  }, [isOpen])

  // Color mapping for each category
  const getCategoryColor = (category) => {
    const colors = {
      'All': { glow: 'rgba(142, 101, 255, 0.4)', active: '#8e65ff' },
      'Maids': { glow: 'rgba(33, 150, 243, 0.4)', active: '#2196f3' },
      'Chefs': { glow: 'rgba(76, 175, 80, 0.4)', active: '#4caf50' },
      'Hostels': { glow: 'rgba(124, 110, 245, 0.4)', active: '#5f4dee' },
      'Flats': { glow: 'rgba(255, 87, 34, 0.4)', active: '#ff5722' }, // Orange for Flats
      'Tiffin': { glow: 'rgba(255, 193, 7, 0.4)', active: '#ffc107' }
    }
    return colors[category] || colors['All']
  }

  const defaultTabs = ['All', 'Maids', 'Chefs', 'Hostels', 'Flats', 'Tiffin']
  const currentTabColor = getCategoryColor(defaultTabs[activeTab])

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab)
    }
  }, [isOpen, initialTab])

  useEffect(() => {
    if (isOpen) {
      // Save current scroll position
      const scrollY = window.scrollY
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
      
      // Lock body scroll securely without jumping to the top
      document.body.style.overflow = 'hidden'
      document.body.style.position = 'fixed'
      document.body.style.top = `-${scrollY}px`
      document.body.style.width = '100%'
      document.body.style.paddingRight = `${scrollbarWidth}px`
      
      const interval = setInterval(() => {
        setSearchPlaceholderIndex((prev) => (prev + 1) % placeholders.length)
      }, 3000)
      
      return () => {
        clearInterval(interval)
        // Unlock body scroll and restore position
        document.body.style.overflow = ''
        document.body.style.position = ''
        document.body.style.top = ''
        document.body.style.width = ''
        document.body.style.paddingRight = ''
        window.scrollTo(0, scrollY)
      }
    }
  }, [isOpen, placeholders.length])

  const handleClose = () => {
    setIsClosingSearch(true)
    setTimeout(() => {
      onClose()
      setIsClosingSearch(false)
    }, 350)
  }

  const startY = originBounds ? Math.max(originBounds.top - 20, 0) : 60;
  
  const glowColor = currentTabColor.glow;



  const styles = {
    searchOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: isClosingSearch ? 'transparent' : '#0a0a0c',
      zIndex: 10000,
      display: 'flex',
      flexDirection: 'column',
      animation: isClosingSearch ? 'overlayBgFadeOut 0.35s cubic-bezier(0.4, 0, 0.2, 1) forwards' : 'overlayBgFadeIn 0.15s ease-out forwards',
      transition: 'background 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
      overflow: 'hidden'
    },
    topGlow: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: '30vh',
      background: `radial-gradient(100% 100% at 50% 0%, ${glowColor} 0%, transparent 100%)`,
      pointerEvents: 'none',
      zIndex: 0,
      opacity: isClosingSearch ? 0 : 1,
      transition: 'opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), background 0.5s ease'
    },
    searchOverlayHeader: {
      position: 'relative',
      zIndex: 1,
      paddingTop: '16px',
      transformOrigin: 'top center',
      animation: isClosingSearch ? 'searchBarSlideDown 0.3s cubic-bezier(0.4, 0, 0.2, 1) forwards' : 'searchBarSlideUp 0.35s cubic-bezier(0.175, 0.885, 0.32, 1) 0.05s forwards',
      opacity: 0,
      animationFillMode: 'forwards',
      transition: 'opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    searchContainerOuter: {
      padding: '0 16px'
    },
    searchBox: {
      display: 'flex',
      alignItems: 'center',
      background: 'rgba(255, 255, 255, 0.08)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      borderRadius: '14px',
      padding: '0 16px',
      height: '48px',
      opacity: isClosingSearch ? 0 : 1,
      transition: 'opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    backButton: {
      background: 'transparent',
      border: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      color: '#ffffff',
      padding: '0',
      marginRight: '12px',
      marginLeft: '-4px'
    },
    searchContainerInner: {
      position: 'relative',
      flex: 1,
      height: '100%',
      display: 'flex',
      alignItems: 'center'
    },
    searchInput: {
      width: '100%',
      height: '100%',
      fontSize: '15px',
      border: 'none',
      background: 'transparent',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      outline: 'none'
    },
    placeholderContainer: {
      position: 'absolute',
      left: 0,
      top: '50%',
      transform: 'translateY(-50%)',
      pointerEvents: 'none',
      color: '#9e9e9e',
      fontSize: '15px',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      width: '100%',
      overflow: 'hidden',
      height: '24px'
    },
    placeholderText: {
      position: 'absolute',
      top: '2px',
      left: 0,
      width: '100%',
      transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
      whiteSpace: 'nowrap'
    },
    tabsContainer: {
      display: 'flex',
      gap: '12px',
      padding: '16px 16px 0',
      overflowX: 'auto',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      opacity: isClosingSearch ? 0 : 1,
      transition: 'opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
      position: 'relative',
      justifyContent: 'space-between'
    },
    tabItemActive: {
      color: '#ffffff',
      fontSize: '13px',
      fontWeight: '600',
      paddingBottom: '12px',
      paddingLeft: '4px',
      paddingRight: '4px',
      cursor: 'pointer',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      whiteSpace: 'nowrap',
      position: 'relative',
      transition: 'color 0.3s ease'
    },
    tabItem: {
      color: '#9e9e9e',
      fontSize: '13px',
      fontWeight: '500',
      paddingBottom: '12px',
      paddingLeft: '4px',
      paddingRight: '4px',
      cursor: 'pointer',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      whiteSpace: 'nowrap',
      position: 'relative',
      transition: 'color 0.3s ease'
    },
    tabIndicator: {
      position: 'absolute',
      bottom: 0,
      height: '2px',
      background: currentTabColor.active,
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      borderRadius: '2px 2px 0 0'
    },
    searchOverlayContent: {
      flex: 1,
      overflowY: 'auto',
      padding: '24px 16px',
      animation: isClosingSearch ? 'none' : 'searchContentFadeIn 0.3s cubic-bezier(0.4, 0, 0.2, 1) 0.1s forwards',
      opacity: 0,
      animationFillMode: 'forwards',
      zIndex: 1,
      position: 'relative'
    },
    sectionTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#9e9e9e',
      marginBottom: '16px',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    trendingGrid: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
      gap: '16px',
      marginBottom: '32px'
    },
    trendingCard: {
      display: 'flex',
      gap: '12px',
      alignItems: 'center'
    },
    trendingThumb: {
      width: '48px',
      height: '48px',
      borderRadius: '8px',
      objectFit: 'cover',
      background: '#2a2a2a'
    },
    trendingInfo: {
      flex: 1,
      minWidth: 0
    },
    trendingTitle: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#ffffff',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      lineHeight: '1.2',
      marginBottom: '4px',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    trendingSubtitle: {
      fontSize: '12px',
      color: '#9e9e9e',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    hotspotsScroll: {
      display: 'flex',
      gap: '12px',
      overflowX: 'auto',
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      paddingBottom: '8px',
      marginRight: '-16px',
      paddingRight: '16px'
    },
    hotspotCard: {
      width: '160px',
      flexShrink: 0,
      background: '#1a1a1c',
      borderRadius: '12px',
      border: '1px solid rgba(255,255,255,0.05)',
      overflow: 'hidden'
    },
    hotspotThumb: {
      width: '100%',
      height: '110px',
      objectFit: 'cover'
    },
    hotspotInfo: {
      padding: '12px'
    },
    hotspotTitle: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#ffffff',
      lineHeight: '1.3',
      height: '34px',
      marginBottom: '6px',
      overflow: 'hidden',
      display: '-webkit-box',
      WebkitLineClamp: 2,
      WebkitBoxOrient: 'vertical',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    hotspotSubtitle: {
      fontSize: '11px',
      color: '#9e9e9e',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    }
  }

  if (!isOpen && !isClosingSearch) return null

  return (
    <>
      <div style={{ ...styles.searchOverlay, '--start-y': `${startY}px` }}>
        <div style={styles.topGlow}></div>
        <div style={styles.searchOverlayHeader}>
          <div style={styles.searchContainerOuter}>
            <div style={styles.searchBox}>
              <button 
                style={styles.backButton}
                onClick={handleClose}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>
              <div style={styles.searchContainerInner}>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={styles.searchInput}
                  autoFocus
                />
                {!searchQuery && (
                  <div style={styles.placeholderContainer}>
                    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                      {placeholders.map((text, index) => (
                        <span
                          key={index}
                          style={{
                            ...styles.placeholderText,
                            transform: `translateY(${(index - searchPlaceholderIndex) * 100}%)`,
                            opacity: index === searchPlaceholderIndex ? 1 : 0
                          }}
                        >
                          Search for '{text}'
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div style={styles.tabsContainer} className="hide-scrollbar">
            {defaultTabs.map((tab, idx) => (
              <div 
                key={idx} 
                ref={(el) => {
                  if (el && idx === activeTab) {
                    const indicator = document.getElementById('tab-indicator')
                    if (indicator) {
                      indicator.style.left = `${el.offsetLeft}px`
                      indicator.style.width = `${el.offsetWidth}px`
                    }
                  }
                }}
                style={idx === activeTab ? styles.tabItemActive : styles.tabItem}
                onClick={() => { setActiveTab(idx); onTabChange?.(defaultTabs[idx]) }}
              >
                {tab}
              </div>
            ))}
            <div id="tab-indicator" style={styles.tabIndicator}></div>
          </div>
        </div>
        
        <div style={styles.searchOverlayContent} className="hide-scrollbar">
          {searchQuery.trim() ? (
            typeof children === 'function' ? children(defaultTabs[activeTab]) : children
          ) : (
            <>
              {activeTab === 0 && (
                <>
                  <div style={styles.sectionTitle}>Popular Services</div>
                  <div style={styles.trendingGrid}>
                    {[
                      ...(liveData?.hostels || []).slice(0, 2).map(item => ({ ...item, _cat: 'hostels', _img: item.featuredImage || item.images?.[0] })),
                      ...(liveData?.maids || []).slice(0, 2).map(item => ({ ...item, _cat: 'maids', _img: item.image })),
                      ...(liveData?.chefs || []).slice(0, 1).map(item => ({ ...item, _cat: 'chefs', _img: item.image })),
                      ...(liveData?.tiffins || []).slice(0, 1).map(item => ({ ...item, _cat: 'tiffin', _img: item.featuredImage || item.image })),
                    ].map((item, i) => (
                      <div key={i} style={styles.trendingCard} onClick={() => onItemClick?.(item, item._cat)}>
                        <img src={item._img} style={styles.trendingThumb} alt="" onError={(e) => { e.target.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'; e.target.style.display = 'none' }} />
                        <div style={styles.trendingInfo}>
                          <div style={styles.trendingTitle}>{item.name}</div>
                          <div style={styles.trendingSubtitle}>{item.location}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {activeTab === 1 && (
                <>
                  <div style={styles.sectionTitle}>Top Maids</div>
                  <div style={styles.trendingGrid}>
                    {(liveData?.maids || []).slice(0, 6).map((item, i) => (
                      <div key={i} style={styles.trendingCard} onClick={() => onItemClick?.(item, 'maids')}>
                        <img src={item.image} style={styles.trendingThumb} alt="" onError={(e) => { e.target.style.display = 'none' }} />
                        <div style={styles.trendingInfo}>
                          <div style={styles.trendingTitle}>{item.name}</div>
                          <div style={styles.trendingSubtitle}>₹{item.price} • {item.location}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {activeTab === 2 && (
                <>
                  <div style={styles.sectionTitle}>Expert Chefs</div>
                  <div style={styles.trendingGrid}>
                    {(liveData?.chefs || []).slice(0, 6).map((item, i) => (
                      <div key={i} style={styles.trendingCard} onClick={() => onItemClick?.(item, 'chefs')}>
                        <img src={item.image} style={styles.trendingThumb} alt="" onError={(e) => { e.target.style.display = 'none' }} />
                        <div style={styles.trendingInfo}>
                          <div style={styles.trendingTitle}>{item.name}</div>
                          <div style={styles.trendingSubtitle}>₹{item.price} • {item.cuisine}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {activeTab === 3 && (
                <>
                  <div style={styles.sectionTitle}>Trending Hostels</div>
                  <div style={styles.trendingGrid}>
                    {(liveData?.hostels || []).slice(0, 6).map((item, i) => (
                      <div key={i} style={styles.trendingCard} onClick={() => onItemClick?.(item, 'hostels')}>
                        <img src={item.featuredImage || item.images?.[0]} style={styles.trendingThumb} alt="" onError={(e) => { e.target.style.display = 'none' }} />
                        <div style={styles.trendingInfo}>
                          <div style={styles.trendingTitle}>{item.name}</div>
                          <div style={styles.trendingSubtitle}>₹{item.rent}/mo • {item.location}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {activeTab === 4 && (
                <>
                  <div style={styles.sectionTitle}>Popular Flats</div>
                  <div style={styles.trendingGrid}>
                    {(liveData?.flats || []).slice(0, 6).map((item, i) => (
                      <div key={i} style={styles.trendingCard} onClick={() => onItemClick?.(item, 'flats')}>
                        <img src={item.featuredImage || item.images?.[0]} style={styles.trendingThumb} alt="" onError={(e) => { e.target.style.display = 'none' }} />
                        <div style={styles.trendingInfo}>
                          <div style={styles.trendingTitle}>{item.name}</div>
                          <div style={styles.trendingSubtitle}>₹{item.rent}/mo • {item.bhk}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {activeTab === 5 && (
                <>
                  <div style={styles.sectionTitle}>Fresh Tiffins</div>
                  <div style={styles.trendingGrid}>
                    {(liveData?.tiffins || []).slice(0, 6).map((item, i) => (
                      <div key={i} style={styles.trendingCard} onClick={() => onItemClick?.(item, 'tiffin')}>
                        <img src={item.featuredImage || item.image} style={styles.trendingThumb} alt="" onError={(e) => { e.target.style.display = 'none' }} />
                        <div style={styles.trendingInfo}>
                          <div style={styles.trendingTitle}>{item.name}</div>
                          <div style={styles.trendingSubtitle}>₹{item.price}/mo • {item.foodType}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}

export default SearchOverlay
