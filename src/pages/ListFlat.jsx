import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../config.js'
import { filesToPersistedImages } from '../utils/imageUpload.js'
import FeaturedImageCropModal from '../components/FeaturedImageCropModal.jsx'
import { collectMissingFields, countWords, isWordCountInRange, onlyDigits } from '../utils/formValidation.js'

const DESCRIPTION_MIN_WORDS = 12
const DESCRIPTION_MAX_WORDS = 100
const RULES_MIN_WORDS = 5
const RULES_MAX_WORDS = 60

const ListFlat = ({ onBack, onSave }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [alreadyJoined, setAlreadyJoined] = useState(false)
  const [images, setImages] = useState([])
  const [featuredImage, setFeaturedImage] = useState('')
  const [featuredImageFile, setFeaturedImageFile] = useState(null)
  const [showFeaturedCropper, setShowFeaturedCropper] = useState(false)
  const [propertyName, setPropertyName] = useState('')
  const [contact, setContact] = useState('')
  const [description, setDescription] = useState('')
  const [bhk, setBhk] = useState('')
  const [area, setArea] = useState('')
  const [bathrooms, setBathrooms] = useState('')
  const [balconies, setBalconies] = useState('')
  const [preferences, setPreferences] = useState('')
  const [noticePeriod, setNoticePeriod] = useState('')
  const [location, setLocation] = useState('')
  const [price, setPrice] = useState('')
  const [deposit, setDeposit] = useState('')
  const [furnishing, setFurnishing] = useState('')
  const [floor, setFloor] = useState('')
  const [available, setAvailable] = useState('')
  const [rules, setRules] = useState('')
  
  
  const [selectedAmenities, setSelectedAmenities] = useState([])
  
  const [showBhkDropdown, setShowBhkDropdown] = useState(false)
  const [showFurnishingDropdown, setShowFurnishingDropdown] = useState(false)
  const [showPreferencesDropdown, setShowPreferencesDropdown] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Check if user already joined
  useEffect(() => {
    const loadExisting = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) { setIsLoading(false); return }
        const response = await fetch(`${API_BASE_URL}/api/flats/me/listing`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        const data = await response.json()
        if (data.success && data.data) {
          setAlreadyJoined(true)
          const f = data.data
          setPropertyName(f.name || '')
          setContact(f.phone || '')
          setLocation(f.location || '')
          setPrice(f.rent ? String(f.rent) : '')
          setDeposit(f.deposit ? String(f.deposit) : '')
          setBhk(f.bhk || '')
          setFurnishing(f.furnished === 'fully-furnished' ? 'Fully Furnished' : f.furnished === 'unfurnished' ? 'Unfurnished' : 'Semi-Furnished')
          // Extra fields
          setImages(f.images || [])
          setFeaturedImage(f.featuredImage || '')
          setDescription(f.description || '')
          setArea(f.area || '')
          setBathrooms(f.bathrooms || '')
          setBalconies(f.balconies || '')
          setPreferences(f.preferences || '')
          setNoticePeriod(f.noticePeriod || '')
          setFloor(f.floor || '')
          setAvailable(f.available || '')
          setRules(f.rules || '')
          setSelectedAmenities(f.amenities || [])
        }
      } catch (e) { console.log('No existing flat listing') }
      setIsLoading(false)
    }
    loadExisting()
  }, [])

  const bhkOptions = ['1 RK', '1 BHK', '2 BHK', '3 BHK', '4+ BHK']
  const furnishingOptions = ['Fully Furnished', 'Semi-Furnished', 'Unfurnished']
  const preferencesOptions = ['Bachelors', 'Families', 'Any']
  const allAmenities = ['WiFi', 'Parking', 'Water Supply', 'AC', 'Gym', 'Power Backup', 'Lift', 'Garden', 'Security', 'Balcony']

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (files.length) {
      try {
        const newImages = await filesToPersistedImages(files, 5)
        setImages(prev => [...prev, ...newImages].slice(0, 5))
      } catch (error) {
        console.error('Failed to prepare images:', error)
        alert('Unable to process images')
      }
    }
  }

  const handleFeaturedImageSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFeaturedImageFile(file)
    setShowFeaturedCropper(true)
    e.target.value = ''
  }

  const toggleAmenity = (amenity) => {
    setSelectedAmenities(prev => 
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    )
  }

  const keyframes = `
    @keyframes dropdownSlideDown {
      from { opacity: 0; transform: translateY(-10px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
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
      marginBottom: '16px'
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
      border: '1px solid rgba(255, 255, 255, 0.15)',
      borderRadius: '10px',
      overflow: 'auto',
      zIndex: 100,
      maxHeight: '160px',
      animation: 'dropdownSlideDown 0.2s ease-out'
    },
    dropdownOption: {
      padding: '10px 14px',
      fontSize: '14px',
      color: '#ffffff',
      cursor: 'pointer',
      borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
    },
    submitButton: {
      width: '100%',
      padding: '14px',
      border: 'none',
      borderRadius: '10px',
      fontSize: '15px',
      fontWeight: '600',
      transition: 'all 0.2s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    submitButtonDisabled: {
      background: 'rgba(80, 80, 80, 0.6)',
      color: '#666666',
      cursor: 'not-allowed'
    },
    submitButtonEnabled: {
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
    },
    imageUploadBox: {
      width: '100%',
      height: '100px',
      background: 'rgba(60, 60, 60, 0.6)',
      border: '1px dashed rgba(255, 255, 255, 0.2)',
      borderRadius: '10px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      marginBottom: '10px'
    },
    imagePreviewContainer: {
      display: 'flex',
      gap: '8px',
      overflowX: 'auto',
      paddingBottom: '8px'
    },
    imagePreview: {
      width: '60px',
      height: '60px',
      borderRadius: '8px',
      objectFit: 'cover',
      flexShrink: 0
    },
    tagsContainer: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '8px',
      marginTop: '8px'
    },
    tag: {
      padding: '6px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif"
    },
    tagSelected: {
      background: '#7c6ef5',
      color: '#ffffff',
      borderColor: '#7c6ef5'
    },
    tagUnselected: {
      background: 'rgba(60, 60, 60, 0.6)',
      color: '#cccccc'
    }
  }

  const descriptionWordCount = countWords(description)
  const rulesWordCount = countWords(rules)
  const validationChecks = [
    { label: 'Property images', valid: images.length > 0 },
    { label: 'Main dashboard image', valid: Boolean(featuredImage) },
    { label: 'Property name / title', valid: Boolean(propertyName.trim()) },
    { label: 'Contact number', valid: contact.length === 10 },
    { label: 'Tenant preferences', valid: Boolean(preferences) },
    { label: `Rules / restrictions (${RULES_MIN_WORDS}-${RULES_MAX_WORDS} words)`, valid: isWordCountInRange(rules, RULES_MIN_WORDS, RULES_MAX_WORDS) },
    { label: `Description (${DESCRIPTION_MIN_WORDS}-${DESCRIPTION_MAX_WORDS} words)`, valid: isWordCountInRange(description, DESCRIPTION_MIN_WORDS, DESCRIPTION_MAX_WORDS) },
    { label: 'Configuration (BHK)', valid: Boolean(bhk) },
    { label: 'Address / location', valid: Boolean(location.trim()) },
    { label: 'Built-up area', valid: Boolean(area) },
    { label: 'Notice period', valid: Boolean(noticePeriod) },
    { label: 'Bathrooms', valid: Boolean(bathrooms) },
    { label: 'Balconies', valid: Boolean(balconies) },
    { label: 'Rent per month', valid: Boolean(price) },
    { label: 'Deposit', valid: Boolean(deposit) },
    { label: 'Furnishing status', valid: Boolean(furnishing) },
    { label: 'Floor', valid: Boolean(floor.trim()) },
    { label: 'Available from', valid: Boolean(available.trim()) },
    { label: 'At least one amenity', valid: selectedAmenities.length > 0 },
  ]
  const isFormValid = validationChecks.every((check) => check.valid)

  const handleSubmit = async () => {
    if (!isFormValid) {
      alert(`Please complete all required fields:\n- ${collectMissingFields(validationChecks).join('\n- ')}`)
      return
    }

    if (!isSubmitting) {
      setIsSubmitting(true)
      
      try {
        const token = localStorage.getItem('token')
        const headers = { 'Content-Type': 'application/json', ...(token ? { 'Authorization': `Bearer ${token}` } : {}) }

        const bhkMap = { '1 RK': '1RK', '1 BHK': '1BHK', '2 BHK': '2BHK', '3 BHK': '3BHK', '4 BHK': '4BHK', '4+ BHK': '4BHK', '5 BHK': '5BHK', '1RK': '1RK', '1BHK': '1BHK', '2BHK': '2BHK', '3BHK': '3BHK' }
        const furnMap = { 'Fully Furnished': 'fully-furnished', 'Semi Furnished': 'semi-furnished', 'Semi-Furnished': 'semi-furnished', 'Unfurnished': 'unfurnished', 'fully-furnished': 'fully-furnished', 'semi-furnished': 'semi-furnished', 'unfurnished': 'unfurnished' }
        const flatData = {
          name: propertyName || 'Flat',
          phone: (contact || '').replace(/\D/g, '').slice(-10) || '9999999999',
          location: location || 'Indore',
          rent: Number(price) || 10000,
          bhk: bhkMap[bhk] || bhkMap[(bhk || '').replace(/\s/g, '')] || '1BHK',
          furnished: furnMap[furnishing] || 'semi-furnished',
          deposit: Number(deposit) || 0,
          // Extra fields
          images: images || [],
          featuredImage: featuredImage || '',
          description: description || '',
          area: area || '',
          bathrooms: bathrooms || '',
          balconies: balconies || '',
          preferences: preferences || '',
          noticePeriod: noticePeriod || '',
          floor: floor || '',
          available: available || '',
          rules: rules || '',
          amenities: selectedAmenities || [],
        }

        const url = alreadyJoined ? `${API_BASE_URL}/api/flats/me/listing` : `${API_BASE_URL}/api/flats`
        const method = alreadyJoined ? 'PUT' : 'POST'

        const response = await fetch(url, { method, headers, body: JSON.stringify(flatData) })
        const data = await response.json()

        if (data.success) {
          alert(alreadyJoined ? 'Listing updated successfully!' : 'Listing submitted successfully!')
          if (onSave) onSave()
          else onBack()
        } else {
          alert('Failed to submit: ' + data.message)
        }
      } catch (error) {
        console.error('Submit error:', error)
        alert('Unable to connect to server')
      } finally {
        setIsSubmitting(false)
      }
    }
  }

  return (
    <div style={styles.container}>
      <style>{keyframes}</style>
      
      <div style={styles.header}>
        <button style={styles.backButton} onClick={onBack}>
          <svg style={styles.backIcon} viewBox="0 0 24 24">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <div style={styles.headerTitle}>
          {alreadyJoined ? 'Edit Property' : 'List Your Property'}
        </div>
      </div>

      <div style={styles.content}>
        <div style={styles.section}>
          <div style={styles.sectionTitle}>Property Images</div>
          
          <label style={styles.imageUploadBox}>
            <input type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
            <svg style={{ width: '24px', height: '24px', fill: 'none', stroke: '#999999', strokeWidth: '2', marginBottom: '8px' }} viewBox="0 0 24 24">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <span style={{ fontSize: '13px', color: '#999999' }}>Tap to upload images</span>
          </label>
          
          {images.length > 0 && (
            <div style={styles.imagePreviewContainer}>
              {images.map((img, idx) => (
                <img key={idx} src={img} style={styles.imagePreview} alt="Preview" />
              ))}
            </div>
          )}
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Main Dashboard Image</div>
          <label style={{ ...styles.imageUploadBox, height: '140px' }}>
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFeaturedImageSelect} />
            {featuredImage ? (
              <img src={featuredImage} alt="Main dashboard preview" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '10px' }} />
            ) : (
              <>
                <svg style={{ width: '24px', height: '24px', fill: 'none', stroke: '#999999', strokeWidth: '2', marginBottom: '8px' }} viewBox="0 0 24 24">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                <span style={{ fontSize: '13px', color: '#999999', textAlign: 'center', padding: '0 20px' }}>
                  Upload the exact image used in the dashboard featured card
                </span>
              </>
            )}
          </label>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Property Details</div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>Property Name / Title</label>
            <input type="text" style={styles.input} value={propertyName} onChange={(e) => setPropertyName(e.target.value)} placeholder="e.g. Sunshine Apartment" maxLength={50} required />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Contact Number</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={contact} onChange={(e) => setContact(onlyDigits(e.target.value, 10))} placeholder="10-digit number" maxLength={10} required />
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Tenant Preferences</label>
              <div style={styles.selectContainer}>
                <button style={styles.selectButton} onClick={() => setShowPreferencesDropdown(!showPreferencesDropdown)}>
                  <span style={preferences ? {} : styles.selectPlaceholder}>{preferences || 'Select'}</span>
                  <svg style={{...styles.chevronIcon, ...(showPreferencesDropdown ? styles.chevronRotated : {})}} viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
                </button>
                {showPreferencesDropdown && (
                  <div style={styles.dropdown}>
                    {preferencesOptions.map((option, index) => (
                      <div key={option} style={styles.dropdownOption} onClick={() => { setPreferences(option); setShowPreferencesDropdown(false) }}>{option}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Rules / Restrictions</label>
              <textarea style={{...styles.input, minHeight: '80px', resize: 'vertical', fontFamily: 'inherit'}} value={rules} onChange={(e) => setRules(e.target.value)} placeholder="E.g. No smoking, visitors allowed till 8 PM..." maxLength={400} required />
              <div style={{ fontSize: '11px', color: rulesWordCount >= RULES_MIN_WORDS && rulesWordCount <= RULES_MAX_WORDS ? '#8fd19e' : '#ff8f8f', marginTop: '6px' }}>
                {rulesWordCount}/{RULES_MAX_WORDS} words (minimum {RULES_MIN_WORDS})
              </div>
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Description</label>
              <textarea style={{...styles.input, minHeight: '80px', resize: 'vertical', fontFamily: 'inherit'}} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the flat, nearby landmarks..." maxLength={600} required />
              <div style={{ fontSize: '11px', color: descriptionWordCount >= DESCRIPTION_MIN_WORDS && descriptionWordCount <= DESCRIPTION_MAX_WORDS ? '#8fd19e' : '#ff8f8f', marginTop: '6px' }}>
                {descriptionWordCount}/{DESCRIPTION_MAX_WORDS} words (minimum {DESCRIPTION_MIN_WORDS})
              </div>
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Configuration (BHK)</label>
            <div style={styles.selectContainer}>
              <button style={styles.selectButton} onClick={() => setShowBhkDropdown(!showBhkDropdown)}>
                <span style={bhk ? {} : styles.selectPlaceholder}>{bhk || 'Select type'}</span>
                <svg style={{...styles.chevronIcon, ...(showBhkDropdown ? styles.chevronRotated : {})}} viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {showBhkDropdown && (
                <div style={styles.dropdown}>
                  {bhkOptions.map((option, index) => (
                    <div key={option} style={styles.dropdownOption} onClick={() => { setBhk(option); setShowBhkDropdown(false) }}>{option}</div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Address / Location</label>
            <input type="text" style={styles.input} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Full address" maxLength={100} required />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Built-up Area (Sq.ft)</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={area} onChange={(e) => setArea(onlyDigits(e.target.value, 6))} placeholder="e.g. 1000" maxLength={6} required />
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Notice Period (Days)</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={noticePeriod} onChange={(e) => setNoticePeriod(onlyDigits(e.target.value, 3))} placeholder="e.g. 30" maxLength={3} required />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Bathrooms</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={bathrooms} onChange={(e) => setBathrooms(onlyDigits(e.target.value, 2))} placeholder="e.g. 2" maxLength={2} required />
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Balconies</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={balconies} onChange={(e) => setBalconies(onlyDigits(e.target.value, 2))} placeholder="e.g. 1" maxLength={2} required />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Rent per month (₹)</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={price} onChange={(e) => setPrice(onlyDigits(e.target.value, 7))} placeholder="e.g. 12000" maxLength={7} required />
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Deposit (₹)</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={deposit} onChange={(e) => setDeposit(onlyDigits(e.target.value, 7))} placeholder="e.g. 24000" maxLength={7} required />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Furnishing Status</label>
            <div style={styles.selectContainer}>
              <button style={styles.selectButton} onClick={() => setShowFurnishingDropdown(!showFurnishingDropdown)}>
                <span style={furnishing ? {} : styles.selectPlaceholder}>{furnishing || 'Select status'}</span>
                <svg style={{...styles.chevronIcon, ...(showFurnishingDropdown ? styles.chevronRotated : {})}} viewBox="0 0 24 24"><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {showFurnishingDropdown && (
                <div style={styles.dropdown}>
                  {furnishingOptions.map((option, index) => (
                    <div key={option} style={styles.dropdownOption} onClick={() => { setFurnishing(option); setShowFurnishingDropdown(false) }}>{option}</div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Floor</label>
              <input type="text" style={styles.input} value={floor} onChange={(e) => setFloor(e.target.value)} placeholder="e.g. 3rd Floor" required />
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Available From</label>
              <input type="text" style={styles.input} value={available} onChange={(e) => setAvailable(e.target.value)} placeholder="e.g. Immediate" required />
            </div>
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Amenities</div>
          <div style={styles.tagsContainer}>
            {allAmenities.map(amenity => (
              <div 
                key={amenity} 
                style={{
                  ...styles.tag, 
                  ...(selectedAmenities.includes(amenity) ? styles.tagSelected : styles.tagUnselected)
                }}
                onClick={() => toggleAmenity(amenity)}
              >
                {amenity}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={styles.footer}>
        <button 
          style={{
            ...styles.submitButton,
            ...(!isFormValid ? styles.submitButtonDisabled : styles.submitButtonEnabled),
            ...(isSubmitting ? { opacity: 0.8, cursor: 'not-allowed' } : {})
          }}
          onClick={handleSubmit}
          disabled={!isFormValid || isSubmitting}
        >
          {isSubmitting ? <><span style={styles.spinner}></span> {alreadyJoined ? 'Updating...' : 'Submitting...'}</> : (alreadyJoined ? 'Update Listing' : 'Submit Listing')}
        </button>
      </div>

      <FeaturedImageCropModal
        isOpen={showFeaturedCropper}
        sourceFile={featuredImageFile}
        onClose={() => {
          setShowFeaturedCropper(false)
          setFeaturedImageFile(null)
        }}
        onConfirm={(croppedImage) => {
          setFeaturedImage(croppedImage)
          setShowFeaturedCropper(false)
          setFeaturedImageFile(null)
        }}
        title="Flat Main Dashboard Image"
      />
    </div>
  )
}

export default ListFlat
