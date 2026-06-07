import { useState, useEffect } from 'react'
import { saveItemAPI, removeSavedItemAPI } from '../services/api'
import ImageGalleryModal from '../components/ImageGalleryModal'
import ReviewSection from '../components/ReviewSection'

const FlatDetail = ({ item, onBack }) => {
  const [activeTab, setActiveTab] = useState('Offers')
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [reviewsLoading, setReviewsLoading] = useState(false)
  const [reviewsPage, setReviewsPage] = useState(1)
  const [isSaved, setIsSaved] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('savedItems') || '[]')
      return saved.includes(item?._id || item?.id)
    } catch(e) { return false }
  })
  const [showCopied, setShowCopied] = useState(false)
  const [showGallery, setShowGallery] = useState(false)
  const [galleryImageIndex, setGalleryImageIndex] = useState(0)

  const handleSave = () => {
    const itemId = item._id || item.id;
    const newSavedState = !isSaved
    setIsSaved(newSavedState)
    
    // Update local storage instantly
    try {
      const currentList = JSON.parse(localStorage.getItem('savedItems') || '[]')
      const newList = newSavedState 
        ? [...currentList, itemId] 
        : currentList.filter(id => id !== itemId)
      localStorage.setItem('savedItems', JSON.stringify(newList))
      localStorage.setItem('lastSaveTime', Date.now().toString())
    } catch(e) {}
    
    // Sync with backend
    const userStr = localStorage.getItem('user')
    if (userStr) {
      const user = JSON.parse(userStr)
      if (newSavedState) {
        saveItemAPI(user.id, 'flats', item)
      } else {
        removeSavedItemAPI(user.id, 'flats', itemId)
      }
    }
  }

  const handleShare = () => {
    const url = window.location.href;
    
    const fallbackCopyTextToClipboard = (text) => {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.top = "0";
      textArea.style.left = "0";
      textArea.style.position = "fixed";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
      } catch (err) {}
      document.body.removeChild(textArea);
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        setShowCopied(true);
        setTimeout(() => setShowCopied(false), 2000);
      }).catch(() => {
        fallbackCopyTextToClipboard(url);
      });
    } else {
      fallbackCopyTextToClipboard(url);
    }
  }

  const openGallery = (index = 0) => {
    setGalleryImageIndex(index)
    setShowGallery(true)
  }

  const closeGallery = () => {
    setShowGallery(false)
  }

  // Lock background scroll when gallery is open
  useEffect(() => {
    if (showGallery) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'auto'
    }
    return () => {
      document.body.style.overflow = 'auto'
    }
  }, [showGallery])

  const images = (item.images && item.images.length > 0) ? item.images : [
    item.featuredImage || item.image || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=400',
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400',
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=400'
  ]

  const tabs = ['Offers', 'Amenities', 'Reviews']

  const allReviews = [
    {
      name: 'Rahul Sharma',
      date: '2 days ago',
      rating: '4.5',
      text: 'Great place with excellent facilities. The rooms are clean and well-maintained. Staff is very helpful and friendly.'
    },
    {
      name: 'Priya Patel',
      date: '1 week ago',
      rating: '5.0',
      text: 'Amazing experience! The food is delicious and the location is perfect. Highly recommended for students.'
    },
    {
      name: 'Amit Kumar',
      date: '2 weeks ago',
      rating: '4.0',
      text: 'Good hostel with decent amenities. WiFi speed could be better but overall a nice place to stay.'
    },
    {
      name: 'Sneha Reddy',
      date: '3 weeks ago',
      rating: '4.8',
      text: 'Loved the cleanliness and the friendly environment. The common areas are well maintained.'
    },
    {
      name: 'Vikram Singh',
      date: '1 month ago',
      rating: '4.2',
      text: 'Value for money. Good security and the location is convenient for college students.'
    }
  ]

  const displayedReviews = allReviews.slice(0, reviewsPage * 2)
  const hasMoreReviews = displayedReviews.length < allReviews.length

  const handleScroll = (e) => {
    const bottom = e.target.scrollHeight - e.target.scrollTop === e.target.clientHeight
    if (bottom && hasMoreReviews && !reviewsLoading && activeTab === 'Reviews') {
      setReviewsLoading(true)
      setTimeout(() => {
        setReviewsPage(prev => prev + 1)
        setReviewsLoading(false)
      }, 1000)
    }
  }

  const styles = {
    container: {
      minHeight: '100vh',
      background: '#1a1a1a',
      paddingBottom: '80px'
    },
    imageSection: {
      position: 'relative',
      height: '420px',
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gridTemplateRows: '1fr 1fr',
      gap: '4px',
      padding: '4px'
    },
    mainImage: {
      gridRow: '1 / 3',
      gridColumn: '1',
      borderRadius: '12px',
      overflow: 'hidden',
      position: 'relative'
    },
    smallImage: {
      borderRadius: '12px',
      overflow: 'hidden',
      position: 'relative'
    },
    image: {
      width: '100%',
      height: '100%',
      objectFit: 'cover'
    },
    backButton: {
      position: 'absolute',
      top: '16px',
      left: '16px',
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: 'rgba(26, 26, 26, 0.8)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      border: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      zIndex: 10
    },
    backIcon: {
      width: '20px',
      height: '20px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2.5',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    topRightButtons: {
      position: 'absolute',
      top: '16px',
      right: '16px',
      display: 'flex',
      gap: '8px',
      zIndex: 10
    },
    iconButton: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: 'rgba(26, 26, 26, 0.8)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      border: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer'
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
    viewGalleryButton: {
      position: 'absolute',
      bottom: '12px',
      right: '12px',
      padding: '8px 16px',
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      border: 'none',
      borderRadius: '8px',
      fontSize: '13px',
      fontWeight: '600',
      color: '#1a1a1a',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: 'pointer',
      zIndex: 10
    },
    content: {
      padding: '12px 16px 16px'
    },
    header: {
      marginBottom: '12px'
    },
    nameRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '6px',
      gap: '12px'
    },
    name: {
      fontSize: '22px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      flex: 1,
      lineHeight: '1.2',
      paddingRight: '8px'
    },
    ratingBox: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: '0',
      flexShrink: 0,
      minWidth: '50px',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      borderRadius: '8px',
      overflow: 'hidden'
    },
    rating: {
      padding: '6px 10px',
      background: '#00b207',
      fontSize: '14px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '2px'
    },
    reviewCount: {
      fontSize: '11px',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      padding: '4px 6px',
      background: 'transparent',
      textAlign: 'center',
      borderTop: '1px solid rgba(255, 255, 255, 0.2)'
    },
    cuisine: {
      fontSize: '13px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '4px'
    },
    address: {
      fontSize: '12px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      lineHeight: '1.4',
      marginBottom: '6px'
    },
    timing: {
      fontSize: '12px',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '12px'
    },
    closed: {
      color: '#dc2626',
      fontWeight: '600'
    },
    opens: {
      color: '#ffffff',
      fontWeight: '600'
    },
    actionButtons: {
      display: 'flex',
      gap: '8px',
      marginBottom: '12px'
    },
    actionButton: {
      flex: 1,
      padding: '10px 8px',
      background: 'rgba(40, 40, 40, 0.8)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '10px',
      fontSize: '12px',
      fontWeight: '500',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '4px',
      transition: 'all 0.2s ease',
      whiteSpace: 'nowrap',
      minWidth: 0,
      overflow: 'hidden'
    },
    actionIcon: {
      width: '14px',
      height: '14px'
    },
    tabs: {
      display: 'flex',
      gap: '0',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      marginBottom: '12px',
      overflowX: 'auto',
      scrollbarWidth: 'none',
      msOverflowStyle: 'none',
      padding: '0 16px'
    },
    tab: {
      padding: '12px 20px',
      fontSize: '13px',
      fontWeight: '500',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: 'pointer',
      borderBottom: '2px solid transparent',
      transition: 'all 0.2s ease',
      whiteSpace: 'nowrap',
      flex: 1,
      textAlign: 'center'
    },
    tabActive: {
      color: '#ffffff',
      borderBottom: '2px solid #ffffff'
    },
    sectionTitle: {
      fontSize: '15px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '10px'
    },
    offerCard: {
      background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%)',
      borderRadius: '14px',
      padding: '14px',
      marginBottom: '10px',
      position: 'relative',
      overflow: 'hidden'
    },
    offerBadge: {
      position: 'absolute',
      top: '12px',
      left: '12px',
      padding: '4px 10px',
      background: 'rgba(255, 255, 255, 0.2)',
      borderRadius: '6px',
      fontSize: '11px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      letterSpacing: '0.5px'
    },
    offerContent: {
      marginTop: '28px'
    },
    offerTitle: {
      fontSize: '26px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '10px',
      lineHeight: '1.1'
    },
    offerDetails: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-end'
    },
    offerInfo: {
      flex: 1
    },
    offerTime: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '3px'
    },
    offerSlots: {
      fontSize: '11px',
      color: 'rgba(255, 255, 255, 0.8)',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    bookNowButton: {
      padding: '8px 16px',
      background: 'rgba(255, 255, 255, 0.2)',
      border: 'none',
      borderRadius: '8px',
      fontSize: '13px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    cashbackBanner: {
      background: 'linear-gradient(90deg, #7c3aed 0%, #a855f7 100%)',
      borderRadius: '12px',
      padding: '12px 14px',
      marginBottom: '12px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      cursor: 'pointer'
    },
    cashbackText: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    chevronIcon: {
      width: '16px',
      height: '16px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    bottomButtons: {
      position: 'fixed',
      bottom: 0,
      left: 0,
      right: 0,
      padding: '12px 16px 16px',
      background: 'rgba(26, 26, 26, 0.7)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      display: 'flex',
      gap: '12px',
      zIndex: 100
    },
    bottomButton: {
      flex: 1,
      padding: '14px',
      borderRadius: '10px',
      fontSize: '15px',
      fontWeight: '600',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    bookTableButton: {
      background: 'transparent',
      border: '1px solid rgba(255, 255, 255, 0.3)',
      color: '#ffffff'
    },
    payBillButton: {
      background: '#ffffff',
      border: 'none',
      color: '#1a1a1a'
    }
  }

  return (
    <div style={styles.container}>
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          .content::-webkit-scrollbar {
            display: none;
          }
        `}
      </style>
      {/* Image Gallery */}
      <div style={styles.imageSection}>
        <div style={styles.mainImage} onClick={() => openGallery(0)}>
          <img src={images[0]} alt="Main" style={styles.image} />
        </div>
        <div style={styles.smallImage} onClick={() => openGallery(1)}>
          <img src={images[1]} alt="Gallery 1" style={styles.image} />
        </div>
        <div style={styles.smallImage} onClick={() => openGallery(2)}>
          <img src={images[2]} alt="Gallery 2" style={styles.image} />
          <button style={styles.viewGalleryButton} onClick={(e) => { e.stopPropagation(); openGallery(0); }}>View gallery</button>
        </div>

        <button style={styles.backButton} onClick={onBack}>
          <svg style={styles.backIcon} viewBox="0 0 24 24">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>

        <div style={styles.topRightButtons}>
          <button 
            style={styles.iconButton}
            onClick={handleSave}
          >
            <svg 
              style={{
                ...styles.icon,
                fill: isSaved ? '#ff5722' : 'none',
                stroke: isSaved ? '#ff5722' : '#ffffff'
              }} 
              viewBox="0 0 24 24"
            >
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
          <button style={styles.iconButton} onClick={handleShare}>
            {showCopied ? (
              <svg style={{...styles.icon, stroke: '#ff5722'}} viewBox="0 0 24 24">
                <polyline points="20 6 9 17 4 12" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg style={styles.icon} viewBox="0 0 24 24">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="content" style={styles.content} onScroll={handleScroll}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.nameRow}>
            <h1 style={styles.name}>{item.name}</h1>
            <div style={styles.ratingBox}>
              <div style={styles.rating}>
                {item.bhk || '1 BHK'}
              </div>
              <div style={styles.reviewCount}>{item.reviews || 'No'} reviews</div>
            </div>
          </div>
          <div style={styles.cuisine}>{item.type || 'Flat'} · {item.furnishing || 'Furnished'} · ₹{item.rent}/mo</div>
          <div style={styles.address}>
            {item.location}
          </div>
          <div style={styles.timing}>
            <span style={styles.opens}>Available: {item.available || 'Immediate'}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={styles.actionButtons}>
          <button style={styles.actionButton}>
            <svg style={{...styles.icon, width: '14px', height: '14px'}} viewBox="0 0 24 24">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            Reviews
          </button>
          <button style={styles.actionButton}>
            <svg style={{...styles.icon, width: '14px', height: '14px'}} viewBox="0 0 24 24">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            Directions
          </button>
          <button 
            style={styles.actionButton}
            onClick={() => window.location.href = `tel:${item.contact}`}
          >
            <svg style={{...styles.icon, width: '14px', height: '14px'}} viewBox="0 0 24 24">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            Call now
          </button>
        </div>

        {/* Tabs */}
        <div style={styles.tabs}>
          {['Details', 'Amenities', 'Reviews'].map((tab) => (
            <div
              key={tab}
              style={{
                ...styles.tab,
                ...(activeTab === (tab === 'Details' ? 'Offers' : tab) ? styles.tabActive : {})
              }}
              onClick={() => setActiveTab(tab === 'Details' ? 'Offers' : tab)}
            >
              {tab}
            </div>
          ))}
        </div>

        {/* Details Section */}
        {activeTab === 'Offers' && (
          <>
            <div style={styles.sectionTitle}>Flat Description</div>
            
            <div style={{
              background: 'rgba(30, 30, 30, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: '6px',
              padding: '16px',
              color: '#fff',
              fontSize: '14px',
              lineHeight: '1.6',
              fontFamily: "'Okra', sans-serif",
              whiteSpace: 'pre-wrap',
              marginBottom: '16px'
            }}>
              {item.description || 'Spacious and well-ventilated flat available for rent. Perfect for students and small families.'}
            </div>

            {item.rules && (
              <>
                <div style={styles.sectionTitle}>House Rules</div>
                <div style={{
                  background: 'rgba(30, 30, 30, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: '6px',
                  padding: '16px',
                  color: '#ccc',
                  fontSize: '13px',
                  lineHeight: '1.6',
                  fontFamily: "'Okra', sans-serif",
                  whiteSpace: 'pre-wrap'
                }}>
                  {item.rules}
                </div>
              </>
            )}
          </>
        )}

        {/* Amenities Section */}
        {activeTab === 'Amenities' && (
          <>
            <div style={styles.sectionTitle}>Available Amenities</div>
            
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              marginBottom: '16px'
            }}>
              {item.amenities && item.amenities.length > 0 ? item.amenities.map((amenity, index) => (
                <div
                  key={index}
                  style={{
                    background: 'rgba(30, 30, 30, 0.8)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    borderRadius: '6px',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px'
                  }}
                >
                  <div style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: '#ff5722',
                    flexShrink: 0
                  }} />
                  <div style={{
                    fontSize: '13px',
                    fontWeight: '500',
                    color: '#fff',
                    fontFamily: "'Okra', sans-serif"
                  }}>
                    {amenity}
                  </div>
                </div>
              )) : (
                <div style={{ color: '#999', fontSize: '13px', fontFamily: "'Okra', sans-serif" }}>No specific amenities listed.</div>
              )}
            </div>

            <div style={{
              background: 'rgba(30, 30, 30, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: '6px',
              padding: '12px 14px',
              marginBottom: '10px'
            }}>
              <div style={{
                fontSize: '11px',
                fontWeight: '600',
                color: '#666',
                fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                marginBottom: '10px',
                textTransform: 'uppercase',
                letterSpacing: '0.8px'
              }}>
                Room Features
              </div>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '6px'
            }}>
              {(item.roomFeatures || ['Attached Bathroom', 'Balcony', 'Wardrobe', 'Modular Kitchen', 'Fans', 'Lights']).map((feature, idx) => (
                <span
                  key={idx}
                  style={{
                    padding: '4px 10px',
                    background: 'transparent',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: '500',
                    color: '#999',
                    fontFamily: "'Okra', sans-serif"
                  }}
                >
                  {feature}
                </span>
              ))}
            </div>
            </div>

            <div style={{
              background: 'rgba(30, 30, 30, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: '6px',
              padding: '12px 14px'
            }}>
              <div style={{
                fontSize: '11px',
                fontWeight: '600',
                color: '#666',
                fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                marginBottom: '10px',
                textTransform: 'uppercase',
                letterSpacing: '0.8px'
              }}>
                Common Areas
              </div>
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '6px'
              }}>
                {['Lobby', 'Terrace', 'Garden', 'Play Area', 'Visitor Parking'].map((area, idx) => (
                  <span
                    key={idx}
                    style={{
                      padding: '4px 10px',
                      background: 'transparent',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '4px',
                      fontSize: '11px',
                      fontWeight: '500',
                      color: '#999',
                      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
                    }}
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Reviews Section */}
        {activeTab === 'Reviews' && (
          <ReviewSection itemId={item._id || item.id} type="flat" />
        )}
      </div>

      {/* Bottom Buttons */}
      <div style={styles.bottomButtons}>
        <button style={{...styles.bottomButton, ...styles.bookTableButton}}>
          Contact Owner
        </button>
        <button style={{...styles.bottomButton, ...styles.payBillButton}}>
          Book Visit
        </button>
      </div>

      {/* Image Gallery Modal */}
      <ImageGalleryModal
        isOpen={showGallery}
        onClose={closeGallery}
        images={images}
        initialIndex={galleryImageIndex}
      />
    </div>
  )
}

export default FlatDetail
