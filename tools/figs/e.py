# Figures for the Purple line (e1-e7). Run: python3 tools/figs/e.py
from svg import Fig

# e1: module graph
f = Fig(900, 290)
f.text(20, 28, 'Modules: each file imports what it needs and exports what it shares', size=16, weight=700, mono=False)
f.box(360, 55, 180, 56, 'main.js', col='e', sub='entry point')
f.box(90, 170, 200, 56, 'cart.js', col='b', sub='export function addItem')
f.box(350, 170, 200, 56, 'ui.js', col='b', sub='export default render')
f.box(610, 170, 200, 56, 'format.js', col='b', sub='export const money')
for x in (190, 450, 710):
    f.arrow(450, 111, x, 168, stroke='ink', sw=1.8)
f.arrow(550, 198, 608, 198, stroke='ink', sw=1.8); f.arrow(290, 198, 348, 198, stroke='ink', sw=1.8)
f.text(470, 140, 'import', size=11, fill='mute')
f.note(30, 262, 'Every module runs once, has its own scope, and is shared by everyone who imports it.', size=13)
f.save('e1-graph')

# e2: npm and semver
f = Fig(900, 300)
f.text(20, 28, 'npm: package.json says what you need, the lock file says exactly what you got', size=16, weight=700, mono=False)
f.rect(30, 55, 270, 190, fill='e', stroke='e', op=.08, r=12, sw=2)
f.text(46, 80, 'package.json', size=13, weight=700)
f.lines(46, 106, ['"dependencies": {', '  "date-fns": "^4.1.0",', '  "zod": "~3.24.1"', '},', '"devDependencies": {', '  "vitest": "^3.0.0"', '}'], size=12, gap=19)
f.arrow(300, 150, 360, 150, stroke='ink', sw=2); f.text(306, 140, 'npm install', size=11, fill='mute')
f.rect(370, 55, 230, 190, fill='b', stroke='b', op=.08, r=12, sw=2)
f.text(386, 80, 'package-lock.json', size=13, weight=700)
f.lines(386, 106, ['date-fns  4.1.0', 'zod       3.24.4', 'vitest    3.2.4', '  + 37 packages', '    it depends on'], size=12, gap=21)
f.rect(640, 55, 230, 190, fill='c', stroke='c', op=.08, r=12, sw=2)
f.text(656, 80, 'Version ranges', size=13, weight=700)
f.lines(656, 106, ['MAJOR.MINOR.PATCH', '^4.1.0  →  4.x.x', '~3.24.1 →  3.24.x', '4.1.0   →  exactly', 'major = breaking'], size=12, gap=21)
f.note(30, 280, 'Commit both files; never commit node_modules. npm ci installs exactly what the lock file lists.', size=13)
f.save('e2-npm')

# e3: bundler
f = Fig(900, 280)
f.text(20, 28, 'A build tool turns your source files into a few small files for the browser', size=16, weight=700, mono=False)
srcs = ['main.ts', 'App.jsx', 'styles.css', 'logo.svg', 'node_modules/…']
for i, s in enumerate(srcs):
    f.box(30, 55 + i * 40, 170, 32, s, col='b', size=12, weight=400)
for i in range(5):
    f.arrow(200, 71 + i * 40, 320, 150, stroke='mute', sw=1.3)
f.box(325, 110, 220, 80, 'Vite / Rollup / esbuild', col='e', sub='resolve · transform · bundle')
f.text(330, 215, 'remove unused code (tree shaking)', size=11, fill='mute'); f.text(330, 232, 'minify · split · hash names', size=11, fill='mute')
outs = ['index.html', 'assets/index-4f2a.js', 'assets/admin-9c1e.js', 'assets/index-b7d0.css']
for i, s in enumerate(outs):
    f.box(640, 70 + i * 44, 230, 34, s, col='c', size=12, weight=400)
    f.arrow(545, 150, 638, 87 + i * 44, stroke='mute', sw=1.3)
f.note(30, 268, 'In development the dev server serves modules almost unchanged; the full build happens for production.', size=13)
f.save('e3-bundle')

# e4: lint and format
f = Fig(900, 260)
f.text(20, 28, 'Formatter fixes how code looks; linter finds what is likely wrong', size=16, weight=700, mono=False)
f.rect(30, 55, 260, 150, fill='bad', stroke='bad', op=.06, r=12, sw=2)
f.lines(46, 82, ['function  total(items){', 'let sum=0', 'for(const i of items) sum+=i.price', 'if(sum = 0) return null', 'return sum }'], size=12, gap=22)
f.arrow(290, 105, 340, 85, stroke='ink', sw=2); f.arrow(290, 150, 340, 175, stroke='ink', sw=2)
f.box(345, 60, 180, 50, 'Prettier', col='e', sub='spacing, quotes, wrapping')
f.box(345, 150, 180, 50, 'ESLint', col='a', sub='bugs and risky patterns')
f.rect(570, 55, 300, 70, fill='ok', stroke='ok', op=.07, r=10, sw=1.5)
f.lines(586, 80, ['function total(items) {', '  let sum = 0;  …'], size=12, gap=20)
f.rect(570, 140, 300, 70, fill='warn', stroke='warn', op=.08, r=10, sw=1.5)
f.lines(586, 164, ['4:4  error  Expected a condition', '     but found an assignment'], size=11.5, gap=19)
f.arrow(525, 85, 568, 90, stroke='ink', sw=1.6); f.arrow(525, 175, 568, 175, stroke='ink', sw=1.6)
f.note(30, 240, 'Run both in your editor on save, and in CI so every change is checked the same way.', size=13)
f.save('e4-lint')

# e5: testing pyramid
f = Fig(900, 300)
f.text(20, 28, 'The testing pyramid: many fast tests at the bottom, a few slow ones at the top', size=16, weight=700, mono=False)
f.path('M 450 55 L 560 125 L 340 125 Z', fill='a', stroke='a', sw=2)
f.path('M 335 130 L 565 130 L 660 190 L 240 190 Z', fill='e', stroke='e', sw=2)
f.path('M 235 195 L 665 195 L 770 262 L 130 262 Z', fill='c', stroke='c', sw=2)
f.text(450, 112, 'End-to-end', size=13, weight=700, anchor='middle', fill='bg')
f.text(450, 167, 'Integration', size=13, weight=700, anchor='middle', fill='bg')
f.text(450, 235, 'Unit tests', size=13, weight=700, anchor='middle', fill='bg')
f.lines(690, 80, ['real browser,', 'whole app (Playwright)', 'slow, few'], size=11.5, gap=17, fill='mute')
f.lines(690, 150, ['modules together,', 'fake network'], size=11.5, gap=17, fill='mute')
f.lines(30, 215, ['one function,', 'milliseconds,', 'hundreds of them'], size=11.5, gap=17, fill='mute')
f.note(30, 290, 'Arrange → Act → Assert: set things up, do the thing, check the result.', size=13)
f.save('e5-pyramid')

# e6: debugging
f = Fig(900, 280)
f.text(20, 28, 'Paused at a breakpoint: see the line, the variables and how you got there', size=16, weight=700, mono=False)
f.rect(30, 55, 470, 190, fill='panel', stroke='line', r=10, sw=1.5)
code = ['function applyDiscount(cart, code) {', '  const rate = codes[code];', '  const off = cart.total * rate;', '  return cart.total - off;', '}']
for i, l in enumerate(code):
    y = 85 + i * 30
    if i == 2: f.rect(36, y - 19, 458, 28, fill='warn', stroke='warn', op=.18, r=4)
    f.text(50, y, str(i + 11), size=11, fill='mute'); f.text(80, y, l, size=12.5)
f.circle(42, 145, 6, fill='bad', stroke='bad')
f.rect(530, 55, 340, 90, fill='b', stroke='b', op=.07, r=10, sw=1.5)
f.text(546, 78, 'Scope', size=12.5, weight=700); f.lines(546, 100, ['code: "SAVE10"', 'rate: undefined   ← the bug'], size=12, gap=20)
f.rect(530, 158, 340, 87, fill='e', stroke='e', op=.07, r=10, sw=1.5)
f.text(546, 181, 'Call stack', size=12.5, weight=700); f.lines(546, 203, ['applyDiscount   cart.js:13', 'onCheckout      ui.js:40'], size=12, gap=20)
f.note(30, 270, 'Step over, step into, step out, resume. Hover any variable to see its value.', size=13)
f.save('e6-debug')

# e7: security
f = Fig(900, 300)
f.text(20, 28, 'Where attacks come in, and the defence for each', size=16, weight=700, mono=False)
rows = [('XSS', 'user text inserted as HTML runs a script', 'textContent, escaping, Content-Security-Policy'),
        ('CSRF', 'another site makes the browser send your cookies', 'SameSite cookies, CSRF tokens'),
        ('Supply chain', 'a package you install is malicious', 'lock files, few dependencies, npm audit'),
        ('Secrets', 'API keys shipped in front-end code', 'keep secrets on the server only'),
        ('Prototype pollution', 'JSON sets __proto__ on your objects', 'validate input, Object.create(null), Map')]
for i, (a, b, d) in enumerate(rows):
    y = 55 + i * 46
    f.rect(30, y, 840, 38, fill='bad' if i % 2 == 0 else 'warn', stroke='line', op=.05, r=6, sw=1)
    f.text(46, y + 24, a, size=12.5, weight=700); f.text(230, y + 24, b, size=12, mono=False); f.text(590, y + 24, d, size=11.5, fill='ok')
f.note(30, 292, 'Rule of thumb: never trust input, keep secrets off the client, and update dependencies.', size=13)
f.save('e7-security')
