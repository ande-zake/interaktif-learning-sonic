"""Jalankan sebelum commit: python alat/versi.py
Memberi nomor versi pada CSS dan JS supaya browser tidak mencampur file lama dan baru."""
import hashlib, json, pathlib, re

akar = pathlib.Path(__file__).resolve().parent.parent
berkas = sorted([*akar.glob('js/*.js'), *akar.glob('css/*.css')])
v = hashlib.sha256(b''.join(f.read_bytes().replace(b'\r', b'') for f in berkas)).hexdigest()[:8]
peta = {'three': './vendor/three/three.module.js', 'three/addons/': './vendor/three/addons/'}
peta |= {f'./js/{f.name}': f'./js/{f.name}?v={v}' for f in berkas if f.suffix == '.js' and "from '" in f.read_text(encoding='utf-8') or f.name in ('main3d.js', 'suara3d.js', 'logika-pola3d.js')}
for h in akar.glob('*.html'):
    s = h.read_text(encoding='utf-8')
    s = re.sub(r'(src|href)="((?:js|css)/[\w.-]+?)(?:\?v=\w+)?"', rf'\1="\2?v={v}"', s)
    s = re.sub(r'(<script type="importmap">\n).*?(\n</script>)', lambda m: m[1] + json.dumps({'imports': peta}, indent=0) + m[2], s, flags=re.S)
    h.write_text(s, encoding='utf-8', newline='\n')
print('versi', v)
