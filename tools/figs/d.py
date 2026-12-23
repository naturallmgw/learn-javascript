# Figures for the Orange line (d1-d11). Run: python3 tools/figs/d.py
from svg import Fig

# d1: loading timeline
f = Fig(900, 300)
f.text(20, 28, 'How scripts load: blocking, defer, async', size=16, weight=700, mono=False)
rows = [('<script>', [('parse', 0, 160, 'b'), ('fetch', 160, 120, 'd'), ('run', 280, 60, 'a'), ('parse', 340, 260, 'b')]),
        ('<script defer>', [('parse', 0, 420, 'b'), ('fetch', 120, 140, 'd'), ('run', 420, 60, 'a')]),
        ('<script async>', [('parse', 0, 230, 'b'), ('fetch', 120, 110, 'd'), ('run', 230, 60, 'a'), ('parse', 290, 190, 'b')]),
        ('type="module"', [('parse', 0, 420, 'b'), ('fetch + imports', 120, 200, 'd'), ('run', 420, 60, 'a')])]
for i, (lbl, segs) in enumerate(rows):
    y = 60 + i * 52
    f.text(30, y + 24, lbl, size=13, weight=700)
    for (t, x, w, col) in segs:
        yy = y + (18 if t.startswith('fetch') else 0)
        f.rect(200 + x, yy, w, 18 if t.startswith('fetch') else 30, fill=col, stroke=col, op=.25, r=4)
        f.text(200 + x + w / 2, yy + (13 if t.startswith('fetch') else 20), t, size=10.5, anchor='middle')
f.note(30, 285, 'Use defer (or type="module") for almost everything: the page is parsed first, then scripts run in order.', size=13)
f.save('d1-loading')

# d2: DOM tree
f = Fig(900, 320)
f.text(20, 28, 'The page as a tree of nodes', size=16, weight=700, mono=False)
nodes = {'document': (450, 60), 'html': (450, 110), 'head': (280, 165), 'body': (620, 165), 'title': (280, 225), 'h1#title': (500, 225), 'ul.menu': (680, 225), 'li': (620, 285), 'li ': (740, 285), '"Home"': (280, 285)}
edges = [('document', 'html'), ('html', 'head'), ('html', 'body'), ('head', 'title'), ('body', 'h1#title'), ('body', 'ul.menu'), ('ul.menu', 'li'), ('ul.menu', 'li '), ('title', '"Home"')]
for a, b in edges:
    (x1, y1), (x2, y2) = nodes[a], nodes[b]
    f.line(x1, y1 + 14, x2, y2 - 14, stroke='line', sw=2)
for k, (x, y) in nodes.items():
    col = 'r' if k == 'document' else 'c' if k.startswith('"') else 'd'
    w = max(70, len(k) * 9 + 20)
    f.rect(x - w / 2, y - 14, w, 28, fill=col, stroke=col, op=.15, r=14); f.text(x, y + 5, k.strip(), size=12.5, anchor='middle')
f.note(30, 80, 'querySelector("ul.menu li")', size=13); f.note(30, 102, 'walks this tree to find', size=13); f.note(30, 124, 'the first matching node.', size=13)
f.save('d2-tree')

# d3: render from data
f = Fig(900, 260)
f.text(20, 28, 'Rendering: data in, elements out', size=16, weight=700, mono=False)
f.rect(30, 60, 260, 160, fill='b', stroke='b', op=.08, r=12, sw=2)
f.lines(46, 88, ['const products = [', '  { name: "Tea", price: 120 },', '  { name: "Rice", price: 80 },', '  { name: "Oil", price: 190 },', '];'], size=12.5, gap=22)
f.arrow(290, 140, 360, 140, stroke='ink', sw=2.5); f.text(296, 130, 'render()', size=12, fill='mute')
f.rect(370, 60, 220, 160, fill='d', stroke='d', op=.08, r=12, sw=2); f.lines(386, 88, ['<ul>', '  <li>Tea · 120</li>', '  <li>Rice · 80</li>', '  <li>Oil · 190</li>', '</ul>'], size=12.5, gap=22)
f.rect(640, 60, 230, 160, fill='bad', stroke='bad', op=.06, r=12, sw=2); f.text(656, 88, 'Never this with user text:', size=12.5, weight=700, fill='bad', mono=False)
f.lines(656, 114, ['li.innerHTML = name;', '', 'name = "<img src=x', '  onerror=stealCookies()>"'], size=12, gap=20)
f.note(30, 250, 'Change the data, call render() again. Use textContent (or createElement) for anything a user typed.', size=13)
f.save('d3-render')

# d4: bubbling
f = Fig(900, 340)
f.text(20, 28, 'An event travels down (capture), hits the target, then bubbles up', size=16, weight=700, mono=False)
boxes = [('window', 40, 60, 820, 260), ('document / body', 80, 95, 740, 205), ('<ul id="list">', 140, 130, 620, 145), ('<li>', 220, 165, 460, 85), ('<button>  ← you clicked here', 290, 190, 320, 40)]
for i, (t, x, y, w, h) in enumerate(boxes):
    f.rect(x, y, w, h, fill='d', stroke='d', op=.05 + i * .05, r=10, sw=1.5); f.text(x + 10, y + 20, t, size=12.5, weight=700)
f.arrow(800, 70, 800, 210, stroke='b', sw=2.5); f.text(760, 150, 'capture', size=12, fill='b', anchor='end')
f.arrow(840, 210, 840, 70, stroke='c', sw=2.5); f.text(850, 150, 'bubble', size=12, fill='c')
f.note(40, 334, 'Delegation: one listener on the <ul> catches clicks from every button inside, even ones added later.', size=13)
f.save('d4-bubbling')

# d5: validation flow
f = Fig(900, 260)
f.text(20, 28, 'A form, from typing to sending', size=16, weight=700, mono=False)
steps = [('input event', 'live hints as they type', 'b'), ('change / blur', 'check a field when they leave it', 'c'), ('submit event', 'checkValidity(), stop if invalid', 'd'), ('preventDefault', 'send with fetch(FormData)', 'e'), ('show result', 'success or the server\'s errors', 'a')]
for i, (t, sub, col) in enumerate(steps):
    x = 20 + i * 176
    f.box(x, 80, 160, 80, t, col=col, size=13, sub=sub)
    if i < 4: f.arrow(x + 160, 120, x + 174, 120, stroke='ink', sw=2)
f.note(20, 210, 'Built-in rules (required, type="email", min, pattern) do most of the work. Always check again on the server.', size=13)
f.save('d5-form')

# d6: frame budget
f = Fig(900, 260)
f.text(20, 28, 'Each frame has about 16 ms at 60 frames per second', size=16, weight=700, mono=False)
parts = [('JS', 5, 'a'), ('style', 2, 'b'), ('layout', 3, 'd'), ('paint', 2, 'e'), ('composite', 1.5, 'c')]
x = 40
for t, ms, col in parts:
    w = ms * 40
    f.rect(x, 80, w, 50, fill=col, stroke=col, op=.25, r=4); f.text(x + w / 2, 110, t, size=12, anchor='middle', weight=700)
    x += w
f.dim(40, 150, 40 + 16.7 * 40, 150, '16.7 ms', size=12)
f.note(40, 200, 'requestAnimationFrame runs your code at the start of the frame. transform and opacity skip layout and paint:', size=13)
f.note(40, 222, 'they animate smoothly even on slow phones.', size=13)
f.save('d6-frame')

# d7: storage options
f = Fig(900, 300)
f.text(20, 28, 'Where a page can keep data', size=16, weight=700, mono=False)
rows = [('localStorage', 'strings, ~5 MB, stays until cleared, sync', 'a'), ('sessionStorage', 'strings, ~5 MB, this tab only, sync', 'b'), ('cookies', 'tiny, sent to the server with every request', 'd'), ('IndexedDB', 'objects and files, large, async, indexed', 'c'), ('Cache API', 'whole HTTP responses, for offline apps', 'e')]
for i, (t, d, col) in enumerate(rows):
    y = 52 + i * 46
    f.rect(30, y, 190, 36, fill=col, stroke=col, op=.15, r=8); f.text(125, y + 24, t, size=14, anchor='middle', weight=700)
    f.text(240, y + 24, d, size=13, fill='mute', mono=False)
f.save('d7-storage')

# d8: intersection observer
f = Fig(900, 300)
f.text(20, 28, 'IntersectionObserver tells you when something scrolls into view', size=16, weight=700, mono=False)
f.rect(300, 60, 300, 200, fill='none', stroke='ink', r=6, sw=3); f.text(450, 84, 'the viewport', size=12, anchor='middle', fill='mute')
for i, (y, inside) in enumerate([(30, False), (110, True), (190, True), (270, False)]):
    col = 'c' if inside else 'r'
    f.rect(340, y + 30, 220, 50, fill=col, stroke=col, op=.2 if inside else .08, r=6)
    f.text(450, y + 60, 'card ' + str(i + 1) + (' (visible)' if inside else ''), size=12.5, anchor='middle')
f.note(620, 150, 'isIntersecting: true', size=13, fill='ok'); f.note(620, 260, 'last card visible?', size=13); f.note(620, 280, '→ load more', size=13)
f.save('d8-observer')

# d9: canvas coordinates and loop
f = Fig(900, 320)
f.text(20, 28, 'Canvas: (0, 0) is the top-left corner, y grows downwards', size=16, weight=700, mono=False)
f.rect(40, 60, 420, 240, fill='panel', stroke='ink', r=2, sw=2)
f.arrow(40, 60, 200, 60, stroke='a', sw=2.5); f.text(205, 66, 'x', size=14, fill='a', weight=700)
f.arrow(40, 60, 40, 180, stroke='b', sw=2.5); f.text(46, 196, 'y', size=14, fill='b', weight=700)
f.circle(300, 200, 22, fill='d', stroke='ink', sw=2); f.text(300, 245, '(300, 200)', size=12, anchor='middle')
f.arrow(300, 200, 360, 160, stroke='ink', sw=2); f.text(370, 158, 'velocity', size=12, fill='mute')
f.rect(500, 60, 370, 240, fill='e', stroke='e', op=.08, r=12, sw=2); f.text(520, 88, 'the game loop', size=14, weight=700, mono=False)
f.lines(520, 120, ['function frame(now) {', '  const dt = now - last;', '  update(dt);   // move things', '  draw();       // clear, redraw', '  last = now;', '  requestAnimationFrame(frame);', '}'], size=12.5, gap=22)
f.save('d9-canvas')

# d10: focus order
f = Fig(900, 280)
f.text(20, 28, 'A modal dialog keeps focus inside and gives it back when it closes', size=16, weight=700, mono=False)
f.rect(30, 60, 840, 190, fill='r', stroke='r', op=.06, r=10)
f.rect(260, 80, 380, 150, fill='panel', stroke='ink', r=10, sw=2); f.text(280, 106, 'Delete this note?', size=14, weight=700, mono=False)
f.rect(300, 170, 120, 36, fill='bad', stroke='bad', op=.2, r=6); f.text(360, 193, 'Delete', size=13, anchor='middle')
f.rect(470, 170, 120, 36, fill='b', stroke='b', op=.2, r=6); f.text(530, 193, 'Cancel', size=13, anchor='middle')
f.path('M420 188 C 440 160, 450 160, 468 186', stroke='ink', sw=2, arrow=True); f.path('M590 210 C 520 240, 400 240, 330 210', stroke='ink', sw=2, arrow=True, dash='4 4')
f.note(40, 270, 'Tab cycles Delete → Cancel → Delete. Esc closes. Focus returns to the button that opened it.', size=13)
f.save('d10-dialog')

# d11: layout thrashing
f = Fig(900, 280)
f.text(20, 28, 'Layout thrashing: reading and writing in turns forces a layout every time', size=16, weight=700, mono=False)
for i in range(5):
    x = 40 + i * 80
    f.rect(x, 70, 36, 34, fill='b', stroke='b', op=.25, r=4); f.text(x + 18, 92, 'R', size=13, anchor='middle')
    f.rect(x + 38, 70, 36, 34, fill='a', stroke='a', op=.25, r=4); f.text(x + 56, 92, 'W', size=13, anchor='middle')
    f.text(x + 38, 124, 'layout!', size=10, anchor='middle', fill='bad')
f.text(470, 92, '← 5 forced layouts', size=13, fill='bad')
for i in range(5):
    f.rect(40 + i * 40, 170, 36, 34, fill='b', stroke='b', op=.25, r=4); f.text(58 + i * 40, 192, 'R', size=13, anchor='middle')
for i in range(5):
    f.rect(250 + i * 40, 170, 36, 34, fill='a', stroke='a', op=.25, r=4); f.text(268 + i * 40, 192, 'W', size=13, anchor='middle')
f.text(470, 192, '← 1 layout at the end', size=13, fill='ok')
f.note(40, 250, 'Read everything first (offsetHeight, getBoundingClientRect), then write everything (styles, classes).', size=13)
f.save('d11-thrash')
