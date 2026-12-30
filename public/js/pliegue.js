// Lectómetro · doblez de una hoja de libro (WebGL propio). El papel no se estira: se enrolla en un cilindro inclinado que sigue al dedo,
// así que la esquina se levanta en diagonal, la hoja hace su rollo y se acuesta del otro lado. El borde del lomo nunca se mueve.
import { RUIDO, programa } from "./motor3d.js";
const PI = Math.PI, MX = 44, MY = 60;

/* C: esquina que se toma; F: a dónde llegó. Devuelve la dirección del doblez, dónde empieza y el radio del rollo */
export function pliegue(w, h, C, F) {
  let x = F.x, y = F.y; for (let i = 0; i < 3; i++) for (const [sx, sy, m] of [[0, C.y, w], [0, h - C.y, Math.hypot(w, h - 2 * C.y)]]) { const dx = x - sx, dy = y - sy, r = Math.hypot(dx, dy); if (r > m) { x = sx + (dx / r) * m; y = sy + (dy / r) * m; } } // la esquina no puede alejarse del lomo más de lo que mide el papel
  const ex = C.x - x, ey = C.y - y, L = Math.hypot(ex, ey), q = Math.min(1, Math.max(0, (w - x) / (2 * w))); if (L < 0.8) return { dx: 1, dy: 0, p0: 1e6, r: 1, q, x, y };
  const dx = ex / L, dy = ey / L, r = Math.min(w * (0.003 + 0.1 * Math.sin(PI * Math.pow(q, 0.85))), L / 3.4 + 0.3); let p0 = (x * dx + y * dy + C.x * dx + C.y * dy - PI * r) / 2; p0 += Math.max(0, -p0, h * dy - p0); return { dx, dy, p0, r, q, x, y };
}
/* Dónde queda un punto de la hoja: la misma cuenta que hace la tarjeta gráfica, aquí para probarla */
export function doblar(px, py, d) { const t = px * d.dx + py * d.dy - d.p0; if (t <= 0) return { x: px, y: py, z: 0 }; const m = PI * d.r, s = t < m ? d.r * Math.sin(t / d.r) : m - t; return { x: px + d.dx * (s - t), y: py + d.dy * (s - t), z: t < m ? d.r * (1 - Math.cos(t / d.r)) : 2 * d.r }; }

const V = `attribute vec2 a;uniform vec2 T,O,R;uniform vec4 D;uniform float foco;varying vec2 p;varying float fi;
void main(){p=a*T;float t=dot(p,D.xy)-D.z,m=3.14159265*D.w,z=0.;vec2 q=p;fi=0.;if(t>0.){fi=min(t/D.w,3.14159265);float s=t<m?D.w*sin(t/D.w):m-t;z=t<m?D.w*(1.-cos(t/D.w)):2.*D.w;q+=D.xy*(s-t);}
float w=1.-z/foco;vec2 c=vec2(0.,T.y*.5),s=O+c+(q-c)/w;gl_Position=vec4((s/R*2.-1.)*vec2(1.,-1.)*w,-z/(T.x*.5)*w,w);}`;
const DENTRO = `float dentro(vec2 q,vec2 T,float m){vec2 a=smoothstep(vec2(-m),vec2(m),q)*smoothstep(vec2(-m),vec2(m),T-q);return a.x*a.y;}`;
const F = `precision highp float;varying vec2 p;varying float fi;uniform vec2 T;uniform vec4 D;uniform sampler2D A,B;uniform float lado,sem,luz;${RUIDO}${DENTRO}
void main(){bool rev=fi>1.5707963;vec2 uv=p/T;vec3 c=pow(rev?texture2D(B,vec2(1.-uv.x,uv.y)).rgb:texture2D(A,uv).rgb,vec3(2.2)),tr=pow(rev?texture2D(A,uv).rgb:texture2D(B,vec2(1.-uv.x,uv.y)).rgb,vec3(2.2));
vec2 g=p*.55+sem*37.;float r=fb(g),rx=fb(g+vec2(1.1,0.)),ry=fb(g+vec2(0.,1.1)),hebra=fb(vec2(p.x*.09,p.y*.9)+sem*9.)*.5+fb(vec2(p.x*.75,p.y*.11)+sem*5.)*.5,mota=smoothstep(.74,.9,ru(p*.7+sem*3.));
vec3 n=vec3(-sin(fi)*D.xy,cos(fi));if(rev)n=-n;n=normalize(n+vec3(r-rx,r-ry,0.)*.34);vec3 L=normalize(vec3(-.34,-.5,.86)),H=normalize(L+vec3(0.,0.,1.));
float d=clamp(dot(n,L)/.86,0.,1.18),rollo=smoothstep(0.,.5,fi)*smoothstep(3.14159,2.4,fi);c*=1.-(hebra-.5)*.15-mota*.05;c*=mix(vec3(1.),mix(vec3(1.),tr,.55),rollo*.5);
vec3 o=c*(vec3(.40,.41,.44)+vec3(.60,.585,.555)*d);o+=c*vec3(1.,.66,.45)*rollo*.10;o+=vec3(1.,.97,.92)*pow(max(dot(n,H),0.),26.)*rollo*.09;
float lomo=lado>0.?p.x:T.x-p.x;if(rev)lomo=p.x;o*=1.-.34*exp(-lomo/(T.x*.055));
float t=dot(p,D.xy)-D.z;if(!rev&&t<0.&&D.z<9e5){vec2 q=p+D.xy*(3.14159265*D.w-2.*t);o*=1.-luz*(.30*dentro(q,T,D.w*1.3+5.)+.20*exp(t/(D.w*1.1+1.)));}
float k=min(min(p.y,T.y-p.y),T.x-p.x);if(lado<0.)k=min(min(p.y,T.y-p.y),p.x);o=mix(o*vec3(.62,.50,.52),o,smoothstep(.2,1.3+r,k));gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(1./2.2)),1.);}`;
/* Sombra sobre la página de abajo y sobre la de enfrente */
const VS = `attribute vec2 a;uniform vec4 C;uniform vec2 O,R;varying vec2 p;void main(){p=C.xy+a*C.zw;gl_Position=vec4(((O+p)/R*2.-1.)*vec2(1.,-1.),0.,1.);}`;
const FS = `precision highp float;varying vec2 p;uniform vec2 T;uniform vec4 D;uniform float luz;${DENTRO}void main(){float t=dot(p,D.xy)-D.z,s=0.;vec2 q=p+D.xy*(3.14159265*D.w-2.*t);if(t<0.)s=.34*dentro(q,T,D.w*1.3+5.);else if(p.x>0.)s=.46*exp(-max(t-D.w*.8,0.)/(D.w*1.5+5.));s*=luz*smoothstep(0.,3.,p.y)*smoothstep(0.,3.,T.y-p.y)*smoothstep(0.,3.,T.x-abs(p.x));gl_FragColor=vec4(vec3(.17,.03,.09)*s,s);}`;

export function crearPliegue(z, { W, H, texturas }) {
  const g = z.getContext("webgl", { alpha: true, antialias: true, depth: true }); if (!g || g.getShaderPrecisionFormat(g.FRAGMENT_SHADER, g.HIGH_FLOAT).precision < 23) return null; const hoja = programa(g, V, F), som = programa(g, VS, FS);
  const tex = (c) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v)); return t; }, T = Object.fromEntries(Object.entries(texturas).map(([k, c]) => [k, tex(c)]));
  const v = [], ix = []; for (let j = 0; j <= MY; j++) for (let i = 0; i <= MX; i++) { v.push(i / MX, j / MY); if (i < MX && j < MY) { const k = j * (MX + 1) + i; ix.push(k, k + 1, k + MX + 1, k + 1, k + MX + 2, k + MX + 1); } }
  const b = (d, t = g.ARRAY_BUFFER) => { const x = g.createBuffer(); g.bindBuffer(t, x); g.bufferData(t, d, g.STATIC_DRAW); return x; }, bm = b(new Float32Array(v)), bi = b(new Uint16Array(ix), g.ELEMENT_ARRAY_BUFFER), bq = b(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); g.viewport(0, 0, z.width, z.height);
  const pon = (x, l) => { g.bindBuffer(g.ARRAY_BUFFER, x); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0); };
  return {
    limpiar() { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); },
    hoja(A, B, x, y, w, h, d, { lado = 1, sem = 3, luz = 1, hondo = false } = {}) { g.disable(g.BLEND); hondo ? g.enable(g.DEPTH_TEST) : g.disable(g.DEPTH_TEST); g.useProgram(hoja.p); g.uniform2f(hoja.u("T"), w, h); g.uniform2f(hoja.u("O"), x, y); g.uniform2f(hoja.u("R"), W, H); g.uniform4f(hoja.u("D"), d.dx, d.dy, d.p0, d.r); g.uniform1f(hoja.u("foco"), Math.max(1500, w * 3.2)); g.uniform1f(hoja.u("lado"), lado); g.uniform1f(hoja.u("sem"), sem); g.uniform1f(hoja.u("luz"), luz); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, T[A]); g.uniform1i(hoja.u("A"), 0); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, T[B]); g.uniform1i(hoja.u("B"), 1); pon(bm, hoja.a("a")); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, bi); g.drawElements(g.TRIANGLES, ix.length, g.UNSIGNED_SHORT, 0); },
    sombra(x, y, w, h, d, { sola, luz = 1 }) { if (d.p0 > 9e5) return; g.disable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.useProgram(som.p); g.uniform4f(som.u("C"), sola ? 0 : -w, 0, sola ? w : 2 * w, h); g.uniform2f(som.u("O"), x, y); g.uniform2f(som.u("R"), W, H); g.uniform2f(som.u("T"), w, h); g.uniform4f(som.u("D"), d.dx, d.dy, d.p0, d.r); g.uniform1f(som.u("luz"), luz); pon(bq, som.a("a")); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); },
    soltar() { g.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
