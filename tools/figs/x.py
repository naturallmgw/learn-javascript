# Figures for the Yellow line (x1-x6). Run: python3 tools/figs/x.py
from svg import Fig

# x1: to-do app data flow
f = Fig(900, 270)
f.text(20, 28, 'One array is the truth; the page is drawn from it', size=16, weight=700, mono=False)
f.box(30, 75, 200, 70, 'todos (array)', col='x', size=13, sub='{ id, text, done }[]')
f.box(350, 75, 200, 70, 'render()', col='b', size=13, sub='array + filter → <li>s')
f.box(670, 75, 200, 70, 'the page', col='d', size=13, sub='one listener on <ul>')
f.arrow(230, 110, 348, 110, stroke='ink', sw=2); f.arrow(550, 110, 668, 110, stroke='ink', sw=2)
f.path('M770 147 C 770 215, 130 215, 130 150', stroke='acc', sw=1.8, dash='5 4', arrow=True)
f.text(450, 208, 'click / submit / key → change the array → save → render()', size=12, anchor='middle', fill='acc')
f.box(30, 222, 200, 36, 'localStorage', col='c', size=12)
f.note(260, 246, 'Never change the page directly: change the data, then redraw.', size=13)
f.save('x1-todo')

# x2: fixed-step game loop
f = Fig(900, 270)
f.text(20, 28, 'A fixed-step game loop', size=16, weight=700, mono=False)
f.box(30, 70, 190, 64, 'requestAnimationFrame', col='b', size=12, sub='about 60 times a second')
f.box(260, 70, 190, 64, 'add elapsed time', col='e', size=12.5, sub='to an accumulator')
f.box(490, 70, 190, 64, 'update(1/120 s)', col='x', size=12.5, sub='while enough time saved')
f.box(720, 70, 150, 64, 'draw()', col='d', size=13, sub='once per frame')
for x in (220, 450, 680): f.arrow(x, 102, x + 38, 102, stroke='ink', sw=1.6)
f.path('M585 134 C 620 175, 550 175, 585 136', stroke='acc', sw=1.6, arrow=True)
f.text(585, 190, 'may run 0, 1 or 2 times', size=11.5, anchor='middle', fill='acc')
f.path('M795 136 C 795 235, 125 235, 125 138', stroke='mute', sw=1.5, dash='5 4', arrow=True)
f.note(30, 258, 'Physics runs at a fixed rate, so the game plays the same on a 60 Hz or a 144 Hz screen.', size=13)
f.save('x2-loop')

# x3: weather dashboard pipeline
f = Fig(900, 270)
f.text(20, 28, 'From a city name to a chart', size=16, weight=700, mono=False)
steps = [('type', 'b', 'debounce 300 ms'), ('geocode', 'e', 'city → lat, lon'), ('forecast', 'x', 'lat, lon → hours'), ('cache', 'c', 'Map, 10 min'), ('draw', 'd', 'canvas chart')]
for i, (t, col, sub) in enumerate(steps):
    x = 30 + i * 172
    f.box(x, 80, 152, 64, t, col=col, size=13, sub=sub)
    if i < 4: f.arrow(x + 152, 112, x + 170, 112, stroke='ink', sw=1.6)
f.text(30, 185, 'Every step can fail or be slow:', size=12.5, fill='mute', mono=False)
f.text(30, 207, 'loading… · "no such city" · network error · aborted by a newer search', size=12.5)
f.note(30, 250, 'Show each state; never leave the user looking at an old answer.', size=13)
f.save('x3-weather')

# x4: layered API
f = Fig(900, 290)
f.text(20, 28, 'A layered API and its tests', size=16, weight=700, mono=False)
layers = [('routes', 'b', 'HTTP in and out: status codes, JSON'), ('validation', 'e', 'reject bad input with 400'), ('service', 'x', 'the rules: what a note may be'), ('repository', 'c', 'SQL, and nothing else'), ('SQLite', 'n', 'node:sqlite')]
for i, (t, col, d) in enumerate(layers):
    y = 50 + i * 44
    f.box(30, y, 170, 36, t, col=col, size=12.5)
    f.text(220, y + 23, d, size=12.5)
    if i < 4: f.arrow(115, y + 36, 115, y + 43, stroke='ink', sw=1.4)
f.rect(640, 70, 230, 150, fill='r', stroke='r', op=.12, r=10, sw=2)
f.text(755, 100, 'node:test', size=13, anchor='middle', weight=700)
f.lines(660, 128, ['start the app on a port', 'fetch every route', 'check status + body', 'fresh database each test'], size=11.5, gap=21)
f.arrow(638, 145, 520, 75, stroke='acc', sw=1.6, dash='5 4')
f.note(30, 282, 'Each layer only talks to the one below it, so each can be tested and changed alone.', size=13)
f.save('x4-api')

# x5: full stack
f = Fig(900, 270)
f.text(20, 28, 'The notes app, end to end', size=16, weight=700, mono=False)
f.box(30, 70, 230, 100, 'React front end', col='b', size=13, sub='built files, sent by the server')
f.box(335, 70, 230, 100, 'notes API', col='x', size=13, sub='Node + Express, same server')
f.box(640, 70, 230, 100, 'SQLite file', col='n', size=13, sub='on the server’s disk')
f.arrow(262, 105, 333, 105, stroke='ink', sw=2); f.arrow(333, 135, 262, 135, stroke='mute', sw=1.6)
f.arrow(567, 120, 638, 120, stroke='ink', sw=2)
f.text(297, 98, 'fetch + cookie', size=11, anchor='middle', fill='mute'); f.text(297, 152, 'JSON', size=11, anchor='middle', fill='mute')
f.text(30, 205, 'Optimistic update: show the change at once → send it → if it fails, put it back and say so.', size=12.5, mono=False)
f.note(30, 248, 'One origin: one deploy, no CORS, and the session cookie just works.', size=13)
f.save('x5-fullstack')

# x6: four small libraries
f = Fig(900, 250)
f.text(20, 28, 'Build the tools, then you know how the big ones work', size=16, weight=700, mono=False)
libs = [('EventEmitter', 'd', 'on · off · once · emit', 'Node, the DOM'), ('MyPromise', 'c', 'then · catch · all', 'every async API'), ('createStore', 'x', 'getState · dispatch', 'Redux, Zustand'), ('test()', 'r', 'expect · describe', 'node:test, Vitest')]
for i, (t, col, a, b) in enumerate(libs):
    x = 30 + i * 215
    f.box(x, 70, 195, 70, t, col=col, size=13, sub=a)
    f.text(x + 97, 168, 'explains: ' + b, size=11.5, anchor='middle', fill='mute')
f.note(30, 225, 'Each is under 100 lines, and the last one tests the other three.', size=13)
f.save('x6-libs')
