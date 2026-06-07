import os
import re

files = ['TiffinDetail.jsx', 'MaidDetail.jsx', 'ChefDetail.jsx', 'HostelDetail.jsx', 'FlatDetail.jsx']
base_path = r'c:\Users\abhig\Downloads\MAID\baiso\frontend\src\pages'

replacement = """  const handleShare = () => {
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
        setShowCopied(true);
        setTimeout(() => setShowCopied(false), 2000);
      }).catch(() => {
        fallbackCopyTextToClipboard(url);
      });
    } else {
      fallbackCopyTextToClipboard(url);
    }
  }"""

for file in files:
    path = os.path.join(base_path, file)
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()

    # The regex looks for `  const handleShare = () => {`
    # and lazily matches everything up to the first `  }`
    pattern = r'  const handleShare = \(\) => \{.*?\n  \}'
    
    # We use re.DOTALL to allow `.` to match newlines
    new_content = re.sub(pattern, replacement, content, flags=re.DOTALL)
    
    with open(path, 'w', encoding='utf-8') as f:
        f.write(new_content)
    
    if content != new_content:
        print(f'Fixed {file}')
    else:
        print(f'Failed to fix {file}')
