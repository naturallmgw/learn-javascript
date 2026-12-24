# Figures for the Silver line (r1-r6). Run: python3 tools/figs/r.py
from svg import Fig

# r1: state -> view
f = Fig(900, 260)
f.text(20, 28, 'A framework keeps the page in step with your data', size=16, weight=700, mono=False)
f.box(30, 80, 200, 80, 'state', col='r', sub='{ count: 3, items: [...] }')
f.box(350, 80, 200, 80, 'render(state)', col='b', sub='describe the UI')
f.box(670, 80, 200, 80, 'the page (DOM)', col='d', sub='only what changed')
f.arrow(230, 120, 348, 120, stroke='ink', sw=2); f.arrow(550, 120, 668, 120, stroke='ink', sw=2)
f.path('M770 162 C 770 225, 130 225, 130 165', stroke='acc', sw=1.8, dash='5 4', arrow=True)
f.text(450, 222, 'a click or input changes the state, and the cycle runs again', size=12, anchor='middle', fill='acc')
f.note(30, 252, 'You change data; the framework works out which elements to update.', size=13)
f.save('r1-state')

# r2: component tree
f = Fig(900, 280)
f.text(20, 28, 'Components: functions that take props and return UI', size=16, weight=700, mono=False)
f.box(350, 55, 200, 50, '<App>', col='r', size=13, sub='state: query, products')
f.box(110, 165, 220, 50, '<SearchBox>', col='b', size=13, sub='props: query, onChange')
f.box(570, 165, 220, 50, '<ProductList>', col='b', size=13, sub='props: products')
f.box(560, 235, 110, 36, '<Product>', col='c', size=11.5); f.box(690, 235, 110, 36, '<Product>', col='c', size=11.5)
f.arrow(420, 105, 230, 163, stroke='ink', sw=1.6); f.arrow(480, 105, 670, 163, stroke='ink', sw=1.6)
f.arrow(650, 215, 615, 233, stroke='mute', sw=1.3); f.arrow(690, 215, 745, 233, stroke='mute', sw=1.3)
f.text(150, 125, 'data flows down as props', size=12, fill='mute'); f.text(30, 250, 'events flow up through callbacks', size=12, fill='acc')
f.save('r2-components')

# r3: effects
f = Fig(900, 250)
f.text(20, 28, 'Render, commit, then effects', size=16, weight=700, mono=False)
steps = [('render', 'b', 'call your component'), ('commit', 'd', 'update the DOM'), ('effects', 'e', 'fetch, subscribe, timers'), ('cleanup', 'bad', 'before the next run')]
for i, (t, col, sub) in enumerate(steps):
    x = 30 + i * 215
    f.box(x, 80, 190, 64, t, col=col, size=13, sub=sub)
    if i < 3: f.arrow(x + 190, 112, x + 213, 112, stroke='ink', sw=1.6)
f.lines(30, 190, ['useEffect(() => { … ; return () => cleanup }, [dependencies])'], size=13)
f.note(30, 232, 'An effect re-runs only when a value in its dependency list changes.', size=13)
f.save('r3-effects')

# r4: same app three ways
f = Fig(900, 250)
f.text(20, 28, 'One counter, three frameworks', size=16, weight=700, mono=False)
cols = [('React', 'b', ['const [n, setN] = useState(0);', '<button onClick={() =>', '  setN(n + 1)}>{n}</button>']), ('Vue', 'c', ['const n = ref(0)', '<button @click="n++">', '  {{ n }}</button>']), ('Svelte', 'd', ['let n = $state(0);', '<button onclick={() => n++}>', '  {n}</button>'])]
for i, (name, col, lines) in enumerate(cols):
    x = 30 + i * 290
    f.rect(x, 55, 270, 140, fill=col, stroke=col, op=.08, r=12, sw=1.8)
    f.text(x + 16, 80, name, size=14, weight=700)
    f.lines(x + 16, 108, lines, size=11.5, gap=22)
f.note(30, 232, 'Different syntax, same ideas: state, templates, events, components.', size=13)
f.save('r4-three')

# r5: rendering strategies
f = Fig(900, 280)
f.text(20, 28, 'Where the HTML is made', size=16, weight=700, mono=False)
rows = [('client-side (SPA)', 'b', 'empty HTML + JS bundle → the browser builds the page'), ('server-side (SSR)', 'n', 'server builds HTML per request → browser hydrates it'), ('static (SSG)', 'c', 'HTML built once at deploy time → served from a CDN'), ('islands', 'r', 'static HTML with small interactive parts hydrated alone')]
for i, (t, col, d) in enumerate(rows):
    y = 60 + i * 50
    f.box(30, y, 210, 38, t, col=col, size=12.5)
    f.text(260, y + 24, d, size=12.5)
f.note(30, 268, 'Most frameworks now mix these per page.', size=13)
f.save('r5-render')

# r6: platforms
f = Fig(900, 260)
f.text(20, 28, 'One language, many places', size=16, weight=700, mono=False)
items = [('PWA', 'b', 'installable web app,', 'works offline'), ('Electron', 'd', 'desktop: Chromium', '+ Node'), ('Tauri', 'e', 'desktop: system web', 'view + Rust'), ('React Native', 'r', 'phones: real native', 'views'), ('Capacitor', 'c', 'phones: your web', 'app in a shell')]
for i, (t, col, a, b) in enumerate(items):
    x = 30 + i * 172
    f.box(x, 75, 155, 64, t, col=col, size=13)
    f.text(x + 77, 165, a, size=11.5, anchor='middle', fill='mute'); f.text(x + 77, 182, b, size=11.5, anchor='middle', fill='mute')
f.note(30, 235, 'Each trades size, speed and native feel against sharing code with the web.', size=13)
f.save('r6-platforms')
