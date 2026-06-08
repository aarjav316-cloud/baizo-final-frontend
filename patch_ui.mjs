import fs from 'fs';

const filePath = 'c:/Users/aarja/OneDrive/Desktop/baiso-final2.0/frontend/src/pages/JoinAsMaid.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Split into lines for reliable matching
const lines = content.split('\n');

// Find the Experience/Expected Salary block (lines around 286-295)
let startIdx = -1;
let endIdx = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes("display: 'flex', gap: '10px'") && 
      lines[i+2] && lines[i+2].includes('Experience') &&
      lines[i+6] && lines[i+6].includes('Expected Salary')) {
    startIdx = i;
    // Find the closing </div> for this block
    for (let j = i; j < lines.length; j++) {
      if (lines[j].trim().startsWith('</div>') && j > i + 8) {
        endIdx = j;
        break;
      }
    }
    break;
  }
}

if (startIdx === -1) {
  console.log('Could not find Experience/Expected Salary block');
  // Try alternate search
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('Experience</label>') && !lines[i].includes('//')) {
      console.log(`Found Experience at line ${i+1}: ${lines[i].trim()}`);
    }
    if (lines[i].includes('Expected Salary') && !lines[i].includes('//')) {
      console.log(`Found Expected Salary at line ${i+1}: ${lines[i].trim()}`);
    }
  }
  process.exit(1);
}

console.log(`Found block from line ${startIdx+1} to ${endIdx+1}`);

const newBlock = [
  "          <div style={{ display: 'flex', gap: '10px' }}>",
  "            <div style={{...styles.formGroup, flex: 1}}>",
  "              <label style={styles.label}>Experience</label>",
  "              <input type=\"text\" style={styles.input} value={experience} onChange={(e) => setExperience(e.target.value)} placeholder=\"e.g. 8 years\" maxLength={25} required />",
  "            </div>",
  "            <div style={{...styles.formGroup, flex: 1}}>",
  "              <label style={styles.label}>Cooking Type</label>",
  "              <div style={styles.selectContainer}>",
  "                <button type=\"button\" style={styles.selectButton} onClick={() => setShowCookingTypeDropdown(!showCookingTypeDropdown)}>",
  "                  <span style={cookingType ? {} : styles.selectPlaceholder}>{cookingType || 'Select'}</span>",
  "                </button>",
  "                {showCookingTypeDropdown && (",
  "                  <div style={styles.dropdown}>",
  "                    {cookingTypeOptions.map(option => (",
  "                      <div key={option} style={styles.dropdownOption} onClick={() => { setCookingType(option); setShowCookingTypeDropdown(false) }}>{option}</div>",
  "                    ))}",
  "                  </div>",
  "                )}",
  "              </div>",
  "            </div>",
  "          </div>",
  "",
  "          <div style={{ display: 'flex', gap: '10px' }}>",
  "            <div style={{...styles.formGroup, flex: 1}}>",
  "              <label style={styles.label}>Expected Salary</label>",
  "              <input type=\"tel\" inputMode=\"numeric\" pattern=\"[0-9]*\" style={styles.input} value={salary} onChange={(e) => setSalary(onlyDigits(e.target.value, 8))} placeholder=\"e.g. 5000\" maxLength={8} required />",
  "            </div>",
  "            <div style={{...styles.formGroup, flex: 1}}>",
  "              <label style={styles.label}>Pricing Basis</label>",
  "              <div style={styles.selectContainer}>",
  "                <button type=\"button\" style={styles.selectButton} onClick={() => setShowPriceBasisDropdown(!showPriceBasisDropdown)}>",
  "                  <span style={priceBasis ? {} : styles.selectPlaceholder}>{priceBasis || 'Select'}</span>",
  "                </button>",
  "                {showPriceBasisDropdown && (",
  "                  <div style={styles.dropdown}>",
  "                    {priceBasisOptions.map(option => (",
  "                      <div key={option} style={styles.dropdownOption} onClick={() => { setPriceBasis(option); setShowPriceBasisDropdown(false) }}>{option}</div>",
  "                    ))}",
  "                  </div>",
  "                )}",
  "              </div>",
  "            </div>",
  "          </div>",
];

// Replace the old block with the new one
lines.splice(startIdx, endIdx - startIdx + 1, ...newBlock.map(l => l + '\r'));

fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
console.log('UI patch applied successfully!');
