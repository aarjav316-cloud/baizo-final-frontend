import { useState } from 'react'
import { API_BASE_URL } from '../config.js'

const EditProfile = ({ onBack, onSave, initialData = {}, phoneNumber = '+91 9238868090' }) => {
  // Load user data from localStorage to get latest values
  const userData = JSON.parse(localStorage.getItem('user') || '{}')
  
  const [name, setName] = useState(userData.name || initialData.name || 'Guest')
  const [email, setEmail] = useState(userData.email || initialData.email || '')
  const [birthday, setBirthday] = useState(userData.birthday || initialData.birthday || '')
  const [gender, setGender] = useState(userData.gender || initialData.gender || '')
  const [anniversary, setAnniversary] = useState(userData.anniversary || initialData.anniversary || '')
  const [state, setState] = useState(userData.state || initialData.state || 'Madhya Pradesh')
  const [profilePhoto, setProfilePhoto] = useState(() => userData.profilePhoto || localStorage.getItem('profilePhoto') || null)
  const [showGenderDropdown, setShowGenderDropdown] = useState(false)
  const [showStateDropdown, setShowStateDropdown] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setProfilePhoto(reader.result)
        localStorage.setItem('profilePhoto', reader.result)
        localStorage.setItem('user', JSON.stringify({ ...userData, profilePhoto: reader.result }))
      }
      reader.readAsDataURL(file)
    }
  }

  const genderOptions = ['Male', 'Female', 'Other']
  const stateOptions = [
    'Madhya Pradesh',
    'Maharashtra',
    'Delhi',
    'Karnataka',
    'Tamil Nadu',
    'Gujarat',
    'Rajasthan',
    'Uttar Pradesh'
  ]

  const keyframes = `
    @keyframes dropdownSlideDown {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes spin {
      from {
        transform: rotate(0deg);
      }
      to {
        transform: rotate(360deg);
      }
    }
  `

  const styles = {
    container: {
      minHeight: '100vh',
      background: '#1a1a1a',
      display: 'flex',
      flexDirection: 'column',
      paddingBottom: '20px'
    },
    header: {padding: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      marginBottom: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' },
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
      padding: '0 16px',
      flex: 1,
      paddingBottom: '20px'
    },
    footer: {
      position: 'sticky',
      bottom: 0,
      padding: '16px',
      background: '#1a1a1a',
      borderTop: '1px solid rgba(255, 255, 255, 0.05)',
      zIndex: 10,
      marginTop: 'auto'
    },
    section: {
      background: 'rgba(40, 40, 40, 0.8)',
      borderRadius: '12px',
      padding: '16px',
      marginBottom: '12px',
      border: '1px solid rgba(255, 255, 255, 0.1)'
    },
    sectionTitle: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '12px'
    },
    progressContainer: {
      marginBottom: '16px'
    },
    progressText: {
      fontSize: '12px',
      color: '#9b8fff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '6px'
    },
    progressBar: {
      width: '100%',
      height: '6px',
      background: 'rgba(255, 255, 255, 0.1)',
      borderRadius: '3px',
      overflow: 'hidden'
    },
    progressFill: {
      height: '100%',
      background: 'linear-gradient(90deg, #9b8fff 0%, #7c6ef5 100%)',
      borderRadius: '3px',
      transition: 'width 0.3s ease'
    },
    avatarContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      marginBottom: '16px'
    },
    avatarCircle: {
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      background: 'linear-gradient(135deg, #4a4a6a 0%, #2d2d4a 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      marginBottom: '8px'
    },
    avatarIcon: {
      width: '40px',
      height: '40px',
      fill: 'none',
      stroke: '#999999',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    editIconButton: {
      position: 'absolute',
      bottom: '0',
      right: '0',
      width: '28px',
      height: '28px',
      borderRadius: '50%',
      background: '#7c6ef5',
      border: '2px solid #1a1a1a',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer'
    },
    editIcon: {
      width: '14px',
      height: '14px',
      fill: 'none',
      stroke: '#ffffff',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
    avatarText: {
      fontSize: '13px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    formGroup: {
      marginBottom: '14px'
    },
    label: {
      fontSize: '13px',
      fontWeight: '500',
      color: '#cccccc',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginBottom: '6px',
      display: 'block'
    },
    input: {
      width: '100%',
      padding: '12px 14px',
      background: 'rgba(60, 60, 60, 0.6)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '10px',
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      outline: 'none',
      transition: 'all 0.2s ease',
      boxSizing: 'border-box'
    },
    inputDisabled: {
      opacity: 0.5,
      cursor: 'not-allowed'
    },
    selectContainer: {
      position: 'relative',
      width: '100%'
    },
    selectButton: {
      width: '100%',
      padding: '12px 14px',
      background: 'rgba(60, 60, 60, 0.6)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '10px',
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      outline: 'none',
      transition: 'all 0.2s ease',
      boxSizing: 'border-box',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      textAlign: 'left'
    },
    selectPlaceholder: {
      color: '#666666'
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
    dropdown: {
      position: 'absolute',
      top: 'calc(100% + 4px)',
      left: 0,
      right: 0,
      background: 'rgba(50, 50, 50, 0.98)',
      backdropFilter: 'blur(10px)',
      WebkitBackdropFilter: 'blur(10px)',
      border: '1px solid rgba(255, 255, 255, 0.15)',
      borderRadius: '10px',
      overflow: 'auto',
      zIndex: 100,
      maxHeight: '160px',
      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
      animation: 'dropdownSlideDown 0.2s ease-out',
      scrollbarWidth: 'thin',
      scrollbarColor: 'rgba(255, 255, 255, 0.2) transparent'
    },
    dropdownOption: {
      padding: '10px 14px',
      fontSize: '14px',
      color: '#ffffff',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      cursor: 'pointer',
      transition: 'all 0.15s ease',
      borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
    },
    dropdownOptionLast: {
      borderBottom: 'none'
    },
    infoText: {
      fontSize: '11px',
      color: '#999999',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      marginTop: '6px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '6px',
      lineHeight: '1.4'
    },
    infoIcon: {
      width: '12px',
      height: '12px',
      fill: 'none',
      stroke: '#999999',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      flexShrink: 0,
      marginTop: '2px'
    },
    updateButton: {
      width: '100%',
      padding: '14px',
      border: 'none',
      borderRadius: '10px',
      fontSize: '15px',
      fontWeight: '600',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif",
      transition: 'all 0.2s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    updateButtonDisabled: {
      background: 'rgba(80, 80, 80, 0.6)',
      color: '#666666',
      cursor: 'not-allowed'
    },
    updateButtonEnabled: {
      background: '#ffffff',
      color: '#000000',
      cursor: 'pointer'
    },
    spinner: {
      width: '18px',
      height: '18px',
      border: '2px solid rgba(0, 0, 0, 0.2)',
      borderTop: '2px solid #000000',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
      display: 'inline-block',
      marginRight: '8px'
    }
  }

  const handleGenderSelect = (value) => {
    setGender(value)
    setShowGenderDropdown(false)
  }

  const handleStateSelect = (value) => {
    setState(value)
    setShowStateDropdown(false)
  }

  // Calculate profile completion
  const calculateCompletion = () => {
    let completed = 0
    const totalFields = 4 // name, email, birthday, gender
    
    if (name && name !== 'Guest') completed++
    if (email) completed++
    if (birthday) completed++
    if (gender) completed++
    
    return { completed, total: totalFields, percentage: (completed / totalFields) * 100 }
  }

  const completion = calculateCompletion()
  const isFormValid = completion.completed > 0

  const handleUpdateProfile = async () => {
    if (isFormValid && !isUpdating) {
      setIsUpdating(true)
      
      try {
        // Get user data from localStorage
        const userData = JSON.parse(localStorage.getItem('user') || '{}')
        const userId = userData.id

        console.log('Updating profile for user:', userId)

        if (!userId) {
          console.error('No user ID found')
          alert('Please login again')
          setIsUpdating(false)
          return
        }

        const profileData = {
          name,
          city: state,
          email,
          birthday,
          gender,
          anniversary,
          profilePhoto,
          state
        }

        console.log('Sending profile data:', profileData)

        // Get token for auth
        const token = localStorage.getItem('token')

        // Call backend API to update profile
        const response = await fetch(`${API_BASE_URL}/api/users/profile`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
          },
          body: JSON.stringify(profileData)
        })

        const data = await response.json()
        console.log('Backend response:', data)

        if (data.success) {
          console.log('✅ Profile updated successfully:', data.data)
          
          // Store backend response in localStorage (all fields now persist in DB)
          const backendUser = data.data.user
          localStorage.setItem('user', JSON.stringify(backendUser))
          if (backendUser.profilePhoto) {
            localStorage.setItem('profilePhoto', backendUser.profilePhoto)
          }
          
          // Save profile data and go back
          if (onSave) {
            onSave({ name, email, birthday, gender, anniversary, state, profilePhoto: backendUser.profilePhoto || profilePhoto || '' })
          } else {
            setTimeout(() => {
              onBack()
            }, 300)
          }
        } else {
          console.error('Failed to update profile:', data.message)
          alert(`Failed to update profile: ${data.message}`)
        }
      } catch (error) {
        console.error('Update profile error:', error)
        alert('Unable to connect to server. Please try again.')
      } finally {
        setIsUpdating(false)
      }
    }
  }

  const handleBirthdayChange = (e) => {
    const input = e.target.value
    
    // Allow backspace to work properly
    if (input.length < birthday.length) {
      setBirthday(input)
      return
    }
    
    // Remove all non-digits
    let value = input.replace(/\D/g, '')
    
    // Format as DD / MM / YYYY
    if (value.length <= 2) {
      setBirthday(value)
    } else if (value.length <= 4) {
      setBirthday(value.slice(0, 2) + ' / ' + value.slice(2))
    } else {
      setBirthday(value.slice(0, 2) + ' / ' + value.slice(2, 4) + ' / ' + value.slice(4, 8))
    }
  }

  const handleAnniversaryChange = (e) => {
    const input = e.target.value
    
    // Allow backspace to work properly
    if (input.length < anniversary.length) {
      setAnniversary(input)
      return
    }
    
    // Remove all non-digits
    let value = input.replace(/\D/g, '')
    
    // Format as DD / MM / YYYY
    if (value.length <= 2) {
      setAnniversary(value)
    } else if (value.length <= 4) {
      setAnniversary(value.slice(0, 2) + ' / ' + value.slice(2))
    } else {
      setAnniversary(value.slice(0, 2) + ' / ' + value.slice(2, 4) + ' / ' + value.slice(4, 8))
    }
  }

  return (
    <div style={styles.container}>
      <style>{keyframes}</style>
      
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
        <div style={styles.headerTitle}>Edit Profile</div>
      </div>

      <div style={styles.content}>
        {/* Basic Information */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Basic information</div>
          
          <div style={styles.progressContainer}>
            <div style={styles.progressText}>{completion.completed} / {completion.total} steps done</div>
            <div style={styles.progressBar}>
              <div style={{...styles.progressFill, width: `${completion.percentage}%`}}></div>
            </div>
          </div>

          <div style={styles.avatarContainer}>
            <div style={styles.avatarCircle}>
              {profilePhoto ? (
                <img src={profilePhoto} alt="Profile" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
              ) : (
                <svg style={styles.avatarIcon} viewBox="0 0 24 24">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              )}
              <input 
                type="file" 
                accept="image/*" 
                id="profilePhotoInput" 
                style={{ display: 'none' }} 
                onChange={handlePhotoUpload} 
              />
              <button 
                style={styles.editIconButton}
                onClick={() => document.getElementById('profilePhotoInput').click()}
              >
                <svg style={styles.editIcon} viewBox="0 0 24 24">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                </svg>
              </button>
            </div>
            <div style={styles.avatarText}>Add a profile photo</div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Name</label>
            <input
              type="text"
              style={styles.input}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Phone number</label>
            <input
              type="text"
              style={{...styles.input, ...styles.inputDisabled}}
              value={phoneNumber}
              disabled
            />
            <div style={styles.infoText}>
              <svg style={styles.infoIcon} viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <span>The phone number associated with your account cannot be modified</span>
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Email</label>
            <input
              type="email"
              style={styles.input}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Birthday</label>
            <input
              type="text"
              style={styles.input}
              value={birthday}
              onChange={handleBirthdayChange}
              placeholder="DD / MM / YYYY"
              maxLength="18"
            />
          </div>
        </div>

        {/* Additional Details */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Additional details</div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Gender</label>
            <div style={styles.selectContainer}>
              <button
                style={styles.selectButton}
                onClick={() => setShowGenderDropdown(!showGenderDropdown)}
              >
                <span style={gender ? {} : styles.selectPlaceholder}>
                  {gender || 'Select'}
                </span>
                <svg 
                  style={{
                    ...styles.chevronIcon,
                    ...(showGenderDropdown ? styles.chevronRotated : {})
                  }} 
                  viewBox="0 0 24 24"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              {showGenderDropdown && (
                <div style={styles.dropdown}>
                  {genderOptions.map((option, index) => (
                    <div
                      key={option}
                      style={{
                        ...styles.dropdownOption,
                        ...(index === genderOptions.length - 1 ? styles.dropdownOptionLast : {})
                      }}
                      onClick={() => handleGenderSelect(option)}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(124, 110, 245, 0.2)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent'
                      }}
                    >
                      {option}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Anniversary</label>
            <input
              type="text"
              style={styles.input}
              value={anniversary}
              onChange={handleAnniversaryChange}
              placeholder="DD / MM / YYYY"
              maxLength="18"
            />
          </div>
        </div>

        {/* Invoice Details */}
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Invoice details</div>

          <div style={styles.formGroup}>
            <label style={styles.label}>State</label>
            <div style={styles.selectContainer}>
              <button
                style={styles.selectButton}
                onClick={() => setShowStateDropdown(!showStateDropdown)}
              >
                <span>{state}</span>
                <svg 
                  style={{
                    ...styles.chevronIcon,
                    ...(showStateDropdown ? styles.chevronRotated : {})
                  }} 
                  viewBox="0 0 24 24"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              {showStateDropdown && (
                <div style={styles.dropdown}>
                  {stateOptions.map((option, index) => (
                    <div
                      key={option}
                      style={{
                        ...styles.dropdownOption,
                        ...(index === stateOptions.length - 1 ? styles.dropdownOptionLast : {})
                      }}
                      onClick={() => handleStateSelect(option)}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(124, 110, 245, 0.2)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent'
                      }}
                    >
                      {option}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={styles.infoText}>
              <svg style={styles.infoIcon} viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <span>This is required to generate invoice</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Footer */}
      <div style={styles.footer}>
        <button 
          style={{
            ...styles.updateButton,
            ...(!isFormValid ? styles.updateButtonDisabled : styles.updateButtonEnabled),
            ...(isUpdating ? { opacity: 0.8, cursor: 'not-allowed' } : {})
          }}
          onClick={handleUpdateProfile}
          disabled={!isFormValid || isUpdating}
        >
          {isUpdating ? (
            <>
              <span style={styles.spinner}></span>
              Saving profile...
            </>
          ) : (
            'Update profile'
          )}
        </button>
      </div>
    </div>
  )
}

export default EditProfile
