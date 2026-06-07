import { useState } from 'react'
import { saveItemAPI, removeSavedItemAPI } from '../services/api'
import ReviewSection from '../components/ReviewSection'

const ChefDetail = ({ item, onBack }) => {
  const [activeTab, setActiveTab] = useState('Specialties')
  const [isSaved, setIsSaved] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('savedItems') || '[]')
      return saved.includes(item?._id || item?.id)
    } catch(e) { return false }
  })
  const [showCopied, setShowCopied] = useState(false)

  const tabs = ['Specialties', 'Menu', 'Reviews']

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
        saveItemAPI(user.id, 'chefs', item)
      } else {
        removeSavedItemAPI(user.id, 'chefs', itemId)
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

  // Format price to use K for thousands
  const formatPrice = (price) => {
    if (!price) return price
    const match = price.match(/₹(\d+,?\d+)/)
    if (match) {
      const amount = match[1].replace(/,/g, '')
      if (parseInt(amount) >= 1000) {
        return `₹${(parseInt(amount) / 1000).toFixed(amount % 1000 === 0 ? 0 : 1)}k`
      }
    }
    return price
  }

  const menuItems = [
    { category: 'Starters', items: ['Paneer Tikka', 'Veg Spring Rolls', 'Crispy Corn', 'Mushroom Soup'] },
    { category: 'Main Course', items: ['Butter Chicken', 'Dal Makhani', 'Paneer Butter Masala', 'Veg Biryani'] },
    { category: 'Breads', items: ['Butter Naan', 'Garlic Naan', 'Tandoori Roti', 'Laccha Paratha'] },
    { category: 'Desserts', items: ['Gulab Jamun', 'Ras Malai', 'Gajar Halwa', 'Ice Cream'] }
  ]

  const certifications = [
    { name: 'Professional Chef Certification', year: '2018' },
    { name: 'Food Safety & Hygiene', year: '2019' },
    { name: 'Advanced Culinary Arts', year: '2020' }
  ]

  const reviews = [
    { name: 'Aditya Sharma', date: '5 days ago', rating: '5.0', text: 'Exceptional cooking skills! The food was restaurant quality. Highly professional and punctual.' },
    { name: 'Kavita Reddy', date: '2 weeks ago', rating: '4.9', text: 'Amazing chef! Every dish was perfectly cooked and beautifully presented. Worth every penny.' },
    { name: 'Vikram Patel', date: '3 weeks ago', rating: '4.8', text: 'Great experience for our party. Guests loved the food. Very creative with menu planning.' }
  ]

  const styles = {
    container: {
      minHeight: '100vh',
      background: '#1a1a1a',
      paddingBottom: '80px',
      overflowY: 'auto'
    },
    coverSection: {
      position: 'relative',
      height: '220px',
      background: 'linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)',
      overflow: 'hidden'
    },
    coverImage: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      opacity: 0.3
    },
    gridOverlay: {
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
      pointerEvents: 'none',
      zIndex: 1
    },
    bottomGradient: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: '120px',
      background: 'linear-gradient(to top, rgba(26, 26, 26, 0.9) 0%, rgba(26, 26, 26, 0.6) 40%, transparent 100%)',
      pointerEvents: 'none',
      zIndex: 2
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
    badgeContainer: {
      position: 'absolute',
      top: '16px',
      left: '50%',
      transform: 'translateX(-50%)',
      padding: '6px 16px',
      background: 'linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)',
      borderRadius: '20px',
      fontSize: '11px',
      fontWeight: '700',
      color: '#000000',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      letterSpacing: '0.5px',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
      zIndex: 10
    },
    profileCard: {
      position: 'relative',
      marginTop: '-50px',
      marginLeft: '16px',
      marginRight: '16px',
      background: 'rgba(40, 40, 40, 0.95)',
      borderRadius: '16px',
      padding: '16px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
      zIndex: 5
    },
    profileHeader: {
      display: 'flex',
      gap: '12px',
      marginBottom: '14px'
    },
    profileImageContainer: {
      position: 'relative',
      flexShrink: 0
    },
    profileImage: {
      width: '70px',
      height: '70px',
      borderRadius: '12px',
      objectFit: 'cover',
      border: '3px solid #4caf50'
    },
    verifiedBadge: {
      position: 'absolute',
      bottom: '-2px',
      right: '-4px',
      width: '20px',
      height: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2
    },
    profileInfo: {
      flex: 1,
      minWidth: 0
    },
    name: {
      fontSize: '16px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '2px',
      lineHeight: '1.2',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    specialization: {
      fontSize: '11px',
      color: '#4caf50',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      fontWeight: '600',
      marginBottom: '3px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    meta: {
      fontSize: '10px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '4px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    ratingRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    ratingBadge: {
      padding: '2px 6px',
      background: '#4caf50',
      borderRadius: '4px',
      fontSize: '10px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      display: 'flex',
      alignItems: 'center',
      gap: '1px'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '8px',
      paddingTop: '10px',
      borderTop: '1px solid rgba(255, 255, 255, 0.1)'
    },
    statItem: {
      textAlign: 'center'
    },
    statValue: {
      fontSize: '13px',
      fontWeight: '700',
      color: '#4caf50',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '2px',
      lineHeight: '1.2',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    statLabel: {
      fontSize: '9px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      lineHeight: '1.2',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap'
    },
    content: {
      padding: '12px 16px 16px'
    },
    tabs: {
      display: 'flex',
      gap: '0',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      marginBottom: '16px',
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
      fontSize: '16px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '12px'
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
    contactButton: {
      background: 'transparent',
      border: '1px solid rgba(76, 175, 80, 0.5)',
      color: '#4caf50'
    },
    bookButton: {
      background: 'linear-gradient(135deg, #4caf50 0%, #2e7d32 100%)',
      border: 'none',
      color: '#ffffff'
    }
  }

  const handleCall = () => {
    window.location.href = `tel:${item.contact}`
  }

  return (
    <div style={styles.container}>
      {/* Cover Section */}
      <div style={styles.coverSection}>
        <img 
          src={item.image} 
          alt="Cover"
          style={styles.coverImage}
        />
        
        {/* Grid Overlay */}
        <div style={styles.gridOverlay} />
        
        {/* Bottom Darkening Gradient */}
        <div style={styles.bottomGradient} />
        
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
                fill: isSaved ? '#4caf50' : 'none',
                stroke: isSaved ? '#4caf50' : '#ffffff'
              }} 
              viewBox="0 0 24 24"
            >
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
            </svg>
          </button>
          <button style={styles.iconButton} onClick={handleShare}>
            {showCopied ? (
              <svg style={{...styles.icon, stroke: '#4caf50'}} viewBox="0 0 24 24">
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

      {/* Profile Card */}
      <div style={styles.profileCard}>
        <div style={styles.profileHeader}>
          <div style={styles.profileImageContainer}>
            <img 
              src={item.image} 
              alt={item.name}
              style={styles.profileImage}
            />
            {item.verified && (
              <div style={styles.verifiedBadge}>
                <svg
                  viewBox="0 0 24 24"
                  width="100%"
                  height="100%"
                  style={{ overflow: 'visible', filter: 'drop-shadow(0 1.5px 2px rgba(0,0,0,0.4))' }}
                >
                  {/* Perfect rosette background */}
                  <path
                    fill="#4caf50"
                    d="M23 12l-2.44-2.78.34-3.68-3.61-.82-1.89-3.18L12 3 8.6 1.54 6.71 4.72l-3.61.81.34 3.68L1 12l2.44 2.78-.34 3.69 3.61.82 1.89 3.18L12 21l3.4 1.46 1.89-3.18 3.61-.82-.34-3.68z"
                  />
                  {/* Perfect check mark shape */}
                  <path
                    fill="#ffffff"
                    d="M10 17l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z"
                  />
                </svg>
              </div>
            )}
          </div>

          <div style={styles.profileInfo}>
            <h1 style={styles.name}>{item.name}</h1>
            <div style={styles.specialization}>{item.cuisine}</div>
            <div style={styles.meta}>{item.experience || 0} yrs exp • {item.availability || 'Available'}</div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <div style={styles.ratingRow}>
                <div style={{
                  fontSize: '10px',
                  fontWeight: '600',
                  color: '#fff',
                  fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
                }}>
                  {item.cuisine || 'Veg'}
                </div>
                <span style={{ fontSize: '10px', color: '#999999', fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif" }}>
                  {item.location}
                </span>
              </div>
              <div style={{
                fontSize: '9px',
                fontWeight: '600',
                color: '#666',
                fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Non-Veg
              </div>
            </div>
          </div>
        </div>

        <div style={styles.statsGrid}>
          <div style={styles.statItem}>
            <div style={styles.statValue}>₹{item.price}/mo</div>
            <div style={styles.statLabel}>Price</div>
          </div>
          <div style={styles.statItem}>
            <div style={styles.statValue}>{item.location}</div>
            <div style={styles.statLabel}>Location</div>
          </div>
          <div style={styles.statItem}>
            <div style={styles.statValue}>{item.specialties?.length || 3}</div>
            <div style={styles.statLabel}>Cuisines</div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={styles.content}>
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

        {/* Specialties Section */}
        {activeTab === 'Specialties' && (
          <>
            <div style={styles.sectionTitle}>Cuisine Expertise</div>
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '6px',
              marginBottom: '20px'
            }}>
              {(item.specialties || []).map((specialty, idx) => (
                <span
                  key={idx}
                  style={{
                    padding: '5px 12px',
                    background: 'transparent',
                    border: '1px solid rgba(255, 255, 255, 0.15)',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: '500',
                    color: '#999',
                    fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
                  }}
                >
                  {specialty}
                </span>
              ))}
            </div>

            <div style={styles.sectionTitle}>Certifications</div>
            {certifications.map((cert, index) => (
              <div
                key={index}
                style={{
                  background: 'rgba(30, 30, 30, 0.8)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: '6px',
                  padding: '12px 14px',
                  marginBottom: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}
              >
                <div style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: '#666',
                  flexShrink: 0
                }} />
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: '13px',
                    fontWeight: '600',
                    color: '#ffffff',
                    fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
                    marginBottom: '2px'
                  }}>
                    {cert.name}
                  </div>
                  <div style={{
                    fontSize: '11px',
                    color: '#666',
                    fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
                  }}>
                    Certified in {cert.year}
                  </div>
                </div>
              </div>
            ))}

            <div style={{
              background: 'rgba(30, 30, 30, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: '6px',
              padding: '12px 14px',
              marginTop: '16px'
            }}>
              <div style={{
                fontSize: '11px',
                fontWeight: '600',
                color: '#666',
                fontFamily: "'Okra', sans-serif",
                marginBottom: '10px',
                textTransform: 'uppercase',
                letterSpacing: '0.8px'
              }}>
                About {item.name.split(' ')[0]}
              </div>
              <div style={{
                fontSize: '12px',
                color: '#eee',
                fontFamily: "'Okra', sans-serif",
                lineHeight: '1.6',
                whiteSpace: 'pre-wrap'
              }}>
                {item.description || `${item.experience} of professional cooking experience. Specialized in multiple cuisines. Certified and trained professional. Available for events and daily cooking. Maintains highest hygiene standards.`}
              </div>
            </div>
          </>
        )}

        {/* Menu Section */}
        {activeTab === 'Menu' && (
          <>
            <div style={styles.sectionTitle}>Signature Dishes & Menu</div>
            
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
              {item.signatureDishes || 'The chef has not listed specific signature dishes yet. You can discuss a custom menu during your consultation.'}
            </div>

            <div style={{
              background: 'rgba(30, 30, 30, 0.8)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: '6px',
              padding: '12px 14px',
              marginTop: '16px'
            }}>
              <div style={{
                fontSize: '11px',
                fontWeight: '600',
                color: '#666',
                fontFamily: "'Okra', sans-serif",
                marginBottom: '10px',
                textTransform: 'uppercase',
                letterSpacing: '0.8px'
              }}>
                Custom Menu Available
              </div>
              <div style={{
                fontSize: '12px',
                color: '#999',
                fontFamily: "'Okra', sans-serif",
                lineHeight: '1.6'
              }}>
                Menu can be customized based on your preferences, dietary requirements, and occasion. 
                Discuss your requirements directly with the chef.
              </div>
            </div>
          </>
        )}

        {/* Reviews Section */}
        {activeTab === 'Reviews' && (
          <ReviewSection itemId={item._id || item.id} type="chef" />
        )}
      </div>

      {/* Bottom Buttons */}
      <div style={styles.bottomButtons}>
        <button 
          style={{...styles.bottomButton, ...styles.contactButton}}
          onClick={handleCall}
        >
          Call Chef
        </button>
        <button style={{...styles.bottomButton, ...styles.bookButton}}>
          Book Appointment
        </button>
      </div>
    </div>
  )
}

export default ChefDetail
