"""Bildtafeln der Maps: Leinwand der Arena und Graffiti auf dem Dach."""
import cairocffi as cairo, numpy as np, cv2, math, os
from netz3d import OUT
R = np.random.default_rng(5); TAU = 2 * math.pi
def flaeche(w, h): s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); return s, cairo.Context(s)
def bild(s): b = np.frombuffer(s.get_data(), np.uint8).reshape(s.get_height(), s.get_width(), 4)[:, :, :3].copy(); return b
def feder(c, x, y, w, l, b, farbe, a=.9, krumm=.18):
    """eine Feder aus einzelnen Ästen, w = Richtung vom Kiel zur Spitze"""
    n = int(l / 2.0); ux, uy = math.cos(w), math.sin(w)
    for k in range(n):
        t = k / n; q = krumm * l * t * t; px, py = x + ux * l * t - uy * q, y + uy * l * t + ux * q; br = b * math.sin(math.pi * min(1, .10 + t * .88)) ** .7 * (1 + .06 * math.sin(k * 1.7))
        for s in (-1, 1):
            if R.random() < .05: continue
            v = w + krumm * 2 * t + s * (1.05 - .55 * t); f = [min(1, z * (.55 + .7 * t) + .12 * R.random()) for z in farbe]; c.set_source_rgba(*f, a * (.55 + .45 * R.random())); c.set_line_width(1.7); c.move_to(px, py); c.curve_to(px + math.cos(v) * br * .4, py + math.sin(v) * br * .4, px + math.cos(v - s * .25) * br * .8, py + math.sin(v - s * .25) * br * .8, px + math.cos(v - s * .40) * br, py + math.sin(v - s * .40) * br); c.stroke()
    c.set_source_rgba(1, 1, 1, .85); c.set_line_width(3); c.move_to(x - ux * l * .12, y - uy * l * .12); c.curve_to(x + ux * l * .4, y + uy * l * .4, x + ux * l * .7 - uy * krumm * l * .4, y + uy * l * .7 + ux * krumm * l * .4, x + ux * l - uy * krumm * l, y + uy * l + ux * krumm * l); c.stroke()
def arena():
    W, H = 1600, 640; s, c = flaeche(W, H); g = cairo.LinearGradient(0, 0, W, 0); g.add_color_stop_rgb(0, .10, .025, .005); g.add_color_stop_rgb(.5, .012, .014, .03); g.add_color_stop_rgb(1, 0, .045, .10); c.set_source(g); c.paint(); mx, my = W / 2, H / 2 + 20
    for k in range(260):  # Lichtstreifen
        w = R.uniform(0, TAU); r0 = R.uniform(120, 420); l = R.uniform(60, 420); li = math.cos(w) < 0; c.set_source_rgba(*((1, .42, .08) if li else (.10, .70, 1)), R.uniform(.08, .5)); c.set_line_width(R.uniform(.8, 3.2)); c.move_to(mx + math.cos(w) * r0, my + math.sin(w) * r0); c.line_to(mx + math.cos(w) * (r0 + l), my + math.sin(w) * (r0 + l)); c.stroke()
    for ring, (n, l, b, r) in enumerate(((13, 470, 74, 120), (11, 330, 60, 100))):
        for k in range(n):
            w = (k + .5 * ring) / n * TAU + .12; li = math.cos(w) < 0; feder(c, mx + math.cos(w) * r * .6, my + math.sin(w) * r * .6, w, l, b, (1, .46, .10) if li else (.14, .72, 1), .75, .16)
    # Federball in der Mitte, von vorn
    for k in range(16):
        w = k / 16 * TAU; c.save(); c.translate(mx, my); c.rotate(w); g = cairo.LinearGradient(0, 40, 0, 190); g.add_color_stop_rgb(0, .55, .58, .62); g.add_color_stop_rgb(1, 1, 1, 1); c.set_source(g); c.move_to(-14, 50); c.curve_to(-40, 110, -44, 180, 0, 196); c.curve_to(44, 180, 40, 110, 14, 50); c.close_path(); c.fill_preserve(); c.set_source_rgba(.25, .28, .33, .6); c.set_line_width(2.5); c.stroke(); c.set_source_rgba(.35, .38, .42, .9); c.move_to(0, 40); c.line_to(0, 186); c.stroke(); c.restore()
    g = cairo.RadialGradient(mx - 20, my - 24, 4, mx, my, 70); g.add_color_stop_rgb(0, 1, 1, .98); g.add_color_stop_rgb(1, .72, .70, .64); c.set_source(g); c.arc(mx, my, 66, 0, TAU); c.fill(); c.set_source_rgb(.09, .50, .33); c.set_line_width(13); c.arc(mx, my, 66, 0, TAU); c.stroke()
    a = bild(s).astype('f4') / 255; k = cv2.GaussianBlur(cv2.resize(np.maximum(a - .45, 0), (W // 4, H // 4)), (0, 0), 9); a = np.clip(a + cv2.resize(k, (W, H)) * 1.1, 0, 1); cv2.imwrite(os.path.join(OUT, 'screen_arena.jpg'), (a * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 86])
def graffiti():
    W, H = 620, 800; s, c = flaeche(W, H); c.set_source_rgb(.93, .30, .36); c.paint()
    for k in range(9): c.set_source_rgb(*[(.98, .78, .22), (.13, .62, .68), (.20, .13, .36), (.96, .52, .20)][k % 4]); c.save(); c.translate(W / 2, H * .60); c.rotate(k * TAU / 9 + .1); c.move_to(0, 0); c.line_to(900, -150); c.line_to(900, 150); c.close_path(); c.fill(); c.restore()
    c.translate(W / 2, H * .47); c.rotate(.12); F = [(-1, 0), (-.62, .16), (-.22, .24), (.22, .24), (.62, .16), (1, 0)]
    def umriss(f): f(); c.set_source_rgb(.07, .05, .12); c.set_line_width(17); c.set_line_join(cairo.LINE_JOIN_ROUND); c.stroke()
    for i, x in enumerate((-2, 2, -1, 1, 0)):  # Federn nach oben
        def f(): c.new_path(); c.move_to(x * 26 - 16, 20); c.curve_to(x * 66 - 58, -120, x * 82 - 62, -260, x * 84, -290 - (12 - abs(x) * 14)); c.curve_to(x * 82 + 62, -260, x * 66 + 58, -120, x * 26 + 16, 20); c.close_path()
        f(); c.set_source_rgb(.99, .98, .94); c.fill(); umriss(f); c.set_line_width(7); c.move_to(x * 26, 10); c.line_to(x * 80, -250); c.stroke()
    def k_(): c.new_path(); c.arc(0, 95, 128, 0, TAU)
    k_(); c.set_source_rgb(.99, .93, .78); c.fill(); umriss(k_); c.set_source_rgb(.10, .55, .38); c.rectangle(-112, 2, 224, 34); c.fill(); c.set_source_rgb(.07, .05, .12); c.set_line_width(10); c.rectangle(-112, 2, 224, 34); c.stroke()
    for sx in (-1, 1): c.set_source_rgb(1, 1, 1); c.arc(sx * 46, 92, 32, 0, TAU); c.fill_preserve(); c.set_source_rgb(.07, .05, .12); c.set_line_width(9); c.stroke(); c.arc(sx * 46 + 8, 98, 14, 0, TAU); c.fill(); c.set_line_width(14); c.set_line_cap(cairo.LINE_CAP_ROUND); c.move_to(sx * 86, 40 + 6); c.line_to(sx * 18, 62); c.stroke()
    c.new_path(); c.move_to(-52, 148); c.curve_to(-20, 188, 30, 188, 58, 142); c.curve_to(30, 156, -20, 160, -52, 148); c.close_path(); c.fill(); c.set_source_rgb(1, 1, 1); c.rectangle(-22, 157, 44, 11); c.fill(); c.identity_matrix()
    c.select_font_face('DejaVu Sans', cairo.FONT_SLANT_OBLIQUE, cairo.FONT_WEIGHT_BOLD); c.set_font_size(132); t = 'SMASH'; e = c.text_extents(t); c.move_to(W / 2 - e[2] / 2 - e[0], 745); c.text_path(t); c.set_source_rgb(.07, .05, .12); c.set_line_width(34); c.set_line_join(cairo.LINE_JOIN_ROUND); c.stroke_preserve(); g = cairo.LinearGradient(0, 640, 0, 750); g.add_color_stop_rgb(0, 1, .95, .55); g.add_color_stop_rgb(1, 1, .45, .30); c.set_source(g); c.fill()
    a = bild(s).astype('f4'); n = cv2.resize(R.normal(size=(H // 3, W // 3)).astype('f4'), (W, H)); f = cv2.GaussianBlur(cv2.resize(R.random((40, 31)).astype('f4'), (W, H)), (0, 0), 8); a = a * (.90 + .05 * n[..., None]) * (.75 + .4 * f[..., None]); cv2.imwrite(os.path.join(OUT, 'graffiti.jpg'), np.clip(a, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 86])
arena(); graffiti()
