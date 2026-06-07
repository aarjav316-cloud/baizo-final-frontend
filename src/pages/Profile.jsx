import { useState, useEffect } from 'react'
import EditProfile from './EditProfile'
import GiveRoomOnRent from './GiveRoomOnRent'
import JoinAsMaid from './JoinAsMaid'
import JoinAsChef from './JoinAsChef'
import TiffinCentre from './TiffinCentre'
import ListFlat from './ListFlat'
import AllBookings from './AllBookings'
import OffersCoupons from './OffersCoupons'
import PaymentMethods from './PaymentMethods'
import BaisoWallet from './BaisoWallet'
import HelpSupport from './HelpSupport'
import DeleteAccount from './DeleteAccount'
const Profile = ({ onBack, onLogout, phoneNumber = '+91 9238868090' }) => {
  const [activePage, setActivePage] = useState('profile')
  const [activeBookingTab, setActiveBookingTab] = useState('Hostels')
  const [profileData, setProfileData] = useState({
    name: 'Guest',
    email: '',
    birthday: '',
    gender: '',
    profilePhoto: ''
  })

  // Load user data from localStorage on mount
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user') || '{}')
    console.log('Loading user data from localStorage:', userData)
    if (userData) {
      setProfileData({
        name: userData.name || 'Guest',
        email: userData.email || '',
        birthday: userData.birthday || '',
        gender: userData.gender || '',
        anniversary: userData.anniversary || '',
        state: userData.state || 'Madhya Pradesh',
        profilePhoto: userData.profilePhoto || localStorage.getItem('profilePhoto') || ''
      })
    }
  }, [])

  // Also update when returning from edit page
  useEffect(() => {
    if (activePage === 'profile') {
      const userData = JSON.parse(localStorage.getItem('user') || '{}')
      if (userData) {
        setProfileData({
          name: userData.name || 'Guest',
          email: userData.email || '',
          birthday: userData.birthday || '',
          gender: userData.gender || '',
          anniversary: userData.anniversary || '',
          state: userData.state || 'Madhya Pradesh',
          profilePhoto: userData.profilePhoto || localStorage.getItem('profilePhoto') || ''
        })
      }
    }
  }, [activePage])

  // Calculate profile completion
  const calculateCompletion = () => {
    let completed = 0
    const totalFields = 4
    
    if (profileData.name && profileData.name !== 'Guest') completed++
    if (profileData.email) completed++
    if (profileData.birthday) completed++
    if (profileData.gender) completed++
    
    return { completed, total: totalFields, percentage: (completed / totalFields) * 100 }
  }

  const completion = calculateCompletion()
  const styles = {
    container: {
      minHeight: '100vh',
      background: '#1a1a1a',
      display: 'flex',
      flexDirection: 'column',
      paddingBottom: '20px'
    },
    header: {
      padding: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      marginBottom: '16px',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
    },
    backButton: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      background: 'transparent',
      border: 'none',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    backIcon: {
      width: '24px',
      height: '24px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    headerTitle: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    content: {
      padding: '0 16px'
    },
    profileCard: {
      background: 'linear-gradient(135deg, #3d2f5f 0%, #1a1a1a 100%)',
      borderRadius: '16px',
      padding: '16px',
      marginBottom: '16px',
      position: 'relative',
      overflow: 'hidden'
    },
    profileHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      marginBottom: '12px'
    },
    avatarContainer: {
      position: 'relative',
      width: '64px',
      height: '64px'
    },
    avatarCircle: {
      width: '64px',
      height: '64px',
      borderRadius: '50%',
      background: 'linear-gradient(135deg, #4a4a6a 0%, #2d2d4a 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative'
    },
    avatarIcon: {
      width: '32px',
      height: '32px',
      fill: 'none',
      stroke: '#999999',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    progressRing: {
      position: 'absolute',
      top: '-3px',
      left: '-3px',
      width: '70px',
      height: '70px',
      transform: 'rotate(-90deg)'
    },
    profileInfo: {
      flex: 1
    },
    guestName: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '2px'
    },
    phoneText: {
      fontSize: '13px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '2px'
    },
    stepsText: {
      fontSize: '12px',
      color: '#7c6ef5',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    completeMessage: {
      fontSize: '12px',
      color: '#cccccc',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      lineHeight: '1.4',
      marginBottom: '0',
      paddingRight: '50px',
      paddingTop: '12px',
      borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      marginTop: '12px'
    },
    arrowButton: {
      width: '28px',
      height: '28px',
      borderRadius: '50%',
      background: 'rgba(255, 255, 255, 0.1)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      position: 'absolute',
      right: '16px',
      bottom: '14px'
    },
    arrowIcon: {
      width: '16px',
      height: '16px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    passCard: {
      background: 'linear-gradient(135deg, #3d2f5f 0%, #1a1a1a 100%)',
      borderRadius: '16px',
      padding: '14px 16px',
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      border: '1px solid rgba(255, 255, 255, 0.1)'
    },
    passContent: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    passLogo: {
      fontSize: '14px',
      fontWeight: '700',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      lineHeight: '1.2'
    },
    passText: {
      fontSize: '14px',
      fontWeight: '500',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    chevronIcon: {
      width: '20px',
      height: '20px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    sectionTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '12px',
      marginTop: '8px'
    },
    bookingsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '10px',
      marginBottom: '20px'
    },
    bookingCard: {
      background: 'rgba(40, 40, 40, 0.8)',
      borderRadius: '12px',
      padding: '14px 10px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      gap: '6px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      minHeight: '80px'
    },
    bookingIcon: {
      width: '22px',
      height: '22px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      marginBottom: '2px'
    },
    bookingLabel: {
      fontSize: '12px',
      fontWeight: '500',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      lineHeight: '1.3'
    },
    workGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '10px',
      marginBottom: '20px'
    },
    workCard: {
      background: 'rgba(40, 40, 40, 0.8)',
      borderRadius: '12px',
      padding: '14px 10px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      minHeight: '90px'
    },
    workIcon: {
      width: '28px',
      height: '28px',
      fill: 'none',
      stroke: '#7c6ef5',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      marginBottom: '4px'
    },
    workLabel: {
      fontSize: '12px',
      fontWeight: '500',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      lineHeight: '1.3',
      textAlign: 'center'
    },
    menuList: {
      background: 'rgba(40, 40, 40, 0.8)',
      borderRadius: '12px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      overflow: 'hidden',
      marginBottom: '20px'
    },
    menuItem: {
      padding: '16px 20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      background: 'transparent'
    },
    menuItemLast: {
      borderBottom: 'none'
    },
    menuContent: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    menuIconWrapper: {
      width: '24px',
      height: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    menuIcon: {
      width: '20px',
      height: '20px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    menuLabel: {
      fontSize: '15px',
      fontWeight: '500',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    }
  }

  const handleMenuClick = (id) => {
    if (id === 'logout') {
      if (onLogout) {
        onLogout()
      }
    }
  }

  if (activePage === 'edit') {
    return (
      <EditProfile 
        onBack={() => setActivePage('profile')} 
        onSave={(data) => {
          setProfileData(data)
          setActivePage('profile')
        }}
        initialData={profileData}
        phoneNumber={phoneNumber} 
      />
    )
  }

  if (activePage === 'room_rent') {
    return <GiveRoomOnRent onBack={() => setActivePage('profile')} onSave={() => setActivePage('profile')} />
  }

  if (activePage === 'maid') {
    return <JoinAsMaid onBack={() => setActivePage('profile')} onSave={() => setActivePage('profile')} />
  }

  if (activePage === 'chef') {
    return <JoinAsChef onBack={() => setActivePage('profile')} onSave={() => setActivePage('profile')} />
  }

  if (activePage === 'tiffin') {
    return <TiffinCentre onBack={() => setActivePage('profile')} onSave={() => setActivePage('profile')} />
  }

  if (activePage === 'flat') {
    return <ListFlat onBack={() => setActivePage('profile')} onSave={() => setActivePage('profile')} />
  }

  if (activePage === 'bookings') {
    return <AllBookings onBack={() => setActivePage('profile')} initialTab={activeBookingTab} />
  }

  if (activePage === 'offers') {
    return <OffersCoupons onBack={() => setActivePage('profile')} />
  }

  if (activePage === 'payment_methods') {
    return <PaymentMethods onBack={() => setActivePage('profile')} />
  }

  if (activePage === 'wallet') {
    return <BaisoWallet onBack={() => setActivePage('profile')} />
  }

  if (activePage === 'help') {
    return <HelpSupport onBack={() => setActivePage('profile')} />
  }

  if (activePage === 'delete_account') {
    return <DeleteAccount onBack={() => setActivePage('profile')} onLogout={onLogout} />
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <button 
          style={styles.backButton}
          onClick={onBack}
        >
          <svg style={styles.backIcon} viewBox="0 0 24 24">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <div style={styles.headerTitle}>Profile</div>
      </div>

      <div style={styles.content}>
        {/* Profile Card */}
        <div style={styles.profileCard}>
          <div style={styles.profileHeader}>
            <div style={styles.avatarContainer}>
              <div style={styles.avatarCircle}>
                {profileData.profilePhoto ? (
                  <img src={profileData.profilePhoto} alt="Profile" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                ) : (
                  <svg style={styles.avatarIcon} viewBox="0 0 24 24">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                )}
              </div>
              <svg style={styles.progressRing} viewBox="0 0 70 70">
                <circle
                  cx="35"
                  cy="35"
                  r="32"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.1)"
                  strokeWidth="3"
                />
                <circle
                  cx="35"
                  cy="35"
                  r="32"
                  fill="none"
                  stroke="#7c6ef5"
                  strokeWidth="3"
                  strokeDasharray="201"
                  strokeDashoffset={201 - (201 * completion.percentage / 100)}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 0.3s ease' }}
                />
              </svg>
            </div>
            <div style={styles.profileInfo}>
              <div style={styles.guestName}>{profileData.name}</div>
              <div style={styles.phoneText}>{phoneNumber}</div>
              <div style={styles.stepsText}><span style={{ fontWeight: '600' }}>{completion.completed}/{completion.total}</span> steps done</div>
            </div>
          </div>
          <div style={styles.completeMessage}>
            Complete your profile so we can surprise you on special day
          </div>
          <button 
            style={styles.arrowButton}
            onClick={() => setActivePage('edit')}
          >
            <svg style={styles.arrowIcon} viewBox="0 0 24 24">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        {/* All Bookings */}
        <div style={styles.sectionTitle}>All bookings</div>
        <div style={styles.bookingsGrid}>
          <div style={styles.bookingCard} onClick={() => { setActiveBookingTab('Hostels'); setActivePage('bookings') }}>
            <svg style={styles.bookingIcon} viewBox="0 0 24 24">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <div style={styles.bookingLabel}>Hostel bookings</div>
          </div>
          <div style={styles.bookingCard} onClick={() => { setActiveBookingTab('Flats'); setActivePage('bookings') }}>
            <svg style={styles.bookingIcon} viewBox="0 0 24 24">
              <path d="M3 21h18" />
              <path d="M19 21v-4" />
              <path d="M19 17a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-1v-4a2 2 0 0 0-2-2h-3l-2.43-1.62a2 2 0 0 0-2.22 0L6 4.38A2 2 0 0 0 5 6v11a2 2 0 0 0 2 2h1v2" />
              <path d="M5 21v-4" />
            </svg>
            <div style={styles.bookingLabel}>Flat bookings</div>
          </div>
          <div style={styles.bookingCard} onClick={() => { setActiveBookingTab('Maids'); setActivePage('bookings') }}>
            <svg style={styles.bookingIcon} viewBox="0 0 24 24">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <div style={styles.bookingLabel}>Maid services</div>
          </div>
          <div style={styles.bookingCard} onClick={() => { setActiveBookingTab('Chefs'); setActivePage('bookings') }}>
            <svg style={styles.bookingIcon} viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
            <div style={styles.bookingLabel}>Chef services</div>
          </div>
          <div style={styles.bookingCard} onClick={() => { setActiveBookingTab('Tiffins'); setActivePage('bookings') }}>
            <svg style={styles.bookingIcon} viewBox="0 0 24 24">
              <path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
              <line x1="6" y1="1" x2="6" y2="4" />
              <line x1="10" y1="1" x2="10" y2="4" />
              <line x1="14" y1="1" x2="14" y2="4" />
            </svg>
            <div style={styles.bookingLabel}>Tiffin orders</div>
          </div>
        </div>

        {/* Vouchers */}
        <div style={styles.sectionTitle}>Offers & Rewards</div>
        <div style={styles.menuList}>
          <div style={{...styles.menuItem, ...styles.menuItemLast}} onClick={() => setActivePage('offers')}>
            <div style={styles.menuContent}>
              <div style={styles.menuIconWrapper}>
                <svg style={styles.menuIcon} viewBox="0 0 24 24">
                  <polyline points="20 12 20 22 4 22 4 12" />
                  <rect x="2" y="7" width="20" height="5" />
                  <line x1="12" y1="22" x2="12" y2="7" />
                  <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                  <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
                </svg>
              </div>
              <div style={styles.menuLabel}>My offers & coupons</div>
            </div>
            <svg style={styles.chevronIcon} viewBox="0 0 24 24">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </div>
        </div>

        {/* Payments */}
        <div style={styles.sectionTitle}>Payments</div>
        <div style={styles.menuList}>
          <div style={styles.menuItem} onClick={() => { setActiveBookingTab('Hostels'); setActivePage('bookings') }}>
            <div style={styles.menuContent}>
              <div style={styles.menuIconWrapper}>
                <svg style={styles.menuIcon} viewBox="0 0 24 24">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                </svg>
              </div>
              <div style={styles.menuLabel}>Booking history</div>
            </div>
            <svg style={styles.chevronIcon} viewBox="0 0 24 24">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </div>
          <div style={styles.menuItem} onClick={() => setActivePage('payment_methods')}>
            <div style={styles.menuContent}>
              <div style={styles.menuIconWrapper}>
                <svg style={styles.menuIcon} viewBox="0 0 24 24">
                  <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                  <line x1="1" y1="10" x2="23" y2="10" />
                </svg>
              </div>
              <div style={styles.menuLabel}>Payment methods</div>
            </div>
            <svg style={styles.chevronIcon} viewBox="0 0 24 24">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </div>
          <div style={{...styles.menuItem, ...styles.menuItemLast}} onClick={() => setActivePage('wallet')}>
            <div style={styles.menuContent}>
              <div style={styles.menuIconWrapper}>
                <svg style={styles.menuIcon} viewBox="0 0 24 24">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
              </div>
              <div style={styles.menuLabel}>Baiso Wallet</div>
            </div>
            <svg style={styles.chevronIcon} viewBox="0 0 24 24">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </div>
        </div>

        {/* Account */}
        <div style={styles.sectionTitle}>Account</div>
        <div style={styles.menuList}>
          <div style={styles.menuItem} onClick={() => setActivePage('help')}>
            <div style={styles.menuContent}>
              <div style={styles.menuIconWrapper}>
                <svg style={styles.menuIcon} viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </div>
              <div style={styles.menuLabel}>Help & Support</div>
            </div>
            <svg style={styles.chevronIcon} viewBox="0 0 24 24">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </div>
          <div style={styles.menuItem} onClick={() => setActivePage('delete_account')}>
            <div style={styles.menuContent}>
              <div style={styles.menuIconWrapper}>
                <svg style={styles.menuIcon} viewBox="0 0 24 24">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  <line x1="10" y1="11" x2="10" y2="17" />
                  <line x1="14" y1="11" x2="14" y2="17" />
                </svg>
              </div>
              <div style={styles.menuLabel}>Delete account</div>
            </div>
            <svg style={styles.chevronIcon} viewBox="0 0 24 24">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </div>
          <div 
            style={{...styles.menuItem, ...styles.menuItemLast}}
            onClick={() => handleMenuClick('logout')}
          >
            <div style={styles.menuContent}>
              <div style={styles.menuIconWrapper}>
                <svg style={styles.menuIcon} viewBox="0 0 24 24">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
              </div>
              <div style={styles.menuLabel}>Logout</div>
            </div>
            <svg style={styles.chevronIcon} viewBox="0 0 24 24">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </div>
        </div>
        {/* Work with Baiso */}
        <div style={styles.sectionTitle}>Work with Baiso</div>
        <div style={styles.workGrid}>
          <div style={styles.workCard} onClick={() => setActivePage('room_rent')}>
            <svg style={styles.workIcon} viewBox="0 0 24 24">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <div style={styles.workLabel}>Give room on rent</div>
          </div>
          <div style={styles.workCard} onClick={() => setActivePage('maid')}>
            <svg style={styles.workIcon} viewBox="0 0 24 24">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <div style={styles.workLabel}>Join as Maid</div>
          </div>
          <div style={styles.workCard} onClick={() => setActivePage('chef')}>
            <svg style={styles.workIcon} viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
            <div style={styles.workLabel}>Join as Chef</div>
          </div>
          <div style={styles.workCard} onClick={() => setActivePage('tiffin')}>
            <svg style={styles.workIcon} viewBox="0 0 24 24">
              <path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
              <line x1="6" y1="1" x2="6" y2="4" />
              <line x1="10" y1="1" x2="10" y2="4" />
              <line x1="14" y1="1" x2="14" y2="4" />
            </svg>
            <div style={styles.workLabel}>Tiffin Centre</div>
          </div>
          <div style={{...styles.workCard, gridColumn: 'span 2', minHeight: '80px', flexDirection: 'row', justifyContent: 'flex-start', padding: '16px 20px', gap: '16px', background: 'linear-gradient(135deg, rgba(255,87,34,0.1) 0%, rgba(40,40,40,0.8) 100%)', border: '1px solid rgba(255,87,34,0.3)'}} onClick={() => setActivePage('flat')}>
            <div style={{width: '44px', height: '44px', borderRadius: '50%', background: 'rgba(255,87,34, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
               <img src="/DLAT.webp" alt="List Flat" style={{width: '28px', height: '28px', objectFit: 'contain'}} />
            </div>
            <div style={{flex: 1, textAlign: 'left'}}>
               <div style={{...styles.workLabel, textAlign: 'left', fontSize: '15px', marginBottom: '4px', fontWeight: '600'}}>List Your Flat</div>
               <div style={{fontSize: '11px', color: '#aaaaaa', fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif", lineHeight: '1.4'}}>Got an empty apartment? Rent it out to verified tenants quickly.</div>
            </div>
            <svg style={styles.chevronIcon} viewBox="0 0 24 24">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Profile
