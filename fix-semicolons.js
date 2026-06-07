import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filePath = path.join(__dirname, 'src/pages/Dashboard.jsx');
let content = fs.readFileSync(filePath, 'utf8');

// Fix patterns that are missing semicolons
const fixes = [
  // Fix const/let/var declarations ending with ]
  { pattern: /^(\s*)(const|let|var)(\s+\w+\s*=\s*.*\])$/gm, replacement: '$1$2$3;' },
  
  // Fix const/let/var declarations ending with )
  { pattern: /^(\s*)(const|let|var)(\s+\w+\s*=\s*.*\))$/gm, replacement: '$1$2$3;' },
  
  // Fix const/let/var declarations ending with '
  { pattern: /^(\s*)(const|let|var)(\s+\w+\s*=\s*.*')$/gm, replacement: '$1$2$3;' },
  
  // Fix const/let/var declarations ending with "
  { pattern: /^(\s*)(const|let|var)(\s+\w+\s*=\s*.*")$/gm, replacement: '$1$2$3;' },
  
  // Fix const/let/var declarations ending with numbers
  { pattern: /^(\s*)(const|let|var)(\s+\w+\s*=\s*.*\d)$/gm, replacement: '$1$2$3;' },
  
  // Fix return statements
  { pattern: /^(\s*return\s+.*[^;{])$/gm, replacement: '$1;' },
  
  // Fix function calls
  { pattern: /^(\s*\w+\(.*\))$/gm, replacement: '$1;' }
];

fixes.forEach(fix => {
  content = content.replace(fix.pattern, fix.replacement);
});

fs.writeFileSync(filePath, content, 'utf8');
console.log('✅ Fixed all missing semicolons in Dashboard.jsx');
