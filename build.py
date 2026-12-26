"""Build the portable classroom page using the Python standard library."""
from pathlib import Path
from base64 import b64encode

root = Path(__file__).resolve().parent

def data(path, mime):
    return f"data:{mime};base64," + b64encode((root / path).read_bytes()).decode()

html = (root / 'template.html').read_text()
html = html.replace('logo.svg', data('logo.svg', 'image/svg+xml'))
css = (root / 'style.css').read_text().replace('landscape.svg', data('landscape.svg', 'image/svg+xml'))
js = (root / 'app.js').read_text()
for name in ['start', 'congrats']:
    path = f'resources/voice/{name}.mp3'
    js = js.replace(path, data(path, 'audio/mpeg'))
html = html.replace('<link rel="stylesheet" href="style.css">', f'<style>{css}</style>')
html = html.replace('vendor/xlsx.full.min.js', data('vendor/xlsx.full.min.js', 'text/javascript'))
html = html.replace('<script src="app.js"></script>', f'<script>{js}</script>')
html += '\n<!-- '+(root / 'LICENSE').read_text()+'\n-->\n<!-- SheetJS 0.20.3 (C) SheetJS\n' + (root / 'vendor/LICENSE').read_text() + '\n-->'
(root / 'index.html').write_text(html)
