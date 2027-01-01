"""Refresh the two critical assets in index.html after editing film.css or film.js."""
from pathlib import Path
import re

root = Path(__file__).resolve().parent
page = root / 'index.html'
html = page.read_text(encoding='utf-8')
for tag, name in [('style', 'film.css'), ('script', 'film.js')]:
    source = (root / name).read_text(encoding='utf-8').rstrip()
    start = f'<{tag} data-source="{name}">'
    end = f'</{tag}>'
    if end in source.lower() or html.count(start) != 1:
        raise ValueError(f'Cannot inline {name}')
    pattern = re.escape(start) + '.*?' + re.escape(end)
    html, count = re.subn(pattern, lambda _: f'{start}\n{source}\n  {end}', html, flags=re.S)
    if count != 1:
        raise ValueError(f'No closing tag for {name}')
page.write_bytes(html.encode('utf-8'))
