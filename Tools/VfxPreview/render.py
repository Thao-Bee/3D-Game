#!/usr/bin/env python3
"""Vẽ các khung hình do VfxPreview tạo ra. Dùng OpenGL phần mềm nên chạy được trên máy không có card đồ hoạ.
Dùng: render.py <repo> <thư mục khung hình> <ảnh.png | video.mp4> [--times 0.1,0.2] [--cam x,y,z] [--look x,y,z] [--size WxH] [--fov độ]"""
import argparse, json, math, os, subprocess, sys, tempfile
import moderngl, numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument('repo'); ap.add_argument('dir'); ap.add_argument('out')
ap.add_argument('--times'); ap.add_argument('--cam', default='4.6,2.6,-3.6'); ap.add_argument('--look', default='0,1.1,2.0')
ap.add_argument('--size', default='960x540'); ap.add_argument('--fov', type=float, default=50); ap.add_argument('--fps', type=float, default=30); ap.add_argument('--cols', type=int, default=3)
a = ap.parse_args()
W, H = map(int, a.size.split('x')); NEAR, FAR = 0.1, 200.0
SH = os.path.join(a.repo, 'Assets/_Game/Shaders'); PV = os.path.join(a.repo, 'Tools/VfxPreview')
ctx = moderngl.create_context(standalone=True, backend='egl')
cache = os.path.join(os.path.dirname(os.path.abspath(a.dir)), 'glsl'); os.makedirs(cache, exist_ok=True)

def glsl(name, stage):
    src = os.path.join(SH, name + '.hlsl'); base = os.path.join(cache, f'{name}.{stage}')
    deps = [src, SH + '/VfxCommon.hlsl', PV + '/PreviewPlatform.hlsl']
    if not os.path.exists(base) or any(os.path.getmtime(d) > os.path.getmtime(base) for d in deps):
        r = subprocess.run(['glslangValidator', '-D', '-V', '-S', stage, '-e', 'Vert' if stage == 'vert' else 'Frag', '-DVFX_PREVIEW=1', '-I' + SH, '-I' + PV, src, '-o', base + '.spv'], capture_output=True, text=True)
        if r.returncode: sys.exit(f'{name} {stage}\n' + '\n'.join(l for l in r.stdout.splitlines() if 'ERROR' in l or 'error' in l)[:3000])
        subprocess.run(['spirv-cross', base + '.spv', '--version', '450', '--combined-samplers-inherit-bindings', '--output', base], check=True)
    return open(base).read()

FILES = {k: 'Vfx' + k for k in ('Slash', 'Particle', 'Bolt', 'Decal', 'Surface', 'Distort')}; FILES['Solid'] = 'TuTienSolid'
prog = {}
for k, f in FILES.items():
    v, fr = glsl(f, 'vert'), glsl(f, 'frag')
    import re
    vo = re.findall(r'layout\(location = (\d+)\) out (\w+) (\w+);', v); fi = re.findall(r'layout\(location = (\d+)\) in (\w+) (\w+);', fr)
    prog[k] = ctx.program(vertex_shader=v, fragment_shader=fr)
post = ctx.program(vertex_shader='#version 330\nin vec2 p; out vec2 uv; void main(){uv=p*.5+.5; gl_Position=vec4(p,0,1);}', fragment_shader='''#version 330
in vec2 uv; out vec4 o; uniform sampler2D a; uniform sampler2D b; uniform vec4 k; uniform int mode; uniform vec2 px;
vec3 neutral(vec3 x){ const float A=.2,B=.29,C=.24,D=.272,E=.02,F=.3; x*=1.3; vec3 c=((x*(A*x+C*B)+D*E)/(x*(A*x+B)+D*F))-E/F; float w=5.3; float ws=1./(((w*(A*w+C*B)+D*E)/(w*(A*w+B)+D*F))-E/F); return c*ws; }
void main(){
 if(mode==0){ vec3 c=min(texture(a,uv).rgb,vec3(60)); float m=max(c.r,max(c.g,c.b)); o=vec4(c*max(m-1.,0.)/max(m,1e-4),1); }
 else if(mode==1){ vec3 s=vec3(0); for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) s+=texture(a,uv+px*vec2(i,j)).rgb*float((2-abs(i))*(2-abs(j))); o=vec4(s/16.,1); }
 else if(mode==2){ vec3 s=vec3(0); for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) s+=texture(b,uv+px*vec2(i,j)).rgb*float((2-abs(i))*(2-abs(j))); o=vec4(mix(texture(a,uv).rgb,s/16.,.62),1); }
 else { vec3 c=texture(a,uv).rgb+texture(b,uv).rgb*.55; c*=exp2(k.x*1.6); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(c,vec3(l),k.y); c=max((c-.18)*(1.+k.z)+.18,0.); c=neutral(c); vec2 q=uv-.5; c*=1.-dot(q,q)*.55; o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1); } }''')
quad = ctx.vertex_array(post, [(ctx.buffer(np.array([-1, -1, 3, -1, -1, 3], 'f4')), '2f', 'p')])

raw = np.fromfile(os.path.join(os.path.dirname(os.path.abspath(a.dir)), 'noise', 'noise.raw'), 'u1')
noise = ctx.texture((256, 256), 4, raw.tobytes()); noise.build_mipmaps(); noise.filter = (moderngl.LINEAR_MIPMAP_LINEAR, moderngl.LINEAR); noise.repeat_x = noise.repeat_y = True
hdr = ctx.texture((W, H), 4, dtype='f2'); depth = ctx.depth_texture((W, H)); depth.compare_func = ''; depth.filter = (moderngl.NEAREST,) * 2
scene = ctx.texture((W, H), 4, dtype='f2'); dcopy = ctx.texture((W, H), 1, dtype='f4'); dcopy.filter = (moderngl.NEAREST,) * 2; dcopy.repeat_x = dcopy.repeat_y = False; scene.repeat_x = scene.repeat_y = False
fbo = ctx.framebuffer([hdr], depth); final = ctx.simple_framebuffer((W, H), 4)
chain = []
w, h = W // 2, H // 2
for _ in range(6): chain.append([ctx.framebuffer([ctx.texture((max(w, 2), max(h, 2)), 4, dtype='f2')]) for _ in range(2)]); w //= 2; h //= 2
for lv in chain:
    for f in lv: f.color_attachments[0].repeat_x = f.color_attachments[0].repeat_y = False
meshes = []
for m in json.load(open(a.dir + '/meshes.json')): meshes.append((ctx.buffer(np.array(m['v'], 'f4')), ctx.buffer(np.array(m['i'], 'i4'))))
g = np.array([[-60, 0, -60], [60, 0, -60], [60, 0, 60], [-60, 0, 60]], 'f4'); gv = np.zeros((4, 10), 'f4'); gv[:, :3] = g; gv[:, 4] = 1
meshes.append((ctx.buffer(gv), ctx.buffer(np.array([0, 2, 1, 0, 3, 2], 'i4')))); GROUND = len(meshes) - 1
vaos = {}
def vao(s, m):
    if (s, m) not in vaos:
        p = prog[s]; names = {x.location: n for n in p for x in [p[n]] if isinstance(x, moderngl.Attribute)}
        fmt = ''; at = []
        for loc, (f, sz) in enumerate((('3f', 12), ('3f', 12), ('4f', 16))):
            if loc in names: fmt += f + ' '; at.append(names[loc])
            else: fmt += f'{sz}x '
        vaos[(s, m)] = ctx.vertex_array(p, [(meshes[m][0], fmt.strip(), *at)], meshes[m][1])
    return vaos[(s, m)]

cam0, look0 = (np.array(list(map(float, s.split(','))), 'f8') for s in (a.cam, a.look))
def viewproj(cam, look):   # hệ tay trái như Unity
    z = look - cam; z /= np.linalg.norm(z); x = np.cross([0, 1, 0], z); x /= np.linalg.norm(x); y = np.cross(z, x)
    V = np.eye(4); V[0, :3] = x; V[1, :3] = y; V[2, :3] = z; V[:3, 3] = -V[:3, :3] @ cam
    f = 1 / math.tan(math.radians(a.fov) / 2); P = np.zeros((4, 4)); P[0, 0] = f * H / W; P[1, 1] = f; P[2, 2] = (FAR + NEAR) / (FAR - NEAR); P[2, 3] = -2 * FAR * NEAR / (FAR - NEAR); P[3, 2] = 1
    return P @ V
ubo = ctx.buffer(reserve=1024, dynamic=True)
def draw(fr, d, VP, cam):
    L = np.zeros((8, 4), 'f4'); C = np.zeros((8, 4), 'f4'); B = np.zeros((8, 4), 'f4')
    for i, l in enumerate(sorted(fr['lights'], key=lambda l: -sum(l['c']))[:8]): L[i] = l['p']; C[i] = l['c']
    for i, b in enumerate(fr['blobs'][:8]): B[i] = b
    M = np.array(d['M'], 'f4').reshape(4, 4)      # các cột
    data = np.concatenate([M.ravel(), VP.T.astype('f4').ravel(), [*cam, 1, W, H, 0, 0, NEAR, FAR, fr['dim'], 1 / math.tan(math.radians(a.fov) / 2)], *(d[k] for k in ('A', 'B', 'C', 'T', 'D', 'P0', 'P1', 'P2', 'P3')), L.ravel(), C.ravel(), B.ravel()]).astype('f4')
    ubo.write(data.tobytes()); ubo.bind_to_uniform_block(0); vao(d['s'], d['m']).render()

def frame(fr):
    rng = np.random.RandomState(int(fr['t'] * 1000)); sh = (rng.rand(3) - .5) * fr['shake'] * 0.35; cam = cam0 + sh; VP = viewproj(cam, look0 + sh * .6)
    fbo.use(); fbo.depth_mask = True; dim = fr['dim']; bg = np.array([.030, .040, .070]) * (1 - dim) + np.array([.012, .014, .022]) * dim; ctx.clear(*bg, 1, depth=1)
    ctx.enable(moderngl.DEPTH_TEST); ctx.disable(moderngl.BLEND); ctx.disable(moderngl.CULL_FACE); fbo.depth_mask = True
    noise.use(0); dcopy.use(1); scene.use(2)
    draw(fr, dict(s='Solid', m=GROUND, M=[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], A=[0] * 4, B=[.105, .11, .125, .2], C=[.018, .02, .028, 0], T=[0, 0, 1, 0], D=[1, 1, 1, 0], P0=[0] * 4, P1=[0] * 4, P2=[0, 0, 0, 1], P3=[0] * 4), VP, cam)
    for d in fr['draws']:
        if d['s'] == 'Solid': draw(fr, d, VP, cam)
    dcopy.write(depth.read()); scene.write(hdr.read())
    ctx.enable(moderngl.BLEND); ctx.blend_func = moderngl.ONE, moderngl.ONE_MINUS_SRC_ALPHA; fbo.depth_mask = False; fbo.use()
    def dist(d): return -((np.array(d['M'][12:15]) - cam) ** 2).sum()
    for d in sorted((d for d in fr['draws'] if d['s'] != 'Solid'), key=lambda d: (d['o'], dist(d))):
        if d['s'] == 'Surface': ctx.enable(moderngl.CULL_FACE); ctx.front_face = 'cw'; ctx.cull_face = 'back'
        draw(fr, d, VP, cam); ctx.disable(moderngl.CULL_FACE)
    ctx.disable(moderngl.BLEND | moderngl.DEPTH_TEST); post['a'] = 0; post['b'] = 1
    src = hdr
    for i, lv in enumerate(chain):
        lv[0].use(); src.use(0); post['mode'] = 0 if i == 0 else 1; post['px'] = (1 / src.size[0], 1 / src.size[1]); quad.render(); src = lv[0].color_attachments[0]
    up = src
    for i in range(len(chain) - 2, -1, -1):
        t = chain[i][1]; t.use(); chain[i][0].color_attachments[0].use(0); up.use(1); post['mode'] = 2; post['px'] = (1 / up.size[0], 1 / up.size[1]); quad.render(); up = t.color_attachments[0]
    final.use(); hdr.use(0); up.use(1); post['mode'] = 3; post['k'] = (fr['flash'], fr['desat'], fr['contrast'], 0); quad.render()
    return Image.frombytes('RGB', (W, H), final.read(components=3)).transpose(Image.FLIP_TOP_BOTTOM)

lines = open(a.dir + '/frames.jsonl').read().splitlines(); frames = [json.loads(l) for l in lines] if not a.times else None
if a.times:
    ts = [float(x) for x in a.times.split(',')]; allt = [float(l[5:l.index(',')]) for l in lines]
    ims = [frame(json.loads(lines[min(range(len(allt)), key=lambda i: abs(allt[i] - t))])) for t in ts]
    n = min(a.cols, len(ims)); rows = math.ceil(len(ims) / n); sheet = Image.new('RGB', (W * n, H * rows))
    for i, im in enumerate(ims): sheet.paste(im, (i % n * W, i // n * H))
    sheet.save(a.out)
else:
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(a.fps), '-i', '-', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', a.out], stdin=subprocess.PIPE)
    for f in frames: p.stdin.write(frame(f).tobytes())
    p.stdin.close(); p.wait()
