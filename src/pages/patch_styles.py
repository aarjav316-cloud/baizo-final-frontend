import os

files = ['TiffinDetail.jsx', 'MaidDetail.jsx', 'ChefDetail.jsx', 'HostelDetail.jsx', 'FlatDetail.jsx']
base_path = r'c:\Users\abhig\Downloads\MAID\baiso\frontend\src\pages'

for file in files:
    path = os.path.join(base_path, file)
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()

    content = content.replace(
        "localStorage.setItem('savedItems', JSON.stringify(newList))",
        "localStorage.setItem('savedItems', JSON.stringify(newList))\n      localStorage.setItem('lastSaveTime', Date.now().toString())"
    )

    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    
    print(f'Fixed {file}')
