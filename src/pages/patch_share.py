import os
import re

files = ['TiffinDetail.jsx', 'MaidDetail.jsx', 'ChefDetail.jsx', 'HostelDetail.jsx', 'FlatDetail.jsx']
base_path = r'c:\Users\abhig\Downloads\MAID\baiso\frontend\src\pages'

for file in files:
    path = os.path.join(base_path, file)
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()

    # Find and replace handleShare
    old_handleShare_regex = r'const handleShare = \(\) => \{[^}]+\}[^}]+\}[^}]+\}[^}]+\}[^}]+\}'
    # It might be simpler to write a robust regex or just replace the specific shareText line.
    
    # Let's just replace the navigator.clipboard.writeText(shareText) with navigator.clipboard.writeText(window.location.href)
    content = content.replace(
        "navigator.clipboard.writeText(shareText)",
        "navigator.clipboard.writeText(window.location.href)"
    )
    
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f'Fixed {file}')
