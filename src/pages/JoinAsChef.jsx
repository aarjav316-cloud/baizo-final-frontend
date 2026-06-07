import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../config.js'
import { fileToPersistedImage } from '../utils/imageUpload.js'
import { collectMissingFields, countWords, isWordCountInRange, onlyDigits } from '../utils/formValidation.js'

const DESCRIPTION_MIN_WORDS = 10
const DESCRIPTION_MAX_WORDS = 80
const SIGNATURE_MIN_WORDS = 3
const SIGNATURE_MAX_WORDS = 40

const JoinAsChef = ({ onBack, onSave }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [alreadyJoined, setAlreadyJoined] = useState(false)
  const [image, setImage] = useState(null)
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [idProof, setIdProof] = useState('')
  const [dietary, setDietary] = useState('')
  const [certifications, setCertifications] = useState('')
  const [specialization, setSpecialization] = useState('')
  const [experience, setExperience] = useState('')
  const [salary, setSalary] = useState('')
  const [location, setLocation] = useState('')
  const [availability, setAvailability] = useState('')
  const [description, setDescription] = useState('')
  const [signatureDishes, setSignatureDishes] = useState('')
  
  
  const [selectedSpecialties, setSelectedSpecialties] = useState([])
  
  const [showSpecializationDropdown, setShowSpecializationDropdown] = useState(false)
  const [showAvailabilityDropdown, setShowAvailabilityDropdown] = useState(false)
  const [showDietaryDropdown, setShowDietaryDropdown] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const loadExisting = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) { setIsLoading(false); return }
        const response = await fetch(`${API_BASE_URL}/api/chefs/me/profile`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        const data = await response.json()
        if (data.success && data.data) {
          setAlreadyJoined(true)
          const c = data.data
          setName(c.name || '')
          setContact(c.phone || '')
          setLocation(c.location || '')
          setSalary(c.price ? String(c.price) : '')
          setExperience(c.experience ? String(c.experience) : '')
          const cuisineRevMap = { 'indian': 'North Indian Cuisine', 'chinese': 'Chinese & Thai', 'italian': 'Multi-Cuisine', 'continental': 'South Indian & Continental', 'multi-cuisine': 'Multi-Cuisine' }
          setSpecialization(cuisineRevMap[c.cuisine] || 'Multi-Cuisine')
          const availRevMap = { 'morning': 'Daily', 'evening': 'Events Only', 'both': 'Events & Daily', 'full-time': 'Daily' }
          setAvailability(availRevMap[c.availability] || 'Daily')
          // Extra fields
          if (c.image) setImage(c.image)
          setIdProof(c.idProof || '')
          setDietary(c.dietary || '')
          setCertifications(c.certifications || '')
          setDescription(c.description || '')
          setSignatureDishes(c.signatureDishes || '')
          setSelectedSpecialties(c.specialties || [])
        }
      } catch (e) { console.log('No existing chef profile') }
      setIsLoading(false)
    }
    loadExisting()
  }, [])

  const specializationOptions = ['North Indian Cuisine', 'South Indian & Continental', 'Chinese & Thai', 'Multi-Cuisine']
  const availabilityOptions = ['Events & Daily', 'Daily', 'Events Only']
  const dietaryOptions = ['Veg Only', 'Non-Veg Only', 'Both Veg & Non-Veg']
  const allSpecialties = ['Tandoori', 'Mughlai', 'Punjabi', 'Dosa', 'Pasta', 'Salads', 'Noodles', 'Dim Sum', 'Curry']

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

  const toggleSpecialty = (item) => {
    setSelectedSpecialties(prev => prev.includes(item) ? prev.filter(s => s !== item) : [...prev, item])
  }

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
    imageUploadCircle: { width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(60, 60, 60, 0.6)', border: '1px dashed rgba(255, 255, 255, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', margin: '0 auto 16px', overflow: 'hidden' },
    tagsContainer: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' },
    tag: { padding: '6px 12px', borderRadius: '20px', fontSize: '12px', cursor: 'pointer', transition: 'all 0.2s ease', border: '1px solid rgba(255, 255, 255, 0.1)' },
    tagSelected: { background: '#7c6ef5', color: '#ffffff', borderColor: '#7c6ef5' },
    tagUnselected: { background: 'rgba(60, 60, 60, 0.6)', color: '#cccccc' }
  }

  const descriptionWordCount = countWords(description)
  const signatureWordCount = countWords(signatureDishes)
  const validationChecks = [
    { label: 'Profile photo', valid: Boolean(image) },
    { label: 'Full name', valid: Boolean(name.trim()) },
    { label: 'Contact number', valid: contact.length === 10 },
    { label: 'Aadhaar/ID number', valid: Boolean(idProof.trim()) },
    { label: 'Primary specialization', valid: Boolean(specialization) },
    { label: 'Dietary handling', valid: Boolean(dietary) },
    { label: 'Experience', valid: Boolean(experience.trim()) },
    { label: 'Expected salary', valid: Boolean(salary) },
    { label: 'Availability', valid: Boolean(availability) },
    { label: 'Certifications', valid: Boolean(certifications.trim()) },
    { label: 'Preferred work location', valid: Boolean(location.trim()) },
    { label: `Bio (${DESCRIPTION_MIN_WORDS}-${DESCRIPTION_MAX_WORDS} words)`, valid: isWordCountInRange(description, DESCRIPTION_MIN_WORDS, DESCRIPTION_MAX_WORDS) },
    { label: `Signature dishes (${SIGNATURE_MIN_WORDS}-${SIGNATURE_MAX_WORDS} words)`, valid: isWordCountInRange(signatureDishes, SIGNATURE_MIN_WORDS, SIGNATURE_MAX_WORDS) },
    { label: 'At least one specialty', valid: selectedSpecialties.length > 0 },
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

        const cuisineMap = { 'North Indian Cuisine': 'indian', 'Indian': 'indian', 'Chinese & Thai': 'chinese', 'Chinese': 'chinese', 'Italian': 'italian', 'South Indian & Continental': 'continental', 'Continental': 'continental', 'Multi-Cuisine': 'multi-cuisine' }
        const availMap = { 'Events & Daily': 'both', 'Daily': 'full-time', 'Events Only': 'evening', 'Morning': 'morning', 'Evening': 'evening', 'Full-time': 'full-time' }
        
        const body = JSON.stringify({ name: name || 'Chef', location: location || 'Indore', price: Number(salary) || 5000, availability: availMap[availability] || 'full-time', experience: parseInt(experience) || 1, phone: (contact || '').replace(/\D/g, '').slice(-10) || '9999999999', cuisine: cuisineMap[specialization] || 'multi-cuisine', image: image || '', idProof: idProof || '', dietary: dietary || '', certifications: certifications || '', description: description || '', signatureDishes: signatureDishes || '', specialties: selectedSpecialties || [] })

        const url = alreadyJoined ? `${API_BASE_URL}/api/chefs/me/profile` : `${API_BASE_URL}/api/chefs`
        const method = alreadyJoined ? 'PUT' : 'POST'

        const response = await fetch(url, { method, headers, body })
        const data = await response.json()
        if (data.success) {
          alert(alreadyJoined ? 'Profile updated!' : 'Application submitted!')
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
        <div style={styles.headerTitle}>{alreadyJoined ? 'Edit Chef Application' : 'Join As Chef'}</div>
      </div>

      <div style={styles.content}>
        <div style={styles.section}>
          <label style={styles.imageUploadCircle}>
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageUpload} />
            {image ? (
              <img src={image} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Profile" />
            ) : (
              <svg style={{ width: '32px', height: '32px', fill: 'none', stroke: '#999999', strokeWidth: '2' }} viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
            )}
          </label>

          <div style={styles.formGroup}>
            <label style={styles.label}>Full Name</label>
            <input type="text" style={styles.input} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" maxLength={50} required />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Contact Number</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={contact} onChange={(e) => setContact(onlyDigits(e.target.value, 10))} placeholder="10-digit number" maxLength={10} required />
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Aadhaar/ID No.</label>
              <input type="text" style={styles.input} value={idProof} onChange={(e) => setIdProof(e.target.value)} placeholder="Verification ID" maxLength={20} required />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Primary Specialization</label>
              <div style={styles.selectContainer}>
                <button style={styles.selectButton} onClick={() => setShowSpecializationDropdown(!showSpecializationDropdown)}>
                  <span style={specialization ? {} : styles.selectPlaceholder}>{specialization || 'Select'}</span>
                </button>
                {showSpecializationDropdown && (
                  <div style={styles.dropdown}>
                    {specializationOptions.map(option => (
                      <div key={option} style={styles.dropdownOption} onClick={() => { setSpecialization(option); setShowSpecializationDropdown(false) }}>{option}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Dietary Handling</label>
              <div style={styles.selectContainer}>
                <button style={styles.selectButton} onClick={() => setShowDietaryDropdown(!showDietaryDropdown)}>
                  <span style={dietary ? {} : styles.selectPlaceholder}>{dietary || 'Select'}</span>
                </button>
                {showDietaryDropdown && (
                  <div style={styles.dropdown}>
                    {dietaryOptions.map(option => (
                      <div key={option} style={styles.dropdownOption} onClick={() => { setDietary(option); setShowDietaryDropdown(false) }}>{option}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Experience</label>
              <input type="text" style={styles.input} value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="e.g. 10 years" maxLength={25} required />
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Expected Salary</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={salary} onChange={(e) => setSalary(onlyDigits(e.target.value, 8))} placeholder="e.g. 8000" maxLength={8} required />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Availability</label>
              <div style={styles.selectContainer}>
                <button style={styles.selectButton} onClick={() => setShowAvailabilityDropdown(!showAvailabilityDropdown)}>
                  <span style={availability ? {} : styles.selectPlaceholder}>{availability || 'Select'}</span>
                </button>
                {showAvailabilityDropdown && (
                  <div style={styles.dropdown}>
                    {availabilityOptions.map(option => (
                      <div key={option} style={styles.dropdownOption} onClick={() => { setAvailability(option); setShowAvailabilityDropdown(false) }}>{option}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Certifications</label>
              <input type="text" style={styles.input} value={certifications} onChange={(e) => setCertifications(e.target.value)} placeholder="E.g. Culinary Arts" maxLength={100} required />
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Preferred Work Location</label>
            <input type="text" style={styles.input} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Vijay Nagar, Indore" maxLength={100} required />
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Bio / Description</label>
              <textarea style={{...styles.input, minHeight: '80px', resize: 'vertical', fontFamily: 'inherit'}} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Tell us about yourself..." maxLength={500} required />
              <div style={{ fontSize: '11px', color: descriptionWordCount >= DESCRIPTION_MIN_WORDS && descriptionWordCount <= DESCRIPTION_MAX_WORDS ? '#8fd19e' : '#ff8f8f', marginTop: '6px' }}>
                {descriptionWordCount}/{DESCRIPTION_MAX_WORDS} words (minimum {DESCRIPTION_MIN_WORDS})
              </div>
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Signature Dishes</label>
              <textarea style={{...styles.input, minHeight: '80px', resize: 'vertical', fontFamily: 'inherit'}} value={signatureDishes} onChange={(e) => setSignatureDishes(e.target.value)} placeholder="E.g. Butter Chicken, Paneer Tikka..." maxLength={300} required />
              <div style={{ fontSize: '11px', color: signatureWordCount >= SIGNATURE_MIN_WORDS && signatureWordCount <= SIGNATURE_MAX_WORDS ? '#8fd19e' : '#ff8f8f', marginTop: '6px' }}>
                {signatureWordCount}/{SIGNATURE_MAX_WORDS} words (minimum {SIGNATURE_MIN_WORDS})
              </div>
            </div>
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>What do you cook? (Specialties)</div>
          <div style={styles.tagsContainer}>
            {allSpecialties.map(item => (
              <div key={item} style={{...styles.tag, ...(selectedSpecialties.includes(item) ? styles.tagSelected : styles.tagUnselected)}} onClick={() => toggleSpecialty(item)}>
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={styles.footer}>
        <button style={{...styles.submitButton, ...(!isFormValid ? styles.submitButtonDisabled : styles.submitButtonEnabled), ...(isSubmitting ? { opacity: 0.8, cursor: 'not-allowed' } : {})}} onClick={handleSubmit} disabled={!isFormValid || isSubmitting}>
          {isSubmitting ? <><span style={styles.spinner}></span> {alreadyJoined ? 'Updating...' : 'Submitting...'}</> : (alreadyJoined ? 'Update Application' : 'Submit Application')}
        </button>
      </div>
    </div>
  )
}

export default JoinAsChef
