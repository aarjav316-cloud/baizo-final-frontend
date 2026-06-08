import React, { useState, useEffect, useLayoutEffect, useRef, Suspense } from 'react'
import Profile from './Profile'
import Services from './Services'
import Saved from './Saved'
import HostelDetail from './HostelDetail'
import TiffinDetail from './TiffinDetail'
import MaidDetail from './MaidDetail'
import ChefDetail from './ChefDetail'
import FlatDetail from './FlatDetail'
import LocationModal from '../components/LocationModal'
import SearchOverlay from '../components/SearchOverlay'
import { HostelCard, MaidCard, ChefCard, TiffinCard, FlatCard } from '../components/ServiceCards'
import { fetchDashboardListings, fetchSavedItemsAPI, saveItemAPI, removeSavedItemAPI } from '../services/api'
import ChatPage from './ChatPage'

const SearchPlaceholderCarousel = React.memo(({ placeholders, styles }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % placeholders.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [placeholders.length]);

  return (
    <div style={styles.placeholderAnimated}>
      {placeholders.map((text, index) => (
        <span
          key={index}
          style={{
            ...styles.placeholderText,
            transform: `translateY(${(index - currentIndex) * 100}%)`,
            opacity: index === currentIndex ? 1 : 0
          }}
        >
          Search for '{text}'
        </span>
      ))}
    </div>
  );
});

const OfferBannerCarousel = React.memo(({ banners, styles }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners.length]);

  return (
    <div style={styles.offerContainer}>
      {banners.map((banner, index) => {
        let position = 'hidden';
        if (index === currentIndex) {
          position = 'active';
        } else if (index === (currentIndex - 1 + banners.length) % banners.length) {
          position = 'prev';
        } else if (index === (currentIndex + 1) % banners.length) {
          position = 'next';
        }
        return (
          <div
            key={index}
            style={{
              ...styles.offerBanner,
              transform: position === 'active' ? 'translateX(0)' :
                position === 'prev' ? 'translateX(-120%)' :
                position === 'next' ? 'translateX(120%)' :
                  'translateX(120%)',
              zIndex: position === 'active' ? 1 : 0,
              opacity: position === 'active' ? 1 : 0,
              transition: 'transform 0.6s ease-in-out, opacity 0.6s ease-in-out'
            }}
          >
            <img
              src={`/bannerofoffer/${banner}`}
              alt={`Offer ${index + 1}`}
              style={styles.offerImage}
              loading="eager"
              decoding="async"
            />
          </div>
        );
      })}
    </div>
  );
});

const Dashboard = ({ onLogout, isGuest = false, onGuestProfileClick }) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [showLocationModal, setShowLocationModal] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState(() => {
    const saved = localStorage.getItem('selectedLocation')
    return saved ? JSON.parse(saved) : { name: 'Ram Rahim Colony', area: 'Rau, Indore' }
  })
  const [showProfile, setShowProfile] = useState(() => {
    const saved = localStorage.getItem('showProfile')
    return saved === 'true'
  })
  const [showServices, setShowServices] = useState(() => {
    const saved = localStorage.getItem('showServices')
    return saved === 'true'
  })
  const [showSaved, setShowSaved] = useState(() => {
    const saved = localStorage.getItem('showSaved')
    return saved === 'true'
  })
  const [selectedServiceTab, setSelectedServiceTab] = useState(() => {
    const saved = localStorage.getItem('selectedServiceTab')
    return saved || 'Hostel'
  })
  const [selectedItem, setSelectedItem] = useState(() => {
    const saved = localStorage.getItem('selectedItem')
    return saved ? JSON.parse(saved) : null
  })
  
  // Chat integration state
  const [showChat, setShowChat] = useState(false)
  const [chatProvider, setChatProvider] = useState(null)
  const [chatProviderType, setChatProviderType] = useState(null)

  // Save navigation state to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('showProfile', showProfile)
    localStorage.setItem('showServices', showServices)
    localStorage.setItem('showSaved', showSaved)
    localStorage.setItem('selectedServiceTab', selectedServiceTab)
    if (selectedItem) {
      localStorage.setItem('selectedItem', JSON.stringify(selectedItem))
    } else {
      localStorage.removeItem('selectedItem')
    }
  }, [showProfile, showServices, showSaved, selectedServiceTab, selectedItem])
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [imageRect, setImageRect] = useState(null)
  const [showSearchOverlay, setShowSearchOverlay] = useState(false)
  const [searchOrigin, setSearchOrigin] = useState(null)
  const [isClosingSearch, setIsClosingSearch] = useState(false)
  const headerRef = useRef(null)
  const searchWrapperRef = useRef(null)
  const lastSpotlightScroll = useRef(null)
  const [activeSpotlightIndex, setActiveSpotlightIndex] = useState(0)
  const [savedAddresses, setSavedAddresses] = useState([])
  const [savedItems, setSavedItems] = useState([])
  const [clickedHeart, setClickedHeart] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [liveListings, setLiveListings] = useState(null)

  const offerBanners = ['hostel.webp', 'tiffin.webp', 'maid.webp', 'chefs.webp']
  const searchPlaceholders = ['Maid', 'Tiffin', 'Hostel', 'Flats']

  // Fetch live data from backend
  useEffect(() => {
    let cancelled = false
    async function loadListings() {
      try {
        const data = await fetchDashboardListings()
        if (!cancelled && data) {
          setLiveListings(data)
        }
      } catch (e) {
        console.error('Failed to load listings:', e)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    loadListings()
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    // Reset scroll position to top when dashboard mounts
    window.scrollTo(0, 0)
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [])

  useEffect(() => {
    const savedItem = localStorage.getItem('selectedItem')
    const savedCategory = localStorage.getItem('selectedCategory')
    if (savedItem && savedCategory) {
      setSelectedItem(JSON.parse(savedItem))
      setSelectedCategory(savedCategory)
    }
    // Load saved addresses from localStorage
    const storedAddresses = localStorage.getItem('savedAddresses')
    if (storedAddresses) {
      setSavedAddresses(JSON.parse(storedAddresses))
    }
    // Load saved items from localStorage synchronously for instant UI
    const storedSavedItems = localStorage.getItem('savedItems')
    if (storedSavedItems) {
      setSavedItems(JSON.parse(storedSavedItems))
    }
    
    // Fetch truth from database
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

  useLayoutEffect(() => {
    if (isLoading || showServices || showProfile || showSaved || selectedItem) return;
    // Initialize scroll position to perfect middle set.
    // 336 is exactly card width (320) + gap (16).
    const scrollContainer = document.querySelector('.spotlight-scroll')
    if (scrollContainer) {
      if (lastSpotlightScroll.current !== null) {
        scrollContainer.scrollLeft = lastSpotlightScroll.current;
      } else {
        const hostels = (liveListings?.hostels && liveListings.hostels.length > 0) ? liveListings.hostels : []
        const currentLength = hostels.length > 0 ? Math.min(hostels.length, 6) : 4;
        const setWidth = currentLength * 336 
        // Start from the left edge of the middle set (showing first card fully)
        scrollContainer.scrollLeft = setWidth - (window.innerWidth / 2 - 160)
      }
    }
  }, [isLoading, showServices, showProfile, showSaved, selectedItem, liveListings])
  useEffect(() => {
    let lastScrolled = false
    const handleScroll = () => {
      if (document.body.style.position === 'fixed') return
      const scrolled = window.scrollY > 20
      if (scrolled === lastScrolled) return
      lastScrolled = scrolled
      const bg = scrolled ? 'rgba(255, 255, 255, 0.05)' : 'transparent'
      const filter = scrolled ? 'blur(20px)' : 'none'
      const shadow = scrolled ? '0 2px 16px rgba(0,0,0,0.1)' : 'none'
      if (headerRef.current) {
        headerRef.current.style.background = bg
        headerRef.current.style.backdropFilter = filter
        headerRef.current.style.WebkitBackdropFilter = filter
        headerRef.current.style.boxShadow = shadow
      }
      if (searchWrapperRef.current) {
        searchWrapperRef.current.style.background = bg
        searchWrapperRef.current.style.backdropFilter = filter
        searchWrapperRef.current.style.WebkitBackdropFilter = filter
        searchWrapperRef.current.style.boxShadow = shadow
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])
  useEffect(() => {
    // Disable background scroll when modal is open
    if (showLocationModal) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'auto'
    }
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [showLocationModal])
  const handleCardClick = (item, category, event) => {
    const imageElement = event.currentTarget.querySelector('[data-card-image]')
    if (imageElement) {
      const rect = imageElement.getBoundingClientRect()
      setImageRect(rect)
    }
    setSelectedItem(item)
    setSelectedCategory(category)
    localStorage.setItem('selectedItem', JSON.stringify(item))
    localStorage.setItem('selectedCategory', category)
  }
  const toggleBookmark = (item, category, event) => {
    if (event) event.stopPropagation()
    const itemId = item._id || item.id
    
    // Trigger heart animation
    setClickedHeart(itemId)
    setTimeout(() => setClickedHeart(null), 400)
    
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
  const isItemSaved = (itemId) => {
    return savedItems.includes(itemId)
  }
  const mainCategories = [
    { id: 'hostels', label: 'Hostels', icon: '/graphics darboard/hostel.webp', gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
    { id: 'tiffin', label: 'Tiffin', icon: '/graphics darboard/tiffin.webp', gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
    { id: 'maids', label: 'Maids', icon: '/graphics darboard/maid.webp', gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
    { id: 'flats', label: 'Flats', icon: '/graphics darboard/flat.webp', gradient: 'linear-gradient(135deg, #ff9a44 0%, #fc6076 100%)' }
  ]
  const spotlightItems = (() => {
    const hostels = (liveListings?.hostels && liveListings.hostels.length > 0) ? liveListings.hostels : []
    if (hostels.length > 0) {
      return hostels.slice(0, 6).map(h => ({
        id: h._id || h.id,
        name: h.name,
        image: h.featuredImage || (h.images && h.images.length > 0 ? h.images[0] : ''),
        badge: 'Hostel',
        category: 'hostels',
        location: h.location,
        rent: h.rent,
        gender: h.gender
      }))
    }
    return [
      { id: 1, name: 'Premium Services', image: 'https://picsum.photos/seed/spot1/400/300', badge: 'New', category: 'hostels' },
      { id: 2, name: 'Home Food', image: 'https://picsum.photos/seed/spot2/400/300', badge: 'New', category: 'tiffin' },
      { id: 3, name: 'Comfortable Flats', image: 'https://picsum.photos/seed/spot3/400/300', badge: 'New', category: 'flats' },
      { id: 4, name: 'Trusted Help', image: 'https://picsum.photos/seed/spot4/400/300', badge: 'New', category: 'maids' }
    ]
  })()
  const dashHostels = (liveListings?.hostels && liveListings.hostels.length > 0) ? liveListings.hostels : []
  const dashMaids = (liveListings?.maids && liveListings.maids.length > 0) ? liveListings.maids : []
  const dashTiffins = (liveListings?.tiffins && liveListings.tiffins.length > 0) ? liveListings.tiffins : []
  const dashFlats = (liveListings?.flats && liveListings.flats.length > 0) ? liveListings.flats : []
  const dashChefs = (liveListings?.chefs && liveListings.chefs.length > 0) ? liveListings.chefs : []
  const infiniteSpotlightItems = [...spotlightItems, ...spotlightItems, ...spotlightItems]
  const handleSpotlightScroll = (e) => {
    const container = e.target
    const scrollLeft = container.scrollLeft
    if (lastSpotlightScroll) {
      lastSpotlightScroll.current = scrollLeft
    }
    const cardWidth = 336 // 320px + 16px gap
    const setWidth = spotlightItems.length * cardWidth // exactly 1344px
    // Get position within current set (ignoring the window padding by doing modulus over purely card widths)
    // To handle padding, we just let center logic naturally find it based on native offset
    const centerX = (scrollLeft % setWidth) + (container.clientWidth / 2) - 160
    const cardIndex = Math.round(centerX / cardWidth)
    // Normalize to 0-3 range
    let activeIndex = ((cardIndex % spotlightItems.length) + spotlightItems.length) % spotlightItems.length
    if (activeIndex !== activeSpotlightIndex) {
      setActiveSpotlightIndex(activeIndex)
    }
    // Debounced seamless infinite loop jump.
    // Execute only when user swipe finishes (idle for 100ms) to prevent interrupting momentum.
    if (container.dataset.scrollTimeout) {
      clearTimeout(parseInt(container.dataset.scrollTimeout))
    }
    container.dataset.scrollTimeout = setTimeout(() => {
      // If we've scrolled into the 3rd set (right edge)
      if (container.scrollLeft > setWidth * 2 - cardWidth) {
        container.style.scrollSnapType = 'none'
        container.scrollLeft -= setWidth // Shift exactly one set back perfectly matching snap grid
        setTimeout(() => { container.style.scrollSnapType = 'x mandatory' }, 50)
      }
      // If we've scrolled into the 1st set (left edge)
      else if (container.scrollLeft < setWidth - cardWidth) {
        container.style.scrollSnapType = 'none'
        container.scrollLeft += setWidth // Shift exactly one set forward
        setTimeout(() => { container.style.scrollSnapType = 'x mandatory' }, 50)
      }
    }, 100).toString()
  }
  if (showProfile) {
    const userData = JSON.parse(localStorage.getItem('user') || '{}')
    const userPhone = userData.phone ? `+91 ${userData.phone}` : '+91 9238868090'
    
    return <Profile onBack={() => {
      setShowProfile(false)
      localStorage.setItem('showProfile', 'false')
    }} onLogout={onLogout} phoneNumber={userPhone} />
  }
  if (showServices) {
    return <Services initialTab={selectedServiceTab} onBack={() => {
      setShowServices(false)
      localStorage.setItem('showServices', 'false')
    }} />
  }
  if (showSaved) {
    return <Saved onBack={() => {
      setShowSaved(false)
      localStorage.setItem('showSaved', 'false')
    }} />
  }
  if (showChat) {
    return <ChatPage 
      onBack={() => {
        setShowChat(false)
        setChatProvider(null)
        setChatProviderType(null)
      }}
      provider={chatProvider}
      providerType={chatProviderType}
    />
  }

  if (selectedItem) {
    const handleCloseDetail = () => {
      setSelectedItem(null)
      setSelectedCategory(null)
      localStorage.removeItem('selectedItem')
      localStorage.removeItem('selectedCategory')
      setImageRect(null)
    }

    const handleOpenChat = (provider, type) => {
      setChatProvider(provider)
      setChatProviderType(type)
      setShowChat(true)
    }

    if (selectedCategory === 'hostels') {
      return <HostelDetail item={selectedItem} onBack={handleCloseDetail} onChatNow={() => handleOpenChat(selectedItem, 'hostel')} />
    }
    if (selectedCategory === 'tiffin') {
      return <TiffinDetail item={selectedItem} onBack={handleCloseDetail} onChatNow={() => handleOpenChat(selectedItem, 'tiffin')} />
    }
    if (selectedCategory === 'maids') {
      return <MaidDetail item={selectedItem} onBack={handleCloseDetail} onChatNow={() => handleOpenChat(selectedItem, 'maid')} />
    }
    if (selectedCategory === 'chefs') {
      return <ChefDetail item={selectedItem} onBack={handleCloseDetail} onChatNow={() => handleOpenChat(selectedItem, 'chef')} />
    }
    if (selectedCategory === 'flats') {
      return <FlatDetail item={selectedItem} onBack={handleCloseDetail} onChatNow={() => handleOpenChat(selectedItem, 'flat')} />
    }
    
    // Fallback if category doesn't match perfectly, though it shouldn't happen.
    return <HostelDetail item={selectedItem} onBack={handleCloseDetail} onChatNow={() => handleOpenChat(selectedItem, 'hostel')} />
  }
  // Keyframes moved to index.css for performance
  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1a1a1a 0%, #292929 50%, #1a1a1a 100%)',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      paddingTop: '0',
      marginTop: '0',
      paddingBottom: '0',
      marginBottom: '0',
      scrollBehavior: 'smooth',
      WebkitOverflowScrolling: 'touch'
    },
    header: {
      padding: '16px 16px 8px',
      background: 'transparent',
      position: 'relative',
      zIndex: 1,
      marginTop: '0',
      boxShadow: 'none',
      transition: 'background 0.3s ease, box-shadow 0.3s ease'
    },
    stickySearchWrapper: {
      position: 'sticky',
      top: 0,
      zIndex: 100,
      padding: '8px 16px 12px',
      background: 'transparent',
      boxShadow: 'none',
      transition: 'background 0.3s ease, box-shadow 0.3s ease'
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
    content: {
      flex: 1,
      paddingBottom: '0',
      marginTop: '-140px',
      willChange: 'auto'
    },
    heroBanner: {
      margin: '-140px 0 24px 0',
      borderRadius: '0 0 24px 24px',
      overflow: 'hidden',
      position: 'relative',
      height: 'calc(50vh + 140px)',
      minHeight: '600px',
      backgroundImage: 'url(/banner.webp)',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderTop: 'none',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
      paddingTop: '140px'
    },
    heroContent: {
      position: 'relative',
      zIndex: 2,
      textAlign: 'center',
      padding: '0 20px 24px'
    },
    heroTitle: {
      fontSize: '28px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '6px',
      textShadow: '2px 2px 8px rgba(0,0,0,0.3)'
    },
    heroSubtitle: {
      fontSize: '11px',
      fontWeight: '400',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '12px',
      opacity: 0.9,
      letterSpacing: '1.5px',
      textTransform: 'uppercase'
    },
    watchButton: {
      padding: '6px 16px',
      background: 'linear-gradient(135deg, rgba(95, 77, 238, 0.25) 0%, rgba(33, 150, 243, 0.25) 50%, rgba(255, 193, 7, 0.25) 100%)',
      backdropFilter: 'blur(20px) saturate(180%)',
      WebkitBackdropFilter: 'blur(20px) saturate(180%)',
      border: '1px solid rgba(255, 255, 255, 0.4)',
      borderRadius: '16px',
      fontSize: '12px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      transition: 'all 0.3s ease',
      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3), 0 0 30px rgba(95, 77, 238, 0.3), 0 0 40px rgba(33, 150, 243, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
      textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)'
    },
    categoriesGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '12px',
      padding: '0 16px',
      marginBottom: '16px'
    },
    categoryCard: {
      background: 'linear-gradient(135deg, rgba(95, 77, 238, 0.15) 0%, rgba(33, 150, 243, 0.15) 50%, rgba(255, 193, 7, 0.15) 100%)',
      borderRadius: '16px',
      padding: '8px',
      cursor: 'pointer',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      justifyContent: 'flex-start',
      gap: '0',
      border: '1px solid rgba(255, 255, 255, 0.15)',
      boxShadow: '0 4px 16px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
      minHeight: '120px',
      position: 'relative',
      overflow: 'hidden',
      transform: 'translate3d(0, 0, 0)',
      WebkitMaskImage: '-webkit-radial-gradient(white, black)',
      backfaceVisibility: 'hidden',
      WebkitBackfaceVisibility: 'hidden',
      willChange: 'auto'
    },
    categoryIconWrapper: {
      position: 'absolute',
      bottom: '-10px',
      right: '-10px',
      width: '100px',
      height: '100px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      opacity: 1,
      pointerEvents: 'none'
    },
    categoryIcon: {
      width: '100%',
      height: '100%',
      objectFit: 'contain'
    },
    categoryLabel: {
      fontSize: '32px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'SaintRegus', 'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      position: 'relative',
      zIndex: 1,
      textAlign: 'left',
      letterSpacing: '0.5px',
      opacity: 0.3
    },
    spotlightSection: {
      marginTop: '48px',
      background: 'transparent'
    },
    sectionHeader: {
      padding: '0 16px',
      marginBottom: '16px',
      textAlign: 'center',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '12px'
    },
    sectionTitle: {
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
    },
    sectionLine: {
      flex: 1,
      height: '1px',
      background: 'linear-gradient(to left, rgba(192, 192, 192, 0.8) 0%, rgba(192, 192, 192, 0.6) 15%, rgba(192, 192, 192, 0.4) 40%, rgba(192, 192, 192, 0.2) 70%, transparent 100%)',
      opacity: 1,
      alignSelf: 'center',
      minWidth: 0
    },
    sectionLineRight: {
      flex: 1,
      height: '1px',
      background: 'linear-gradient(to right, rgba(192, 192, 192, 0.8) 0%, rgba(192, 192, 192, 0.6) 15%, rgba(192, 192, 192, 0.4) 40%, rgba(192, 192, 192, 0.2) 70%, transparent 100%)',
      opacity: 1,
      alignSelf: 'center',
      minWidth: 0
    },
    spotlightScroll: {
      display: 'flex',
      gap: '16px',
      overflowX: 'auto',
      overflowY: 'hidden',
      padding: '0 calc(50vw - 160px) 16px',
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      WebkitOverflowScrolling: 'touch',
      scrollSnapType: 'x mandatory',
      scrollBehavior: 'auto'
    },
    spotlightCard: {
      minWidth: '320px',
      width: '320px',
      borderRadius: '20px',
      overflow: 'hidden',
      position: 'relative',
      cursor: 'pointer',
      transition: 'transform 0.3s ease-out, opacity 0.3s ease-out',
      flexShrink: 0,
      background: 'rgba(40, 40, 40, 0.95)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15), 0 2px 8px rgba(0, 0, 0, 0.1)',
      scrollSnapAlign: 'center',
      transformOrigin: 'center center',
      willChange: 'auto'
    },
    spotlightImageContainer: {
      width: '100%',
      height: '280px',
      position: 'relative',
      overflow: 'hidden'
    },
    spotlightImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    },
    spotlightBadge: {
      position: 'absolute',
      top: '12px',
      right: '12px',
      background: 'rgba(255, 59, 48, 0.9)',

      border: '1px solid rgba(255, 255, 255, 0.2)',
      color: '#ffffff',
      padding: '6px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: '600',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      boxShadow: '0 4px 12px rgba(255, 59, 48, 0.4)'
    },
    spotlightBadgeNew: {
      position: 'absolute',
      top: '16px',
      right: '16px',
      background: '#dc2626',
      borderRadius: '8px',
      padding: '6px 12px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    badgeIcon: {
      fontSize: '14px'
    },
    badgeText: {
      fontSize: '11px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      letterSpacing: '0.5px'
    },
    spotlightInfo: {
      padding: '20px',
      background: 'rgba(20, 20, 20, 0.9)',

      borderBottomLeftRadius: '20px',
      borderBottomRightRadius: '20px'
    },
    spotlightDate: {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '8px',
      fontWeight: '400'
    },
    spotlightEventTitle: {
      fontSize: '18px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      lineHeight: '1.4',
      marginBottom: '8px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    spotlightLocation: {
      fontSize: '14px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    bookmarkButton: {
      position: 'absolute',
      bottom: '20px',
      right: '20px',
      width: '40px',
      height: '40px',
      background: 'transparent',
      border: 'none',
      cursor: 'pointer',
      padding: 0
    },
    bookmarkIcon: {
      width: '24px',
      height: '24px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    spotlightDots: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: '16px',
      paddingBottom: '16px',
      position: 'relative',
      height: '20px',
      width: '100%',
      maxWidth: '100vw'
    },
    dotWrapper: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    dot: {
      width: '4px',
      height: '4px',
      borderRadius: '50%',
      background: '#3a3a3a',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      opacity: 0.4,
      transform: 'scale(1)'
    },
    dotNear: {
      width: '6px',
      height: '6px',
      background: '#666666',
      opacity: 0.6,
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      transform: 'scale(1)'
    },
    dotActive: {
      background: '#ffffff',
      width: '8px',
      height: '8px',
      opacity: 1,
      boxShadow: 'none',
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      transform: 'scale(1)'
    },
    dotFar: {
      width: '5px',
      height: '5px',
      background: '#666666',
      opacity: 0.5,
      transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
      transform: 'scale(1)'
    },
    offersSection: {
      marginTop: '48px',
      background: 'transparent',
      paddingBottom: '0'
    },
    offerContainer: {
      position: 'relative',
      width: '100%',
      minHeight: '200px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      padding: '0 12px',
      boxSizing: 'border-box',
      marginTop: '0',
      overflow: 'hidden'
    },
    offerBanner: {
      position: 'absolute',
      width: 'calc(100% - 24px)',
      maxWidth: '100%',
      transition: 'all 0.6s ease-in-out',
      top: '0',
      borderRadius: '16px',
      overflow: 'hidden'
    },
    offerImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      display: 'block',
      margin: '0',
      padding: '0'
    },
    heritageSection: {
      marginTop: '16px',
      padding: '0',
      background: 'linear-gradient(180deg, rgba(26, 26, 26, 0) 0%, rgba(13, 51, 107, 0.03) 4%, rgba(13, 51, 107, 0.08) 7%, rgba(13, 51, 107, 0.15) 10%, rgba(13, 51, 107, 0.25) 13%, rgba(13, 51, 107, 0.38) 16%, rgba(13, 51, 107, 0.52) 19%, rgba(13, 51, 107, 0.65) 22%, rgba(13, 51, 107, 0.75) 25%, rgba(13, 51, 107, 0.82) 28%, rgba(13, 51, 107, 0.88) 32%, rgba(13, 51, 107, 0.92) 36%, rgba(13, 51, 107, 0.95) 40%, rgba(13, 51, 107, 0.95) 60%, rgba(13, 51, 107, 0.92) 64%, rgba(13, 51, 107, 0.88) 68%, rgba(13, 51, 107, 0.82) 72%, rgba(13, 51, 107, 0.75) 75%, rgba(13, 51, 107, 0.65) 78%, rgba(13, 51, 107, 0.52) 81%, rgba(13, 51, 107, 0.38) 84%, rgba(13, 51, 107, 0.25) 87%, rgba(13, 51, 107, 0.15) 90%, rgba(13, 51, 107, 0.08) 93%, rgba(13, 51, 107, 0.03) 96%, rgba(26, 26, 26, 0) 100%)',
      position: 'relative'
    },
    heritageHeader: {
      padding: '0 20px',
      marginBottom: '24px',
      position: 'relative'
    },
    heritageTiffinGraphic: {
      position: 'absolute',
      right: '10px',
      top: '50%',
      transform: 'translateY(-50%)',
      width: '100px',
      height: '100px',
      objectFit: 'contain',
      opacity: 1,
      pointerEvents: 'none'
    },
    heritageTitle: {
      fontSize: '36px',
      fontWeight: '700',
      background: 'linear-gradient(135deg, #a8a8a8 0%, #e8e8e8 25%, #ffffff 50%, #e8e8e8 75%, #a8a8a8 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      lineHeight: '1.2',
      margin: '0',
      maxWidth: 'calc(100% - 110px)',
      wordWrap: 'break-word',
      whiteSpace: 'normal'
    },
    heritageScrollContainer: {
      position: 'relative',
      width: '100%',
      overflow: 'visible'
    },
    heritageScroll: {
      display: 'flex',
      gap: '16px',
      overflowX: 'auto',
      overflowY: 'visible',
      padding: '0 calc(50vw - 45%)',
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      WebkitOverflowScrolling: 'touch',
      scrollSnapType: 'x mandatory'
    },
    heritageCard: {
      minWidth: '90%',
      maxWidth: '90%',
      background: 'transparent',
      borderRadius: '20px',
      overflow: 'hidden',
      position: 'relative',
      scrollSnapAlign: 'center',
      flexShrink: 0,
      border: 'none',
      boxShadow: 'none'
    },
    heritageCardWrapper: {
      background: 'rgba(20, 20, 20, 0.85)',

      borderRadius: '20px',
      overflow: 'hidden'
    },
    heritageImagePlaceholder: {
      width: '100%',
      height: '400px',
      background: 'linear-gradient(180deg, transparent 0%, transparent 70%, rgba(20, 20, 20, 0.3) 85%, rgba(20, 20, 20, 0.6) 95%, rgba(20, 20, 20, 0.85) 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      border: 'none',
      borderBottom: 'none'
    },
    heritageCardInfo: {
      padding: '20px',
      background: 'transparent',
      borderBottomLeftRadius: '20px',
      borderBottomRightRadius: '20px'
    },
    heritageCardBadge: {
      fontSize: '12px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '8px',
      textTransform: 'uppercase',
      letterSpacing: '0.5px'
    },
    heritageCardTitle: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '4px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    heritageCardLocation: {
      fontSize: '14px',
      color: '#cccccc',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '8px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    heritageCardPrice: {
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      fontWeight: '600'
    },
    heritageBookmark: {
      position: 'absolute',
      top: '20px',
      right: '20px',
      width: '40px',
      height: '40px',
      background: 'rgba(0, 0, 0, 0.4)',

      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      padding: 0,
      transition: 'all 0.2s ease'
    },
    moviesSection: {
      marginTop: '-32px',
      padding: '0 16px',
      background: 'transparent'
    },
    moviesGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '16px',
      marginBottom: '16px'
    },
    movieCard: {
      background: 'rgba(30, 30, 30, 0.6)',

      borderRadius: '16px',
      overflow: 'hidden',
      position: 'relative',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    movieImagePlaceholder: {
      width: '100%',
      height: '240px',
      background: 'linear-gradient(135deg, rgba(100, 100, 100, 0.3) 0%, rgba(60, 60, 60, 0.3) 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    movieInfo: {
      padding: '8px 12px 10px'
    },
    movieTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '2px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    movieMeta: {
      fontSize: '13px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    movieBookmark: {
      position: 'absolute',
      top: '10px',
      right: '10px',
      width: '30px',
      height: '30px',
      background: 'rgba(0, 0, 0, 0.45)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      border: '1px solid rgba(255, 255, 255, 0.15)',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      padding: 0,
      transition: 'all 0.2s ease'
    },
    moviesPagination: {
      textAlign: 'center',
      fontSize: '14px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginTop: '16px',
      marginBottom: '24px'
    },
    familyFeastsSection: {
      marginTop: '32px',
      background: 'transparent'
    },
    familyFeastsScroll: {
      display: 'flex',
      gap: '16px',
      overflowX: 'auto',
      overflowY: 'hidden',
      padding: '0 16px 16px',
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      WebkitOverflowScrolling: 'touch'
    },
    familyFeastCard: {
      minWidth: '85%',
      maxWidth: '85%',
      background: 'rgba(30, 30, 30, 0.6)',

      borderRadius: '16px',
      overflow: 'hidden',
      position: 'relative',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      flexShrink: 0,
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    familyFeastImagePlaceholder: {
      width: '100%',
      height: '280px',
      background: 'linear-gradient(135deg, rgba(150, 100, 80, 0.3) 0%, rgba(100, 70, 50, 0.3) 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    familyFeastOffer: {
      position: 'absolute',
      top: '255px',
      left: '0',
      right: '0',
      background: 'linear-gradient(90deg, #FF6B9D 0%, #C44569 50%, #8B2E5A 100%)',
      padding: '6px 16px',
      fontSize: '13px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    offerIcon: {
      fontSize: '16px'
    },
    familyFeastInfo: {
      padding: '16px',
      paddingTop: '20px'
    },
    familyFeastTitle: {
      fontSize: '20px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '12px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    familyFeastDetails: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px'
    },
    familyFeastRating: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    ratingBadge: {
      background: '#00a000',
      color: '#ffffff',
      padding: '4px 10px',
      borderRadius: '6px',
      fontSize: '13px',
      fontWeight: '600',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    familyFeastCuisine: {
      fontSize: '14px',
      color: '#cccccc',
      fontWeight: '500',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    familyFeastDistance: {
      fontSize: '14px',
      color: '#999999',
      fontWeight: '500',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    familyFeastBookmark: {
      position: 'absolute',
      top: '16px',
      right: '16px',
      width: '40px',
      height: '40px',
      background: 'rgba(0, 0, 0, 0.5)',

      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: '12px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      padding: 0,
      transition: 'all 0.2s ease'
    },
    familyFeastsPagination: {
      textAlign: 'center',
      fontSize: '14px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginTop: '16px',
      marginBottom: '24px'
    },
    spotlightOverlay: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 100%)',
      padding: '20px',
      color: '#ffffff'
    },
    spotlightTitle: {
      fontSize: '18px',
      fontWeight: '600',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    modal: {
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      background: 'rgba(26, 26, 26, 0.98)',
      borderTopLeftRadius: '24px',
      borderTopRightRadius: '24px',
      border: '1px solid rgba(255, 255, 255, 0.15)',
      maxHeight: '85vh',
      zIndex: 1000,
      animation: 'slideUp 0.3s ease',
      display: 'flex',
      flexDirection: 'column',
      boxShadow: '0 -8px 32px rgba(0, 0, 0, 0.5)'
    },
    modalClosing: {
      animation: 'slideDown 0.3s ease'
    },
    modalHeader: {
      padding: '16px 16px 12px',
      position: 'relative'
    },
    modalTitle: {
      fontSize: '18px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '12px'
    },
    closeButton: {
      position: 'absolute',
      top: '16px',
      right: '16px',
      width: '28px',
      height: '28px',
      borderRadius: '50%',
      background: 'rgba(255, 255, 255, 0.12)',

      border: '1px solid rgba(255, 255, 255, 0.2)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
    },
    closeIcon: {
      width: '14px',
      height: '14px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    locationSearchContainer: {
      position: 'relative',
      marginBottom: '12px'
    },
    locationSearchInput: {
      width: '100%',
      padding: '10px 12px 10px 38px',
      fontSize: '13px',
      border: '1px solid rgba(255, 255, 255, 0.15)',
      borderRadius: '10px',
      background: 'rgba(255, 255, 255, 0.08)',

      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      outline: 'none',
      transition: 'all 0.2s ease'
    },
    currentLocationButton: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '10px',
      padding: '12px 16px',
      background: 'rgba(255, 255, 255, 0.08)',

      border: '1px solid rgba(255, 255, 255, 0.15)',
      width: '100%',
      cursor: 'pointer',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      fontSize: '14px',
      fontWeight: '500',
      color: '#ffffff',
      transition: 'all 0.2s ease',
      borderRadius: '10px',
      marginBottom: '16px'
    },
    currentLocationContent: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    chevronIcon: {
      width: '16px',
      height: '16px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      transition: 'transform 0.2s ease'
    },
    chevronRotated: {
      transform: 'rotate(180deg)'
    },
    currentLocationButtonDisabled: {
      opacity: 0.6,
      cursor: 'not-allowed'
    },
    modalContent: {
      flex: 1,
      overflowY: 'auto',
      padding: '0 16px 16px',
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      minHeight: '400px'
    },
    addressCard: {
      display: 'flex',
      gap: '10px',
      padding: '12px',
      background: 'rgba(255, 255, 255, 0.08)',

      border: '1px solid rgba(255, 255, 255, 0.12)',
      borderRadius: '10px',
      marginBottom: '10px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      position: 'relative'
    },
    homeIcon: {
      width: '20px',
      height: '20px',
      fill: '#FFB800',
      flexShrink: 0
    },
    addressInfo: {
      flex: 1,
      minWidth: 0
    },
    addressType: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '4px'
    },
    addressText: {
      fontSize: '13px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      lineHeight: '1.4'
    },
    searchOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: '#1a1a1a',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      animation: 'fadeIn 0.3s ease-out'
    },
    searchOverlayClosing: {
      animation: 'fadeOut 0.2s ease-in'
    },
    searchOverlayHeader: {
      padding: '16px',
      background: '#1a1a1a',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      animation: 'slideDownFromSticky 0.3s ease-out'
    },
    searchOverlayInputWrapper: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    backButton: {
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
      padding: '16px',
      animation: 'contentFadeIn 0.4s ease-out 0.1s both'
    },
    emptyState: {
      textAlign: 'center',
      padding: '60px 20px',
      color: '#666666'
    },
    emptyStateIcon: {
      fontSize: '48px',
      marginBottom: '16px'
    },
    emptyStateText: {
      fontSize: '16px',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    searchResultItem: {
      padding: '16px',
      background: 'rgba(255, 255, 255, 0.05)',
      borderRadius: '12px',
      marginBottom: '12px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      border: '1px solid rgba(255, 255, 255, 0.1)'
    },
    searchResultName: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '4px'
    },
    searchResultDetails: {
      fontSize: '14px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    }
  }

  if (isLoading) {
    const shimmerAnimation = 'shimmer 2s infinite linear'
    const shimmerBg = 'linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 75%)'

    return (
      <div style={styles.container}>

        {/* Header Skeleton */}
        <div style={styles.header}>
          <div style={styles.topBar}>
            <div style={styles.locationSection}>
              <div style={{ width: '20px', height: '20px', borderRadius: '50%', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation }}></div>
              <div style={{ flex: 1 }}>
                <div style={{ width: '140px', height: '16px', borderRadius: '6px', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation, marginBottom: '6px' }}></div>
                <div style={{ width: '90px', height: '12px', borderRadius: '6px', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation }}></div>
              </div>
            </div>
            <div style={styles.headerIcons}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation }}></div>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation }}></div>
            </div>
          </div>
        </div>

        {/* Search Bar Skeleton */}
        <div style={styles.stickySearchWrapper}>
          <div style={styles.searchContainer}>
            <div style={{ width: '100%', height: '48px', borderRadius: '12px', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation }}></div>
          </div>
        </div>

        {/* Content Skeleton */}
        <div style={styles.content}>
          {/* Hero Banner Skeleton */}
          <div style={styles.heroBanner}>
            <div style={styles.heroContent}>
              <div style={{ width: '180px', height: '32px', borderRadius: '8px', background: 'rgba(255,255,255,0.15)', margin: '0 auto 8px', animation: 'pulse 1.5s ease-in-out infinite' }}></div>
              <div style={{ width: '140px', height: '14px', borderRadius: '6px', background: 'rgba(255,255,255,0.15)', margin: '0 auto 16px', animation: 'pulse 1.5s ease-in-out infinite' }}></div>
              <div style={{ width: '120px', height: '32px', borderRadius: '16px', background: 'rgba(255,255,255,0.2)', margin: '0 auto', animation: 'pulse 1.5s ease-in-out infinite' }}></div>
            </div>
          </div>

          {/* Categories Grid Skeleton */}
          <div style={styles.categoriesGrid}>
            {[1, 2, 3, 4].map(i => (
              <div key={i} style={{
                ...styles.categoryCard,
                background: shimmerBg,
                backgroundSize: '1000px 100%',
                animation: shimmerAnimation,
                minHeight: '120px'
              }}>
                <div style={{ width: '100px', height: '24px', borderRadius: '6px', background: 'rgba(255,255,255,0.1)' }}></div>
              </div>
            ))}
          </div>

          {/* Featured Services Skeleton */}
          <div style={styles.spotlightSection}>
            <div style={styles.sectionHeader}>
              <div style={styles.sectionLine}></div>
              <div style={{ width: '160px', height: '14px', borderRadius: '6px', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation }}></div>
              <div style={styles.sectionLineRight}></div>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '16px',
              overflow: 'hidden',
              width: '100%',
              padding: '10px 0'
            }}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{
                  minWidth: '320px',
                  width: '320px',
                  height: '380px',
                  borderRadius: '20px',
                  background: shimmerBg,
                  backgroundSize: '1000px 100%',
                  animation: shimmerAnimation,
                  flexShrink: 0,
                  opacity: i === 2 ? 1 : 0.5,
                  transform: i === 2 ? 'scale(1)' : 'scale(0.85)'
                }}></div>
              ))}
            </div>

            {/* Dots Skeleton */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '16px', paddingBottom: '16px' }}>
              {[1, 2, 3, 4].map(i => (
                <div key={i} style={{
                  width: i === 2 ? '8px' : '6px',
                  height: i === 2 ? '8px' : '6px',
                  borderRadius: '50%',
                  background: i === 2 ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.3)'
                }}></div>
              ))}
            </div>
          </div>

          {/* Tiffin Section Skeleton */}
          <div style={styles.heritageSection}>
            <div style={styles.heritageHeader}>
              <div style={{ width: '140px', height: '32px', borderRadius: '8px', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation, marginBottom: '8px' }}></div>
              <div style={{ width: '200px', height: '32px', borderRadius: '8px', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation }}></div>
            </div>
            <div style={{ display: 'flex', gap: '16px', padding: '0 calc(50vw - 45%)', overflow: 'hidden' }}>
              {[1, 2].map(i => (
                <div key={i} style={{
                  minWidth: '90%',
                  maxWidth: '90%',
                  height: '500px',
                  borderRadius: '20px',
                  background: shimmerBg,
                  backgroundSize: '1000px 100%',
                  animation: shimmerAnimation,
                  flexShrink: 0
                }}></div>
              ))}
            </div>
          </div>

          {/* Offers Section Skeleton */}
          <div style={styles.offersSection}>
            <div style={styles.sectionHeader}>
              <div style={styles.sectionLine}></div>
              <div style={{ width: '140px', height: '14px', borderRadius: '6px', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation }}></div>
              <div style={styles.sectionLineRight}></div>
            </div>
            <div style={{ padding: '0 20px', marginBottom: '24px' }}>
              <div style={{ width: '100%', height: '200px', borderRadius: '16px', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation }}></div>
            </div>
          </div>

          {/* Popular Hostels Grid Skeleton */}
          <div style={styles.moviesSection}>
            <div style={styles.sectionHeader}>
              <div style={styles.sectionLine}></div>
              <div style={{ width: '160px', height: '14px', borderRadius: '6px', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation }}></div>
              <div style={styles.sectionLineRight}></div>
            </div>
            <div style={styles.moviesGrid}>
              {[1, 2, 3, 4].map(i => (
                <div key={i} style={{
                  borderRadius: '16px',
                  overflow: 'hidden',
                  background: 'rgba(30, 30, 30, 0.6)',
                  border: '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <div style={{ width: '100%', height: '240px', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation }}></div>
                  <div style={{ padding: '12px' }}>
                    <div style={{ width: '80%', height: '16px', borderRadius: '6px', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation, marginBottom: '8px' }}></div>
                    <div style={{ width: '60%', height: '13px', borderRadius: '6px', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Maid Services Skeleton */}
          <div style={styles.familyFeastsSection}>
            <div style={styles.sectionHeader}>
              <div style={styles.sectionLine}></div>
              <div style={{ width: '140px', height: '14px', borderRadius: '6px', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation }}></div>
              <div style={styles.sectionLineRight}></div>
            </div>
            <div style={{ display: 'flex', gap: '16px', padding: '0 16px 16px', overflow: 'hidden' }}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{
                  minWidth: '85%',
                  maxWidth: '85%',
                  height: '400px',
                  borderRadius: '16px',
                  background: shimmerBg,
                  backgroundSize: '1000px 100%',
                  animation: shimmerAnimation,
                  flexShrink: 0
                }}></div>
              ))}
            </div>
          </div>

          {/* Bottom Banner Skeleton */}
          <div style={{ marginTop: '32px', padding: '0 16px', marginBottom: '24px' }}>
            <div style={{ width: '100%', height: '300px', borderRadius: '16px', background: shimmerBg, backgroundSize: '1000px 100%', animation: shimmerAnimation }}></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      { }
      <div ref={headerRef} style={styles.header}>
        <div style={styles.topBar}>
          <div style={styles.locationSection} onClick={() => setShowLocationModal(true)}>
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
              onClick={() => setShowSaved(true)}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'
                e.currentTarget.style.transform = 'scale(1.05)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'
                e.currentTarget.style.transform = 'scale(1)'
              }}
            >
              <svg style={styles.icon} viewBox="0 0 24 24">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
            </button>
            <button
              style={styles.iconButton}
              onClick={() => setShowChat(true)}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'
                e.currentTarget.style.transform = 'scale(1.05)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'
                e.currentTarget.style.transform = 'scale(1)'
              }}
            >
              <svg style={styles.icon} viewBox="0 0 24 24">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
            </button>
            <button
              style={styles.iconButton}
              onClick={() => {
                if (isGuest && onGuestProfileClick) {
                  onGuestProfileClick()
                } else {
                  setShowProfile(true)
                }
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'
                e.currentTarget.style.transform = 'scale(1.05)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'
                e.currentTarget.style.transform = 'scale(1)'
              }}
            >
              <svg style={styles.icon} viewBox="0 0 24 24">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      { }
      <div ref={searchWrapperRef} style={styles.stickySearchWrapper}>
        <div style={styles.searchContainer}>
          <div style={styles.searchIconWrapper}>
            <svg style={styles.searchIcon} viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={(e) => {
              e.target.blur() // Prevent mobile keyboard from jumping on the placeholder input
              const rect = e.currentTarget.getBoundingClientRect()
              setSearchOrigin(rect)
              setShowSearchOverlay(true)
            }}
            style={styles.searchInput}
            readOnly
          />
          {!searchQuery && (
            <div style={styles.placeholderContainer}>
              <SearchPlaceholderCarousel placeholders={searchPlaceholders} styles={styles} />
            </div>
          )}
        </div>
      </div>
      { }
      <div style={styles.content}>
        { }
        <div style={styles.heroBanner}>
          {/* Fish Animation */}
          <div style={{
            position: 'absolute',
            top: '250px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '280px',
            height: '280px',
            zIndex: 5,
            pointerEvents: 'none'
          }}>
            <dotlottie-wc
              src="https://lottie.host/108e835f-f4b9-4ef0-a79a-926523f5e8e5/LqCmWmVviy.lottie"
              style={{ width: '100%', height: '100%' }}
              autoplay
              loop
            ></dotlottie-wc>
          </div>
          <div style={styles.heroContent}>
            <div style={styles.heroTitle}>Baiso</div>
            <div style={styles.heroSubtitle}>YOUR PERFECT SERVICE</div>
            <button
              style={styles.watchButton}
              onClick={() => setShowServices(true)}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              Explore now
              <span style={{
                fontSize: '14px',
                fontWeight: '700',
                textShadow: '2px 0 3px rgba(0, 0, 0, 0.4)'
              }}>›</span>
            </button>
          </div>
        </div>
        { }
        <div style={styles.categoriesGrid}>
          {mainCategories.map((category) => (
            <div
              key={category.id}
              style={styles.categoryCard}
              onClick={() => {
                const tabMap = {
                  'hostels': 'Hostel',
                  'tiffin': 'Tiffin',
                  'maids': 'Maid',
                  'flats': 'Flat'
                };
                const tab = tabMap[category.id] || 'Hostel';
                setSelectedServiceTab(tab);
                localStorage.setItem('servicesActiveTab', tab);
                localStorage.setItem('selectedServiceTab', tab);
                setShowServices(true);
              }}
            >
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'radial-gradient(circle at 70% 50%, rgba(255, 255, 255, 0.08) 0%, transparent 60%)',
                pointerEvents: 'none'
              }}></div>
              <div style={styles.categoryLabel}>{category.label}</div>
              <div style={styles.categoryIconWrapper}>
                <img src={category.icon} alt={category.label} style={styles.categoryIcon} loading="eager" decoding="async" />
              </div>
            </div>
          ))}
        </div>
        { }
        <div style={styles.spotlightSection}>
          <div style={styles.sectionHeader}>
            <div style={styles.sectionLine}></div>
            <div style={styles.sectionTitle}>FEATURED SERVICES</div>
            <div style={styles.sectionLineRight}></div>
          </div>
          <div
            style={styles.spotlightScroll}
            className="spotlight-scroll"
            onScroll={handleSpotlightScroll}
          >
            {infiniteSpotlightItems.map((item, index) => {
              // Calculate which set we're in (0, 1, or 2)
              const setIndex = Math.floor(index / spotlightItems.length)
              const itemIndex = index % spotlightItems.length
              // Check if this card is active
              const isActive = itemIndex === activeSpotlightIndex
              // Calculate distance from active card
              let distance = Math.abs(itemIndex - activeSpotlightIndex)
              if (distance > spotlightItems.length / 2) {
                distance = spotlightItems.length - distance
              }
              const isNear = distance === 1
              // Determine if card is on left or right of active
              let isLeft = false
              let isRight = false
              if (isNear) {
                const diff = itemIndex - activeSpotlightIndex
                if (diff === 1 || diff === -(spotlightItems.length - 1)) {
                  isRight = true
                } else if (diff === -1 || diff === (spotlightItems.length - 1)) {
                  isLeft = true
                }
              }
              // Calculate 3D effect - same height, different scale and z-index
              let scale = 0.85
              let zIndex = 1
              let borderWidth = '2px'
              let borderOpacity = 0.5
              let cardOpacity = 0.6
              if (isActive) {
                scale = 1
                zIndex = 10
                borderWidth = '1px'
                borderOpacity = 0.2
                cardOpacity = 1
              } else if (isNear) {
                scale = 0.92
                // Left card should also come forward like right card
                zIndex = isLeft ? 8 : 5
                borderWidth = '1.5px'
                borderOpacity = 0.35
                cardOpacity = 0.75
              }
              return (
                <div
                  key={`${item.id}-${index}`}
                  className="spotlight-card"
                  style={{
                    ...styles.spotlightCard,
                    transform: `scale(${scale})`,
                    opacity: cardOpacity,
                    zIndex: zIndex,
                    border: `1px solid rgba(192, 192, 192, ${borderOpacity})`
                  }}
                  onClick={(e) => handleCardClick(item, item.category, e)}
                >
                  <div style={styles.spotlightImageContainer}>
                    <img
                      src={item.image}
                      alt={item.name}
                      style={styles.spotlightImage}
                      loading="eager"
                      decoding="async"
                      onError={(e) => {
                        e.target.style.display = 'none'
                        e.target.parentElement.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                      }}
                    />
                  </div>
                  <div style={styles.spotlightInfo}>
                    <div style={styles.spotlightDate}>{item.rent ? `₹${item.rent}/month` : item.badge || 'Featured'}</div>
                    <div style={styles.spotlightEventTitle}>
                      {item.name}
                    </div>
                    <div style={styles.spotlightLocation}>{item.location || 'View Details'}</div>
                  </div>
                </div>
              )
            })}
          </div>
          <div style={styles.spotlightDots}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              overflow: 'hidden',
              width: '80px',
              height: '24px'
            }}>
              { }
              <div style={{
                display: 'flex',
                gap: '8px',
                alignItems: 'center',
                transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                transform: `translateX(${-(activeSpotlightIndex) * 16}px)`,
                position: 'absolute',
                left: '50%',
                marginLeft: '-36px'
              }}>
                { }
                {Array.from({ length: spotlightItems.length + 4 }, (_, i) => i - 2).map((dotIndex) => {
                  const distance = Math.abs(dotIndex - activeSpotlightIndex)
                  // Size pyramid using scale instead of width change prevents layout jitter
                  let scale, bg, opacity
                  if (distance === 0) {
                    scale = 1; bg = '#ffffff'; opacity = 1
                  } else if (distance === 1) {
                    scale = 0.75; bg = '#888888'; opacity = 0.7
                  } else if (distance === 2) {
                    scale = 0.5; bg = '#555555'; opacity = 0.4
                  } else {
                    scale = 0.35; bg = '#333333'; opacity = 0
                  }
                  return (
                    <span
                      key={dotIndex}
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: bg,
                        opacity,
                        transform: `scale(${scale})`,
                        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        flexShrink: 0
                      }}
                    ></span>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
        { }
        <div style={styles.heritageSection}>
          <div style={styles.heritageHeader}>
            <h2 style={styles.heritageTitle}>Delicious</h2>
            <h2 style={styles.heritageTitle}>Hot tiffins</h2>
            <img
              src="/graphics darboard/tiffins-hot.webp"
              alt="Tiffin"
              style={styles.heritageTiffinGraphic}
            />
          </div>
          <div style={styles.heritageScrollContainer}>
            <div style={styles.heritageScroll}>
              {dashTiffins.length > 0 ? dashTiffins.map((tiffin, idx) => {
                const tiffinId = tiffin._id || tiffin.id || `tiffin-${idx}`
                const tiffinImage = tiffin.featuredImage || tiffin.image || ''
                return (
                  <div key={tiffinId} style={styles.heritageCard} onClick={(e) => handleCardClick(tiffin, 'tiffin', e)}>
                    <div style={styles.heritageCardWrapper}>
                      <div style={{
                        ...styles.heritageImagePlaceholder,
                        backgroundImage: tiffinImage ? `url(${tiffinImage})` : undefined,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                      }}>
                        {tiffinImage && <img data-card-image src={tiffinImage} alt={tiffin.name} style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0 }} onError={(e) => { e.target.style.display = 'none' }} />}
                      </div>
                      <div style={styles.heritageCardInfo}>
                        <div style={styles.heritageCardBadge}>{tiffin.foodType || 'Tiffin'} {tiffin.mealType ? `• ${tiffin.mealType}` : ''}</div>
                        <div style={styles.heritageCardTitle}>{tiffin.name}</div>
                        <div style={styles.heritageCardLocation}>{tiffin.location}</div>
                        <div style={styles.heritageCardPrice}>₹{tiffin.price}/month</div>
                      </div>
                    </div>
                    <button
                      style={{
                        ...styles.heritageBookmark,
                        background: isItemSaved(tiffinId)
                          ? 'linear-gradient(135deg, #00D4FF 0%, #0099FF 50%, #0066FF 100%)'
                          : 'rgba(0, 0, 0, 0.4)',
                        border: isItemSaved(tiffinId)
                          ? '1px solid rgba(0, 153, 255, 0.5)'
                          : '1px solid rgba(255, 255, 255, 0.2)',
                        boxShadow: isItemSaved(tiffinId)
                          ? '0 0 20px rgba(0, 153, 255, 0.6), 0 0 40px rgba(0, 153, 255, 0.4)'
                          : 'none'
                      }}
                      onClick={(e) => toggleBookmark(tiffin, 'tiffin', e)}
                    >
                      <svg style={styles.bookmarkIcon} viewBox="0 0 24 24">
                        <path
                          d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
                          fill={isItemSaved(tiffinId) ? '#ffffff' : 'none'}
                        />
                      </svg>
                    </button>
                  </div>
                )
              }) : (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: '#999', width: '100%' }}>
                  No tiffin services available yet
                </div>
              )}
            </div>
          </div>
        </div>
        { }
        <div style={styles.offersSection}>
          <div style={styles.sectionHeader}>
            <div style={styles.sectionLine}></div>
            <div style={styles.sectionTitle}>OFFERS FOR YOU</div>
            <div style={styles.sectionLineRight}></div>
          </div>
          <OfferBannerCarousel banners={offerBanners} styles={styles} />
        </div>
        { }
        <div style={styles.moviesSection}>
          <div style={styles.sectionHeader}>
            <div style={styles.sectionLine}></div>
            <div style={styles.sectionTitle}>POPULAR HOSTELS</div>
            <div style={styles.sectionLineRight}></div>
          </div>
          <div style={styles.moviesGrid}>
            {dashHostels.length > 0 ? dashHostels.slice(0, 4).map((hostel, idx) => {
              const hostelId = hostel._id || hostel.id || `hostel-${idx}`
              const hostelImage = hostel.featuredImage || (hostel.images && hostel.images.length > 0 ? hostel.images[0] : '')
              return (
                <div key={hostelId} style={styles.movieCard} onClick={(e) => handleCardClick(hostel, 'hostels', e)}>
                  <div style={{
                    ...styles.movieImagePlaceholder,
                    backgroundImage: hostelImage ? `url(${hostelImage})` : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}>
                    {hostelImage && <img data-card-image src={hostelImage} alt={hostel.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.style.display = 'none' }} />}
                  </div>
                  <div style={styles.movieInfo}>
                    <div style={styles.movieTitle}>{hostel.name}</div>
                    <div style={styles.movieMeta}>{hostel.gender || ''} | ₹{hostel.rent}/mo</div>
                  </div>
                  <button
                    style={styles.movieBookmark}
                    onClick={(e) => { e.stopPropagation(); toggleBookmark(hostel, 'hostels', e) }}
                  >
                    <svg
                      style={{ width: '16px', height: '16px', fill: 'none', stroke: '#ffffff', strokeWidth: '1.5', strokeLinecap: 'round', strokeLinejoin: 'round' }}
                      viewBox="0 0 24 24"
                      className={clickedHeart === hostelId ? 'heart-click' : ''}
                    >
                      <defs>
                        <linearGradient id={`hostelGrad${idx}`} x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" style={{ stopColor: '#7C6EF5', stopOpacity: 1 }} />
                          <stop offset="50%" style={{ stopColor: '#5F4DEE', stopOpacity: 1 }} />
                          <stop offset="100%" style={{ stopColor: '#4A3BC7', stopOpacity: 1 }} />
                        </linearGradient>
                      </defs>
                      <path
                        d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
                        fill={isItemSaved(hostelId) ? `url(#hostelGrad${idx})` : 'none'}
                        stroke={isItemSaved(hostelId) ? 'none' : '#ffffff'}
                        strokeWidth={isItemSaved(hostelId) ? '0' : '1.5'}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
              )
            }) : (
              <div style={{ gridColumn: '1 / -1', padding: '40px 20px', textAlign: 'center', color: '#999' }}>
                No hostels available yet
              </div>
            )}
          </div>
        </div>
        { }
        <div style={styles.familyFeastsSection}>
          <div style={styles.sectionHeader}>
            <div style={styles.sectionLine}></div>
            <div style={styles.sectionTitle}>CHEF SERVICES</div>
            <div style={styles.sectionLineRight}></div>
          </div>
          <div style={styles.familyFeastsScroll}>
            {dashChefs.length > 0 ? dashChefs.map((chef, idx) => {
              const chefId = chef._id || chef.id || `chef-${idx}`
              const chefImage = chef.image || ''
              return (
                <div key={chefId} style={styles.familyFeastCard} onClick={(e) => handleCardClick(chef, 'chefs', e)}>
                  <div style={{
                    ...styles.familyFeastImagePlaceholder,
                    backgroundImage: chefImage ? `url(${chefImage})` : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center'
                  }}>
                    {chefImage && <img data-card-image src={chefImage} alt={chef.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={(e) => { e.target.style.display = 'none' }} />}
                  </div>
                  <div style={styles.familyFeastOffer}>
                    <span style={styles.offerIcon}>👨‍🍳</span>
                    {chef.cuisine || 'Multi-cuisine'} • {chef.availability || 'Available'}
                  </div>
                  <div style={styles.familyFeastInfo}>
                    <div style={styles.familyFeastTitle}>{chef.name}</div>
                    <div style={styles.familyFeastDetails}>
                      <div style={styles.familyFeastRating}>
                        <span style={styles.ratingBadge}>{chef.experience || 0}yr ★</span>
                        <span style={styles.familyFeastCuisine}>{chef.cuisine || ''} • ₹{chef.price}/month</span>
                      </div>
                      <div style={styles.familyFeastDistance}>{chef.location}</div>
                    </div>
                  </div>
                  <button
                    style={{
                      ...styles.familyFeastBookmark,
                      background: isItemSaved(chefId)
                        ? 'linear-gradient(135deg, #FF6B9D 0%, #C44569 50%, #8B2E5A 100%)'
                        : 'rgba(0, 0, 0, 0.5)',
                      border: isItemSaved(chefId)
                        ? '1px solid rgba(255, 107, 157, 0.5)'
                        : '1px solid rgba(255, 255, 255, 0.2)',
                      boxShadow: isItemSaved(chefId)
                        ? '0 0 15px rgba(255, 107, 157, 0.5)'
                        : 'none'
                    }}
                    onClick={(e) => { e.stopPropagation(); toggleBookmark(chef, 'chefs', e) }}
                  >
                    <svg style={styles.bookmarkIcon} viewBox="0 0 24 24">
                      <path
                        d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"
                        fill={isItemSaved(chefId) ? '#ffffff' : 'none'}
                      />
                    </svg>
                  </button>
                </div>
              )
            }) : (
              <div style={{ padding: '40px 20px', textAlign: 'center', color: '#999', width: '100%' }}>
                No chef services available yet
              </div>
            )}
          </div>
        </div>
        { }
        <div style={{
          display: 'block',
          width: '100%',
          marginTop: '32px',
          marginBottom: '-10px',
          padding: '0',
          position: 'relative'
        }}>
          <img
            src="/bottom png.webp"
            alt="Bottom Banner"
            loading="eager"
            decoding="async"
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              marginBottom: '-10px',
              verticalAlign: 'bottom'
            }}
          />
          { }
          <div style={{
            position: 'absolute',
            top: 'calc(50% + 25px)',
            left: 0,
            right: 0,
            transform: 'translateY(-50%)',
            display: 'flex',
            overflowX: 'auto',
            overflowY: 'hidden',
            gap: '16px',
            padding: '0 calc(50vw - 170px)',
            scrollSnapType: 'x mandatory',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            WebkitOverflowScrolling: 'touch',
            touchAction: 'pan-x'
          }}
            className="hide-scrollbar">
            {(dashMaids.length > 0 ? dashMaids : []).map((maid, index) => {
              const maidId = maid._id || maid.id || `maid-${index}`
              const maidImage = maid.image || ''
              const maidItem = {
                ...maid,
                name: maid.name,
                type: maid.cookingType || 'Maid',
                price: `₹${maid.price}/month`,
                rating: `${maid.experience || 0}yr`,
                distance: maid.location,
                offer: maid.availability === 'both' ? 'Morning & Evening' : maid.availability || 'Available',
                featured: (maid.skills || []).join(', ') || 'Domestic Help',
                image: maidImage
              }
              return (
              <div key={maidId} style={{
                minWidth: '340px',
                maxWidth: '340px',
                background: '#ffffff',
                borderRadius: '16px',
                padding: '10px',
                boxShadow: '0 6px 24px rgba(0, 0, 0, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                scrollSnapAlign: 'center',
                flexShrink: 0,
                cursor: 'pointer'
              }} onClick={(e) => handleCardClick(maid, 'maids', e)}>
                { }
                <div style={{
                  display: 'flex',
                  gap: '10px',
                  alignItems: 'flex-start'
                }}>
                  { }
                  <div style={{
                    width: '70px',
                    height: '70px',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    flexShrink: 0,
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                  }}>
                    <img
                      src={maidItem.image}
                      alt={maidItem.name}
                      loading="eager"
                      decoding="async"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                      onError={(e) => {
                        e.target.style.display = 'none'
                      }}
                    />
                  </div>
                  { }
                  <div style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '4px',
                    minWidth: 0,
                    position: 'relative',
                    paddingRight: '32px'
                  }}>
                    <h3 style={{
                      fontSize: '14px',
                      fontWeight: '700',
                      color: '#1a1a1a',
                      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                      margin: 0,
                      lineHeight: '1.2',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical'
                    }}>
                      {maidItem.name}
                    </h3>
                    <button
                      style={{
                        position: 'absolute',
                        top: 0,
                        right: 0,
                        width: '28px',
                        height: '28px',
                        borderRadius: '8px',
                        background: isItemSaved(maidId)
                          ? 'linear-gradient(135deg, #667eea 0%, #1a1a1a 100%)'
                          : '#f5f5f5',
                        border: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                        transition: 'all 0.3s ease'
                      }}
                      onClick={(e) => { e.stopPropagation(); toggleBookmark(maid, 'maids', e) }}
                    >
                      <svg style={{
                        width: '14px',
                        height: '14px',
                        fill: isItemSaved(maidId) ? '#ffffff' : 'none',
                        stroke: isItemSaved(maidId) ? '#ffffff' : '#1a1a1a',
                        strokeWidth: '2',
                        strokeLinecap: 'round',
                        strokeLinejoin: 'round'
                      }} viewBox="0 0 24 24">
                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                      </svg>
                    </button>
                    <div style={{
                      fontSize: '12px',
                      color: '#666666',
                      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
                    }}>
                      {maidItem.type} • {maidItem.price}
                    </div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      flexWrap: 'wrap'
                    }}>
                      <div style={{
                        background: '#00a000',
                        color: '#ffffff',
                        padding: '3px 8px',
                        borderRadius: '5px',
                        fontSize: '12px',
                        fontWeight: '600',
                        fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                        display: 'flex',
                        alignItems: 'center',
                        gap: '2px'
                      }}>
                        {maidItem.rating} ★
                      </div>
                      <span style={{
                        fontSize: '12px',
                        color: '#666666',
                        fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
                      }}>
                        {maidItem.distance}
                      </span>
                    </div>
                  </div>
                </div>
                { }
                {/* Offer Badge */}
                <div style={{
                  background: 'linear-gradient(135deg, #7C6EF5 0%, #5F4DEE 50%, #4A3BC7 100%)',
                  padding: '5px 16px',
                  borderRadius: '0',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  clipPath: 'polygon(0 0, 100% 0, calc(100% - 10px) 50%, 100% 100%, 0 100%, 10px 50%)'
                }}>
                  <svg style={{
                    width: '14px',
                    height: '14px',
                    fill: 'none',
                    stroke: '#ffffff',
                    strokeWidth: '2',
                    strokeLinecap: 'round',
                    strokeLinejoin: 'round'
                  }} viewBox="0 0 24 24">
                    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                    <line x1="7" y1="7" x2="7.01" y2="7" />
                  </svg>
                  <span style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#ffffff',
                    fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
                  }}>
                    {maidItem.offer}
                  </span>
                </div>
                { }
                <div style={{
                  background: '#f8f8f8',
                  borderRadius: '8px',
                  padding: '8px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    minWidth: 0,
                    flex: 1,
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '6px',
                      background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '8px',
                      color: '#ffffff',
                      fontWeight: '700',
                      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                      flexShrink: 0
                    }}>
                      30 Best
                    </div>
                    <div style={{
                      minWidth: 0,
                      flex: 1,
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        fontSize: '10px',
                        color: '#999999',
                        fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                        marginBottom: '1px'
                      }}>
                        Featured in
                      </div>
                      <div style={{
                        fontSize: '12px',
                        fontWeight: '600',
                        color: '#1a1a1a',
                        fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {maidItem.featured}
                      </div>
                    </div>
                  </div>
                  <svg style={{
                    width: '18px',
                    height: '18px',
                    fill: 'none',
                    stroke: '#666666',
                    strokeWidth: '2',
                    flexShrink: 0,
                    strokeLinecap: 'round',
                    strokeLinejoin: 'round'
                  }} viewBox="0 0 24 24">
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </div>
              </div>
            )})}
          </div>
          {/* Bottom clickable zone - only covers bottom area of bg image below cards */}
          <div
            onClick={() => {
              setSelectedServiceTab('Maid');
              localStorage.setItem('servicesActiveTab', 'Maid');
              localStorage.setItem('selectedServiceTab', 'Maid');
              setShowServices(true);
            }}
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '25%',
              cursor: 'pointer',
              zIndex: 3,
              touchAction: 'pan-y'
            }}
          />
        </div>
      </div>
      <LocationModal
        isOpen={showLocationModal}
        onClose={() => setShowLocationModal(false)}
        onSelectLocation={(loc) => setSelectedLocation(loc)}
        accentColor="#5f4dee"
      />

      {/* Search Overlay component to replace custom inline implementation */}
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
          handleCardClick(item, category, { currentTarget: { querySelector: () => null } })
        }}
        placeholders={searchPlaceholders}
        originBounds={searchOrigin}
      >
        {(overlayTab) => {
          const q = searchQuery.toLowerCase()
          const showMaids = overlayTab === 'All' || overlayTab === 'Maids'
          const showTiffins = overlayTab === 'All' || overlayTab === 'Tiffin'
          const showChefs = overlayTab === 'All' || overlayTab === 'Chefs'
          const showFlats = overlayTab === 'All' || overlayTab === 'Flats'
          const showHostels = overlayTab === 'All' || overlayTab === 'Hostels'

          const filteredMaids = showMaids ? dashMaids.filter(m => m.name?.toLowerCase().includes(q) || m.location?.toLowerCase().includes(q) || (m.skills || []).some(s => s.toLowerCase().includes(q))) : []
          const filteredTiffins = showTiffins ? dashTiffins.filter(t => t.name?.toLowerCase().includes(q) || t.location?.toLowerCase().includes(q) || (t.cuisines || []).some(c => c.toLowerCase().includes(q))) : []
          const filteredChefs = showChefs ? dashChefs.filter(c => c.name?.toLowerCase().includes(q) || c.location?.toLowerCase().includes(q) || (c.cuisine || '').toLowerCase().includes(q) || (c.specialties || []).some(s => s.toLowerCase().includes(q))) : []
          const filteredFlats = showFlats ? dashFlats.filter(f => f.name?.toLowerCase().includes(q) || f.location?.toLowerCase().includes(q) || (f.bhk || '').toLowerCase().includes(q) || (f.amenities || []).some(a => a.toLowerCase().includes(q))) : []
          const filteredHostels = showHostels ? dashHostels.filter(h => h.name?.toLowerCase().includes(q) || h.location?.toLowerCase().includes(q)) : []

          const totalResults = filteredMaids.length + filteredTiffins.length + filteredChefs.length + filteredFlats.length + filteredHostels.length

          if (!q) {
            return (
              <div style={styles.emptyState}>
                <div style={styles.emptyStateIcon}>🔍</div>
                <div style={styles.emptyStateText}>Start typing to search for services</div>
              </div>
            )
          }

          if (totalResults === 0) {
            return (
              <div style={styles.emptyState}>
                <div style={styles.emptyStateIcon}>😕</div>
                <div style={styles.emptyStateText}>No results found for "{searchQuery}"</div>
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
                    <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}></span>
                    HOSTELS
                    <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}></span>
                  </div>
                  {filteredHostels.map(hostel => (
                    <HostelCard
                      key={`h-${hostel.id}`}
                      item={hostel}
                      compact={true}
                      onClick={() => { setShowSearchOverlay(false); setSearchQuery(''); handleCardClick(hostel, 'hostels', { currentTarget: { querySelector: () => null } }) }}
                      initialSaved={isItemSaved(hostel.id)}
                      onBookmark={(item) => toggleBookmark(item, 'hostels')}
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
                    <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}></span>
                    MAIDS
                    <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}></span>
                  </div>
                  {filteredMaids.map(maid => (
                    <MaidCard
                      key={`m-${maid.id}`}
                      item={maid}
                      compact={true}
                      onClick={() => { setShowSearchOverlay(false); setSearchQuery(''); handleCardClick(maid, 'maids', { currentTarget: { querySelector: () => null } }) }}
                      initialSaved={isItemSaved(maid.id)}
                      onBookmark={(item) => toggleBookmark(item, 'maids')}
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
                    <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}></span>
                    CHEFS
                    <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}></span>
                  </div>
                  {filteredChefs.map(chef => (
                    <ChefCard
                      key={`c-${chef.id}`}
                      item={chef}
                      compact={true}
                      onClick={() => { setShowSearchOverlay(false); setSearchQuery(''); handleCardClick(chef, 'chefs', { currentTarget: { querySelector: () => null } }) }}
                      initialSaved={isItemSaved(chef.id)}
                      onBookmark={(item) => toggleBookmark(item, 'chefs')}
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
                    <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}></span>
                    TIFFINS
                    <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}></span>
                  </div>
                  {filteredTiffins.map(tiffin => (
                    <TiffinCard
                      key={`t-${tiffin.id}`}
                      item={tiffin}
                      compact={true}
                      onClick={() => { setShowSearchOverlay(false); setSearchQuery(''); handleCardClick(tiffin, 'tiffin', { currentTarget: { querySelector: () => null } }) }}
                      initialSaved={isItemSaved(tiffin.id)}
                      onBookmark={(item) => toggleBookmark(item, 'tiffin')}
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
                    <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}></span>
                    FLATS
                    <span style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}></span>
                  </div>
                  {filteredFlats.map(flat => (
                    <FlatCard
                      key={`f-${flat.id}`}
                      item={flat}
                      compact={true}
                      onClick={() => { setShowSearchOverlay(false); setSearchQuery(''); handleCardClick(flat, 'flats', { currentTarget: { querySelector: () => null } }) }}
                      initialSaved={isItemSaved(flat.id)}
                      onBookmark={(item) => toggleBookmark(item, 'flats')}
                    />
                  ))}
                </>
              )}
            </>
          )
        }}
      </SearchOverlay>
    </div>
  )
}

export default Dashboard


