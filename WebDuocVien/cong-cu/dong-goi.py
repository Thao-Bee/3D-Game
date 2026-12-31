"""Gói ảnh CC0 thành hoạ tiết cho Dược Viên. Dùng: python3 -I dong-goi.py <thư mục 60 cây> <thư mục 50 ảnh> <thư mục ra>"""
import sys, math, random
import numpy as np
from PIL import Image, ImageFilter
CAY, ANH, RA = sys.argv[1:4]; random.seed(7)
def lum(n, s=1024):
    a = np.asarray(Image.open(f'{ANH}/{n}.jpg').convert('L').resize((s, s), Image.LANCZOS), float) / 255
    return np.clip((a - a.mean()) / (a.std() * 5.2) + .5, 0, 1)
def mo(a, r):  # mờ có lặp mép
    F = np.fft.rfft2(a); y = np.fft.fftfreq(a.shape[0])[:, None]; x = np.fft.rfftfreq(a.shape[1])[None]
    return np.fft.irfft2(F * np.exp(-2 * (math.pi * r) ** 2 * (x * x + y * y)), a.shape)
def nghieng(h, k):
    gx = gy = 0
    for r, w in ((.8, 1), (3, 2.2), (9, 5)):
        b = mo(h, r); gx = gx + (np.roll(b, -1, 1) - np.roll(b, 1, 1)) * w; gy = gy + (np.roll(b, 1, 0) - np.roll(b, -1, 0)) * w
    return np.clip(gx * k + .5, 0, 1), np.clip(gy * k + .5, 0, 1)
def luu(ds, ten, s=None, q=88):
    im = Image.fromarray((np.stack(ds, -1) * 255).astype('uint8'), 'RGBA'); im = im.resize((s, s), Image.LANCZOS) if s else im
    im.save(f'{RA}/{ten}.webp', quality=q, alpha_quality=q, method=6, exact=True)
def da(h, ten):
    x, y = nghieng(h, 2.6); khe = np.clip(.5 + (h - mo(h, 14)) * 2.2, 0, 1); luu([x, y, khe, h], ten)
da(lum('068') * .72 + lum('062') * .28, 'da-lon'); da(lum('062') * .75 + lum('100') * .25, 'da-min')
luu([lum('052'), lum('055') * .5 + lum('062') * .5, lum('063'), lum('075')], 'dat')
# ---- tấm lá 4x4, mỗi ô 512
O = 512; T = Image.new('RGBA', (O * 4, O * 4))
def cay(n, sang=.50, bao=.55):
    im = Image.open(f'{CAY}/plant_{n:02d}.png').convert('RGBA'); a = np.asarray(im, float) / 255; w = a[..., 3] > .5; L = a[..., :3] @ [.3, .59, .11]; m = L[w].mean()
    c = L[..., None] + (a[..., :3] - L[..., None]) * bao; a[..., :3] = np.clip(c * sang / m, 0, 1); im = Image.fromarray((a * 255).astype('uint8'), 'RGBA'); return im.crop(im.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox())
def dan(o, im, x, y, cao, g, toi=1.):
    k = cao / im.height; i = im.resize((max(1, int(im.width * k)), max(1, int(cao))), Image.LANCZOS)
    if toi != 1: b = np.asarray(i, float).copy(); b[..., :3] *= toi; i = Image.fromarray(np.clip(b, 0, 255).astype('uint8'), 'RGBA')
    v = Image.new('RGBA', (i.width * 2 + 2, i.height * 2)); v.paste(i, (i.width // 2, 0)); v = v.rotate(g, Image.BICUBIC, expand=True)
    o.alpha_composite(v, (int(x - v.width / 2 + 600), int(y - v.height / 2 + 600)))
def cum(cacs, n, cao, R, xoe=1.):  # cụm nhánh toả ra từ giữa, lớp dưới tối hơn
    o = Image.new('RGBA', (O + 1200, O + 1200))
    for i in range(n):
        t = i / n; a = i * 2.39996 + random.random(); r = R * math.sqrt(random.random()); x, y = 256 + math.cos(a) * r, 256 - math.sin(a) * r
        dan(o, random.choice(cacs), x, y, cao * (.8 + .4 * random.random()), math.degrees(a) - 90 + random.uniform(-28, 28) * xoe, .50 + .62 * t)
    return o.crop((600, 600, 600 + O, 600 + O))
def mot(im, le=10):
    k = min((O - 2 * le) / im.width, (O - 2 * le) / im.height); i = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS); o = Image.new('RGBA', (O, O)); o.paste(i, ((O - i.width) // 2, O - le - i.height)); return o
c = {n: cay(n) for n in (2, 3, 4, 12, 13, 17, 20, 25, 27, 28, 30, 31, 33, 34, 39, 42, 44, 46, 47, 48, 50, 56)}
OO = [cum([c[20], c[47], c[13]], 30, 128, 105), cum([c[46], c[3]], 27, 125, 105), cum([c[27], c[34]], 26, 135, 90), cum([c[28]], 20, 170, 70),
      mot(c[4]), mot(c[25]), mot(c[31]), mot(c[42]), mot(c[17]), mot(c[56]), None, cum([c[12]], 28, 125, 105), mot(c[39]), None, mot(c[48]), cum([c[44], c[20]], 30, 125, 108)]
c50 = c[50].resize((c[50].width // 3, c[50].height)); g = Image.new('RGBA', (O + 1200, O + 1200))  # bụi cỏ
for i in range(70): dan(g, c50, 256 + random.gauss(0, 55), 512, 190 + 290 * random.random(), random.gauss(0, 20), .5 + .6 * i / 70)
OO[10] = g.crop((600, 600, 600 + O, 600 + O)); v = Image.new('RGBA', (O + 1200, O + 1200))  # dây rủ
for i in range(15): dan(v, c[33], 40 + i * 31, 5 + 70 * (i * 7 % 5) / 4, 240 + 60 * random.random(), 180 + random.uniform(-7, 7), .6 + .4 * random.random()); dan(v, c[33], 40 + i * 31, 200 + 40 * (i % 4), 230, 180 + random.uniform(-9, 9), .75 + .3 * random.random())
OO[13] = v.crop((600, 600, 600 + O, 600 + O))
for i, o in enumerate(OO): T.paste(o, (i % 4 * O, i // 4 * O))
# loang màu ra ngoài rìa để lá không viền đen
a = np.asarray(T, float) / 255; A = a[..., 3:]; C = a[..., :3] * A; W = A.copy()
for r in (2, 6, 20, 60):
    f = lambda q: np.stack([mo(q[..., k], r) for k in range(q.shape[-1])], -1); b, w = f(a[..., :3] * A), f(A); C = C + b * .02; W = W + w * .02
rgb = np.clip(C / np.maximum(W, 1e-5), 0, 1); T = Image.fromarray((np.concatenate([np.where(A > .6, a[..., :3], rgb), A], -1) * 255).astype('uint8'), 'RGBA'); T.save(f'{RA}/la.webp', quality=84, alpha_quality=80, method=6, exact=True)
