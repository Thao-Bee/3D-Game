import { createRenderer, startEffect, FPS } from './world.js';
const q = new URLSearchParams(location.search), cv = document.getElementById('c'), renderer = createRenderer(cv), gl = renderer.getContext();
renderer.setPixelRatio(1); renderer.setSize(1280, 720, false);
const mod = await import(`../chieu/${q.get('chieu')}/effect.js`), W = startEffect(renderer, mod), COUNT = Math.round(W.DURATION * FPS);
if (q.has('cam')) { const [x, y, z] = q.get('cam').split(',').map(Number); W.camera.position.set(x, y, z); W.camera.lookAt(W.look); W.camera.updateMatrixWorld(true); }
const err = []; renderer.debug.onShaderError = (g, p, v, f) => { err.push(g.getShaderInfoLog(v) + g.getShaderInfoLog(f)); console.error(err.at(-1)); };
const renderFrame = f => { f = Math.max(0, Math.min(COUNT - 1, Math.floor(f))); W.update(f / FPS); renderer.render(W.scene, W.camera); return f; };
const dbg = gl.getExtension('WEBGL_debug_renderer_info');
window.environmentInfo = () => ({ renderer: gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER), duration: W.DURATION, frames: COUNT, shaderErrors: err });
window.stats = () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, points: renderer.info.render.points, textures: renderer.info.memory.textures });
window.renderFrame = renderFrame; window.getFramePNG = () => cv.toDataURL('image/png').split(',')[1]; window.getFrameJPG = () => cv.toDataURL('image/jpeg', .92).split(',')[1];
// Tỉ lệ điểm ảnh cháy trắng (cả ba kênh > 245) và độ sáng trung bình, để canh hiệu ứng không làm đau mắt.
window.glare = () => { const c = document.createElement('canvas'); c.width = 320; c.height = 180; const x = c.getContext('2d'); x.drawImage(cv, 0, 0, 320, 180); const d = x.getImageData(0, 0, 320, 180).data; let w = 0, l = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] > 245 && d[i + 1] > 245 && d[i + 2] > 245) w++; l += .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; } return { trang: +(w / 576).toFixed(2), sang: +(l / 57600 / 2.55).toFixed(1) }; };
renderFrame(0); window.__ready = true;
if (!q.has('capture')) { const s = performance.now(); (function loop(t) { renderFrame(((t - s) * FPS / 1000) % COUNT); requestAnimationFrame(loop); })(s); }
