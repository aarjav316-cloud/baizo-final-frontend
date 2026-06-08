import fs from 'fs';

const filePath = 'c:/Users/aarja/OneDrive/Desktop/baiso-final2.0/frontend/src/pages/JoinAsMaid.jsx';
let content = fs.readFileSync(filePath, 'utf8');

const correctSubmitBlock = `  const handleSubmit = async () => {
    if (!isFormValid) {
      alert(\`Please complete all required fields:\\n- \${collectMissingFields(validationChecks).join('\\n- ')}\`)
      return
    }

    if (!isSubmitting) {
      setIsSubmitting(true)

      try {
        const token = localStorage.getItem('token')
        const headers = { 'Content-Type': 'application/json', ...(token ? { 'Authorization': \`Bearer \${token}\` } : {}) }

        const maidData = {
          name: name || 'Maid',
          location: location || 'Indore',
          price: Number(salary) || 5000,
          availability: (availability || 'both').toLowerCase() === 'full-time' ? 'both' : (availability || 'both').toLowerCase() === 'part-time' ? 'morning' : 'both',
          experience: parseInt(experience) || 1,
          phone: (contact || '').replace(/\\D/g, '').slice(-10) || '9999999999',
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

        const url = alreadyJoined ? \`\${API_BASE_URL}/api/maids/me/listing\` : \`\${API_BASE_URL}/api/maids\`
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
  }`;

// I need to find the handleSubmit block and replace it entirely using string slicing
const startIdx = content.indexOf('const handleSubmit = async () => {');
const endIdx = content.indexOf('  return (');
if (startIdx !== -1 && endIdx !== -1) {
  content = content.substring(0, startIdx) + correctSubmitBlock + '\r\n\r\n' + content.substring(endIdx);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log("fixed submission block!");
} else {
  console.log("could not find handle submit bounds");
}
