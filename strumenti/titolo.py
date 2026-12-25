# Prepara il titolo: toglie i quadretti di sfondo dall'immagine generata, senza toccare il disegno.
# python strumenti/titolo.py strumenti/fonti/titolo.png  ->  img/titolo.webp, img/icona.png
import sys
import cv2
import numpy as np
from PIL import Image
a = np.array(Image.open(sys.argv[1]).convert('RGB'))
h, w = a.shape[:2]
f = a.astype(int)
# sfondo = grigio o bianco neutro, in zone grandi (le stelle e la luce del buco nero restano)
neutro = ((f.max(2) - f.min(2) < 14) & (f.min(2) > 178)).astype(np.uint8)
n, et, st, _ = cv2.connectedComponentsWithStats(neutro, connectivity=4)
grigio = (f.max(2) < 215).astype(int)  # i quadretti hanno anche il grigio, la luce del buco nero no
quota = np.bincount(et.ravel(), grigio.ravel(), n) / np.maximum(st[:, 4], 1)
fondo = np.isin(et, [i for i in range(1, n) if st[i, 4] > 900 and quota[i] > .2])
# sotto il buco nero restano briciole grigie di quadretti
sporco = (f.max(2) - f.min(2) < 34) & (f.min(2) > 105)
zona = np.zeros((h, w), bool)
zona[775:870, 370:640] = True
for _ in range(10):
    fondo |= (cv2.dilate(fondo.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & sporco & zona
pieno = (~fondo).astype(np.uint8)
n, et, st, _ = cv2.connectedComponentsWithStats(pieno, connectivity=8)  # via le briciole staccate
pieno = np.isin(et, [i for i in range(1, n) if st[i, 4] > 3000]).astype(np.uint8)
dentro = cv2.erode(pieno, np.ones((3, 3), np.uint8), iterations=2)
# sul bordo il colore e' sporco di bianco: prende quello del punto pulito piu' vicino
_, lab = cv2.distanceTransformWithLabels(1 - dentro, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
ys, xs = np.nonzero(dentro)
tav = np.zeros((lab.max() + 1, 3), np.uint8)
tav[lab[ys, xs]] = a[ys, xs]
rgb = np.where(dentro[..., None] > 0, a, tav[lab])
alfa = cv2.GaussianBlur(cv2.erode(pieno, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .9)
im = Image.fromarray(np.dstack([rgb, (alfa * 255).astype(np.uint8)]))
q = Image.fromarray((pieno * 255).astype(np.uint8)).getbbox()
q = (q[0] - 4, q[1] - 4, q[2] + 4, q[3] + 4)
t = im.crop(q)
t = t.resize((1000, round(1000 * t.height / t.width)), Image.LANCZOS)
t.save('img/titolo.webp', quality=80, method=6)
print('titolo', t.size)
# iconcina: il buco nero del titolo
cx, cy, r = 548, 672, 128
i = Image.fromarray(a).crop((cx - r, cy - r, cx + r, cy + r))
y, x = np.mgrid[:2 * r, :2 * r]
i.putalpha(Image.fromarray((np.clip(r - 2 - np.hypot(x - r, y - r), 0, 1) * 255).astype(np.uint8)))
i.resize((96, 96), Image.LANCZOS).save('img/icona.png', optimize=True)
