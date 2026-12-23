from svg import Fig
f = Fig(900, 400)
f.text(20, 28, 'One language, many places to run it', size=16, weight=700, mono=False)
# engine in the middle
f.circle(450, 210, 92, fill='x', stroke='ink', sw=2)
f.add('<circle cx="450" cy="210" r="92" fill="var(--x)" fill-opacity=".18" stroke="none"/>')
f.text(450, 198, 'JavaScript', size=20, anchor='middle', weight=800, mono=False)
f.text(450, 220, 'engine', size=20, anchor='middle', weight=800, mono=False)
f.text(450, 244, 'V8 · SpiderMonkey · JSC', size=11.5, anchor='middle', fill='mute')
hosts = [
  (40, 60, 'a', 'Web browser', ['document, window', 'click and key events', 'fetch, storage, canvas']),
  (40, 250, 'n', 'Node.js', ['files and folders', 'web servers', 'command-line tools']),
  (630, 60, 'b', 'Phones and desktops', ['React Native, Electron,', 'Tauri, Capacitor', 'apps made with web tech']),
  (630, 250, 'e', 'Everywhere else', ['Deno and Bun, serverless', 'functions, game scripting,', 'databases, smart devices']),
]
for x, y, col, title, rows in hosts:
    f.rect(x, y, 230, 112, fill=col, stroke=col, op=.1, r=12, sw=2)
    f.text(x + 14, y + 26, title, size=15, weight=700, mono=False)
    f.lines(x + 14, y + 50, rows, size=12, gap=19, fill='mute', mono=False)
for (x1, y1, x2, y2) in [(270, 120, 370, 165), (270, 300, 370, 250), (630, 120, 530, 165), (630, 300, 530, 250)]:
    f.line(x1, y1, x2, y2, stroke='ink', sw=2, dash='5 4')
f.note(450, 345, 'The engine runs the language: values, functions, objects, promises.', size=14, anchor='middle')
f.note(450, 368, 'The host around it adds the powers: pages in a browser, files in Node.js.', size=14, anchor='middle', fill='mute')
f.save('a1-hosts')
