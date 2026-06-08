import { useState, useEffect } from 'react'
import { API_BASE_URL } from '../config.js'
import { fileToPersistedImage } from '../utils/imageUpload.js'
import { collectMissingFields, countWords, isWordCountInRange, onlyDigits } from '../utils/formValidation.js'

const DESCRIPTION_MIN_WORDS = 10
const DESCRIPTION_MAX_WORDS = 80
const TASKS_MIN_WORDS = 5
const TASKS_MAX_WORDS = 60

const JoinAsMaid = ({ onBack, onSave }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [alreadyJoined, setAlreadyJoined] = useState(false)
  const [image, setImage] = useState(null)
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [gender, setGender] = useState('')
  const [age, setAge] = useState('')
  const [idProof, setIdProof] = useState('')
  const [experience, setExperience] = useState('')
  const [salary, setSalary] = useState('')
  const [location, setLocation] = useState('')
  const [availability, setAvailability] = useState('')
  const [workingHours, setWorkingHours] = useState('')
  const [cookingType, setCookingType] = useState('')
  const [priceBasis, setPriceBasis] = useState('')
  const [reference, setReference] = useState('')
  const [description, setDescription] = useState('')
  const [tasks, setTasks] = useState('')
  
  const [selectedSkills, setSelectedSkills] = useState([])
  const [selectedLanguages, setSelectedLanguages] = useState([])
  
  const [showGenderDropdown, setShowGenderDropdown] = useState(false)
  const [showAvailabilityDropdown, setShowAvailabilityDropdown] = useState(false)
  const [showHoursDropdown, setShowHoursDropdown] = useState(false)
  const [showCookingTypeDropdown, setShowCookingTypeDropdown] = useState(false)
  const [showPriceBasisDropdown, setShowPriceBasisDropdown] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)



  const genderOptions = ['Female', 'Male', 'Other']
  const availabilityOptions = ['Full-time', 'Part-time']
  const hoursOptions = ['Morning', 'Evening', 'Both (Full Day)']
  const cookingTypeOptions = ['Veg', 'Non-Veg', 'Both']
  const priceBasisOptions = ['1 Person (1 time/day)', '1 Person (2 times/day)']
  const allSkills = ['Cooking', 'Cleaning', 'Laundry', 'Baby Care', 'Utensils', 'Elder Care']
  const allLanguages = ['Hindi', 'English', 'Marathi', 'Gujarati', 'Bengali', 'Tamil']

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

  const toggleSkill = (skill) => {
    setSelectedSkills(prev => prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill])
  }

  const toggleLanguage = (lang) => {
    setSelectedLanguages(prev => prev.includes(lang) ? prev.filter(l => l !== lang) : [...prev, lang])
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

  // Load existing maid listing from backend
  useEffect(() => {
    const loadExisting = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) { setIsLoading(false); return }
        const response = await fetch(`${API_BASE_URL}/api/maids/me/listing`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        const data = await response.json()
        if (data.success && data.data) {
          setAlreadyJoined(true)
          const m = data.data
          setName(m.name || '')
          setContact(m.phone || '')
          setGender(m.gender || '')
          setAge(m.age || '')
          setIdProof(m.idProof || '')
          setExperience(m.experience ? String(m.experience) : '')
          setSalary(m.price ? String(m.price) : '')
          setLocation(m.location || '')
          setAvailability(m.availability === 'morning' ? 'Part-time' : 'Full-time')
          setWorkingHours(m.workingHours || '')
          setCookingType(m.cookingType || '')
          setPriceBasis(m.priceBasis || '')
          setReference(m.reference || '')
          setDescription(m.description || '')
          setTasks(m.tasks || '')
          setSelectedSkills(m.skills || [])
          setSelectedLanguages(m.languages || [])
          if (m.image) setImage(m.image)
        }
      } catch (e) { console.log('No existing maid listing') }
      setIsLoading(false)
    }
    loadExisting()
  }, [])

  const descriptionWordCount = countWords(description)
  const tasksWordCount = countWords(tasks)
  const validationChecks = [
    { label: 'Profile photo', valid: Boolean(image) },
    { label: 'Full name', valid: Boolean(name.trim()) },
    { label: 'Contact number', valid: contact.length === 10 },
    { label: 'Gender', valid: Boolean(gender) },
    { label: 'Age', valid: Number(age) >= 18 && Number(age) <= 80 },
    { label: 'Aadhaar/ID number', valid: Boolean(idProof.trim()) },
    { label: 'Experience', valid: Boolean(experience.trim()) },
    { label: 'Expected salary', valid: Boolean(salary) },
    { label: 'Pricing Basis', valid: Boolean(priceBasis) },
    { label: 'Cooking Type', valid: Boolean(cookingType) },
    { label: 'Availability', valid: Boolean(availability) },
    { label: 'Preferred hours', valid: Boolean(workingHours) },
    { label: 'Preferred location', valid: Boolean(location.trim()) },
    { label: 'Reference / emergency contact', valid: Boolean(reference.trim()) },
    { label: `Bio (${DESCRIPTION_MIN_WORDS}-${DESCRIPTION_MAX_WORDS} words)`, valid: isWordCountInRange(description, DESCRIPTION_MIN_WORDS, DESCRIPTION_MAX_WORDS) },
    { label: `Specific tasks (${TASKS_MIN_WORDS}-${TASKS_MAX_WORDS} words)`, valid: isWordCountInRange(tasks, TASKS_MIN_WORDS, TASKS_MAX_WORDS) },
    { label: 'At least one skill', valid: selectedSkills.length > 0 },
    { label: 'At least one language', valid: selectedLanguages.length > 0 },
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

        const maidData = {
          name: name || 'Maid',
          location: location || 'Indore',
          price: Number(salary) || 5000,
          availability: (availability || 'both').toLowerCase() === 'full-time' ? 'both' : (availability || 'both').toLowerCase() === 'part-time' ? 'morning' : 'both',
          experience: parseInt(experience) || 1,
          phone: (contact || '').replace(/\D/g, '').slice(-10) || '9999999999',
          priceBasis: priceBasis || '1 Person (1 time/day)',
          cookingType: (cookingType || 'veg').toLowerCase(),
          image: image || '',
          gender: gender || '',
          age: age || '',
          idProof: idProof || '',
          workingHours: workingHours || '',
          reference: reference || '',
          description: description || '',
          tasks: tasks || '',
          skills: selectedSkills || [],
          languages: selectedLanguages || [],
        }

        const url = alreadyJoined ? `${API_BASE_URL}/api/maids/me/listing` : `${API_BASE_URL}/api/maids`
        const method = alreadyJoined ? 'PUT' : 'POST'

        const response = await fetch(url, { method, headers, body: JSON.stringify(maidData) })
        const data = await response.json()

        if (data.success) {
          alert(alreadyJoined ? 'Application updated successfully!' : 'Application submitted successfully!')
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
          <svg style={styles.backIcon} viewBox="0 0 24 24"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
        </button>
        <div style={styles.headerTitle}>
          {alreadyJoined ? 'Edit Maid Application' : 'Join As Maid'}
        </div>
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
              <label style={styles.label}>Gender</label>
              <div style={styles.selectContainer}>
                <button style={styles.selectButton} onClick={() => setShowGenderDropdown(!showGenderDropdown)}>
                  <span style={gender ? {} : styles.selectPlaceholder}>{gender || 'Select'}</span>
                </button>
                {showGenderDropdown && (
                  <div style={styles.dropdown}>
                    {genderOptions.map(option => (
                      <div key={option} style={styles.dropdownOption} onClick={() => { setGender(option); setShowGenderDropdown(false) }}>{option}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Age</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={age} onChange={(e) => setAge(onlyDigits(e.target.value, 2))} placeholder="18 to 80" maxLength={2} required />
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Aadhaar/ID No.</label>
              <input type="text" style={styles.input} value={idProof} onChange={(e) => setIdProof(e.target.value)} placeholder="Verification ID" maxLength={20} required />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Experience</label>
              <input type="text" style={styles.input} value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="e.g. 8 years" maxLength={25} required />
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Cooking Type</label>
              <div style={styles.selectContainer}>
                <button type="button" style={styles.selectButton} onClick={() => setShowCookingTypeDropdown(!showCookingTypeDropdown)}>
                  <span style={cookingType ? {} : styles.selectPlaceholder}>{cookingType || 'Select'}</span>
                </button>
                {showCookingTypeDropdown && (
                  <div style={styles.dropdown}>
                    {cookingTypeOptions.map(option => (
                      <div key={option} style={styles.dropdownOption} onClick={() => { setCookingType(option); setShowCookingTypeDropdown(false) }}>{option}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Expected Salary</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={salary} onChange={(e) => setSalary(onlyDigits(e.target.value, 8))} placeholder="e.g. 5000" maxLength={8} required />
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Pricing Basis</label>
              <div style={styles.selectContainer}>
                <button type="button" style={styles.selectButton} onClick={() => setShowPriceBasisDropdown(!showPriceBasisDropdown)}>
                  <span style={priceBasis ? {} : styles.selectPlaceholder}>{priceBasis || 'Select'}</span>
                </button>
                {showPriceBasisDropdown && (
                  <div style={styles.dropdown}>
                    {priceBasisOptions.map(option => (
                      <div key={option} style={styles.dropdownOption} onClick={() => { setPriceBasis(option); setShowPriceBasisDropdown(false) }}>{option}</div>
                    ))}
                  </div>
                )}
              </div>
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
              <label style={styles.label}>Preferred Hours</label>
              <div style={styles.selectContainer}>
                <button style={styles.selectButton} onClick={() => setShowHoursDropdown(!showHoursDropdown)}>
                  <span style={workingHours ? {} : styles.selectPlaceholder}>{workingHours || 'Select'}</span>
                </button>
                {showHoursDropdown && (
                  <div style={styles.dropdown}>
                    {hoursOptions.map(option => (
                      <div key={option} style={styles.dropdownOption} onClick={() => { setWorkingHours(option); setShowHoursDropdown(false) }}>{option}</div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Preferred Location</label>
            <input type="text" style={styles.input} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Vijay Nagar, Indore" maxLength={100} required />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Reference / Emergency Contact</label>
            <input type="text" style={styles.input} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Name & Contact of referrer" maxLength={100} required />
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
              <label style={styles.label}>Specific Tasks Provided</label>
              <textarea style={{...styles.input, minHeight: '80px', resize: 'vertical', fontFamily: 'inherit'}} value={tasks} onChange={(e) => setTasks(e.target.value)} placeholder="E.g. Sweeping, mopping, washing clothes..." maxLength={400} required />
              <div style={{ fontSize: '11px', color: tasksWordCount >= TASKS_MIN_WORDS && tasksWordCount <= TASKS_MAX_WORDS ? '#8fd19e' : '#ff8f8f', marginTop: '6px' }}>
                {tasksWordCount}/{TASKS_MAX_WORDS} words (minimum {TASKS_MIN_WORDS})
              </div>
            </div>
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Skills</div>
          <div style={styles.tagsContainer}>
            {allSkills.map(skill => (
              <div key={skill} style={{...styles.tag, ...(selectedSkills.includes(skill) ? styles.tagSelected : styles.tagUnselected)}} onClick={() => toggleSkill(skill)}>
                {skill}
              </div>
            ))}
          </div>
        </div>

        <div style={styles.section}>
          <div style={styles.sectionTitle}>Languages</div>
          <div style={styles.tagsContainer}>
            {allLanguages.map(lang => (
              <div key={lang} style={{...styles.tag, ...(selectedLanguages.includes(lang) ? styles.tagSelected : styles.tagUnselected)}} onClick={() => toggleLanguage(lang)}>
                {lang}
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

export default JoinAsMaid
