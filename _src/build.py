# Renders _src/index.tpl.html -> index.html, inlining the laying-pattern drawings.
# Run: python3 _src/build.py   (bump V to bust asset caches)
import os, math
S = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(S, '..')
V = '1'
BOX = 240

def svg(body, label, extra=''):
    return (f'<svg class="pattern" viewBox="0 0 {BOX} {BOX}" role="img" aria-label="{label}"{extra}>'
            f'<defs><clipPath id="c-{label[:6].lower().replace(" ","")}"><rect width="{BOX}" height="{BOX}"/></clipPath></defs>'
            f'<g clip-path="url(#c-{label[:6].lower().replace(" ","")})" fill="none">{body}</g>'
            f'<rect class="pattern-frame" x=".5" y=".5" width="{BOX-1}" height="{BOX-1}" fill="none"/></svg>')

def path(d, i):
    return f'<path pathLength="1" style="--i:{i}" d="{d}"/>'

def anglaise():
    # "pont de navire": parallel boards, staggered joints
    h = 20; out = []; i = 0
    lengths = [96, 128, 72, 112, 88, 136]
    for r in range(BOX // h + 1):
        y = r * h
        out.append(path(f'M0 {y}H{BOX}', i)); i += 1
        x = -((r * 53) % 110)
        k = r
        while x < BOX:
            x += lengths[k % len(lengths)]; k += 1
            if 0 < x < BOX:
                out.append(path(f'M{x} {y}V{y+h}', i)); i += 1
    return svg(''.join(out), 'Pont de navire')

def batons():
    # "bâtons rompus": herringbone of rectangular boards, built axis-aligned then turned 45°
    w, L = 12, 48; rects = []
    for k in range(-12, 13):
        ox, oy = k * L, -k * L
        for n in range(-16, 17):
            rects.append((n*w+ox, n*w+oy, L, w))
            rects.append((n*w+ox, n*w+w+oy, w, L))
    c = BOX / 2
    out = []; i = 0
    def rot(x, y):
        a = math.radians(45); x -= 0; y -= 0
        return (c + x*math.cos(a) - y*math.sin(a), c + x*math.sin(a) + y*math.cos(a))
    for (x, y, ww, hh) in rects:
        pts = [rot(x, y), rot(x+ww, y), rot(x+ww, y+hh), rot(x, y+hh)]
        if all(p[0] < -10 or p[0] > BOX+10 or p[1] < -10 or p[1] > BOX+10 for p in pts):
            continue
        d = 'M' + 'L'.join(f'{p[0]:.1f} {p[1]:.1f}' for p in pts) + 'Z'
        out.append(path(d, i)); i += 1
    return svg(''.join(out), 'Bâtons rompus')

def hongrie():
    # "point de Hongrie": boards cut at an angle, chevrons on a straight axis
    col = 80; p = 18; h = 34; out = []; i = 0
    for k in range(-1, BOX // col + 2):
        x0 = k * col; xm = x0 + col / 2; x1 = x0 + col
        out.append(path(f'M{xm} 0V{BOX}', i)); i += 1
        for j in range(-3, BOX // p + 4):
            y = j * p
            out.append(path(f'M{x0} {y+h}L{xm} {y}L{x1} {y+h}', i)); i += 1
    return svg(''.join(out), 'Point de Hongrie')

tpl = open(os.path.join(S, 'index.tpl.html'), encoding='utf-8').read()
html = (tpl.replace('{{P_ANGLAISE}}', anglaise())
           .replace('{{P_BATONS}}', batons())
           .replace('{{P_HONGRIE}}', hongrie())
           .replace('{{V}}', V))
open(os.path.join(R, 'index.html'), 'w', encoding='utf-8').write(html)
for page in ('mentions-legales',):
    t = open(os.path.join(S, page + '.tpl.html'), encoding='utf-8').read().replace('{{V}}', V)
    open(os.path.join(R, page + '.html'), 'w', encoding='utf-8').write(t)
print('built', len(html), 'bytes')
