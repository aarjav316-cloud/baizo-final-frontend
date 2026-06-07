import { useState } from 'react'
import { saveItemAPI, removeSavedItemAPI } from '../services/api'
import ReviewSection from '../components/ReviewSection'

const TiffinDetail = ({ item, onBack }) => {
  const [activeTab, setActiveTab] = useState('Menu')
  const [selectedMealPlan, setSelectedMealPlan] = useState('monthly')
  const [isSaved, setIsSaved] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('savedItems') || '[]')
      return saved.includes(item?._id || item?.id)
    } catch(e) { return false }
  })
  const [showCopied, setShowCopied] = useState(false)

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
        saveItemAPI(user.id, 'tiffins', item)
      } else {
        removeSavedItemAPI(user.id, 'tiffins', itemId)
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

  const images = (item.images && item.images.length > 0) ? item.images : [
    item.featuredImage || item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400',
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400',
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400'
  ]

  const tabs = ['Menu', 'Plans', 'Reviews']

  const weeklyMenu = [
    { day: 'Monday', lunch: 'Dal Tadka, Roti, Rice, Salad', dinner: 'Paneer Butter Masala, Roti, Rice' },
    { day: 'Tuesday', lunch: 'Rajma, Roti, Rice, Raita', dinner: 'Mix Veg, Roti, Rice' },
    { day: 'Wednesday', lunch: 'Chole, Bhature, Rice, Salad', dinner: 'Aloo Gobi, Roti, Rice' },
    { day: 'Thursday', lunch: 'Kadhi Pakora, Roti, Rice', dinner: 'Palak Paneer, Roti, Rice' },
    { day: 'Friday', lunch: 'Veg Biryani, Raita, Salad', dinner: 'Dal Makhani, Roti, Rice' },
    { day: 'Saturday', lunch: 'Pav Bhaji, Salad', dinner: 'Shahi Paneer, Roti, Rice' },
    { day: 'Sunday', lunch: 'Special Thali', dinner: 'Malai Kofta, Roti, Rice' }
  ]

  const mealPlans = [
    { type: 'Monthly', meals: 'Lunch + Dinner', price: '₹2,500', perMeal: '₹42/meal', savings: 'Save ₹500' },
    { type: 'Monthly', meals: 'Lunch Only', price: '₹1,500', perMeal: '₹50/meal', savings: 'Save ₹300' },
    { type: 'Monthly', meals: 'Dinner Only', price: '₹1,500', perMeal: '₹50/meal', savings: 'Save ₹300' },
    { type: 'Weekly', meals: 'Lunch + Dinner', price: '₹700', perMeal: '₹50/meal', savings: '' }
  ]

  const styles = {
    container: {
      minHeight: '100vh',
      background: '#1a1a1a',
      paddingBottom: '80px',
      overflowY: 'auto'
    },
    imageSection: {
      position: 'relative',
      height: '380px',
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gridTemplateRows: '1fr 1fr',
      gap: '4px',
      padding: '4px',
      marginBottom: '0'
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
    trialBadge: {
      position: 'absolute',
      bottom: '12px',
      right: '12px',
      padding: '8px 16px',
      background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      border: 'none',
      borderRadius: '8px',
      fontSize: '13px',
      fontWeight: '700',
      color: '#000000',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      zIndex: 10,
      letterSpacing: '0.5px'
    },
    content: {
      padding: '12px 16px 16px'
    },
    header: {
      marginBottom: '10px'
    },
    nameRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '4px',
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
      border: '1px solid rgba(255, 193, 7, 0.3)',
      borderRadius: '8px',
      overflow: 'hidden'
    },
    rating: {
      padding: '6px 10px',
      background: '#ffc107',
      fontSize: '14px',
      fontWeight: '700',
      color: '#000000',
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
      borderTop: '1px solid rgba(255, 193, 7, 0.3)'
    },
    cuisine: {
      fontSize: '13px',
      color: '#ffc107',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '3px',
      fontWeight: '600'
    },
    address: {
      fontSize: '12px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      lineHeight: '1.4',
      marginBottom: '4px'
    },
    timing: {
      fontSize: '12px',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '10px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    deliveryBadge: {
      padding: '4px 10px',
      background: 'rgba(76, 175, 80, 0.2)',
      border: '1px solid rgba(76, 175, 80, 0.4)',
      borderRadius: '6px',
      fontSize: '11px',
      fontWeight: '600',
      color: '#4caf50',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    actionButtons: {
      display: 'flex',
      gap: '8px',
      marginBottom: '10px'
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
    trialButton: {
      background: 'transparent',
      border: '1px solid rgba(255, 193, 7, 0.5)',
      color: '#ffc107'
    },
    subscribeButton: {
      background: 'linear-gradient(135deg, #ffc107 0%, #ff9800 100%)',
      border: 'none',
      color: '#000000'
    }
  }

  return (
    <div style={styles.container}>
      {/* Image Gallery */}
      <div style={styles.imageSection}>
        <div style={styles.mainImage}>
          <img src={images[0]} alt="Main" style={styles.image} />
        </div>
        <div style={styles.smallImage}>
          <img src={images[1]} alt="Gallery 1" style={styles.image} />
        </div>
        <div style={styles.smallImage}>
          <img src={images[2]} alt="Gallery 2" style={styles.image} />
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
                fill: isSaved ? '#ffc107' : 'none',
                stroke: isSaved ? '#ffc107' : '#ffffff'
              }} 
              viewBox="0 0 24 24"
            >
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
          <button style={styles.iconButton} onClick={handleShare}>
            {showCopied ? (
              <svg style={{...styles.icon, stroke: '#ffc107'}} viewBox="0 0 24 24">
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
      <div style={styles.content}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.nameRow}>
            <h1 style={styles.name}>{item.name}</h1>
            <div style={styles.ratingBox}>
              <div style={styles.rating}>
                {item.foodType || 'Veg'}
              </div>
              <div style={styles.reviewCount}>428+</div>
            </div>
          </div>
          <div style={{
            fontSize: '11px',
            color: '#666',
            fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
            marginBottom: '3px',
            fontWeight: '500',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            Pure Vegetarian • Home Style
          </div>
          <div style={styles.address}>
            {item.location} • Serving since 2018
          </div>
          <div style={{
            fontSize: '11px',
            color: '#666',
            fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
            marginBottom: '10px',
            fontWeight: '500'
          }}>
            Free Delivery • On-time Guarantee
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
            Location
          </button>
          <button style={styles.actionButton}>
            <svg style={{...styles.icon, width: '14px', height: '14px'}} viewBox="0 0 24 24">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            Call
          </button>
        </div>

        {/* Tabs */}
        <div style={styles.tabs}>
          {tabs.map((tab) => (
            <div
              key={tab}
              style={{
                ...styles.tab,
                ...(activeTab === tab ? styles.tabActive : {})
              }}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </div>
          ))}
        </div>

        {/* Menu Section */}
        {activeTab === 'Menu' && (
          <>
            <div style={styles.sectionTitle}>Weekly Menu Overview</div>
            
            <div style={{
              background: 'rgba(30, 30, 30, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: '6px',
              padding: '16px',
              color: '#fff',
              fontSize: '14px',
              lineHeight: '1.6',
              fontFamily: "'Okra', sans-serif",
              whiteSpace: 'pre-wrap'
            }}>
              {item.menu || 'The provider has not listed a specific weekly menu.'}
            </div>

            {item.rules && (
              <>
                <div style={{
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#666',
                  fontFamily: "'Okra', sans-serif",
                  marginTop: '16px',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.8px'
                }}>
                  Conditions & Rules
                </div>
                <div style={{
                  fontSize: '14px',
                  color: '#ccc',
                  fontFamily: "'Okra', sans-serif",
                  lineHeight: '1.6',
                  whiteSpace: 'pre-wrap'
                }}>
                  {item.rules}
                </div>
              </>
            )}
          </>
        )}

        {/* Plans Section */}
        {activeTab === 'Plans' && (
          <>
            <div style={styles.sectionTitle}>Subscription Plans</div>
            
            <div style={{
              background: 'linear-gradient(135deg, rgba(255, 193, 7, 0.15) 0%, rgba(255, 152, 0, 0.15) 100%)',
              border: '2px solid rgba(255, 193, 7, 0.5)',
              borderRadius: '12px',
              padding: '14px',
              marginBottom: '10px',
              position: 'relative'
            }}>
              <div style={{
                position: 'absolute',
                top: '-10px',
                right: '12px',
                background: '#ff9800',
                color: '#fff',
                fontSize: '10px',
                fontWeight: '700',
                padding: '4px 8px',
                borderRadius: '12px',
                fontFamily: "'Okra', sans-serif"
              }}>
                POPULAR
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#fff', fontSize: '15px', fontWeight: '700', fontFamily: "'Okra', sans-serif" }}>Monthly Plan</span>
                <span style={{ color: '#ff9800', fontSize: '18px', fontWeight: '700', fontFamily: "'Okra', sans-serif" }}>{item.price ? `₹${item.price}` : 'Ask Price'}</span>
              </div>
              <div style={{ color: '#ccc', fontSize: '12px', marginTop: '6px', fontFamily: "'Okra', sans-serif" }}>Delivered standard times (approx 30 meals).</div>
            </div>

            <div style={{
              background: 'rgba(40, 40, 40, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '12px',
              padding: '14px',
              marginBottom: '10px'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#fff', fontSize: '15px', fontWeight: '700', fontFamily: "'Okra', sans-serif" }}>Per Meal</span>
                <span style={{ color: '#fff', fontSize: '16px', fontWeight: '700', fontFamily: "'Okra', sans-serif" }}>{item.pricePerMeal || 'Ask Price'}</span>
              </div>
              <div style={{ color: '#ccc', fontSize: '12px', marginTop: '6px', fontFamily: "'Okra', sans-serif" }}>Single order meal.</div>
            </div>

            <div style={{
              background: 'rgba(76, 175, 80, 0.15)',
              border: '1px solid rgba(76, 175, 80, 0.3)',
              borderRadius: '12px',
              padding: '12px',
              marginTop: '12px'
            }}>
              <div style={{
                fontSize: '13px',
                fontWeight: '600',
                color: '#4caf50',
                fontFamily: "'Okra', sans-serif",
                marginBottom: '6px'
              }}>
                What's Included:
              </div>
              <div style={{
                fontSize: '12px',
                color: '#cccccc',
                fontFamily: "'Okra', sans-serif",
                lineHeight: '1.6'
              }}>
                • Fresh home-cooked meals daily<br/>
                • Free delivery to your doorstep<br/>
                • Customizable menu options<br/>
                • Pause/Resume anytime<br/>
                • No hidden charges
              </div>
            </div>
          </>
        )}

        {/* Reviews Section */}
        {activeTab === 'Reviews' && (
          <ReviewSection itemId={item._id || item.id} type="tiffin" />
        )}
      </div>

      {/* Bottom Buttons */}
      <div style={styles.bottomButtons}>
        <button style={{...styles.bottomButton, ...styles.trialButton}}>
          Start Free Trial
        </button>
        <button style={{...styles.bottomButton, ...styles.subscribeButton}}>
          Subscribe Now
        </button>
      </div>
    </div>
  )
}

export default TiffinDetail
