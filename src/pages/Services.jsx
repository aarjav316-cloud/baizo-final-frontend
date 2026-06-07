import { useState, useEffect, useRef, useLayoutEffect, useCallback } from 'react'
import LocationModal from '../components/LocationModal'
import Saved from './Saved'
import HostelDetail from './HostelDetail'
import TiffinDetail from './TiffinDetail'
import MaidDetail from './MaidDetail'
import ChefDetail from './ChefDetail'
import FlatDetail from './FlatDetail'
import SearchOverlay from '../components/SearchOverlay'
import { HostelCard, MaidCard, ChefCard, TiffinCard, FlatCard } from '../components/ServiceCards'
import { fetchListings, fetchSavedItemsAPI, saveItemAPI, removeSavedItemAPI } from '../services/api'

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
          <SkeletonPulse width="55px" height="18px" borderRadius="5px" />
        </div>
      </div>
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <SkeletonPulse width="80px" height="16px" />
        <SkeletonPulse width="60px" height="11px" />
      </div>
      <SkeletonPulse width="32px" height="32px" borderRadius="50%" />
    </div>
  </div>
)

const ChefSkeleton = () => (
  <div style={{ background: 'rgba(40, 40, 40, 0.95)', borderRadius: '12px', padding: '12px', marginBottom: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
    <div style={{ display: 'flex', gap: '12px' }}>
      <SkeletonPulse width="70px" height="70px" borderRadius="10px" />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <SkeletonPulse width="110px" height="16px" />
            <SkeletonPulse width="90px" height="11px" />
          </div>
          <SkeletonPulse width="60px" height="22px" borderRadius="5px" />
        </div>
        <div style={{ display: 'flex', gap: '4px' }}>
          <SkeletonPulse width="65px" height="18px" borderRadius="5px" />
          <SkeletonPulse width="65px" height="18px" borderRadius="5px" />
        </div>
      </div>
    </div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <SkeletonPulse width="80px" height="16px" />
        <SkeletonPulse width="60px" height="11px" />
      </div>
      <SkeletonPulse width="32px" height="32px" borderRadius="50%" />
    </div>
  </div>
)

const TiffinSkeleton = () => (
  <div style={{ background: 'rgba(40, 40, 40, 0.95)', borderRadius: '14px', marginBottom: '14px', border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}>
    <div style={{ position: 'relative' }}>
      <SkeletonPulse width="100%" height="200px" borderRadius="0" />
      <SkeletonPulse width="70px" height="22px" borderRadius="8px" style={{ position: 'absolute', bottom: '12px', left: '12px' }} />
    </div>
    <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <SkeletonPulse width="60%" height="18px" />
        <SkeletonPulse width="40px" height="20px" borderRadius="4px" />
      </div>
      <div style={{ display: 'flex', gap: '6px' }}>
        <SkeletonPulse width="60px" height="16px" borderRadius="5px" />
        <SkeletonPulse width="60px" height="16px" borderRadius="5px" />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <SkeletonPulse width="80px" height="16px" />
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
          <SkeletonPulse width="40px" height="20px" borderRadius="6px" />
          <SkeletonPulse width="60px" height="11px" />
        </div>
      </div>
    </div>
  </div>
)

const FlatSkeleton = () => (
  <div style={{ background: 'rgba(30, 30, 30, 0.9)', borderRadius: '16px', marginBottom: '16px', border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden' }}>
    <div style={{ position: 'relative' }}>
      <SkeletonPulse width="100%" height="240px" borderRadius="0" />
      <SkeletonPulse width="55px" height="24px" borderRadius="8px" style={{ position: 'absolute', top: '12px', left: '12px' }} />
      <SkeletonPulse width="80px" height="22px" borderRadius="8px" style={{ position: 'absolute', bottom: '12px', left: '12px' }} />
    </div>
    <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <SkeletonPulse width="70%" height="18px" />
      <SkeletonPulse width="55%" height="13px" />
      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
        <SkeletonPulse width="50px" height="18px" borderRadius="5px" />
        <SkeletonPulse width="50px" height="18px" borderRadius="5px" />
        <SkeletonPulse width="50px" height="18px" borderRadius="5px" />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <SkeletonPulse width="90px" height="18px" />
          <SkeletonPulse width="70px" height="12px" />
        </div>
        <SkeletonPulse width="90px" height="26px" borderRadius="6px" />
      </div>
    </div>
  </div>
)

const SkeletonCards = ({ type, count = 4 }) => {
  const Skeleton = type === 'Maid' ? MaidSkeleton
    : type === 'Chef' ? ChefSkeleton
    : type === 'Tiffin' ? TiffinSkeleton
    : type === 'Flat' ? FlatSkeleton
    : HostelSkeleton
  return Array.from({ length: count }, (_, i) => <Skeleton key={i} />)
}

const Services = ({ onBack, initialTab = 'Hostel' }) => {
  const [selectedFilter, setSelectedFilter] = useState('')
  const [showFilterModal, setShowFilterModal] = useState(false)
  const [isClosingModal, setIsClosingModal] = useState(false)
  const [selectedSortBy, setSelectedSortBy] = useState('')
  const [selectedTab, setSelectedTab] = useState('Sort by')
  // Modal filter states
  const [filterExperience, setFilterExperience] = useState('')
  const [filterSkills, setFilterSkills] = useState([])
  const [filterCuisine, setFilterCuisine] = useState([])
  const [filterMealType, setFilterMealType] = useState('')
  const [filterHostelType, setFilterHostelType] = useState('')
  const [filterAmenities, setFilterAmenities] = useState([])
  const [filterRating, setFilterRating] = useState('')
  const [filterAvailability, setFilterAvailability] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [isScrolled, setIsScrolled] = useState(false)
  const svcHeaderRef = useRef(null)
  const svcSearchRef = useRef(null)
  const svcNavRef = useRef(null)
  const [searchPlaceholderIndex, setSearchPlaceholderIndex] = useState(0)
  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem('servicesActiveTab')
    return saved || initialTab
  })
  const [showSearchOverlay, setShowSearchOverlay] = useState(false)
  const [searchOrigin, setSearchOrigin] = useState(null)
  const [isClosingSearch, setIsClosingSearch] = useState(false)
  const [showLocationModal, setShowLocationModal] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState(() => {
    const saved = localStorage.getItem('selectedLocation')
    return saved ? JSON.parse(saved) : { name: 'Aditya Nagar, Rau', area: 'Indore, Madhya Pradesh' }
  })
  const [showSaved, setShowSaved] = useState(() => {
    return localStorage.getItem('svcShowSaved') === 'true'
  })
  const [selectedItem, setSelectedItem] = useState(() => {
    const saved = localStorage.getItem('svcSelectedItem')
    return saved ? JSON.parse(saved) : null
  })
  const [selectedItemType, setSelectedItemType] = useState(() => {
    return localStorage.getItem('svcSelectedItemType') || null
  })
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 })
  const hasInitialPosition = useRef(false)
  const tabRefs = useRef({})
  const navContainerRef = useRef(null)

  const searchPlaceholders = ['Search hostels...', 'Find your place...', 'Discover hostels...']
  const navigationTabs = ['Tiffin', 'Maid', 'Hostel', 'Chef', 'Flat']

  const getTabColor = (tab) => {
    const colors = {
      'Tiffin': { glow: 'rgba(255, 193, 7, 0.5)', active: '#ffc107' },
      'Maid': { glow: 'rgba(33, 150, 243, 0.5)', active: '#2196f3' },
      'Hostel': { glow: 'rgba(124, 110, 245, 0.5)', active: '#5f4dee' },
      'Chef': { glow: 'rgba(76, 175, 80, 0.5)', active: '#4caf50' },
      'Flat': { glow: 'rgba(255, 87, 34, 0.5)', active: '#ff5722' }
    }
    return colors[tab] || colors['Hostel']
  }

  const currentColor = getTabColor(activeTab)
  
  // Track array of saved IDs for fast rendering
  const [savedItems, setSavedItems] = useState(() => {
    const stored = localStorage.getItem('savedItems')
    return stored ? JSON.parse(stored) : []
  })

  // Load truth from database
  useEffect(() => {
    const loadSavedItems = async () => {
      const userStr = localStorage.getItem('user')
      if (!userStr) return
      const user = JSON.parse(userStr)
      try {
        const apiSaved = await fetchSavedItemsAPI(user.id)
        if (apiSaved) {
          const lastSaveTime = localStorage.getItem('lastSaveTime')
          if (lastSaveTime && Date.now() - parseInt(lastSaveTime) < 3000) {
            return // Skip overwriting if an optimistic save is in-flight
          }
          const ids = [
            ...(apiSaved.hostels?.map(i => i._id || i.id) || []),
            ...(apiSaved.maids?.map(i => i._id || i.id) || []),
            ...(apiSaved.chefs?.map(i => i._id || i.id) || []),
            ...(apiSaved.flats?.map(i => i._id || i.id) || []),
            ...(apiSaved.tiffins?.map(i => i._id || i.id) || [])
          ]
          setSavedItems(ids)
          localStorage.setItem('savedItems', JSON.stringify(ids))
          localStorage.setItem('dbSavedItems', JSON.stringify(apiSaved))
        }
      } catch (e) {}
    }
    loadSavedItems()
  }, [])
  const toggleBookmark = (category, item, event) => {
    if (event) event.stopPropagation()
    const itemId = item._id || item.id
    
    setSavedItems(prev => {
      const isSaved = prev.includes(itemId)
      const newSavedItems = isSaved
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
      localStorage.setItem('savedItems', JSON.stringify(newSavedItems))
      localStorage.setItem('lastSaveTime', Date.now().toString())
      
      // Async database update
      const userStr = localStorage.getItem('user')
      if (userStr) {
        const user = JSON.parse(userStr)
        if (isSaved) {
          removeSavedItemAPI(user.id, category, itemId)
        } else {
          saveItemAPI(user.id, category, item)
        }
      }
      return newSavedItems
    })
  }

  // Check if an item is saved locally
  const isItemSaved = (_, id) => {
    return savedItems.includes(id)
  }

  // Live data state
  const [hostels, setHostels] = useState([])
  const [maids, setMaids] = useState([])
  const [chefs, setChefs] = useState([])
  const [tiffins, setTiffins] = useState([])
  const [flats, setFlats] = useState([])
  const [listingsLoading, setListingsLoading] = useState(true)

  // Fetch listings from API on mount and when tab changes
  useEffect(() => {
    let cancelled = false
    async function loadAll() {
      setListingsLoading(true)
      try {
        const [h, m, c, t, f] = await Promise.all([
          fetchListings('hostels'),
          fetchListings('maids'),
          fetchListings('chefs'),
          fetchListings('tiffins'),
          fetchListings('flats')
        ])
        if (!cancelled) {
          setHostels(h || [])
          setMaids(m || [])
          setChefs(c || [])
          setTiffins(t || [])
          setFlats(f || [])
        }
      } catch (e) {
        console.error('Failed to load listings:', e)
      } finally {
        if (!cancelled) setListingsLoading(false)
      }
    }
    loadAll()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (showFilterModal || showSearchOverlay || showLocationModal) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.width = ''
      document.body.style.paddingRight = ''
    }
    return () => {
      document.body.style.overflow = ''
      document.body.style.position = ''
      document.body.style.top = ''
      document.body.style.width = ''
      document.body.style.paddingRight = ''
    }
  }, [showFilterModal, showSearchOverlay, showLocationModal])

  useEffect(() => {
    let lastScrolled = false
    const handleScroll = () => {
      if (document.body.style.position === 'fixed') return
      const scrolled = window.scrollY > 20
      if (scrolled === lastScrolled) return
      lastScrolled = scrolled
      const bg = scrolled ? 'rgba(26, 26, 26, 0.75)' : 'transparent'
      const filter = scrolled ? 'blur(20px)' : 'none'
      const shadow = scrolled ? '0 2px 16px rgba(0,0,0,0.3)' : 'none'
      if (svcSearchRef.current) {
        svcSearchRef.current.style.background = bg
        svcSearchRef.current.style.backdropFilter = filter
        svcSearchRef.current.style.WebkitBackdropFilter = filter
        svcSearchRef.current.style.boxShadow = shadow
      }
      if (svcNavRef.current) {
        // Just remove border or styling if needed, but no background/blur here to avoid double-blur
        svcNavRef.current.style.background = 'transparent'
        svcNavRef.current.style.backdropFilter = 'none'
        svcNavRef.current.style.WebkitBackdropFilter = 'none'
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Persist the active tab so on refresh it restores instantly
  // Also reset tab-specific filters when switching tabs
  useEffect(() => {
    localStorage.setItem('servicesActiveTab', activeTab)
    localStorage.setItem('selectedServiceTab', activeTab)
    // Reset tab-specific filters that don't apply universally
    setSelectedFilter(prev => {
      const universalFilters = ['', 'Under 5 km', 'Rating', 'Price Low', 'Price High', 'Filters', 'Newest']
      return universalFilters.includes(prev) ? prev : ''
    })
  }, [activeTab])

  // Persist selected detail item for refresh survival
  useEffect(() => {
    if (selectedItem) {
      localStorage.setItem('svcSelectedItem', JSON.stringify(selectedItem))
      localStorage.setItem('svcSelectedItemType', selectedItemType)
    } else {
      localStorage.removeItem('svcSelectedItem')
      localStorage.removeItem('svcSelectedItemType')
    }
  }, [selectedItem, selectedItemType])

  // Persist showSaved
  useEffect(() => {
    localStorage.setItem('svcShowSaved', showSaved ? 'true' : 'false')
  }, [showSaved])

  // Minimum skeleton display so content fades in smoothly
  const [minSkeletonDone, setMinSkeletonDone] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => setMinSkeletonDone(true), 400)
    return () => clearTimeout(timer)
  }, [])
  const showSkeleton = listingsLoading || !minSkeletonDone

  useEffect(() => {
    const interval = setInterval(() => {
      setSearchPlaceholderIndex((prev) => (prev + 1) % searchPlaceholders.length)
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  const handleCloseFilterModal = () => {
    setIsClosingModal(true)
    setTimeout(() => {
      setShowFilterModal(false)
      setIsClosingModal(false)
    }, 300)
  }

  const handleApplyFilters = () => {
    // Map the modal selections to selectedFilter
    if (selectedSortBy === 'price-low') setSelectedFilter('Price Low')
    else if (selectedSortBy === 'price-high') setSelectedFilter('Price High')
    else if (selectedSortBy === 'rating') setSelectedFilter('Rating')
    else if (selectedSortBy === 'distance') setSelectedFilter('Under 5 km')
    // If no sort selected but other filters are set, use a generic 'Filters' marker
    else if (filterExperience || filterSkills.length || filterCuisine.length || filterMealType || filterHostelType || filterAmenities.length || filterRating || filterAvailability) {
      setSelectedFilter('Filters')
    }
    handleCloseFilterModal()
  }

  const handleClearAll = () => {
    setSelectedSortBy('')
    setSelectedFilter('')
    setFilterExperience('')
    setFilterSkills([])
    setFilterCuisine([])
    setFilterMealType('')
    setFilterHostelType('')
    setFilterAmenities([])
    setFilterRating('')
    setFilterAvailability('')
  }

  const handleCloseSearchOverlay = () => {
    setIsClosingSearch(true)
    setTimeout(() => {
      setShowSearchOverlay(false)
      setIsClosingSearch(false)
      setSearchQuery('')
    }, 300)
  }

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
    // Synchronously position on mount — no delay, no flicker
    updateIndicator()
    // Enable transitions after first paint
    requestAnimationFrame(() => {
      hasInitialPosition.current = true
    })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Recalculate indicator when returning from Saved page or detail pages
  // (the tab DOM elements get destroyed and recreated, so we must re-measure)
  useEffect(() => {
    if (!showSaved && !selectedItem) {
      const timer = requestAnimationFrame(() => {
        updateIndicator()
        hasInitialPosition.current = true
      })
      return () => cancelAnimationFrame(timer)
    }
  }, [showSaved, selectedItem, updateIndicator])

  // Keyframes moved to index.css for performance

  const styles = {
    container: {
      minHeight: '100vh',
      width: '100%',
      background: '#1a1a1a',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      paddingTop: '0',
      marginTop: '0',
      paddingBottom: '0',
      marginBottom: '0'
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
    stickyHeaderWrapper: {
      position: 'relative',
      background: 'transparent',
      transition: 'all 0.3s ease'
    },
    header: {
      padding: '16px 16px 8px',
      position: 'relative'
    },
    topBar: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '0'
    },
    locationSection: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      cursor: 'pointer',
      flex: 1
    },
    locationIcon: {
      width: '20px',
      height: '20px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    locationInfo: {
      flex: 1,
      minWidth: 0
    },
    locationTitle: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    locationSubtitle: {
      fontSize: '12px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    dropdownIcon: {
      fontSize: '10px',
      color: '#ffffff'
    },
    headerIcons: {
      display: 'flex',
      gap: '12px',
      alignItems: 'center'
    },
    iconButton: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: 'rgba(255, 255, 255, 0.08)',
      border: '1px solid rgba(255, 255, 255, 0.15)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
    },
    icon: {
      width: '20px',
      height: '20px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    stickySearchWrapper: {
      padding: '8px 16px 4px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'transparent',
      transition: 'background 0.3s ease'
    },
    navigationBar: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '8px 16px',
      overflowX: 'auto',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      position: 'relative',
      background: 'transparent',
      boxShadow: 'none',
      transition: 'background 0.3s ease, box-shadow 0.3s ease'
    },
    homeIcon: {
      width: '20px',
      height: '20px',
      fill: 'none',
      stroke: '#999999',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      flexShrink: 0,
      marginRight: '8px'
    },
    navTabsContainer: {
      display: 'flex',
      flex: 1,
      justifyContent: 'space-around',
      alignItems: 'center',
      position: 'relative'
    },
    navTab: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: 'pointer',
      transition: 'color 0.3s ease, text-shadow 0.3s ease',
      whiteSpace: 'nowrap',
      padding: '6px 12px 10px',
      position: 'relative',
      textAlign: 'center'
    },
    navTabActive: {
      color: '#ffffff',
      textShadow: '0 0 1px rgba(255, 255, 255, 0.4)'
    },
    navIndicator: {
      position: 'absolute',
      bottom: '0',
      height: '2.5px',
      borderRadius: '2px 2px 0 0',
      background: currentColor.active,
      transition: hasInitialPosition.current
        ? 'left 0.35s cubic-bezier(0.4, 0, 0.2, 1), width 0.35s cubic-bezier(0.4, 0, 0.2, 1), background 0.5s ease'
        : 'none',
      boxShadow: `0 0 8px ${currentColor.active}80`,
      zIndex: 2
    },
    searchContainer: {
      position: 'relative',
      width: '100%'
    },
    searchIconWrapper: {
      position: 'absolute',
      left: '14px',
      top: '50%',
      transform: 'translateY(-50%)',
      pointerEvents: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1
    },
    searchIcon: {
      width: '18px',
      height: '18px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    searchInput: {
      width: '100%',
      padding: '12px 14px 12px 42px',
      fontSize: '14px',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      borderRadius: '12px',
      background: 'rgba(255, 255, 255, 0.3)',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      outline: 'none',
      transition: 'all 0.3s ease',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
    },
    placeholderContainer: {
      position: 'absolute',
      left: '42px',
      top: '50%',
      transform: 'translateY(-50%)',
      pointerEvents: 'none',
      color: '#ffffff',
      fontSize: '14px',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      opacity: 0.8,
      width: 'calc(100% - 56px)'
    },
    placeholderAnimated: {
      position: 'relative',
      height: '20px',
      overflow: 'hidden',
      width: '100%'
    },
    placeholderText: {
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
      color: '#ffffff',
      whiteSpace: 'nowrap'
    },
    filtersSection: {
      padding: '4px 16px 0px',
      position: 'relative',
      zIndex: 1
    },
    filtersRow: {
      display: 'flex',
      gap: '10px',
      overflowX: 'auto',
      paddingBottom: '20px',
      paddingTop: '12px',
      scrollbarWidth: 'none',
      msOverflowStyle: 'none'
    },
    filterButton: {
      padding: '8px 16px',
      borderRadius: '20px',
      background: 'rgba(255, 255, 255, 0.05)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      color: '#cccccc',
      fontSize: '13px',
      fontWeight: '500',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      whiteSpace: 'nowrap',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '6px',
      flexShrink: 0
    },
    filterButtonActive: {
      background: currentColor.active,
      border: `1px solid ${currentColor.active}`,
      color: '#ffffff',
      fontWeight: '500',
      boxShadow: `0 4px 12px ${currentColor.active}40`
    },
    hostelsContent: {
      padding: '16px'
    },
    hostelCard: {
      background: 'rgba(40, 40, 40, 0.95)',
      borderRadius: '16px',
      overflow: 'hidden',
      marginBottom: '16px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      cursor: 'pointer'
    },
    imageContainer: {
      position: 'relative',
      width: '100%',
      height: '240px',
      overflow: 'hidden'
    },
    hostelImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    },
    offerBadge: {
      position: 'absolute',
      bottom: '0',
      left: '0',
      right: '0',
      width: '100%',
      background: 'linear-gradient(135deg, #1a0a2e 0%, #2d1b69 35%, #1a0a2e 65%, #0a0a0a 100%)',
      color: '#ffffff',
      padding: '10px 16px',
      fontSize: '12px',
      fontWeight: '700',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '6px',
      zIndex: 2,
      letterSpacing: '0.5px',
      textTransform: 'uppercase',
      boxShadow: '0 -4px 20px rgba(45, 27, 105, 0.4)',
      borderTop: '1px solid rgba(124, 110, 245, 0.25)',
      boxSizing: 'border-box'
    },
    offerIcon: {
      fontSize: '14px',
      filter: 'drop-shadow(0 0 4px rgba(124, 110, 245, 0.6))'
    },
    bookmarkButton: {
      position: 'absolute',
      top: '12px',
      right: '12px',
      width: '36px',
      height: '36px',
      borderRadius: '8px',
      background: 'rgba(26, 26, 26, 0.8)',
      border: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      zIndex: 2
    },
    bookmarkIcon: {
      width: '20px',
      height: '20px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    cardContent: {
      padding: '16px'
    },
    hostelName: {
      fontSize: '16px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '8px',
      lineHeight: '1.3'
    },
    infoRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '8px'
    },
    distance: {
      fontSize: '13px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    location: {
      fontSize: '13px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    ratingBadge: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      padding: '4px 8px',
      background: '#00b207',
      borderRadius: '6px'
    },
    ratingText: {
      fontSize: '13px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    googleBadge: {
      fontSize: '10px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      background: 'rgba(0, 0, 0, 0.3)',
      padding: '2px 6px',
      borderRadius: '4px'
    },
    priceRow: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    price: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    reviews: {
      fontSize: '12px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    maidCard: {
      background: 'rgba(40, 40, 40, 0.95)',
      borderRadius: '12px',
      overflow: 'hidden',
      marginBottom: '12px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      cursor: 'pointer',
      display: 'flex',
      flexDirection: 'row',
      padding: '12px',
      gap: '12px'
    },
    maidImageContainer: {
      position: 'relative',
      width: '80px',
      height: '80px',
      flexShrink: 0
    },
    maidImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      borderRadius: '10px'
    },
    verifiedBadge: {
      position: 'absolute',
      bottom: '-3px',
      right: '-3px',
      width: '20px',
      height: '20px',
      background: '#00b207',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: '2px solid #1a1a1a'
    },
    verifiedIcon: {
      fontSize: '10px',
      color: '#ffffff'
    },
    maidInfo: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      gap: '6px'
    },
    maidHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start'
    },
    maidName: {
      fontSize: '15px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '2px'
    },
    maidMeta: {
      fontSize: '11px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    maidRatingBadge: {
      display: 'flex',
      alignItems: 'center',
      gap: '3px',
      padding: '3px 6px',
      background: '#00b207',
      borderRadius: '5px',
      height: 'fit-content'
    },
    skillsContainer: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '4px'
    },
    skillBadge: {
      padding: '3px 8px',
      background: 'rgba(255, 255, 255, 0.1)',
      borderRadius: '5px',
      fontSize: '10px',
      fontWeight: '500',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      border: '1px solid rgba(255, 255, 255, 0.15)'
    },
    maidFooter: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: '2px'
    },
    maidPrice: {
      fontSize: '14px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    maidLocation: {
      fontSize: '11px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    chefCard: {
      background: 'linear-gradient(135deg, rgba(50, 50, 50, 0.95) 0%, rgba(35, 35, 35, 0.95) 100%)',
      borderRadius: '16px',
      overflow: 'hidden',
      marginBottom: '16px',
      border: '1px solid rgba(255, 255, 255, 0.15)',
      cursor: 'pointer',
      position: 'relative'
    },
    chefImageContainer: {
      position: 'relative',
      width: '100%',
      height: '180px',
      overflow: 'hidden'
    },
    chefImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    },
    chefBadge: {
      position: 'absolute',
      top: '12px',
      left: '12px',
      background: 'linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)',
      color: '#ffffff',
      padding: '5px 12px',
      borderRadius: '6px',
      fontSize: '11px',
      fontWeight: '700',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)'
    },
    chefVerifiedBadge: {
      position: 'absolute',
      top: '12px',
      right: '12px',
      width: '28px',
      height: '28px',
      background: 'rgba(0, 178, 7, 0.95)',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: '2px solid #ffffff',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)'
    },
    chefContent: {
      padding: '16px'
    },
    chefName: {
      fontSize: '17px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '4px'
    },
    chefSpecialization: {
      fontSize: '13px',
      color: '#4caf50',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      fontWeight: '600',
      marginBottom: '8px'
    },
    chefSpecialtiesContainer: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '6px',
      marginBottom: '12px'
    },
    chefSpecialtyBadge: {
      padding: '4px 10px',
      background: 'linear-gradient(135deg, rgba(76, 175, 80, 0.2) 0%, rgba(46, 125, 50, 0.2) 100%)',
      borderRadius: '6px',
      fontSize: '11px',
      fontWeight: '600',
      color: '#4caf50',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      border: '1px solid rgba(76, 175, 80, 0.3)'
    },
    chefFooter: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: '12px',
      borderTop: '1px solid rgba(255, 255, 255, 0.1)'
    },
    chefPriceSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: '2px'
    },
    chefPrice: {
      fontSize: '16px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    chefExperience: {
      fontSize: '11px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    chefRatingSection: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: '2px'
    },
    tiffinCard: {
      background: 'rgba(40, 40, 40, 0.95)',
      borderRadius: '14px',
      overflow: 'hidden',
      marginBottom: '14px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      cursor: 'pointer'
    },
    tiffinImageWrapper: {
      position: 'relative',
      width: '100%',
      height: '140px',
      overflow: 'hidden'
    },
    tiffinImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    },
    tiffinTrialBadge: {
      position: 'absolute',
      top: '10px',
      right: '10px',
      background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)',
      color: '#000000',
      padding: '4px 10px',
      borderRadius: '6px',
      fontSize: '10px',
      fontWeight: '700',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)'
    },
    tiffinDeliveryBadge: {
      position: 'absolute',
      bottom: '10px',
      left: '10px',
      background: 'rgba(0, 0, 0, 0.85)',
      color: '#4caf50',
      padding: '4px 10px',
      borderRadius: '6px',
      fontSize: '11px',
      fontWeight: '600',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    tiffinContent: {
      padding: '14px'
    },
    tiffinHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '8px'
    },
    tiffinName: {
      fontSize: '16px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '3px',
      flex: 1
    },
    tiffinType: {
      fontSize: '11px',
      color: '#ffc107',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      fontWeight: '600',
      background: 'rgba(255, 193, 7, 0.15)',
      padding: '3px 8px',
      borderRadius: '4px',
      border: '1px solid rgba(255, 193, 7, 0.3)'
    },
    tiffinMealsRow: {
      display: 'flex',
      gap: '6px',
      marginBottom: '8px'
    },
    tiffinMealBadge: {
      padding: '4px 10px',
      background: 'rgba(255, 193, 7, 0.1)',
      borderRadius: '6px',
      fontSize: '11px',
      fontWeight: '500',
      color: '#ffc107',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      border: '1px solid rgba(255, 193, 7, 0.2)'
    },
    tiffinCuisineRow: {
      display: 'flex',
      gap: '6px',
      marginBottom: '10px',
      flexWrap: 'wrap'
    },
    tiffinCuisineBadge: {
      padding: '3px 8px',
      background: 'rgba(255, 255, 255, 0.08)',
      borderRadius: '5px',
      fontSize: '10px',
      fontWeight: '500',
      color: '#cccccc',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    tiffinFooter: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: '10px',
      borderTop: '1px solid rgba(255, 255, 255, 0.1)'
    },
    tiffinPriceSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: '2px'
    },
    tiffinPrice: {
      fontSize: '15px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    tiffinPricePerMeal: {
      fontSize: '10px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    tiffinRatingLocation: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: '3px'
    },
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0, 0, 0, 0.7)',
      zIndex: 3000,
      animation: isClosingModal ? 'fadeOutOverlay 0.3s ease' : 'fadeInOverlay 0.3s ease',
      overflowY: 'hidden',
      touchAction: 'none'
    },
    modalContainer: {
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      background: '#2a2a2a',
      borderTopLeftRadius: '24px',
      borderTopRightRadius: '24px',
      zIndex: 3001,
      maxHeight: '85vh',
      display: 'flex',
      flexDirection: 'column',
      animation: isClosingModal ? 'slideDownModal 0.3s ease' : 'slideUpModal 0.3s ease'
    },
    modalHeader: {
      padding: '16px 16px 12px',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    modalTitle: {
      fontSize: '22px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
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
      transition: 'all 0.2s ease'
    },
    closeIcon: {
      width: '20px',
      height: '20px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    modalBody: {
      display: 'flex',
      flex: 1,
      overflow: 'hidden'
    },
    sidebar: {
      width: '115px',
      background: '#1a1a1a',
      borderRight: '1px solid rgba(255, 255, 255, 0.1)',
      overflowY: 'auto'
    },
    sidebarItem: {
      padding: '14px 10px',
      fontSize: '13px',
      fontWeight: '500',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      borderLeft: '3px solid transparent',
      position: 'relative'
    },
    sidebarItemActive: {
      color: '#ffffff',
      background: `${currentColor.active}20`,
      borderLeft: `3px solid ${currentColor.active}`
    },
    contentArea: {
      flex: 1,
      padding: '12px 16px',
      overflowY: 'auto'
    },
    radioOption: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '12px 0',
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    radioCircle: {
      width: '20px',
      height: '20px',
      borderRadius: '50%',
      border: '2px solid #666666',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.2s ease'
    },
    radioCircleActive: {
      border: `2px solid ${currentColor.active}`
    },
    radioInner: {
      width: '10px',
      height: '10px',
      borderRadius: '50%',
      background: currentColor.active,
      transform: 'scale(0)',
      transition: 'transform 0.2s ease'
    },
    radioInnerActive: {
      transform: 'scale(1)'
    },
    radioLabel: {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      fontWeight: '500'
    },
    modalFooter: {
      padding: '12px 16px 16px',
      borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      display: 'flex',
      gap: '12px'
    },
    clearButton: {
      flex: 1,
      padding: '12px',
      background: 'transparent',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: '10px',
      color: '#ffffff',
      fontSize: '14px',
      fontWeight: '600',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    applyButton: {
      flex: 2,
      padding: '12px',
      background: '#ffffff',
      border: 'none',
      borderRadius: '10px',
      color: '#1a1a1a',
      fontSize: '14px',
      fontWeight: '600',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    searchOverlayBackButton: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: 'rgba(255, 255, 255, 0.08)',
      border: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      flexShrink: 0
    },
    searchOverlayContent: {
      flex: 1,
      overflowY: 'auto',
      padding: '16px'
    },
    searchResultItem: {
      padding: '16px',
      background: 'rgba(255, 255, 255, 0.05)',
      borderRadius: '12px',
      marginBottom: '12px',
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    searchResultName: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '4px'
    },
    searchResultLocation: {
      fontSize: '14px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    }
  }

  if (showSaved) {
    return <Saved onBack={() => {
      setShowSaved(false)
      localStorage.removeItem('svcShowSaved')
    }} initialTab={activeTab} />
  }

  const clearDetail = () => {
    setSelectedItem(null)
    setSelectedItemType(null)
    localStorage.removeItem('svcSelectedItem')
    localStorage.removeItem('svcSelectedItemType')
  }

  if (selectedItem && selectedItemType === 'hostel') {
    return <HostelDetail item={selectedItem} onBack={clearDetail} />
  }

  if (selectedItem && selectedItemType === 'tiffin') {
    return <TiffinDetail item={selectedItem} onBack={clearDetail} />
  }

  if (selectedItem && selectedItemType === 'maid') {
    return <MaidDetail item={selectedItem} onBack={clearDetail} />
  }

  if (selectedItem && selectedItemType === 'chef') {
    return <ChefDetail item={selectedItem} onBack={clearDetail} />
  }

  if (selectedItem && selectedItemType === 'flat') {
    return <FlatDetail item={selectedItem} onBack={clearDetail} />
  }

  return (
    <div style={styles.container} className="hide-scrollbar">

      {/* Top Glowing Line Effect */}
      <div style={styles.topGlow} />

      {/* Header Wrapper */}
      <div style={styles.stickyHeaderWrapper}>
        {/* Header - Same as Dashboard */}
        <div style={styles.header}>
          <div style={styles.topBar}>
            <div
              style={styles.locationSection}
              onClick={() => setShowLocationModal(true)}
            >
              <svg style={styles.locationIcon} viewBox="0 0 24 24">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <div style={styles.locationInfo}>
                <div style={styles.locationTitle}>
                  {selectedLocation.name}
                  <svg style={{ width: "14px", height: "14px", fill: "none", stroke: "#ffffff", strokeWidth: "2.5", strokeLinecap: "round", strokeLinejoin: "round", marginLeft: "2px", flexShrink: "0", transform: showLocationModal ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.3s ease", display: "inline-block" }} viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9" /></svg>
                </div>
                <div style={styles.locationSubtitle}>{selectedLocation.area}</div>
              </div>
            </div>
            <div style={styles.headerIcons}>
              <button
                style={styles.iconButton}
                onClick={() => {
                  const savedTabMap = { 'Flat': 'Flats' }
                  localStorage.setItem('savedActiveTab', savedTabMap[activeTab] || activeTab)
                  setShowSaved(true)
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'scale(1.05)'
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)'
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'
                }}
              >
                <svg style={styles.icon} viewBox="0 0 24 24">
                  <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Search Bar + Navigation */}
      <div style={styles.stickySearchWrapper} ref={svcSearchRef}>
        <div style={styles.searchContainer}>
          <div style={styles.searchIconWrapper}>
            <svg style={styles.searchIcon} viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </div>
          <input
            type="text"
            style={styles.searchInput}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              setSearchOrigin(rect)
              setShowSearchOverlay(true)
            }}
            onBlur={(e) => {
              e.target.style.background = 'rgba(255, 255, 255, 0.3)'
              e.target.style.borderColor = 'rgba(255, 255, 255, 0.3)'
            }}
          />
          {!searchQuery && (
            <div style={styles.placeholderContainer}>
              <div style={styles.placeholderAnimated}>
                {searchPlaceholders.map((placeholder, index) => (
                  <div
                    key={index}
                    style={{
                      ...styles.placeholderText,
                      opacity: index === searchPlaceholderIndex ? 1 : 0,
                      transform: index === searchPlaceholderIndex ? 'translateY(0)' : 'translateY(-10px)'
                    }}
                  >
                    {placeholder}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Navigation Bar */}
        <div style={styles.navigationBar} className="hide-scrollbar" ref={svcNavRef}>
          <svg
            style={styles.homeIcon}
            viewBox="0 0 24 24"
            onClick={onBack}
            onMouseEnter={(e) => {
              e.currentTarget.style.stroke = '#ffffff'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.stroke = '#999999'
            }}
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>

          <div style={styles.navTabsContainer} ref={navContainerRef}>
            {navigationTabs.map((tab) => (
              <div
                key={tab}
                ref={(el) => { tabRefs.current[tab] = el }}
                style={{
                  ...styles.navTab,
                  ...(activeTab === tab ? styles.navTabActive : {})
                }}
                onClick={() => setActiveTab(tab)}
                onMouseEnter={(e) => {
                  if (activeTab !== tab) {
                    e.currentTarget.style.color = '#cccccc'
                  }
                }}
                onMouseLeave={(e) => {
                  if (activeTab !== tab) {
                    e.currentTarget.style.color = '#999999'
                  }
                }}
              >
                {tab}
              </div>
            ))}
            {/* Sliding Indicator */}
            <div style={{
              ...styles.navIndicator,
              left: indicatorStyle.left,
              width: indicatorStyle.width
            }} />
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div style={styles.filtersSection}>
        <div style={styles.filtersRow} className="hide-scrollbar">
          <button
            style={{
              ...styles.filterButton,
              ...(selectedFilter === 'Filters' ? styles.filterButtonActive : {})
            }}
            onClick={() => setShowFilterModal(true)}
          >
            <span>≡</span> Filters
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(selectedFilter === 'Under 5 km' ? styles.filterButtonActive : {})
            }}
            onClick={() => setSelectedFilter(prev => prev === 'Under 5 km' ? '' : 'Under 5 km')}
          >
            Under 5 km
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(selectedFilter === 'Rating' ? styles.filterButtonActive : {})
            }}
            onClick={() => setSelectedFilter(prev => prev === 'Rating' ? '' : 'Rating')}
          >
            Rating 4.0+
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(selectedFilter === 'Price Low' ? styles.filterButtonActive : {})
            }}
            onClick={() => setSelectedFilter(prev => prev === 'Price Low' ? '' : 'Price Low')}
          >
            Price: Low→High
          </button>
          <button
            style={{
              ...styles.filterButton,
              ...(selectedFilter === 'Price High' ? styles.filterButtonActive : {})
            }}
            onClick={() => setSelectedFilter(prev => prev === 'Price High' ? '' : 'Price High')}
          >
            Price: High→Low
          </button>
          {(activeTab === 'Hostel' || activeTab === 'Flat') && (
            <button
              style={{
                ...styles.filterButton,
                ...(selectedFilter === 'Newest' ? styles.filterButtonActive : {})
              }}
              onClick={() => setSelectedFilter(prev => prev === 'Newest' ? '' : 'Newest')}
            >
              Newest
            </button>
          )}
          {activeTab === 'Maid' && (
            <button
              style={{
                ...styles.filterButton,
                ...(selectedFilter === 'Experienced' ? styles.filterButtonActive : {})
              }}
              onClick={() => setSelectedFilter(prev => prev === 'Experienced' ? '' : 'Experienced')}
            >
              5+ yrs exp
            </button>
          )}
          {activeTab === 'Tiffin' && (
            <button
              style={{
                ...styles.filterButton,
                ...(selectedFilter === 'Veg' ? styles.filterButtonActive : {})
              }}
              onClick={() => setSelectedFilter(prev => prev === 'Veg' ? '' : 'Veg')}
            >
              🟢 Veg Only
            </button>
          )}
        </div>
      </div>

      {/* Section Heading — line | TITLE | line */}
      <div style={{
        padding: '0 16px',
        marginBottom: '16px',
        marginTop: '8px',
        textAlign: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '12px'
      }}>
        <div style={{
          flex: 1,
          height: '1px',
          background: 'linear-gradient(to left, rgba(192, 192, 192, 0.8) 0%, rgba(192, 192, 192, 0.6) 15%, rgba(192, 192, 192, 0.4) 40%, rgba(192, 192, 192, 0.2) 70%, transparent 100%)',
          opacity: 1,
          alignSelf: 'center',
          minWidth: 0
        }}></div>
        <div style={{
          fontSize: '14px',
          fontWeight: '900',
          background: 'linear-gradient(135deg, #a8a8a8 0%, #e8e8e8 25%, #ffffff 50%, #e8e8e8 75%, #a8a8a8 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
          letterSpacing: '2px',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
          position: 'relative',
          lineHeight: '1',
          display: 'flex',
          alignItems: 'center'
        }}>
          {activeTab === 'Maid' ? 'MAID SERVICES' :
           activeTab === 'Tiffin' ? 'TIFFIN SERVICES' :
           activeTab === 'Chef' ? 'CHEF SERVICES' :
           activeTab === 'Flat' ? 'FLAT LISTINGS' :
           'HOSTEL LISTINGS'}
        </div>
        <div style={{
          flex: 1,
          height: '1px',
          background: 'linear-gradient(to right, rgba(192, 192, 192, 0.8) 0%, rgba(192, 192, 192, 0.6) 15%, rgba(192, 192, 192, 0.4) 40%, rgba(192, 192, 192, 0.2) 70%, transparent 100%)',
          opacity: 1,
          alignSelf: 'center',
          minWidth: 0
        }}></div>
      </div>

      {/* Service Cards */}
      <div style={styles.hostelsContent}>
        {showSkeleton ? (
          <SkeletonCards type={activeTab} count={4} />
        ) : (() => {
          // Apply filters to listings
          const getPrice = (item) => item.rent || item.price || 0
          const getExp = (item) => item.experience || 0
          
          const applyFilter = (list) => {
            let filtered = [...list]
            // Sort filters
            if (selectedFilter === 'Price Low' || selectedSortBy === 'price-low') {
              filtered.sort((a, b) => getPrice(a) - getPrice(b))
            } else if (selectedFilter === 'Price High' || selectedSortBy === 'price-high') {
              filtered.sort((a, b) => getPrice(b) - getPrice(a))
            }
            // Rating filter (quick button or modal)
            if (selectedFilter === 'Rating' || filterRating) {
              const minRating = filterRating === '4.5' ? 4.5 : filterRating === '3.5' ? 3.5 : 4.0
              filtered = filtered.filter(item => (item.rating || 0) >= minRating)
            }
            // Maid-specific filters
            if (activeTab === 'Maid') {
              if (selectedFilter === 'Experienced' || filterExperience) {
                const minExp = filterExperience === '0-5' ? 0 : filterExperience === '5-10' ? 5 : filterExperience === '10+' ? 10 : 5
                const maxExp = filterExperience === '0-5' ? 5 : filterExperience === '5-10' ? 10 : 999
                if (filterExperience) {
                  filtered = filtered.filter(m => getExp(m) >= minExp && getExp(m) <= maxExp)
                } else {
                  filtered = filtered.filter(m => getExp(m) >= 5)
                }
              }
              if (filterSkills.length > 0) {
                filtered = filtered.filter(m => {
                  const mSkills = (m.skills || []).map(s => s.toLowerCase())
                  return filterSkills.some(fs => mSkills.includes(fs.toLowerCase()))
                })
              }
            }
            // Tiffin-specific filters
            if (activeTab === 'Tiffin') {
              if (selectedFilter === 'Veg' || filterMealType === 'Vegetarian') {
                filtered = filtered.filter(t => (t.foodType || t.type || '').toLowerCase().includes('veg'))
              } else if (filterMealType === 'Non-Vegetarian') {
                filtered = filtered.filter(t => (t.foodType || t.type || '').toLowerCase().includes('non'))
              }
              if (filterCuisine.length > 0) {
                filtered = filtered.filter(t => {
                  const tCuisine = (t.cuisine || []).map(c => c.toLowerCase())
                  return filterCuisine.some(fc => tCuisine.includes(fc.toLowerCase()))
                })
              }
            }
            // Chef-specific filters  
            if (activeTab === 'Chef') {
              if (filterCuisine.length > 0) {
                filtered = filtered.filter(c => {
                  const cSpecs = [...(c.specialties || []), c.specialization || ''].map(s => s.toLowerCase())
                  return filterCuisine.some(fc => cSpecs.some(s => s.includes(fc.toLowerCase())))
                })
              }
              if (filterAvailability) {
                filtered = filtered.filter(c => {
                  const avail = (c.availability || '').toLowerCase()
                  if (filterAvailability === 'Daily') return avail.includes('daily') || avail.includes('full')
                  if (filterAvailability === 'Events Only') return avail.includes('event')
                  return true
                })
              }
            }
            // Hostel-specific filters
            if (activeTab === 'Hostel') {
              if (filterHostelType) {
                filtered = filtered.filter(h => {
                  const hType = (h.type || h.gender || '').toLowerCase()
                  if (filterHostelType === 'Boys') return hType.includes('boy') || hType.includes('male')
                  if (filterHostelType === 'Girls') return hType.includes('girl') || hType.includes('female')
                  if (filterHostelType === 'Co-ed') return hType.includes('co') || hType.includes('mixed')
                  return true
                })
              }
              if (filterAmenities.length > 0) {
                filtered = filtered.filter(h => {
                  const hAmen = (h.amenities || []).map(a => a.toLowerCase())
                  return filterAmenities.every(fa => hAmen.some(a => a.includes(fa.toLowerCase())))
                })
              }
            }
            // Flat-specific (amenities)
            if (activeTab === 'Flat' && filterAmenities.length > 0) {
              filtered = filtered.filter(f => {
                const fAmen = (f.amenities || []).map(a => a.toLowerCase())
                return filterAmenities.every(fa => fAmen.some(a => a.includes(fa.toLowerCase())))
              })
            }
            // Sort by rating if selected
            if (selectedSortBy === 'rating') {
              filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0))
            }
            return filtered
          }

          if (activeTab === 'Maid') {
            return applyFilter(maids).map((maid, index) => (
              <MaidCard
                key={maid._id || maid.id}
                item={maid}
                onClick={() => { setSelectedItem(maid); setSelectedItemType('maid'); }}
                onBookmark={(item) => toggleBookmark('maids', item)}
                initialSaved={isItemSaved('maids', maid._id || maid.id)}
                style={{ animationDelay: `${index * 0.1}s` }}
              />
            ))
          } else if (activeTab === 'Tiffin') {
            return applyFilter(tiffins).map((tiffin, index) => (
              <TiffinCard
                key={tiffin._id || tiffin.id}
                item={tiffin}
                onClick={() => { setSelectedItem(tiffin); setSelectedItemType('tiffin'); }}
                onBookmark={(item) => toggleBookmark('tiffins', item)}
                initialSaved={isItemSaved('tiffins', tiffin._id || tiffin.id)}
                style={{ animationDelay: `${index * 0.1}s` }}
              />
            ))
          } else if (activeTab === 'Chef') {
            return applyFilter(chefs).map((chef, index) => (
              <ChefCard
                key={chef._id || chef.id}
                item={chef}
                onClick={() => { setSelectedItem(chef); setSelectedItemType('chef'); }}
                onBookmark={(item) => toggleBookmark('chefs', item)}
                initialSaved={isItemSaved('chefs', chef._id || chef.id)}
                style={{ animationDelay: `${index * 0.1}s` }}
              />
            ))
          } else if (activeTab === 'Flat') {
            return applyFilter(flats).map((flat, index) => (
              <FlatCard
                key={flat._id || flat.id}
                item={flat}
                onClick={() => { setSelectedItem(flat); setSelectedItemType('flat'); }}
                onBookmark={(item) => toggleBookmark('flats', item)}
                initialSaved={isItemSaved('flats', flat._id || flat.id)}
                style={{ animationDelay: `${index * 0.1}s` }}
              />
            ))
          } else {
            return applyFilter(hostels).map((hostel, index) => (
              <HostelCard
                key={hostel._id || hostel.id}
                item={hostel}
                onClick={() => { setSelectedItem(hostel); setSelectedItemType('hostel'); }}
                onBookmark={(item) => toggleBookmark('hostels', item)}
                initialSaved={isItemSaved('hostels', hostel._id || hostel.id)}
                style={{ animationDelay: `${index * 0.1}s` }}
              />
            ))
          }
        })()}
      </div>

      {/* Shared Search Overlay */}
      <SearchOverlay
        isOpen={showSearchOverlay}
        onClose={() => {
          setShowSearchOverlay(false)
          setSearchQuery('')
        }}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onItemClick={(item, category) => {
          setShowSearchOverlay(false)
          setSearchQuery('')
          setSelectedItem(item)
          // Map backend plural category to the singular state type used cleanly in Services
          const typeMap = {
            'hostels': 'hostel',
            'maids': 'maid',
            'chefs': 'chef',
            'tiffins': 'tiffin',
            'flats': 'flat'
          }
          setSelectedItemType(typeMap[category] || category)
        }}
        placeholders={searchPlaceholders}
        originBounds={searchOrigin}
        themeColor={currentColor.active}
        initialTab={{ 'Maid': 1, 'Chef': 2, 'Hostel': 3, 'Flat': 4, 'Tiffin': 5 }[activeTab] || 0}
      >
        {(overlayTab) => {
          const q = searchQuery.toLowerCase()
          const showMaids = overlayTab === 'All' || overlayTab === 'Maids'
          const showTiffins = overlayTab === 'All' || overlayTab === 'Tiffin'
          const showChefs = overlayTab === 'All' || overlayTab === 'Chefs'
          const showFlats = overlayTab === 'All' || overlayTab === 'Flats'
          const showHostels = overlayTab === 'All' || overlayTab === 'Hostels'

          const filteredMaids = showMaids ? maids.filter(m => m.name.toLowerCase().includes(q) || m.location.toLowerCase().includes(q) || m.skills.some(s => s.toLowerCase().includes(q))) : []
          const filteredTiffins = showTiffins ? tiffins.filter(t => t.name.toLowerCase().includes(q) || t.location.toLowerCase().includes(q) || t.cuisine.some(c => c.toLowerCase().includes(q))) : []
          const filteredChefs = showChefs ? chefs.filter(c => c.name.toLowerCase().includes(q) || c.location.toLowerCase().includes(q) || c.specialization.toLowerCase().includes(q) || c.specialties.some(s => s.toLowerCase().includes(q))) : []
          const filteredFlats = showFlats ? flats.filter(f => f.name.toLowerCase().includes(q) || f.location.toLowerCase().includes(q) || f.bhk.toLowerCase().includes(q) || f.amenities.some(a => a.toLowerCase().includes(q))) : []
          const filteredHostels = showHostels ? hostels.filter(h => h.name.toLowerCase().includes(q) || h.location.toLowerCase().includes(q)) : []

          const totalResults = filteredMaids.length + filteredTiffins.length + filteredChefs.length + filteredFlats.length + filteredHostels.length

          if (totalResults === 0) {
            return (
              <div style={{ color: '#999999', textAlign: 'center', marginTop: '40px', fontSize: '15px' }}>
                <div style={{ fontSize: '32px', marginBottom: '16px' }}>😕</div>
                No results found for "{searchQuery}"
              </div>
            )
          }

          return (
            <>
              {filteredHostels.length > 0 && (
                <>
                  <div style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    color: '#666',
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    marginBottom: '12px',
                    marginTop: '0',
                    fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <span style={{flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)'}}></span>
                    HOSTELS
                    <span style={{flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)'}}></span>
                  </div>
                  {filteredHostels.map(hostel => (
                    <HostelCard
                      key={`h-${hostel.id}`}
                      item={hostel}
                      compact={true}
                      onClick={() => { setShowSearchOverlay(false); setSearchQuery(''); setSelectedItem(hostel); setSelectedItemType('hostel'); }}
                      onBookmark={(item) => toggleBookmark('hostels', item)}
                      initialSaved={isItemSaved('hostels', hostel.id)}
                    />
                  ))}
                </>
              )}
              
              {filteredMaids.length > 0 && (
                <>
                  <div style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    color: '#666',
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    marginBottom: '12px',
                    marginTop: filteredHostels.length > 0 ? '20px' : '0',
                    fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <span style={{flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)'}}></span>
                    MAIDS
                    <span style={{flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)'}}></span>
                  </div>
                  {filteredMaids.map(maid => (
                    <MaidCard
                      key={`m-${maid.id}`}
                      item={maid}
                      compact={true}
                      onClick={() => { setShowSearchOverlay(false); setSearchQuery(''); setSelectedItem(maid); setSelectedItemType('maid'); }}
                      onBookmark={(item) => toggleBookmark('maids', item)}
                      initialSaved={isItemSaved('maids', maid.id)}
                    />
                  ))}
                </>
              )}
              
              {filteredChefs.length > 0 && (
                <>
                  <div style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    color: '#666',
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    marginBottom: '12px',
                    marginTop: (filteredHostels.length > 0 || filteredMaids.length > 0) ? '20px' : '0',
                    fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <span style={{flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)'}}></span>
                    CHEFS
                    <span style={{flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)'}}></span>
                  </div>
                  {filteredChefs.map(chef => (
                    <ChefCard
                      key={`c-${chef.id}`}
                      item={chef}
                      compact={true}
                      onClick={() => { setShowSearchOverlay(false); setSearchQuery(''); setSelectedItem(chef); setSelectedItemType('chef'); }}
                      onBookmark={(item) => toggleBookmark('chefs', item)}
                      initialSaved={isItemSaved('chefs', chef.id)}
                    />
                  ))}
                </>
              )}
              
              {filteredTiffins.length > 0 && (
                <>
                  <div style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    color: '#666',
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    marginBottom: '12px',
                    marginTop: (filteredHostels.length > 0 || filteredMaids.length > 0 || filteredChefs.length > 0) ? '20px' : '0',
                    fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <span style={{flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)'}}></span>
                    TIFFINS
                    <span style={{flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)'}}></span>
                  </div>
                  {filteredTiffins.map(tiffin => (
                    <TiffinCard
                      key={`t-${tiffin.id}`}
                      item={tiffin}
                      compact={true}
                      onClick={() => { setShowSearchOverlay(false); setSearchQuery(''); setSelectedItem(tiffin); setSelectedItemType('tiffin'); }}
                      onBookmark={(item) => toggleBookmark('tiffins', item)}
                      initialSaved={isItemSaved('tiffins', tiffin.id)}
                    />
                  ))}
                </>
              )}
              
              {filteredFlats.length > 0 && (
                <>
                  <div style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    color: '#666',
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    marginBottom: '12px',
                    marginTop: (filteredHostels.length > 0 || filteredMaids.length > 0 || filteredChefs.length > 0 || filteredTiffins.length > 0) ? '20px' : '0',
                    fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}>
                    <span style={{flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)'}}></span>
                    FLATS
                    <span style={{flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)'}}></span>
                  </div>
                  {filteredFlats.map(flat => (
                    <FlatCard
                      key={`f-${flat.id}`}
                      item={flat}
                      compact={true}
                      onClick={() => { setShowSearchOverlay(false); setSearchQuery(''); setSelectedItem(flat); setSelectedItemType('flat'); }}
                      onBookmark={(item) => toggleBookmark('flats', item)}
                      initialSaved={isItemSaved('flats', flat.id)}
                    />
                  ))}
                </>
              )}
            </>
          )
        }}
      </SearchOverlay>

      {/* Location Modal */}
      <LocationModal
        isOpen={showLocationModal}
        onClose={() => setShowLocationModal(false)}
        onSelectLocation={(loc) => setSelectedLocation(loc)}
        accentColor={currentColor.active}
      />

      {/* Filter Modal */}
      {showFilterModal && (
        <>
          <div
            style={styles.modalOverlay}
            onClick={handleCloseFilterModal}
          />
          <div style={styles.modalContainer}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                <span style={{
                  color: '#ffffff',
                }}>
                  Filter {activeTab}s
                </span>
              </h2>
              <button
                style={styles.closeButton}
                onClick={handleCloseFilterModal}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'
                }}
              >
                <svg style={styles.closeIcon} viewBox="0 0 24 24">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div style={styles.modalBody}>
              <div style={styles.sidebar} className="hide-scrollbar">
                <div
                  style={{
                    ...styles.sidebarItem,
                    ...(selectedTab === 'Sort by' ? styles.sidebarItemActive : {})
                  }}
                  onClick={() => setSelectedTab('Sort by')}
                >
                  Sort by
                </div>
                {activeTab === 'Maid' && (
                  <>
                    <div
                      style={{
                        ...styles.sidebarItem,
                        ...(selectedTab === 'Experience' ? styles.sidebarItemActive : {})
                      }}
                      onClick={() => setSelectedTab('Experience')}
                    >
                      Experience
                    </div>
                    <div
                      style={{
                        ...styles.sidebarItem,
                        ...(selectedTab === 'Skills' ? styles.sidebarItemActive : {})
                      }}
                      onClick={() => setSelectedTab('Skills')}
                    >
                      Skills
                    </div>
                  </>
                )}
                {activeTab === 'Chef' && (
                  <>
                    <div
                      style={{
                        ...styles.sidebarItem,
                        ...(selectedTab === 'Cuisine' ? styles.sidebarItemActive : {})
                      }}
                      onClick={() => setSelectedTab('Cuisine')}
                    >
                      Cuisine
                    </div>
                    <div
                      style={{
                        ...styles.sidebarItem,
                        ...(selectedTab === 'Availability' ? styles.sidebarItemActive : {})
                      }}
                      onClick={() => setSelectedTab('Availability')}
                    >
                      Availability
                    </div>
                  </>
                )}
                {activeTab === 'Tiffin' && (
                  <>
                    <div
                      style={{
                        ...styles.sidebarItem,
                        ...(selectedTab === 'Meal Type' ? styles.sidebarItemActive : {})
                      }}
                      onClick={() => setSelectedTab('Meal Type')}
                    >
                      Meal Type
                    </div>
                    <div
                      style={{
                        ...styles.sidebarItem,
                        ...(selectedTab === 'Cuisine' ? styles.sidebarItemActive : {})
                      }}
                      onClick={() => setSelectedTab('Cuisine')}
                    >
                      Cuisine
                    </div>
                  </>
                )}
                {activeTab === 'Hostel' && (
                  <>
                    <div
                      style={{
                        ...styles.sidebarItem,
                        ...(selectedTab === 'Type' ? styles.sidebarItemActive : {})
                      }}
                      onClick={() => setSelectedTab('Type')}
                    >
                      Type
                    </div>
                    <div
                      style={{
                        ...styles.sidebarItem,
                        ...(selectedTab === 'Amenities' ? styles.sidebarItemActive : {})
                      }}
                      onClick={() => setSelectedTab('Amenities')}
                    >
                      Amenities
                    </div>
                  </>
                )}
                <div
                  style={{
                    ...styles.sidebarItem,
                    ...(selectedTab === 'Rating' ? styles.sidebarItemActive : {})
                  }}
                  onClick={() => setSelectedTab('Rating')}
                >
                  Rating
                </div>
              </div>

              <div style={styles.contentArea} className="hide-scrollbar">
                {selectedTab === 'Sort by' && (
                  <>
                    <div
                      style={styles.radioOption}
                      onClick={() => setSelectedSortBy('price-low')}
                    >
                      <div style={{
                        ...styles.radioCircle,
                        ...(selectedSortBy === 'price-low' ? styles.radioCircleActive : {})
                      }}>
                        <div style={{
                          ...styles.radioInner,
                          ...(selectedSortBy === 'price-low' ? styles.radioInnerActive : {})
                        }} />
                      </div>
                      <span style={styles.radioLabel}>Price: Low to High</span>
                    </div>

                    <div
                      style={styles.radioOption}
                      onClick={() => setSelectedSortBy('price-high')}
                    >
                      <div style={{
                        ...styles.radioCircle,
                        ...(selectedSortBy === 'price-high' ? styles.radioCircleActive : {})
                      }}>
                        <div style={{
                          ...styles.radioInner,
                          ...(selectedSortBy === 'price-high' ? styles.radioInnerActive : {})
                        }} />
                      </div>
                      <span style={styles.radioLabel}>Price: High to Low</span>
                    </div>

                    <div
                      style={styles.radioOption}
                      onClick={() => setSelectedSortBy('rating')}
                    >
                      <div style={{
                        ...styles.radioCircle,
                        ...(selectedSortBy === 'rating' ? styles.radioCircleActive : {})
                      }}>
                        <div style={{
                          ...styles.radioInner,
                          ...(selectedSortBy === 'rating' ? styles.radioInnerActive : {})
                        }} />
                      </div>
                      <span style={styles.radioLabel}>Rating: High to Low</span>
                    </div>

                    <div
                      style={styles.radioOption}
                      onClick={() => setSelectedSortBy('distance')}
                    >
                      <div style={{
                        ...styles.radioCircle,
                        ...(selectedSortBy === 'distance' ? styles.radioCircleActive : {})
                      }}>
                        <div style={{
                          ...styles.radioInner,
                          ...(selectedSortBy === 'distance' ? styles.radioInnerActive : {})
                        }} />
                      </div>
                      <span style={styles.radioLabel}>Distance: Near to Far</span>
                    </div>
                  </>
                )}

                {selectedTab === 'Experience' && (
                  <>
                    <div style={{ color: '#999999', fontSize: '14px', marginBottom: '12px' }}>
                      Filter by experience level
                    </div>
                    {['0-5', '5-10', '10+'].map(val => (
                      <div key={val} style={styles.radioOption} onClick={() => setFilterExperience(prev => prev === val ? '' : val)}>
                        <div style={{...styles.radioCircle, ...(filterExperience === val ? styles.radioCircleActive : {})}}>
                          <div style={{...styles.radioInner, ...(filterExperience === val ? styles.radioInnerActive : {})}} />
                        </div>
                        <span style={styles.radioLabel}>{val === '10+' ? '10+ years' : `${val} years`}</span>
                      </div>
                    ))}
                  </>
                )}

                {selectedTab === 'Skills' && (
                  <>
                    <div style={{ color: '#999999', fontSize: '14px', marginBottom: '12px' }}>
                      Select required skills
                    </div>
                    {['Cooking', 'Cleaning', 'Baby Care', 'Laundry'].map(skill => (
                      <div key={skill} style={styles.radioOption} onClick={() => setFilterSkills(prev => prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill])}>
                        <div style={{...styles.radioCircle, ...(filterSkills.includes(skill) ? styles.radioCircleActive : {})}}>
                          <div style={{...styles.radioInner, ...(filterSkills.includes(skill) ? styles.radioInnerActive : {})}} />
                        </div>
                        <span style={styles.radioLabel}>{skill}</span>
                      </div>
                    ))}
                  </>
                )}

                {selectedTab === 'Cuisine' && (
                  <>
                    <div style={{ color: '#999999', fontSize: '14px', marginBottom: '12px' }}>
                      Select cuisine type
                    </div>
                    {['North Indian', 'South Indian', 'Chinese', 'Continental'].map(c => (
                      <div key={c} style={styles.radioOption} onClick={() => setFilterCuisine(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])}>
                        <div style={{...styles.radioCircle, ...(filterCuisine.includes(c) ? styles.radioCircleActive : {})}}>
                          <div style={{...styles.radioInner, ...(filterCuisine.includes(c) ? styles.radioInnerActive : {})}} />
                        </div>
                        <span style={styles.radioLabel}>{c}</span>
                      </div>
                    ))}
                  </>
                )}

                {selectedTab === 'Availability' && (
                  <>
                    <div style={{ color: '#999999', fontSize: '14px', marginBottom: '12px' }}>
                      Chef availability
                    </div>
                    {['Daily', 'Events Only', 'Both'].map(val => (
                      <div key={val} style={styles.radioOption} onClick={() => setFilterAvailability(prev => prev === val ? '' : val)}>
                        <div style={{...styles.radioCircle, ...(filterAvailability === val ? styles.radioCircleActive : {})}}>
                          <div style={{...styles.radioInner, ...(filterAvailability === val ? styles.radioInnerActive : {})}} />
                        </div>
                        <span style={styles.radioLabel}>{val}</span>
                      </div>
                    ))}
                  </>
                )}

                {selectedTab === 'Meal Type' && (
                  <>
                    <div style={{ color: '#999999', fontSize: '14px', marginBottom: '12px' }}>
                      Select meal preferences
                    </div>
                    {['Vegetarian', 'Non-Vegetarian', 'Both'].map(val => (
                      <div key={val} style={styles.radioOption} onClick={() => setFilterMealType(prev => prev === val ? '' : val)}>
                        <div style={{...styles.radioCircle, ...(filterMealType === val ? styles.radioCircleActive : {})}}>
                          <div style={{...styles.radioInner, ...(filterMealType === val ? styles.radioInnerActive : {})}} />
                        </div>
                        <span style={styles.radioLabel}>{val}</span>
                      </div>
                    ))}
                  </>
                )}

                {selectedTab === 'Type' && (
                  <>
                    <div style={{ color: '#999999', fontSize: '14px', marginBottom: '12px' }}>
                      Hostel type
                    </div>
                    {['Boys', 'Girls', 'Co-ed'].map(val => (
                      <div key={val} style={styles.radioOption} onClick={() => setFilterHostelType(prev => prev === val ? '' : val)}>
                        <div style={{...styles.radioCircle, ...(filterHostelType === val ? styles.radioCircleActive : {})}}>
                          <div style={{...styles.radioInner, ...(filterHostelType === val ? styles.radioInnerActive : {})}} />
                        </div>
                        <span style={styles.radioLabel}>{val}</span>
                      </div>
                    ))}
                  </>
                )}

                {selectedTab === 'Amenities' && (
                  <>
                    <div style={{ color: '#999999', fontSize: '14px', marginBottom: '12px' }}>
                      Select amenities
                    </div>
                    {['WiFi', 'AC Rooms', 'Laundry', 'Meals Included'].map(a => (
                      <div key={a} style={styles.radioOption} onClick={() => setFilterAmenities(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a])}>
                        <div style={{...styles.radioCircle, ...(filterAmenities.includes(a) ? styles.radioCircleActive : {})}}>
                          <div style={{...styles.radioInner, ...(filterAmenities.includes(a) ? styles.radioInnerActive : {})}} />
                        </div>
                        <span style={styles.radioLabel}>{a}</span>
                      </div>
                    ))}
                  </>
                )}

                {selectedTab === 'Rating' && (
                  <>
                    <div style={{ color: '#999999', fontSize: '14px', marginBottom: '12px' }}>
                      Minimum rating
                    </div>
                    {[{ val: '4.5', label: '4.5+ ⭐' }, { val: '4.0', label: '4.0+ ⭐' }, { val: '3.5', label: '3.5+ ⭐' }].map(({ val, label }) => (
                      <div key={val} style={styles.radioOption} onClick={() => setFilterRating(prev => prev === val ? '' : val)}>
                        <div style={{...styles.radioCircle, ...(filterRating === val ? styles.radioCircleActive : {})}}>
                          <div style={{...styles.radioInner, ...(filterRating === val ? styles.radioInnerActive : {})}} />
                        </div>
                        <span style={styles.radioLabel}>{label}</span>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>

            <div style={styles.modalFooter}>
              <button
                style={styles.clearButton}
                onClick={handleClearAll}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent'
                }}
              >
                Clear all
              </button>
              <button
                style={styles.applyButton}
                onClick={handleApplyFilters}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#f0f0f0'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#ffffff'
                }}
              >
                Apply
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default Services
