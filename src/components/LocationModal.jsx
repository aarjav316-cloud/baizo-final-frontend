import { useState, useEffect, useRef } from 'react'

const LocationModal = ({ isOpen, onClose, onSelectLocation, accentColor = '#5f4dee' }) => {
  const [locationSearch, setLocationSearch] = useState('')
  const [fetchingLocation, setFetchingLocation] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [locationSuggestions, setLocationSuggestions] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchActive, setSearchActive] = useState(false)
  const searchTimerRef = useRef(null)
  const [savedAddresses, setSavedAddresses] = useState([])
  const [showAddAddressForm, setShowAddAddressForm] = useState(false)
  const [editingAddress, setEditingAddress] = useState(null)
  const [newAddressForm, setNewAddressForm] = useState({
    name: '',
    mobile: '',
    address: '',
    type: 'Home'
  })
  const [showAddressMenu, setShowAddressMenu] = useState(null)
  const [isClosingModal, setIsClosingModal] = useState(false)
  const [formAnimating, setFormAnimating] = useState(false)
  const [actionSheetAddress, setActionSheetAddress] = useState(null)
  const [actionSheetClosing, setActionSheetClosing] = useState(false)
  const contentRef = useRef(null)

  const font = "'Okra', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

  useEffect(() => {
    const storedAddresses = localStorage.getItem('savedAddresses')
    if (storedAddresses) {
      setSavedAddresses(JSON.parse(storedAddresses))
    }
  }, [])

  useEffect(() => {
    if (isOpen) {
      const scrollY = window.scrollY
      document.body.style.overflow = 'hidden'
      document.body.style.position = 'fixed'
      document.body.style.width = '100%'
      document.body.style.top = `-${scrollY}px`
    }
    return () => {
      const scrollY = document.body.style.top
      document.body.style.overflow = ''
      document.body.style.position = ''
      document.body.style.width = ''
      document.body.style.top = ''
      window.scrollTo(0, parseInt(scrollY || '0') * -1)
    }
  }, [isOpen])

  const handleCloseLocationModal = () => {
    setIsClosingModal(true)
    setTimeout(() => {
      onClose()
      setIsClosingModal(false)
    }, 280)
  }

  const handleUseCurrentLocation = () => {
    setFetchingLocation(true)
    if (!navigator.geolocation) {
      setFetchingLocation(false)
      alert('Geolocation is not supported by your browser')
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
          const data = await response.json()
          
          let name = 'Current Location'
          if (data.address) {
            name = data.address.suburb || data.address.neighbourhood || data.address.city_district || data.address.city || data.address.town || 'Current Location'
          }
          const area = data.address ? ([data.address.city || data.address.town || data.address.county, data.address.state].filter(Boolean).join(', ')) : 'Unknown Area'
          const fullAddress = data.display_name || 'Location from GPS'

          const currentLoc = {
            name,
            area,
            fullAddress,
            lat: latitude,
            lon: longitude
          }

          setFetchingLocation(false)
          localStorage.setItem('selectedLocation', JSON.stringify(currentLoc))
          if (onSelectLocation) onSelectLocation(currentLoc)
          handleCloseLocationModal()
        } catch (error) {
          console.error('Error fetching location details:', error)
          setFetchingLocation(false)
          alert('Failed to get location details. Please try again.')
        }
      },
      (error) => {
        console.error('Geolocation error:', error)
        setFetchingLocation(false)
        if (error.code === 1) {
          alert('Location access denied!\n\n1. If on PC (localhost): Click the lock/site settings icon in your address bar and "Reset" or "Allow" Location.\n\n2. If on Mobile (via IP): Browsers block location on non-HTTPS network IPs. Test on localhost, or we can setup HTTPS locally.')
        } else {
          alert(`Could not get your location (Error Code: ${error.code}). Please try again.`)
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }

  const handleLocationSearch = (query) => {
    setLocationSearch(query)
    setSearchActive(query.trim().length > 0)

    // Clear previous debounce
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current)

    if (query.trim().length > 2) {
      setIsSearching(true)
      setShowSuggestions(false)

      searchTimerRef.current = setTimeout(async () => {
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=5&countrycodes=in`)
          const data = await response.json()
          
          const results = data.map(item => {
            const addr = item.address || {};
            const name = addr.suburb || addr.neighbourhood || addr.city_district || addr.road || addr.village || addr.town || addr.city || item.name;
            const area = [addr.city || addr.town || addr.county, addr.state].filter(Boolean).join(', ');
            
            return {
              id: item.place_id.toString(),
              name: name || 'Unknown Location',
              area: area || 'India',
              fullAddress: item.display_name,
              lat: parseFloat(item.lat),
              lon: parseFloat(item.lon)
            }
          })

          // Ensure unique results
          const uniqueResults = [];
          const seenNames = new Set();
          for (const item of results) {
            const key = `${item.name}-${item.area}`;
            if (!seenNames.has(key)) {
              seenNames.add(key);
              uniqueResults.push(item);
            }
          }

          setLocationSuggestions(uniqueResults)
          setShowSuggestions(true)
        } catch (error) {
          console.error('Error fetching location suggestions:', error)
          setLocationSuggestions([])
          setShowSuggestions(true)
        } finally {
          setIsSearching(false)
        }
      }, 600) // 600ms debounce to respect Nominatim rate limits
    } else {
      setLocationSuggestions([])
      setShowSuggestions(false)
      setIsSearching(false)
    }
  }

  const handleSelectLocation = (location) => {
    setLocationSearch(location.fullAddress)
    setShowSuggestions(false)
    setSearchActive(false)
    // Save to localStorage + pass to parent
    localStorage.setItem('selectedLocation', JSON.stringify(location))
    if (onSelectLocation) onSelectLocation(location)
    handleCloseLocationModal()
  }

  const handleClearSearch = () => {
    setLocationSearch('')
    setSearchActive(false)
    setShowSuggestions(false)
    setLocationSuggestions([])
    setIsSearching(false)
  }

  const handleToggleAddressForm = () => {
    if (showAddAddressForm) {
      setFormAnimating(true)
      setTimeout(() => {
        setShowAddAddressForm(false)
        setFormAnimating(false)
        setEditingAddress(null)
        setNewAddressForm({ name: '', mobile: '', address: '', type: 'Home' })
      }, 250)
    } else {
      setShowAddAddressForm(true)
      setFormAnimating(false)
    }
  }

  const handleAddAddress = () => {
    if (newAddressForm.name.trim() && newAddressForm.mobile.trim() && newAddressForm.address.trim()) {
      if (editingAddress) {
        const updatedAddresses = savedAddresses.map(addr =>
          addr.id === editingAddress.id
            ? { ...editingAddress, ...newAddressForm }
            : addr
        )
        setSavedAddresses(updatedAddresses)
        localStorage.setItem('savedAddresses', JSON.stringify(updatedAddresses))
        setEditingAddress(null)
      } else {
        const newAddr = {
          id: Date.now(),
          type: newAddressForm.type,
          name: newAddressForm.name.trim(),
          mobile: newAddressForm.mobile.trim(),
          address: newAddressForm.address.trim()
        }
        const updatedAddresses = [...savedAddresses, newAddr]
        setSavedAddresses(updatedAddresses)
        localStorage.setItem('savedAddresses', JSON.stringify(updatedAddresses))
      }
      setNewAddressForm({ name: '', mobile: '', address: '', type: 'Home' })
      setShowAddAddressForm(false)
      setFormAnimating(false)
    }
  }

  const handleEditAddress = (address) => {
    closeActionSheet()
    setTimeout(() => {
      setEditingAddress(address)
      setNewAddressForm({
        name: address.name,
        mobile: address.mobile,
        address: address.address,
        type: address.type
      })
      setShowAddAddressForm(true)
      setFormAnimating(false)
      // Scroll to form
      setTimeout(() => {
        contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
      }, 100)
    }, 300)
  }

  const handleDeleteAddress = (id) => {
    closeActionSheet()
    setTimeout(() => {
      const updatedAddresses = savedAddresses.filter(addr => addr.id !== id)
      setSavedAddresses(updatedAddresses)
      localStorage.setItem('savedAddresses', JSON.stringify(updatedAddresses))
    }, 300)
  }

  const openActionSheet = (address) => {
    setActionSheetAddress(address)
    setActionSheetClosing(false)
  }

  const closeActionSheet = () => {
    setActionSheetClosing(true)
    setTimeout(() => {
      setActionSheetAddress(null)
      setActionSheetClosing(false)
    }, 280)
  }

  const getTypeIcon = (type) => {
    if (type === 'Home') return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor"/>
        <polyline points="9 22 9 12 15 12 15 22" stroke="currentColor"/>
      </svg>
    )
    if (type === 'Work') return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" ry="2" stroke="currentColor"/>
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" stroke="currentColor"/>
      </svg>
    )
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor"/>
        <circle cx="12" cy="10" r="3" stroke="currentColor"/>
      </svg>
    )
  }

  const cssKeyframes = `
    @keyframes locSlideUp {
      from { transform: translateY(100%); }
      to { transform: translateY(0); }
    }
    @keyframes locSlideDown {
      from { transform: translateY(0); }
      to { transform: translateY(100%); }
    }
    @keyframes locFadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes locFadeOut {
      from { opacity: 1; }
      to { opacity: 0; }
    }
    @keyframes locSpin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    @keyframes locFormSlideIn {
      from { opacity: 0; transform: translateY(-12px); max-height: 0; }
      to { opacity: 1; transform: translateY(0); max-height: 600px; }
    }
    @keyframes locFormSlideOut {
      from { opacity: 1; transform: translateY(0); max-height: 600px; }
      to { opacity: 0; transform: translateY(-12px); max-height: 0; }
    }
    @keyframes locSheetUp {
      from { transform: translateY(100%); }
      to { transform: translateY(0); }
    }
    @keyframes locSheetDown {
      from { transform: translateY(0); }
      to { transform: translateY(100%); }
    }
    @keyframes locPulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.03); }
    }

    .loc-hide-scroll::-webkit-scrollbar { display: none; }
    .loc-hide-scroll { -ms-overflow-style: none; scrollbar-width: none; }
    .loc-input-field { -webkit-appearance: none; -moz-appearance: none; appearance: none; box-sizing: border-box; font-size: 16px !important; }
    .loc-input-field::placeholder { color: rgba(255,255,255,0.3); font-weight: 500; }
    .loc-input-field:focus { border-color: ${accentColor} !important; background: rgba(255,255,255,0.06) !important; }
    .loc-touch:active { transform: scale(0.985); }
    .loc-search-field::placeholder { color: rgba(255,255,255,0.35); font-weight: 600; }

    @supports (padding-bottom: env(safe-area-inset-bottom)) {
      .loc-modal-wrap { padding-bottom: env(safe-area-inset-bottom) !important; }
    }
  `

  if (!isOpen) return null

  return (
    <>
      <style>{cssKeyframes}</style>

      {/* Backdrop */}
      <div
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.72)',
          zIndex: 3000,
          animation: isClosingModal ? 'locFadeOut 0.28s ease forwards' : 'locFadeIn 0.28s ease',
          WebkitTapHighlightColor: 'transparent'
        }}
        onClick={handleCloseLocationModal}
      />

      {/* Modal */}
      <div
        className="loc-modal-wrap"
        style={{
          position: 'fixed', bottom: 0, left: 0, right: 0,
          background: '#141416',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          zIndex: 3001,
          maxHeight: '92vh',
          minHeight: '70vh',
          display: 'flex',
          flexDirection: 'column',
          animation: isClosingModal
            ? 'locSlideDown 0.28s cubic-bezier(0.4, 0, 1, 1) forwards'
            : 'locSlideUp 0.38s cubic-bezier(0.16, 1, 0.3, 1)',
          boxShadow: '0 -4px 30px rgba(0,0,0,0.5)',
          overflow: 'hidden'
        }}
      >
        {/* Drag pill */}
        <div
          style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 4px', cursor: 'pointer' }}
          onClick={handleCloseLocationModal}
        >
          <div style={{
            width: '32px', height: '4px', borderRadius: '100px',
            background: 'rgba(255,255,255,0.18)'
          }}/>
        </div>

        {/* Header */}
        <div style={{ padding: '4px 16px 12px', display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <button
            onClick={handleCloseLocationModal}
            style={{
              width: '32px', height: '32px', minWidth: '32px',
              background: 'transparent',
              border: 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer',
              padding: 0,
              WebkitTapHighlightColor: 'transparent'
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
          <h2 style={{ fontSize: '17px', fontWeight: '700', color: '#fff', fontFamily: font, margin: 0, letterSpacing: '-0.2px' }}>
            Set delivery location
          </h2>
        </div>

        {/* Content */}
        <div
          ref={contentRef}
          className="loc-hide-scroll"
          style={{
            flex: 1, overflowY: 'auto', overflowX: 'hidden',
            padding: '0 16px 24px',
            WebkitOverflowScrolling: 'touch',
            overscrollBehavior: 'contain'
          }}
        >
          {/* Search Bar */}
          <div style={{ position: 'relative', marginBottom: searchActive ? '0' : '16px' }}>
            <div style={{
              position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)',
              pointerEvents: 'none', display: 'flex', zIndex: 1
            }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={searchActive ? accentColor : 'rgba(255,255,255,0.35)'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'stroke 0.2s' }}>
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
            </div>
            <input
              type="text"
              className="loc-input-field loc-search-field"
              placeholder="Search area, street, landmark..."
              value={locationSearch}
              onChange={(e) => handleLocationSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '13px 40px 13px 42px',
                border: `1.5px solid ${searchActive ? accentColor + '40' : 'rgba(255,255,255,0.08)'}`,
                borderRadius: '12px',
                background: searchActive ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.04)',
                color: '#fff',
                fontFamily: font,
                fontWeight: '500',
                outline: 'none',
                transition: 'border-color 0.2s, background 0.2s'
              }}
            />
            {/* Clear button */}
            {searchActive && (
              <button
                onClick={handleClearSearch}
                style={{
                  position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)',
                  width: '28px', height: '28px',
                  background: 'rgba(255,255,255,0.08)',
                  border: 'none', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer',
                  WebkitTapHighlightColor: 'transparent',
                  zIndex: 1
                }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            )}
          </div>

          {/* ═══════ SEARCH MODE — replaces all content below ═══════ */}
          {searchActive ? (
            <div style={{ paddingTop: '8px' }}>
              {/* Searching indicator */}
              {isSearching && (
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '16px 4px'
                }}>
                  <div style={{
                    width: '16px', height: '16px',
                    border: `2px solid ${accentColor}`,
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'locSpin 0.7s linear infinite'
                  }}/>
                  <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.4)', fontFamily: font }}>
                    Searching...
                  </span>
                </div>
              )}

              {/* Results List */}
              {showSuggestions && locationSuggestions.length > 0 && (
                <div style={{ overflow: 'hidden' }}>
                  {locationSuggestions.map((location, i) => (
                    <div
                      key={location.id}
                      className="loc-touch"
                      onClick={() => handleSelectLocation(location)}
                      style={{
                        padding: '13px 4px',
                        cursor: 'pointer',
                        borderBottom: i < locationSuggestions.length - 1 ? '1px solid rgba(255,255,255,0.04)' : 'none',
                        transition: 'background 0.15s',
                        display: 'flex', alignItems: 'center', gap: '12px',
                        WebkitTapHighlightColor: 'transparent'
                      }}
                    >
                      <div style={{
                        width: '34px', height: '34px', minWidth: '34px',
                        borderRadius: '8px',
                        background: 'rgba(255,255,255,0.05)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'rgba(255,255,255,0.4)'
                      }}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                          <circle cx="12" cy="10" r="3"/>
                        </svg>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: '#fff', fontFamily: font, marginBottom: '2px' }}>
                          {location.name}
                        </div>
                        <div style={{
                          fontSize: '12px', color: 'rgba(255,255,255,0.35)', fontFamily: font,
                          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                        }}>
                          {location.area}
                        </div>
                      </div>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                        <polyline points="9 18 15 12 9 6"/>
                      </svg>
                    </div>
                  ))}
                </div>
              )}

              {/* No Results */}
              {showSuggestions && locationSuggestions.length === 0 && !isSearching && (
                <div style={{
                  textAlign: 'center', padding: '40px 20px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px'
                }}>
                  <div style={{
                    width: '52px', height: '52px', borderRadius: '14px',
                    background: 'rgba(255,255,255,0.04)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'rgba(255,255,255,0.12)', marginBottom: '4px'
                  }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8"/>
                      <path d="m21 21-4.35-4.35"/>
                      <line x1="8" y1="11" x2="14" y2="11"/>
                    </svg>
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: '600', color: 'rgba(255,255,255,0.25)', fontFamily: font }}>
                    No locations found
                  </div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.15)', fontFamily: font, lineHeight: '1.4' }}>
                    Try a different area name or landmark
                  </div>
                </div>
              )}

              {/* Hint — when 1 char typed, not enough to search */}
              {!isSearching && !showSuggestions && (
                <div style={{
                  textAlign: 'center', padding: '48px 20px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px'
                }}>
                  <div style={{
                    width: '48px', height: '48px', borderRadius: '12px',
                    background: 'rgba(255,255,255,0.04)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: 'rgba(255,255,255,0.15)', marginBottom: '4px'
                  }}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8"/>
                      <path d="m21 21-4.35-4.35"/>
                    </svg>
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: '600', color: 'rgba(255,255,255,0.22)', fontFamily: font }}>
                    Search for a location
                  </div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.12)', fontFamily: font }}>
                    Type at least 2 characters to search
                  </div>
                </div>
              )}
            </div>
          ) : (
          <>

          {/* ═══════ USE CURRENT LOCATION (only visible when not searching) ═══════ */}
          <div
            className="loc-touch"
            onClick={!fetchingLocation ? handleUseCurrentLocation : undefined}
            style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '14px',
              borderRadius: '14px',
              border: `1.5px solid ${accentColor}30`,
              background: `linear-gradient(135deg, ${accentColor}12 0%, transparent 60%)`,
              cursor: fetchingLocation ? 'wait' : 'pointer',
              transition: 'all 0.2s ease',
              position: 'relative',
              overflow: 'hidden',
              WebkitTapHighlightColor: 'transparent',
              boxSizing: 'border-box'
            }}
          >
            {/* Grid pattern */}
            <div style={{
              position: 'absolute', inset: 0,
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
              backgroundSize: '14px 14px',
              maskImage: 'linear-gradient(135deg, rgba(0,0,0,0.6) 0%, transparent 70%)',
              WebkitMaskImage: 'linear-gradient(135deg, rgba(0,0,0,0.6) 0%, transparent 70%)',
              pointerEvents: 'none'
            }}/>

            {fetchingLocation ? (
              <>
                <div style={{
                  width: '40px', height: '40px', minWidth: '40px',
                  borderRadius: '10px',
                  background: `${accentColor}18`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  position: 'relative', zIndex: 1
                }}>
                  <div style={{
                    width: '20px', height: '20px',
                    border: `2.5px solid ${accentColor}`,
                    borderTopColor: 'transparent',
                    borderRadius: '50%',
                    animation: 'locSpin 0.7s linear infinite'
                  }}/>
                </div>
                <div style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: '#fff', fontFamily: font }}>
                    Locating you...
                  </div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', fontFamily: font, marginTop: '2px' }}>
                    Fetching GPS coordinates
                  </div>
                </div>
              </>
            ) : (
              <>
                <div style={{
                  width: '40px', height: '40px', minWidth: '40px',
                  borderRadius: '10px',
                  background: `${accentColor}18`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: accentColor,
                  position: 'relative', zIndex: 1
                }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>
                    <circle cx="12" cy="12" r="8"/>
                  </svg>
                </div>
                <div style={{ flex: 1, minWidth: 0, position: 'relative', zIndex: 1 }}>
                  <div style={{ fontSize: '14px', fontWeight: '700', color: accentColor, fontFamily: font }}>
                    Use current location
                  </div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)', fontFamily: font, marginTop: '2px' }}>
                    Using GPS
                  </div>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, position: 'relative', zIndex: 1, opacity: 0.7 }}>
                  <polyline points="9 18 15 12 9 6"/>
                </svg>
              </>
            )}
          </div>

          {/* ═══════ DIVIDER ═══════ */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: '12px',
            margin: '20px 0 16px'
          }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.06)' }}/>
            <span style={{ fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.25)', fontFamily: font, textTransform: 'uppercase', letterSpacing: '1px' }}>
              Saved addresses
            </span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.06)' }}/>
          </div>

          {/* ═══════ ADD NEW ADDRESS BUTTON ═══════ */}
          <div
            className="loc-touch"
            onClick={handleToggleAddressForm}
            style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '12px 14px',
              borderRadius: '12px',
              border: `1.5px dashed ${showAddAddressForm ? accentColor + '60' : 'rgba(255,255,255,0.1)'}`,
              background: showAddAddressForm ? `${accentColor}08` : 'transparent',
              cursor: 'pointer',
              transition: 'all 0.25s ease',
              marginBottom: '12px',
              WebkitTapHighlightColor: 'transparent',
              boxSizing: 'border-box'
            }}
          >
            <div style={{
              width: '36px', height: '36px', minWidth: '36px',
              borderRadius: '9px',
              background: showAddAddressForm ? `${accentColor}20` : 'rgba(255,255,255,0.05)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.25s ease',
              color: showAddAddressForm ? accentColor : 'rgba(255,255,255,0.5)'
            }}>
              <svg
                width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                style={{ transition: 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)', transform: showAddAddressForm ? 'rotate(45deg)' : 'rotate(0deg)' }}
              >
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: '600', color: showAddAddressForm ? accentColor : 'rgba(255,255,255,0.7)', fontFamily: font, transition: 'color 0.25s' }}>
                {editingAddress ? 'Editing address' : 'Add a new address'}
              </div>
            </div>
          </div>

          {/* ═══════ ADDRESS FORM (Animated) ═══════ */}
          {showAddAddressForm && (
            <div style={{
              overflow: 'hidden',
              animation: formAnimating ? 'locFormSlideOut 0.25s ease forwards' : 'locFormSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
              marginBottom: '16px'
            }}>
              <div style={{
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '14px',
                padding: '16px',
                boxSizing: 'border-box'
              }}>
                {/* Form Title */}
                {editingAddress && (
                  <div style={{
                    fontSize: '12px', fontWeight: '600', color: accentColor,
                    fontFamily: font, marginBottom: '14px',
                    textTransform: 'uppercase', letterSpacing: '0.5px',
                    display: 'flex', alignItems: 'center', gap: '6px'
                  }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    Edit address details
                  </div>
                )}

                {/* Type Selector — at top like Blinkit */}
                <div style={{
                  display: 'flex', gap: '8px', marginBottom: '14px'
                }}>
                  {[
                    { type: 'Home', icon: '🏠' },
                    { type: 'Work', icon: '💼' },
                    { type: 'Other', icon: '📍' }
                  ].map(({ type, icon }) => {
                    const isActive = newAddressForm.type === type
                    return (
                      <button
                        key={type}
                        onClick={() => setNewAddressForm({ ...newAddressForm, type })}
                        style={{
                          flex: 1,
                          padding: '10px 0',
                          background: isActive ? `${accentColor}15` : 'rgba(255,255,255,0.03)',
                          border: isActive ? `1.5px solid ${accentColor}50` : '1.5px solid rgba(255,255,255,0.06)',
                          borderRadius: '10px',
                          color: isActive ? '#fff' : 'rgba(255,255,255,0.5)',
                          fontSize: '13px',
                          fontWeight: '600',
                          fontFamily: font,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px',
                          WebkitTapHighlightColor: 'transparent',
                          minHeight: '42px'
                        }}
                      >
                        <span style={{ fontSize: '14px' }}>{icon}</span>
                        {type}
                      </button>
                    )
                  })}
                </div>

                {/* Input Fields */}
                {[
                  { key: 'name', label: 'Full Name', placeholder: 'e.g. Rahul Sharma', type: 'text', icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                    </svg>
                  )},
                  { key: 'mobile', label: 'Phone Number', placeholder: '10-digit mobile number', type: 'tel', icon: (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>
                    </svg>
                  )},
                ].map(({ key, label, placeholder, type, icon }) => (
                  <div key={key} style={{ marginBottom: '10px' }}>
                    <label style={{
                      fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.4)',
                      fontFamily: font, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '5px',
                      textTransform: 'uppercase', letterSpacing: '0.5px'
                    }}>
                      <span style={{ color: 'rgba(255,255,255,0.3)' }}>{icon}</span>
                      {label}
                    </label>
                    <input
                      type={type}
                      placeholder={placeholder}
                      className="loc-input-field"
                      value={newAddressForm[key]}
                      onChange={(e) => setNewAddressForm({ ...newAddressForm, [key]: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px 14px',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1.5px solid rgba(255,255,255,0.07)',
                        borderRadius: '10px',
                        color: '#fff',
                        fontFamily: font,
                        fontWeight: '500',
                        outline: 'none',
                        transition: 'border-color 0.2s, background 0.2s'
                      }}
                    />
                  </div>
                ))}

                {/* Address textarea */}
                <div style={{ marginBottom: '14px' }}>
                  <label style={{
                    fontSize: '11px', fontWeight: '600', color: 'rgba(255,255,255,0.4)',
                    fontFamily: font, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '5px',
                    textTransform: 'uppercase', letterSpacing: '0.5px'
                  }}>
                    <span style={{ color: 'rgba(255,255,255,0.3)' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                        <circle cx="12" cy="10" r="3"/>
                      </svg>
                    </span>
                    Complete Address
                  </label>
                  <textarea
                    placeholder="House/flat no., building, area, landmark..."
                    className="loc-input-field"
                    value={newAddressForm.address}
                    onChange={(e) => setNewAddressForm({ ...newAddressForm, address: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1.5px solid rgba(255,255,255,0.07)',
                      borderRadius: '10px',
                      color: '#fff',
                      fontFamily: font,
                      fontWeight: '500',
                      outline: 'none',
                      minHeight: '72px',
                      resize: 'vertical',
                      transition: 'border-color 0.2s, background 0.2s'
                    }}
                  />
                </div>

                {/* Save Button */}
                <button
                  onClick={handleAddAddress}
                  style={{
                    width: '100%',
                    padding: '13px',
                    background: accentColor,
                    border: 'none',
                    borderRadius: '10px',
                    color: '#fff',
                    fontSize: '14px',
                    fontWeight: '700',
                    fontFamily: font,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    WebkitTapHighlightColor: 'transparent',
                    minHeight: '46px',
                    boxSizing: 'border-box',
                    letterSpacing: '0.2px'
                  }}
                >
                  {editingAddress ? 'Update Address' : 'Save Address'}
                </button>
              </div>
            </div>
          )}

          {/* ═══════ SAVED ADDRESS CARDS ═══════ */}
          {savedAddresses.map((address, index) => (
            <div
              key={address.id}
              className="loc-touch"
              style={{
                display: 'flex', alignItems: 'stretch',
                borderRadius: '12px',
                border: '1px solid rgba(255,255,255,0.06)',
                background: 'rgba(255,255,255,0.02)',
                marginBottom: '8px',
                overflow: 'hidden',
                transition: 'all 0.2s ease',
                WebkitTapHighlightColor: 'transparent',
                cursor: 'pointer'
              }}
            >
              {/* Content */}
              <div style={{
                flex: 1, display: 'flex', alignItems: 'center', gap: '12px',
                padding: '14px 12px'
              }}>
                {/* Icon */}
                <div style={{
                  width: '38px', height: '38px', minWidth: '38px',
                  borderRadius: '9px',
                  background: address.type === 'Home' ? 'rgba(74,222,128,0.1)' : address.type === 'Work' ? 'rgba(96,165,250,0.1)' : `${accentColor}12`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: address.type === 'Home' ? '#4ade80' : address.type === 'Work' ? '#60a5fa' : accentColor,
                  flexShrink: 0
                }}>
                  {getTypeIcon(address.type)}
                </div>

                {/* Details */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px'
                  }}>
                    <span style={{ fontSize: '13px', fontWeight: '700', color: '#fff', fontFamily: font }}>
                      {address.type}
                    </span>
                    <span style={{
                      fontSize: '10px', fontWeight: '600', color: 'rgba(255,255,255,0.3)',
                      background: 'rgba(255,255,255,0.05)',
                      padding: '2px 6px', borderRadius: '4px',
                      fontFamily: font
                    }}>
                      {address.name}
                    </span>
                  </div>
                  <div style={{
                    fontSize: '12px', color: 'rgba(255,255,255,0.45)', fontFamily: font,
                    lineHeight: '1.35',
                    overflow: 'hidden', textOverflow: 'ellipsis',
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical'
                  }}>
                    {address.address}
                  </div>
                </div>

                {/* Three-dot menu */}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    openActionSheet(address)
                  }}
                  style={{
                    width: '32px', height: '32px', minWidth: '32px',
                    background: 'rgba(255,255,255,0.04)',
                    border: 'none',
                    borderRadius: '8px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                    flexShrink: 0,
                    WebkitTapHighlightColor: 'transparent',
                    transition: 'background 0.15s'
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="rgba(255,255,255,0.4)">
                    <circle cx="12" cy="5" r="1.5"/>
                    <circle cx="12" cy="12" r="1.5"/>
                    <circle cx="12" cy="19" r="1.5"/>
                  </svg>
                </button>
              </div>
            </div>
          ))}

          {/* Empty state */}
          {savedAddresses.length === 0 && !showAddAddressForm && (
            <div style={{
              textAlign: 'center', padding: '28px 16px',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px'
            }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '12px',
                background: 'rgba(255,255,255,0.04)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'rgba(255,255,255,0.15)', marginBottom: '4px'
              }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <div style={{ fontSize: '13px', fontWeight: '600', color: 'rgba(255,255,255,0.2)', fontFamily: font }}>
                No saved addresses
              </div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.12)', fontFamily: font }}>
                Tap + to add your first address
              </div>
            </div>
          )}

          <div style={{ height: '16px' }}/>
          </>
          )}
        </div>
      </div>

      {/* ═══════ ACTION SHEET (replaces the old dropdown menu) ═══════ */}
      {actionSheetAddress && (
        <>
          {/* Sheet backdrop */}
          <div
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(0,0,0,0.5)',
              zIndex: 4000,
              animation: actionSheetClosing ? 'locFadeOut 0.28s ease forwards' : 'locFadeIn 0.2s ease'
            }}
            onClick={closeActionSheet}
          />

          {/* Sheet */}
          <div
            style={{
              position: 'fixed', bottom: 0, left: 0, right: 0,
              background: '#1c1c1e',
              borderTopLeftRadius: '16px',
              borderTopRightRadius: '16px',
              zIndex: 4001,
              animation: actionSheetClosing
                ? 'locSheetDown 0.28s cubic-bezier(0.4, 0, 1, 1) forwards'
                : 'locSheetUp 0.32s cubic-bezier(0.16, 1, 0.3, 1)',
              paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
              boxShadow: '0 -4px 20px rgba(0,0,0,0.4)'
            }}
          >
            {/* Sheet drag pill */}
            <div style={{ display: 'flex', justifyContent: 'center', padding: '10px 0 6px' }}>
              <div style={{ width: '32px', height: '4px', borderRadius: '100px', background: 'rgba(255,255,255,0.15)' }}/>
            </div>

            {/* Address preview */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '8px 20px 16px',
              borderBottom: '1px solid rgba(255,255,255,0.06)'
            }}>
              <div style={{
                width: '40px', height: '40px', minWidth: '40px',
                borderRadius: '10px',
                background: actionSheetAddress.type === 'Home' ? 'rgba(74,222,128,0.1)' : actionSheetAddress.type === 'Work' ? 'rgba(96,165,250,0.1)' : `${accentColor}12`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: actionSheetAddress.type === 'Home' ? '#4ade80' : actionSheetAddress.type === 'Work' ? '#60a5fa' : accentColor
              }}>
                {getTypeIcon(actionSheetAddress.type)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '14px', fontWeight: '700', color: '#fff', fontFamily: font }}>
                  {actionSheetAddress.type}
                </div>
                <div style={{
                  fontSize: '12px', color: 'rgba(255,255,255,0.4)', fontFamily: font,
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                }}>
                  {actionSheetAddress.address}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ padding: '8px 16px' }}>
              {/* Edit */}
              <button
                className="loc-touch"
                onClick={() => handleEditAddress(actionSheetAddress)}
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  background: 'rgba(255,255,255,0.04)',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '14px',
                  fontWeight: '600',
                  fontFamily: font,
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '12px',
                  marginBottom: '8px',
                  WebkitTapHighlightColor: 'transparent',
                  minHeight: '48px',
                  textAlign: 'left'
                }}
              >
                <div style={{
                  width: '34px', height: '34px', minWidth: '34px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.06)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'rgba(255,255,255,0.6)'
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                </div>
                <div>
                  <div>Edit address</div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontWeight: '400', marginTop: '1px' }}>
                    Modify saved details
                  </div>
                </div>
              </button>

              {/* Delete */}
              <button
                className="loc-touch"
                onClick={() => handleDeleteAddress(actionSheetAddress.id)}
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  background: 'rgba(255,60,60,0.06)',
                  border: 'none',
                  borderRadius: '12px',
                  color: '#ff4b4b',
                  fontSize: '14px',
                  fontWeight: '600',
                  fontFamily: font,
                  cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '12px',
                  marginBottom: '4px',
                  WebkitTapHighlightColor: 'transparent',
                  minHeight: '48px',
                  textAlign: 'left'
                }}
              >
                <div style={{
                  width: '34px', height: '34px', minWidth: '34px',
                  borderRadius: '8px',
                  background: 'rgba(255,60,60,0.08)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                    <line x1="10" y1="11" x2="10" y2="17"/>
                    <line x1="14" y1="11" x2="14" y2="17"/>
                  </svg>
                </div>
                <div>
                  <div>Delete address</div>
                  <div style={{ fontSize: '11px', color: 'rgba(255,75,75,0.5)', fontWeight: '400', marginTop: '1px' }}>
                    Remove permanently
                  </div>
                </div>
              </button>
            </div>

            {/* Cancel */}
            <div style={{ padding: '0 16px' }}>
              <button
                onClick={closeActionSheet}
                style={{
                  width: '100%',
                  padding: '13px',
                  background: 'rgba(255,255,255,0.06)',
                  border: 'none',
                  borderRadius: '12px',
                  color: 'rgba(255,255,255,0.5)',
                  fontSize: '14px',
                  fontWeight: '600',
                  fontFamily: font,
                  cursor: 'pointer',
                  WebkitTapHighlightColor: 'transparent',
                  minHeight: '46px'
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default LocationModal
