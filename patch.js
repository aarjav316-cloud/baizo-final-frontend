import fs from 'fs';
const path = 'c:/Users/aarja/OneDrive/Desktop/baiso-final2.0/frontend/src/pages/JoinAsMaid.jsx';
let content = fs.readFileSync(path, 'utf8');

// Chunk 1
content = content.replace(
  "  const [workingHours, setWorkingHours] = useState('')\r\n  const [reference, setReference] = useState('')",
  "  const [workingHours, setWorkingHours] = useState('')\n  const [cookingType, setCookingType] = useState('')\n  const [priceBasis, setPriceBasis] = useState('')\n  const [reference, setReference] = useState('')"
);
content = content.replace(
  "  const [workingHours, setWorkingHours] = useState('')\n  const [reference, setReference] = useState('')",
  "  const [workingHours, setWorkingHours] = useState('')\n  const [cookingType, setCookingType] = useState('')\n  const [priceBasis, setPriceBasis] = useState('')\n  const [reference, setReference] = useState('')"
);

// Chunk 2
content = content.replace(
  "  const [showHoursDropdown, setShowHoursDropdown] = useState(false)\r\n  const [isSubmitting, setIsSubmitting] = useState(false)",
  "  const [showHoursDropdown, setShowHoursDropdown] = useState(false)\n  const [showCookingTypeDropdown, setShowCookingTypeDropdown] = useState(false)\n  const [showPriceBasisDropdown, setShowPriceBasisDropdown] = useState(false)\n  const [isSubmitting, setIsSubmitting] = useState(false)"
);
content = content.replace(
  "  const [showHoursDropdown, setShowHoursDropdown] = useState(false)\n  const [isSubmitting, setIsSubmitting] = useState(false)",
  "  const [showHoursDropdown, setShowHoursDropdown] = useState(false)\n  const [showCookingTypeDropdown, setShowCookingTypeDropdown] = useState(false)\n  const [showPriceBasisDropdown, setShowPriceBasisDropdown] = useState(false)\n  const [isSubmitting, setIsSubmitting] = useState(false)"
);

// Chunk 3
content = content.replace(
  "  const hoursOptions = ['Morning', 'Evening', 'Both (Full Day)']\r\n  const allSkills = ['Cooking', 'Cleaning', 'Laundry', 'Baby Care', 'Utensils', 'Elder Care']",
  "  const hoursOptions = ['Morning', 'Evening', 'Both (Full Day)']\n  const cookingTypeOptions = ['Veg', 'Non-Veg', 'Both']\n  const priceBasisOptions = ['Per Month', '1 Person (1 time/day)', '1 Person (2 times/day)', 'Per Hour']\n  const allSkills = ['Cooking', 'Cleaning', 'Laundry', 'Baby Care', 'Utensils', 'Elder Care']"
);
content = content.replace(
  "  const hoursOptions = ['Morning', 'Evening', 'Both (Full Day)']\n  const allSkills = ['Cooking', 'Cleaning', 'Laundry', 'Baby Care', 'Utensils', 'Elder Care']",
  "  const hoursOptions = ['Morning', 'Evening', 'Both (Full Day)']\n  const cookingTypeOptions = ['Veg', 'Non-Veg', 'Both']\n  const priceBasisOptions = ['Per Month', '1 Person (1 time/day)', '1 Person (2 times/day)', 'Per Hour']\n  const allSkills = ['Cooking', 'Cleaning', 'Laundry', 'Baby Care', 'Utensils', 'Elder Care']"
);

// Chunk 4
content = content.replace(
  "          setWorkingHours(m.workingHours || '')\r\n          setReference(m.reference || '')",
  "          setWorkingHours(m.workingHours || '')\n          setCookingType(m.cookingType || '')\n          setPriceBasis(m.priceBasis || '')\n          setReference(m.reference || '')"
);
content = content.replace(
  "          setWorkingHours(m.workingHours || '')\n          setReference(m.reference || '')",
  "          setWorkingHours(m.workingHours || '')\n          setCookingType(m.cookingType || '')\n          setPriceBasis(m.priceBasis || '')\n          setReference(m.reference || '')"
);

// Chunk 5
content = content.replace(
  "    { label: 'Expected salary', valid: Boolean(salary) },\r\n    { label: 'Availability', valid: Boolean(availability) },",
  "    { label: 'Expected salary', valid: Boolean(salary) },\n    { label: 'Pricing Basis', valid: Boolean(priceBasis) },\n    { label: 'Cooking Type', valid: Boolean(cookingType) },\n    { label: 'Availability', valid: Boolean(availability) },"
);
content = content.replace(
  "    { label: 'Expected salary', valid: Boolean(salary) },\n    { label: 'Availability', valid: Boolean(availability) },",
  "    { label: 'Expected salary', valid: Boolean(salary) },\n    { label: 'Pricing Basis', valid: Boolean(priceBasis) },\n    { label: 'Cooking Type', valid: Boolean(cookingType) },\n    { label: 'Availability', valid: Boolean(availability) },"
);

// Chunk 6
content = content.replace(
  "          phone: (contact || '').replace(/\\D/g, '').slice(-10) || '9999999999',\r\n          cookingType: selectedSkills && selectedSkills.includes('Non-Veg Cooking') ? 'non-veg' : 'veg',",
  "          phone: (contact || '').replace(/\\D/g, '').slice(-10) || '9999999999',\n          priceBasis: priceBasis || 'Per Month',\n          cookingType: (cookingType || 'veg').toLowerCase(),"
);
content = content.replace(
  "          phone: (contact || '').replace(/\\D/g, '').slice(-10) || '9999999999',\n          cookingType: selectedSkills && selectedSkills.includes('Non-Veg Cooking') ? 'non-veg' : 'veg',",
  "          phone: (contact || '').replace(/\\D/g, '').slice(-10) || '9999999999',\n          priceBasis: priceBasis || 'Per Month',\n          cookingType: (cookingType || 'veg').toLowerCase(),"
);

// Chunk 7 UI
const oldUI = `          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Experience</label>
              <input type="text" style={styles.input} value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="e.g. 8 years" maxLength={25} required />
            </div>
            <div style={{...styles.formGroup, flex: 1}}>
              <label style={styles.label}>Expected Salary</label>
              <input type="tel" inputMode="numeric" pattern="[0-9]*" style={styles.input} value={salary} onChange={(e) => setSalary(onlyDigits(e.target.value, 8))} placeholder="e.g. 5000" maxLength={8} required />
            </div>
          </div>`;

const newUI = `          <div style={{ display: 'flex', gap: '10px' }}>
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
          </div>`;
content = content.replace(oldUI, newUI);
content = content.replace(oldUI.replace(/\n/g, '\r\n'), newUI);

fs.writeFileSync(path, content, 'utf8');
console.log('done patching');
