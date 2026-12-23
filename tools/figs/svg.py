"""Tiny SVG helper for lesson figures. Run a figure script: python3 tools/figs/f2.py
Colours come from the page's CSS variables, so figures follow the light and dark themes:
  ink=currentColor, mute, dim, line, the line colours a b c d e f t n r x, ok, bad, warn, acc, panel, bg.
Figures are saved to src/figs/<name>.svg and shown with <Fig name="..." caption="..." />."""
import html, pathlib
OUT = pathlib.Path(__file__).resolve().parents[2] / 'src/figs'
COL = {'ink': 'currentColor', 'mute': 'var(--mute)', 'dim': 'var(--dim)', 'line': 'var(--line2)',
       **{k: f'var(--{k})' for k in 'abcdeftnrx'}, 'lc': 'var(--lc)',
       'acc': 'var(--acc)', 'ok': 'var(--ok)', 'bad': 'var(--bad)', 'warn': 'var(--warn)', 'link': 'var(--link)',
       'panel': 'var(--panel2)', 'none': 'none', 'bg': 'var(--bg)'}
def c(x): return COL.get(x, x)
def e(t): return html.escape(str(t), quote=True)

class Fig:
    def __init__(s, w, h): s.w, s.h, s.el = w, h, []
    def add(s, x): s.el.append(x); return s
    def rect(s, x, y, w, h, fill='none', stroke='line', r=8, sw=1.5, op=1, dash=None):
        d = f' stroke-dasharray="{dash}"' if dash else ''
        return s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c(fill)}" fill-opacity="{op}" stroke="{c(stroke)}" stroke-width="{sw}"{d}/>')
    def text(s, x, y, t, size=13, fill='ink', anchor='start', weight=400, mono=True, italic=False):
        fam = '' if mono else ' font-family="Overpass,system-ui,sans-serif"'
        it = ' font-style="italic"' if italic else ''
        return s.add(f'<text x="{x}" y="{y}" font-size="{size}" fill="{c(fill)}" text-anchor="{anchor}" font-weight="{weight}"{fam}{it} xml:space="preserve">{e(t)}</text>')
    def lines(s, x, y, rows, size=13, gap=None, **k):
        gap = gap or size * 1.45
        for i, t in enumerate(rows): s.text(x, y + i * gap, t, size=size, **k)
        return s
    def line(s, x1, y1, x2, y2, stroke='line', sw=1.5, dash=None, arrow=False):
        d = f' stroke-dasharray="{dash}"' if dash else ''
        m = ' marker-end="url(#ah)"' if arrow else ''
        return s.add(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c(stroke)}" stroke-width="{sw}"{d}{m}/>')
    def path(s, d, stroke='line', sw=1.5, fill='none', arrow=False, dash=None):
        m = ' marker-end="url(#ah)"' if arrow else ''
        dd = f' stroke-dasharray="{dash}"' if dash else ''
        return s.add(f'<path d="{d}" fill="{c(fill)}" stroke="{c(stroke)}" stroke-width="{sw}"{m}{dd}/>')
    def circle(s, x, y, r, fill='none', stroke='line', sw=1.5):
        return s.add(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c(fill)}" stroke="{c(stroke)}" stroke-width="{sw}"/>')
    def box(s, x, y, w, h, label, col='c', size=13, sub=None, fill_op=.12, weight=700):
        s.rect(x, y, w, h, fill=col, stroke=col, op=fill_op)
        ty = y + h / 2 + size * .35 - (size * .7 if sub else 0)
        s.text(x + w / 2, ty, label, size=size, anchor='middle', weight=weight)
        if sub: s.text(x + w / 2, ty + size * 1.4, sub, size=size - 2, anchor='middle', fill='mute')
        return s
    def cells(s, x, y, vals, w=44, h=34, col='c', labels=None, size=13, hi=()):
        for i, v in enumerate(vals):
            s.rect(x + i * w, y, w, h, fill=col, stroke=col, op=.28 if i in hi else .08, r=4)
            s.text(x + i * w + w / 2, y + h / 2 + size * .35, v, size=size, anchor='middle')
            if labels: s.text(x + i * w + w / 2, y + h + 15, labels[i], size=11, anchor='middle', fill='mute')
        return s
    def arrow(s, x1, y1, x2, y2, stroke='mute', sw=1.5, dash=None):
        return s.line(x1, y1, x2, y2, stroke=stroke, sw=sw, dash=dash, arrow=True)
    def note(s, x, y, t, size=15, fill='acc', anchor='start'):
        """An annotation in the accent colour."""
        return s.add(f'<text x="{x}" y="{y}" font-size="{size}" fill="{c(fill)}" text-anchor="{anchor}" font-family="Overpass,system-ui,sans-serif" font-style="italic" font-weight="600" xml:space="preserve">{e(t)}</text>')
    def dim(s, x1, y1, x2, y2, label, stroke='mute', off=0, size=11):
        """A dimension line with end ticks and a label in the middle."""
        s.line(x1, y1, x2, y2, stroke=stroke, sw=1)
        import math
        a = math.atan2(y2 - y1, x2 - x1) + math.pi / 2
        for (x, y) in ((x1, y1), (x2, y2)):
            s.line(x - 5 * math.cos(a), y - 5 * math.sin(a), x + 5 * math.cos(a), y + 5 * math.sin(a), stroke=stroke, sw=1.2)
        return s.text((x1 + x2) / 2, (y1 + y2) / 2 - 5 + off, label, size=size, anchor='middle', fill=stroke)
    def node(s, x, y, w, title, pins=(), kind='fn', size=11.5):
        """A Blueprint node: coloured header and a list of pins."""
        hc = {'ev': '#a8322a', 'fn': '#2c5f9e', 'pure': '#3a7d44', 'flow': '#5a5f6b', 'var': '#6b3fa0', 'ma': '#8a6d1a'}[kind]
        h = 22 + 17 * len(pins) + (6 if pins else 0)
        s.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="6" fill="var(--node)" stroke="var(--line2)" stroke-width="1.2"/>')
        s.add(f'<path d="M{x} {y + 20} V{y + 6} Q{x} {y} {x + 6} {y} H{x + w - 6} Q{x + w} {y} {x + w} {y + 6} V{y + 20} Z" fill="{hc}"/>')
        s.add(f'<text x="{x + 9}" y="{y + 15}" font-size="{size}" fill="#fff" font-weight="600">{e(title)}</text>')
        for i, p in enumerate(pins):
            s.text(x + 9, y + 38 + i * 17, p, size=size - 1)
        return h
    def wire(s, x1, y1, x2, y2, stroke='ink', sw=2, data=False):
        mx = (x1 + x2) / 2
        return s.path(f'M{x1} {y1} C{mx} {y1}, {mx} {y2}, {x2} {y2}', stroke=stroke, sw=sw, dash='5 4' if data else None)
    def station(s, x, y, r=9, col='lc', fill='panel', sw=4):
        """A transit-map station dot."""
        return s.circle(x, y, r, fill=fill, stroke=col, sw=sw)
    def track(s, x1, y1, x2, y2, col='lc', sw=8):
        return s.add(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{c(col)}" stroke-width="{sw}" stroke-linecap="round"/>')
    def save(s, name):
        defs = ('<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
                '<path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker></defs>')
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s.w} {s.h}" font-family="JetBrains Mono,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace">{defs}' + ''.join(s.el) + '</svg>\n'
        OUT.mkdir(parents=True, exist_ok=True)
        (OUT / f'{name}.svg').write_text(svg)
        print('wrote', name)
