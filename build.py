"""Run python3 build.py from this directory. The output works directly over file://."""
from base64 import b64encode
from pathlib import Path
src = Path('src')
template = (src / 'shell.html').read_text()
scripts = ['three.min.js', 'finish.js', 'stage.js', 'models.js', 'postcard.js', 'game.js', 'share.js', 'marquee.js', 'render.js']
code = '\n;\n'.join((src / f).read_text() for f in scripts)
license = (src / 'three.LICENSE').read_text()
logo = 'data:image/svg+xml;base64,' + b64encode((src / 'kinoplan-logo.svg').read_bytes()).decode('ascii')
html = template.replace('/* GAME */', '/*! '+license+' */\n'+code)
Path('index.html').write_text(html.replace('__KINOPLAN_LOGO__', logo))
