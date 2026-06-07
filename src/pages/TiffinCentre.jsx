import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../config.js'
import { fileToPersistedImage } from '../utils/imageUpload.js'
import { collectMissingFields, countWords, isWordCountInRange, onlyDigits } from '../utils/formValidation.js'
import FeaturedImageCropModal from '../components/FeaturedImageCropModal.jsx'

const MENU_MIN_WORDS = 10
const MENU_MAX_WORDS = 100
const RULES_MIN_WORDS = 5
const RULES_MAX_WORDS = 60

const TiffinCentre = ({ onBack, onSave }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [alreadyJoined, setAlreadyJoined] = useState(false)
  const [image, setImage] = useState(null)
  const [featuredImage, setFeaturedImage] = useState('')
  const [featuredImageFile, setFeaturedImageFile] = useState(null)
  const [showFeaturedCropper, setShowFeaturedCropper] = useState(false)
  const [name, setName] = useState('')
  const [owner, setOwner] = useState('')
  const [contact, setContact] = useState('')
  const [fssai, setFssai] = useState('')
  const [operatingHours, setOperatingHours] = useState('')
  const [type, setType] = useState('')
  const [priceMonth, setPriceMonth] = useState('')
  const [priceMeal, setPriceMeal] = useState('')
  const [deliveryAreas, setDeliveryAreas] = useState('')
  const [delivery, setDelivery] = useState('')
  const [trial, setTrial] = useState('')
  const [menu, setMenu] = useState('')
  const [rules, setRules] = useState('')
  
  
  const [selectedMeals, setSelectedMeals] = useState([])
  const [selectedCuisines, setSelectedCuisines] = useState([])
  
  const [showTypeDropdown, setShowTypeDropdown] = useState(false)
  const [showDeliveryDropdown, setShowDeliveryDropdown] = useState(false)
  const [showTrialDropdown, setShowTrialDropdown] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const loadExisting = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) { setIsLoading(false); return }
        const response = await fetch(`${API_BASE_URL}/api/tiffins/me/service`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        const data = await response.json()
        if (data.success && data.data) {
          setAlreadyJoined(true)
          const t = data.data
          setName(t.name || '')
          setContact(t.phone || '')
          setDeliveryAreas(t.location || '')
          setPriceMonth(t.price ? String(t.price) : '')
          const foodRevMap = { 'veg': 'Vegetarian', 'non-veg': 'Non-Vegetarian', 'both': 'Both' }
          setType(foodRevMap[t.foodType] || 'Vegetarian')
          setDelivery(t.deliveryAvailable ? 'Free' : 'Paid')
          const mealRevMap = { 'lunch': 'Lunch', 'dinner': 'Dinner', 'both': 'Both' }
          setSelectedMeals(t.mealType ? [mealRevMap[t.mealType] || 'Both'] : [])
          // Extra fields
          setOwner(t.owner || '')
          setFssai(t.fssai || '')
          setOperatingHours(t.operatingHours || '')
          setPriceMeal(t.priceMeal || '')
          setTrial(t.trial || '')
          setMenu(t.menu || '')
          setRules(t.rules || '')
          setSelectedCuisines(t.cuisines || [])
          if (t.image) setImage(t.image)
          setFeaturedImage(t.featuredImage || '')
        }
      } catch (e) { console.log('No existing tiffin service') }
      setIsLoading(false)
    }
    loadExisting()
  }, [])

  const typeOptions = ['Vegetarian', 'Veg & Non-Veg', 'Pure Vegetarian']
  const deliveryOptions = ['Free', 'Charged']
  const trialOptions = ['Yes', 'No']
  const allMeals = ['Breakfast', 'Lunch', 'Dinner']
  const allCuisines = ['North Indian', 'Gujarati', 'Continental', 'Home Style', 'Rajasthani', 'Multi-Cuisine']

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (file) {
      try {
        setImage(await fileToPersistedImage(file))
      } catch (error) {
        console.error('Failed to prepare image:', error)
        alert('Unable to process image')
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

  const toggleMeal = (meal) => setSelectedMeals(prev => prev.includes(meal) ? prev.filter(m => m !== meal) : [...prev, meal])
  const toggleCuisine = (cuisine) => setSelectedCuisines(prev => prev.includes(cuisine) ? prev.filter(c => c !== cuisine) : [...prev, cuisine])

  const keyframes = `
    @keyframes dropdownSlideDown { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  `

  const styles = {
    container: { minHeight: '100vh', background: '#1a1a1a', display: 'flex', flexDirection: 'column', paddingBottom: '20px' },
    header: {padding: '16px', display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' },
    backButton: { width: '40px', height: '40px', borderRadius: '50%', background: 'transparent', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', transition: 'all 0.2s ease' },
    backIcon: { width: '24px', height: '24px', fill: 'none', stroke: '#ffffff', strokeWidth: '2', strokeLinecap: 'round', strokeLinejoin: 'round' },
    headerTitle: { fontSize: '20px', fontWeight: '600', color: '#ffffff', fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif" },
    content: { padding: '0 16px', flex: 1, paddingBottom: '20px' },
    footer: { position: 'sticky', bottom: 0, padding: '16px', background: '#1a1a1a', borderTop: '1px solid rgba(255, 255, 255, 0.05)', zIndex: 10, marginTop: 'auto' },
    section: { background: 'rgba(40, 40, 40, 0.8)', borderRadius: '12px', padding: '16px', marginBottom: '12px', border: '1px solid rgba(255, 255, 255, 0.1)' },
    sectionTitle: { fontSize: '16px', fontWeight: '600', color: '#ffffff', fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif", marginBottom: '16px' },
    formGroup: { marginBottom: '14px' },
    label: { fontSize: '13px', fontWeight: '500', color: '#cccccc', fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif", marginBottom: '6px', display: 'block' },
    input: { width: '100%', padding: '12px 14px', background: 'rgba(60, 60, 60, 0.6)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '10px', fontSize: '14px', color: '#ffffff', fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif", outline: 'none', boxSizing: 'border-box' },
    selectContainer: { position: 'relative', width: '100%' },
    selectButton: { width: '100%', padding: '12px 14px', background: 'rgba(60, 60, 60, 0.6)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '10px', fontSize: '14px', color: '#ffffff', fontFamily: "'Okra', -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif", display: 'flex', alignItems: 'center', justifyContent: 'space-between', textAlign: 'left' },
    selectPlaceholder: { color: '#666666' },
    dropdown: { position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, background: 'rgba(50, 50, 50, 0.98)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255, 255, 255, 0.15)', borderRadius: '10px', overflow: 'auto', zIndex: 100, maxHeight: '160px', animation: 'dropdownSlideDown 0.2s ease-out' },
    dropdownOption: { padding: '10px 14px', fontSize: '14px', color: '#ffffff', cursor: 'pointer', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' },
    submitButton: { width: '100%', padding: '14px', border: 'none', borderRadius: '10px', fontSize: '15px', fontWeight: '600', transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    submitButtonDisabled: { background: 'rgba(80, 80, 80, 0.6)', color: '#666666', cursor: 'not-allowed' },
    submitButtonEnabled: { background: '#ffffff', color: '#000000', cursor: 'pointer' },
    spinner: { width: '18px', height: '18px', border: '2px solid rgba(0, 0, 0, 0.2)', borderTop: '2px solid #000000', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block', marginRight: '8px' },
    imageUploadBox: { width: '100%', height: '120px', background: 'rgba(60, 60, 60, 0.6)', border: '1px dashed rgba(255, 255, 255, 0.2)', borderRadius: '10px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', marginBottom: '16px', overflow: 'hidden', position: 'relative' },
    tagsContainer: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' },
    tag: { padding: '6px 12px', borderRadius: '20px', fontSize: '12px', cursor: 'pointer', transition: 'all 0.2s ease', border: '1px solid rgba(255, 255, 255, 0.1)' },
    tagSelected: { background: '#7c6ef5', color: '#ffffff', borderColor: '#7c6ef5' },
    tagUnselected: { background: 'rgba(60, 60, 60, 0.6)', color: '#cccccc' }
  }

  const menuWordCount = countWords(menu)
  const rulesWordCount = countWords(rules)
  const validationChecks = [
    { label: 'Cover image', valid: Boolean(image) },
    { label: 'Main dashboard image', valid: Boolean(featuredImage) },
    { label: 'Tiffin centre name', valid: Boolean(name.trim()) },
    { label: 'Owner name', valid: Boolean(owner.trim()) },
    { label: 'Contact number', valid: contact.length === 10 },
    { label: 'Meal type', valid: Boolean(type) },
    { label: 'Operating hours', valid: Boolean(operatingHours.trim()) },
    { label: 'FSSAI registration number', valid: Boolean(fssai.trim()) },
    { label: 'Price per month', valid: Boolean(priceMonth) },
    { label: 'Price per meal', valid: Boolean(priceMeal) },
    { label: 'Delivery areas', valid: Boolean(deliveryAreas.trim()) },
    { label: `Weekly menu (${MENU_MIN_WORDS}-${MENU_MAX_WORDS} words)`, valid: isWordCountInRange(menu, MENU_MIN_WORDS, MENU_MAX_WORDS) },
    { label: `Rules / conditions (${RULES_MIN_WORDS}-${RULES_MAX_WORDS} words)`, valid: isWordCountInRange(rules, RULES_MIN_WORDS, RULES_MAX_WORDS) },
    { label: 'Delivery charges', valid: Boolean(delivery) },
    { label: 'Trial availability', valid: Boolean(trial) },
    { label: 'At least one meal', valid: selectedMeals.length > 0 },
    { label: 'At least one cuisine', valid: selectedCuisines.length > 0 },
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

        const foodMap = { 'Vegetarian': 'veg', 'Non-Vegetarian': 'non-veg', 'Both': 'both', 'Veg': 'veg', 'Veg & Non-Veg': 'both', 'Pure Vegetarian': 'veg' }
        const mealMap = { 'Lunch': 'lunch', 'Dinner': 'dinner', 'Both': 'both', 'Breakfast': 'both' }
        
        const body = JSON.stringify({ name: name || 'Tiffin Service', phone: (contact || '').replace(/\D/g, '').slice(-10) || '9999999999', location: deliveryAreas || 'Indore', foodType: foodMap[type] || 'veg', price: Number(priceMonth) || 3000, deliveryAvailable: delivery === 'Free' || delivery === 'Yes', mealType: selectedMeals && selectedMeals.length > 0 ? mealMap[selectedMeals[0]] || 'both' : 'both', image: image || '', featuredImage: featuredImage || '', owner: owner || '', fssai: fssai || '', operatingHours: operatingHours || '', priceMeal: priceMeal || '', trial: trial || '', menu: menu || '', rules: rules || '', cuisines: selectedCuisines || [], meals: selectedMeals || [] })

        const url = alreadyJoined ? `${API_BASE_URL}/api/tiffins/me/service` : `${API_BASE_URL}/api/tiffins`
        const method = alreadyJoined ? 'PUT' : 'POST'

        const response = await fetch(url, { method, headers, body })
        const data = await response.json()
        if (data.success) {
          alert(alreadyJoined ? 'Service updated!' : 'Service submitted!')
          if (onSave) onSave(); else onBack()
        } else { alert('Failed: ' + data.message) }
      } catch (error) { alert('Unable to connect to server') }
      finally { setIsSubmitting(false) }
    }
  }

  return (
    <div style={styles.container}>
      <style>{keyframes}</style>
      
      <div style={styles.header}>
        <button style={styles.backButton} onClick={onBack}>
          <svg style={styles.backIcon} viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
        </button>
        <div style={styles.headerTitle}>{alreadyJoined ? 'Edit Tiffin Centre' : 'List Your Tiffin Centre'}</div>
      </div>

      <div style={styles.content}>
        <div style={styles.section}>
          <label style={styles.imageUploadBox}>
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
            {image ? (
              <img src={image} style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute' }} alt="Cover" />
            ) : (
              <>
                <svg style={{ width: '24px', height: '24px', fill: 'none', stroke: '#999999', strokeWidth: '2', marginBottom: '8px' }} viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>
                <span style={{ fontSize: '13px', color: '#999999' }}>Upload Cover Image</span>
              </>
            )}
          </label>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Main Dashboard Image</div>
          <label style={{ ...styles.imageUploadBox, height: '140px' }}>
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFeaturedImageSelect} />
            {featuredImage ? (
              <img src={featuredImage} alt="Main dashboard preview" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '10px' }} />
            ) : (
              <>
                <svg style={{ width: '24px', height: '24px', fill: 'none', stroke: '#999999', strokeWidth: '2', marginBottom: '8px' }} viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>
                <span style={{ fontSize: '13px', color: '#999999', textAlign: 'center', padding: '0 20px' }}>
                  Upload the exact image used in the Delicious Hot Tiffins card
                </span>
              </>
            )}
          </label>
        </div>

        <div style={styles.section}>

          <div style={styles.formGroup}>
            <label style={styles.label}>Tiffin Centre Name</label>
            <input type="text" style={styles.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Home Style Tiffin" maxLength={50} required />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Owner Name</label>
              <input type="text" style={styles.input} value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Full Name" maxLength={50} required />
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Contact Number</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={contact} onChange={(e) => setContact(onlyDigits(e.target.value, 10))} placeholder="10-digit number" maxLength={10} required />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Meal Type</label>
              <div style={styles.selectContainer}>
                <button style={styles.selectButton} onClick={() => setShowTypeDropdown(!showTypeDropdown)}>
                  <span style={type ? {} : styles.selectPlaceholder}>{type || 'Select type'}</span>
                </button>
                {showTypeDropdown && (
                  <div style={styles.dropdown}>
                    {typeOptions.map(option => (
                      <div key={option} style={styles.dropdownOption} onClick={() => { setType(option); setShowTypeDropdown(false) }}>{option}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Operating Hours</label>
              <input type="text" style={styles.input} value={operatingHours} onChange={(e) => setOperatingHours(e.target.value)} placeholder="e.g. 8 AM - 10 PM" maxLength={30} required />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>FSSAI Registration No.</label>
            <input type="text" style={styles.input} value={fssai} onChange={(e) => setFssai(onlyDigits(e.target.value, 14))} placeholder="14-digit FSSAI Number" maxLength={14} inputMode="numeric" pattern="[0-9]*" required />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Price / Month (₹)</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={priceMonth} onChange={(e) => setPriceMonth(onlyDigits(e.target.value, 7))} placeholder="e.g. 2500" maxLength={7} required />
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Price / Meal (₹)</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={priceMeal} onChange={(e) => setPriceMeal(onlyDigits(e.target.value, 5))} placeholder="e.g. 85" maxLength={5} required />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Areas you deliver to</label>
            <input type="text" style={styles.input} value={deliveryAreas} onChange={(e) => setDeliveryAreas(e.target.value)} placeholder="e.g. Vijay Nagar, Palasia..." maxLength={200} required />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Weekly Menu Overview</label>
              <textarea style={{...styles.input, minHeight: '80px', resize: 'vertical', fontFamily: 'inherit'}} value={menu} onChange={(e) => setMenu(e.target.value)} placeholder="E.g. Monday: Dal Makhani, Tuesday: Paneer..." maxLength={600} required />
              <div style={{ fontSize: '11px', color: menuWordCount >= MENU_MIN_WORDS && menuWordCount <= MENU_MAX_WORDS ? '#8fd19e' : '#ff8f8f', marginTop: '6px' }}>
                {menuWordCount}/{MENU_MAX_WORDS} words (minimum {MENU_MIN_WORDS})
              </div>
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Rules / Conditions</label>
              <textarea style={{...styles.input, minHeight: '80px', resize: 'vertical', fontFamily: 'inherit'}} value={rules} onChange={(e) => setRules(e.target.value)} placeholder="E.g. Inform 1 day prior for cancellation..." maxLength={400} required />
              <div style={{ fontSize: '11px', color: rulesWordCount >= RULES_MIN_WORDS && rulesWordCount <= RULES_MAX_WORDS ? '#8fd19e' : '#ff8f8f', marginTop: '6px' }}>
                {rulesWordCount}/{RULES_MAX_WORDS} words (minimum {RULES_MIN_WORDS})
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Delivery Charges</label>
              <div style={styles.selectContainer}>
                <button style={styles.selectButton} onClick={() => setShowDeliveryDropdown(!showDeliveryDropdown)}>
                  <span style={delivery ? {} : styles.selectPlaceholder}>{delivery || 'Select'}</span>
                </button>
                {showDeliveryDropdown && (
                  <div style={styles.dropdown}>
                    {deliveryOptions.map(option => (
                      <div key={option} style={styles.dropdownOption} onClick={() => { setDelivery(option); setShowDeliveryDropdown(false) }}>{option}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Trial Available?</label>
              <div style={styles.selectContainer}>
                <button style={styles.selectButton} onClick={() => setShowTrialDropdown(!showTrialDropdown)}>
                  <span style={trial ? {} : styles.selectPlaceholder}>{trial || 'Select'}</span>
                </button>
                {showTrialDropdown && (
                  <div style={styles.dropdown}>
                    {trialOptions.map(option => (
                      <div key={option} style={styles.dropdownOption} onClick={() => { setTrial(option); setShowTrialDropdown(false) }}>{option}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Meals Provided</div>
          <div style={styles.tagsContainer}>
            {allMeals.map(meal => (
              <div key={meal} style={{...styles.tag, ...(selectedMeals.includes(meal) ? styles.tagSelected : styles.tagUnselected)}} onClick={() => toggleMeal(meal)}>
                {meal}
              </div>
            ))}
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Cuisines Offered</div>
          <div style={styles.tagsContainer}>
            {allCuisines.map(cuisine => (
              <div key={cuisine} style={{...styles.tag, ...(selectedCuisines.includes(cuisine) ? styles.tagSelected : styles.tagUnselected)}} onClick={() => toggleCuisine(cuisine)}>
                {cuisine}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={styles.footer}>
        <button style={{...styles.submitButton, ...(!isFormValid ? styles.submitButtonDisabled : styles.submitButtonEnabled), ...(isSubmitting ? { opacity: 0.8, cursor: 'not-allowed' } : {})}} onClick={handleSubmit} disabled={!isFormValid || isSubmitting}>
          {isSubmitting ? <><span style={styles.spinner}></span> {alreadyJoined ? 'Updating...' : 'Submitting...'}</> : (alreadyJoined ? 'Update Details' : 'Submit Details')}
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
        title="Tiffin Main Dashboard Image"
      />
    </div>
  )
}

export default TiffinCentre
