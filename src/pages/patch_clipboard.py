import os
import re

files = ['TiffinDetail.jsx', 'MaidDetail.jsx', 'ChefDetail.jsx', 'HostelDetail.jsx', 'FlatDetail.jsx']
base_path = r'c:\Users\abhig\Downloads\MAID\baiso\frontend\src\pages'

fallback_logic = """
  const handleShare = () => {
    const url = window.location.href;
    
    const fallbackCopyTextToClipboard = (text) => {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.top = "0";
      textArea.style.left = "0";
      textArea.style.position = "fixed";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
      } catch (err) {}
      document.body.removeChild(textArea);
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        setShowCopied(true)
        setTimeout(() => setShowCopied(false), 2000)
      }).catch(() => {
        fallbackCopyTextToClipboard(url);
      })
    } else {
      fallbackCopyTextToClipboard(url);
    }
  }
"""

for file in files:
    path = os.path.join(base_path, file)
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Find the entire handleShare block
    # It starts with "const handleShare = () => {" and ends before the next "const images" or similar
    
    # We can use regex to find the block
    pattern = r'const handleShare = \(\) => \{[\s\S]*?(?=\n\s*const (images|tabs) =)'
    
    content = re.sub(pattern, fallback_logic.strip() + '\n\n  ', content)
    
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f'Fixed {file}')
