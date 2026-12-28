# Joins the source files and fonts into the single index.html that gets played. Run: python3 src/build.py
import base64
from pathlib import Path
D = Path(__file__).parent
font = lambda n: base64.b64encode((D / 'fonts' / n).read_bytes()).decode()
fonts = "/* Sedgwick Ave Display, Barlow Condensed and Press Start 2P, all SIL Open Font License 1.1 */\n@font-face{font-family:Tag;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}\n@font-face{font-family:Pix;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2')}\n@font-face{font-family:Body;font-weight:600;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}" % (
    font('sedgwick-ave-display-latin-400-normal.woff2'), font('press-start-2p-latin-400-normal.woff2'), font('barlow-condensed-latin-600-normal.woff2'))
parts = [(D / n).read_text('utf-8') for n in ('head.html', 'rig.js', 'cast.js', 'carve.js', 'night.js', 'deep.js', 'core.js', 'moves.js', 'smash.js', 'counter.js', 'replay.js', 'tape.js', 'prac.js', 'extras.js', 'modes.js', 'sound.js', 'yard.js', 'chute.js', 'jungle.js', 'ride.js', 'account.js', 'look.js', 'acts.js', 'ghost.js', 'lush.js', 'art.js', 'arcade.js', 'prefs.js', 'hud.js', 'awards.js', 'crown.js', 'coins.js', 'flair.js', 'friends.js', 'quick.js', 'park.js', 'stream.js', 'menu.js')]
shots = ':root{' + ';'.join('--s%s:url(data:image/webp;base64,%s)' % (p.stem, base64.b64encode(p.read_bytes()).decode()) for p in sorted((D / 'shots').glob('*.webp'))) + '}'
parts[0] = parts[0].replace('/*FONTS*/', fonts).replace('/*SHOTS*/', shots).replace('/*STYLE*/', (D / 'style.css').read_text('utf-8'))
(D.parent / 'index.html').write_bytes(''.join(parts).encode())
