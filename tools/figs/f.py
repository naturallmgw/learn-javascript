# Figures for the Pink line (f1-f8). Run: python3 tools/figs/f.py
from svg import Fig

# f1: timeline of editions
f = Fig(900, 300)
f.text(20, 28, 'One new edition every June since 2015', size=16, weight=700, mono=False)
f.track(50, 150, 860, 150, col='f', sw=8)
eds = [('2015', 'let, const, classes,\narrows, modules'), ('2017', 'async / await'), ('2018', 'spread in objects,\nfor await'),
       ('2020', '?. and ??,\nBigInt'), ('2021', '??=, replaceAll'), ('2022', 'at(), hasOwn,\ntop-level await'),
       ('2023', 'toSorted,\nfindLast'), ('2024', 'groupBy,\nwithResolvers'), ('2025', 'Set methods,\niterator helpers')]
for i, (y, t) in enumerate(eds):
    x = 60 + i * 98
    f.station(x, 150, r=9, col='f')
    f.text(x, 128 if i % 2 == 0 else 182, y, size=13, weight=700, anchor='middle')
    lines = t.split('\n')
    for j, line in enumerate(lines):
        yy = (108 - (len(lines) - 1 - j) * 15) if i % 2 == 0 else (200 + j * 15)
        f.text(x, yy, line, size=10.5, anchor='middle', fill='mute', mono=False)
f.note(30, 285, '"ES6" is the big 2015 edition; everything after it is a smaller yearly step.', size=13)
f.save('f1-editions')

# f2: pipeline
f = Fig(900, 250)
f.text(20, 28, 'Functional style: data flows through small pure functions', size=16, weight=700, mono=False)
steps = [('raw rows', 'b'), ('trim', 'f'), ('filter valid', 'f'), ('parse dates', 'f'), ('sort', 'f'), ('clean rows', 'c')]
for i, (t, col) in enumerate(steps):
    x = 30 + i * 145
    f.box(x, 80, 125, 56, t, col=col, size=12.5)
    if i < len(steps) - 1: f.arrow(x + 125, 108, x + 143, 108, stroke='ink', sw=2)
f.lines(30, 178, ['const clean = pipe(trimAll, onlyValid, parseDates, byDate);', 'clean(rows) // the input is never changed; each step returns a new value'], size=12.5, gap=22)
f.save('f2-pipeline')

# f3: proxy
f = Fig(900, 260)
f.text(20, 28, 'A Proxy stands in front of an object and can intercept every operation', size=16, weight=700, mono=False)
f.box(40, 100, 150, 60, 'your code', col='b', sub='user.age = 30')
f.arrow(190, 130, 300, 130, stroke='ink', sw=2.2)
f.rect(300, 60, 280, 140, fill='f', stroke='f', op=.1, r=12, sw=2); f.text(316, 84, 'Proxy handler (traps)', size=13, weight=700)
f.lines(316, 110, ['get(target, key)', 'set(target, key, value)', 'has · deleteProperty', 'ownKeys · apply …'], size=12, gap=20)
f.arrow(580, 130, 690, 130, stroke='ink', sw=2.2); f.text(590, 120, 'Reflect.set(…)', size=11, fill='mute')
f.box(690, 100, 170, 60, 'target object', col='c', sub='{ name, age }')
f.note(40, 245, 'Validate, log, give defaults, or notice changes: this is how Vue makes data reactive.', size=13)
f.save('f3-proxy')

# f4: binary views
f = Fig(900, 290)
f.text(20, 28, 'One ArrayBuffer, many views of the same bytes', size=16, weight=700, mono=False)
f.text(30, 70, 'ArrayBuffer (8 bytes)', size=12.5, weight=700)
f.cells(30, 80, ['48', '69', '00', '00', '00', '00', 'F0', '3F'], w=60, col='f', labels=[str(i) for i in range(8)])
f.text(540, 104, '← raw memory, no type', size=12, fill='mute')
f.text(30, 160, 'Uint8Array', size=12, weight=700); f.cells(140, 145, ['72', '105', '0', '0', '0', '0', '240', '63'], w=60, h=26, col='b', size=11.5)
f.text(30, 200, 'Uint16Array', size=12, weight=700); f.cells(140, 185, ['26952', '0', '0', '16368'], w=120, h=26, col='d', size=11.5)
f.text(30, 240, 'Float64Array', size=12, weight=700); f.cells(140, 225, ['(one 8-byte number)'], w=480, h=26, col='c', size=11.5)
f.note(30, 282, 'DataView reads any type at any offset and lets you choose the byte order.', size=13)
f.save('f4-views')

# f5: reachability
f = Fig(900, 300)
f.text(20, 28, 'Garbage collection: whatever can\'t be reached from a root is freed', size=16, weight=700, mono=False)
nodes = {'roots\n(globals, stack)': (100, 150, 'r'), 'app': (290, 90, 'c'), 'cache': (290, 210, 'c'), 'user': (480, 60, 'c'), 'list': (480, 150, 'c'), 'big image': (480, 240, 'c'),
         'old data': (720, 110, 'bad'), 'old view': (720, 220, 'bad')}
edges = [('roots\n(globals, stack)', 'app'), ('roots\n(globals, stack)', 'cache'), ('app', 'user'), ('app', 'list'), ('cache', 'big image'), ('old data', 'old view'), ('old view', 'old data')]
for a, b in edges:
    (x1, y1, _), (x2, y2, _) = nodes[a], nodes[b]
    f.arrow(x1 + 55, y1, x2 - 55, y2, stroke='ink', sw=1.6)
for k, (x, y, col) in nodes.items():
    f.box(x - 55, y - 22, 110, 44, k.split('\n')[0], col=col, size=12, sub=k.split('\n')[1] if '\n' in k else None)
f.text(660, 280, 'unreachable: freed, even though they point at each other', size=11.5, fill='bad')
f.note(30, 292, 'A leak is memory you no longer need that is still reachable, like that forgotten cache.', size=13)
f.save('f5-reach')

# f6: engine pipeline
f = Fig(900, 250)
f.text(20, 28, 'How V8 runs your code: start fast, then optimise what runs often', size=16, weight=700, mono=False)
st = [('source code', 'b'), ('parser → AST', 'f'), ('Ignition\nbytecode', 'f'), ('Sparkplug / Maglev', 'e'), ('TurboFan\nmachine code', 'a')]
for i, (t, col) in enumerate(st):
    x = 25 + i * 175
    parts = t.split('\n')
    f.box(x, 85, 150, 60, parts[0], col=col, size=12.5, sub=parts[1] if len(parts) > 1 else None)
    if i < 4: f.arrow(x + 150, 115, x + 173, 115, stroke='ink', sw=2)
f.path('M 800 150 C 760 215, 480 215, 440 150', stroke='bad', sw=2, arrow=True, dash='5 4')
f.text(620, 222, 'deoptimise when an assumption breaks', size=11.5, fill='bad', anchor='middle')
f.note(25, 70, 'hot functions climb the tiers →', size=12)
f.save('f6-tiers')

# f7: observer / command
f = Fig(900, 270)
f.text(20, 28, 'Observer and command: two patterns you will meet everywhere', size=16, weight=700, mono=False)
f.box(40, 70, 150, 54, 'store', col='f', sub='emit("change")')
for i, t in enumerate(['header', 'cart badge', 'saver']):
    f.box(260, 50 + i * 50, 140, 38, t, col='c', size=12); f.arrow(190, 97, 258, 69 + i * 50, stroke='ink', sw=1.4)
f.text(40, 205, 'subscribers don\'t know about each other', size=11.5, fill='mute')
f.rect(470, 50, 400, 180, fill='e', stroke='e', op=.06, r=12, sw=1.5)
f.text(486, 76, 'commands with undo', size=13, weight=700)
f.cells(486, 92, ['add', 'move', 'colour', 'delete'], w=90, col='e', hi=(2,))
f.lines(486, 160, ['each command has do() and undo()', 'undo: pop the stack, call undo()', 'redo: push it back, call do()'], size=12, gap=20)
f.save('f7-patterns')

# f8: web component
f = Fig(900, 280)
f.text(20, 28, 'A custom element: your own tag, with private markup and styles', size=16, weight=700, mono=False)
f.rect(30, 55, 330, 180, fill='b', stroke='b', op=.06, r=12, sw=1.5); f.text(46, 80, 'in your page (light DOM)', size=12.5, weight=700)
f.lines(46, 108, ['<star-rating value="3"', '             max="5">', '  <span slot="label">', '    Rate this recipe', '  </span>', '</star-rating>'], size=12, gap=19)
f.arrow(360, 145, 430, 145, stroke='ink', sw=2)
f.rect(430, 55, 440, 180, fill='f', stroke='f', op=.08, r=12, sw=2, dash='6 4'); f.text(446, 80, 'shadow root (private)', size=12.5, weight=700)
f.lines(446, 108, ['<style> button { … } </style>  ← scoped', '<slot name="label"></slot>     ← your span', '<button>★</button> × 5', 'class StarRating extends HTMLElement'], size=12, gap=22)
f.note(30, 265, 'Works in any framework or none, because to the page it is just an HTML element.', size=13)
f.save('f8-component')
