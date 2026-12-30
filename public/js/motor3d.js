// Lectómetro · dibujante en la tarjeta gráfica (WebGL) para la escena del libro. Programas de luz propios, sin bibliotecas.
// Papel: ruido procedural, rugosidad, oclusión en el lomo, luz que atraviesa la hoja, luz de borde y contorno de tinta.
// Escena: sombra suave, luz volumétrica, polvo y letras con física, desenfoque de movimiento, mapeo tonal y etalonaje.
export const RUIDO = `
float az(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1.,0.)),f.x),mix(az(i+vec2(0.,1.)),az(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*ru(p);p=p*2.03+17.1;a*=.5;}return v;}
vec3 tono(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 etal(vec3 c){float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,c*vec3(1.04,1.,.95),l);c=mix(c+vec3(.022,.0,.014)*(1.-l),c,l);return mix(vec3(l),c,1.07);}`;
const N = 26;
const V_HOJA = `attribute vec2 a;uniform vec3 P[${N + 1}];uniform vec3 Q[${N + 1}];uniform vec4 U;uniform vec2 R;varying vec2 uv;varying float ag;
void main(){int k=int(a.x*${N}.+.5);vec3 q=mix(P[k],Q[k],a.y);float w=1.-min(q.y,U.w*.6)/U.w;vec2 p=vec2(U.x+q.x/w,U.y+(a.y-.5)*U.z/w);uv=a;ag=q.z;gl_Position=vec4((p/R*2.-1.)*vec2(1.,-1.)*w,0.,w);}`;
const F_HOJA = `precision highp float;varying vec2 uv;varying float ag;uniform sampler2D A,B;uniform float claro,tapa,vel,abre,sem,prop;${RUIDO}
void main(){vec3 n=vec3(-sin(ag),0.,cos(ag));bool rev=n.z<0.;vec2 t=vec2(rev?1.-uv.x:uv.x,uv.y);vec3 c=vec3(0.);
for(int i=0;i<5;i++){vec2 q=vec2(clamp(t.x+(float(i)-2.)*vel*uv.x*mix(mix(.010,.0006,claro),.004,tapa),.001,.999),t.y);c+=rev?texture2D(B,q).rgb:texture2D(A,q).rgb;}c=pow(c/5.,vec3(2.2));vec3 tr=pow(rev?texture2D(A,vec2(uv.x,uv.y)).rgb:texture2D(B,vec2(1.-uv.x,uv.y)).rgb,vec3(2.2));c*=mix(vec3(1.),mix(vec3(1.),tr,.5),(1.-tapa)*pow(abs(sin(ag)),2.)*.55);
vec2 g=vec2(uv.x,uv.y*prop)*mix(150.,95.,tapa)+sem*31.;float r=fb(g),rx=fb(g+vec2(1.3,0.)),ry=fb(g+vec2(0.,1.3));if(rev)n=-n;n=normalize(n+vec3(r-rx,r-ry,0.)*mix(.42,.10,tapa));
float fi=fb(vec2(uv.x*34.,uv.y*prop*230.)+sem*9.)*.6+fb(vec2(uv.x*260.,uv.y*prop*48.)+sem*5.)*.4;float mo=smoothstep(.70,.86,ru(vec2(uv.x,uv.y*prop)*210.+sem*3.));c*=1.-(1.-tapa)*((fi-.5)*mix(.13,.22,claro)+mo*.06);float rug=mix(.86,.50,tapa)+(r-.5)*.12;vec3 L=normalize(vec3(-.45,.6,.8)),H=normalize(L+vec3(0.,0.,1.));float d=max(dot(n,L),0.),e=pow(max(dot(n,H),0.),mix(90.,6.,rug))*(1.-rug)*.55;
float oc=1.-.55*exp(-uv.x*mix(9.,16.,tapa))*mix(.45,1.,abre)-.10*(1.-abs(cos(ag)));float pasa=(1.-tapa)*pow(abs(sin(ag)),1.5)*.42;float borde=pow(1.-abs(n.z),3.)*.35;
c*=mix(.97,1.03,r);vec3 o=c*(vec3(.52,.53,.56)*oc+vec3(1.,.97,.91)*d*1.02*oc)+vec3(1.,.95,.86)*e+vec3(1.,.70,.52)*c*pasa+vec3(1.,.90,.82)*borde*.5;
float k=min(min(uv.y,1.-uv.y)*prop,1.-uv.x);o=mix(vec3(.10,.012,.045),o,mix(.45,1.,smoothstep(.0,.0075,k+(r-.5)*.004)));vec3 sal=pow(etal(tono(o*1.02)),vec3(1./2.2));if(claro>.5){o*=.83;vec3 q=max(o-.72,0.);o=min(o,.72)+.27*(1.-exp(-q/.27));sal=pow(clamp(o,0.,1.),vec3(1./2.2));}gl_FragColor=vec4(sal,1.);}`;
const V_SOMBRA = `attribute vec2 a;uniform vec4 C;uniform vec2 R;varying vec2 p;void main(){p=a;gl_Position=vec4(((C.xy+a*C.zw)/R*2.-1.)*vec2(1.,-1.),0.,1.);}`;
const F_SOMBRA = `precision mediump float;varying vec2 p;uniform float f;void main(){float x=sin(p.x*3.1416),y=smoothstep(0.,.05,p.y)*smoothstep(0.,.05,1.-p.y);float k=x*x*y*f;gl_FragColor=vec4(vec3(.19,.03,.10)*k,k);}`;
const V_FONDO = `attribute vec2 a;varying vec2 p;void main(){p=a;gl_Position=vec4(a*2.-1.,0.,1.);}`;
const F_FONDO = `precision highp float;varying vec2 p;uniform vec2 R;uniform vec3 fondo;uniform vec4 S;uniform float luz,T;${RUIDO}
void main(){vec2 x=vec2(p.x,1.-p.y)*R;vec3 c=fondo;vec2 d=(x-S.xy)/S.zw;float so=exp(-dot(d,d)*1.4);c=mix(c,c*vec3(.55,.42,.55),so*.62);
float al=S.y-S.w-x.y,an=abs(x.x-S.x)/(S.z*.55+max(al,0.)*.55);float ha=exp(-an*an*2.2)*exp(-max(al,0.)/(R.y*.34))*smoothstep(-20.,60.,al);ha*=.55+.75*fb(vec2(x.x*.011+T*.25,x.y*.007+T*.6));c=mix(c,vec3(1.,.965,.83),clamp(ha*luz*1.5,0.,.9));
float vi=distance(p,vec2(.5));c*=1.-.16*smoothstep(.45,.95,vi);c+=(az(x+T)-.5)*.012;gl_FragColor=vec4(c,1.);}`;
const V_PUNTO = `attribute vec4 a;attribute vec4 b;uniform vec2 R;uniform float D;varying vec4 v;void main(){v=b;gl_PointSize=a.z*D;gl_Position=vec4((a.xy/R*2.-1.)*vec2(1.,-1.),0.,1.);}`;
const F_PUNTO = `precision mediump float;varying vec4 v;uniform sampler2D A;uniform vec3 tinta;void main(){vec2 q=gl_PointCoord-.5;if(v.x<0.){float r=length(q)*2.;float k=exp(-r*r*5.)*v.y;gl_FragColor=vec4(vec3(1.,.93,.74)*k,k*.35);return;}
float s=sin(v.z),c=cos(v.z);q=mat2(c,-s,s,c)*q+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)discard;float t=texture2D(A,(q+vec2(mod(v.x,8.),floor(v.x/8.)))/vec2(8.,4.)).a*v.y;gl_FragColor=vec4(tinta*t,t);}`;

export function programa(g, v, f) { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x) || "programa"); g.attachShader(p, x); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p) || "enlace"); const u = {}; return { p, u: (n) => (u[n] ??= g.getUniformLocation(p, n)), a: (n) => g.getAttribLocation(p, n) }; }
const color = (s) => { const c = document.createElement("canvas").getContext("2d"); c.fillStyle = s; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3).map((x) => x / 255); };

/* Devuelve null si el aparato no puede: entonces se usa el dibujo sobre papel plano */
export function crear3d(z, { W, H, d, texturas, fondo, tinta, letras, claro = false }) {
  const g = z.getContext("webgl", { alpha: claro, antialias: true, powerPreference: "low-power" }); if (!g || g.getShaderPrecisionFormat(g.FRAGMENT_SHADER, g.HIGH_FLOAT).precision < 23) return null;
  const hoja = programa(g, V_HOJA, F_HOJA), atras = programa(g, V_FONDO, F_FONDO), pto = programa(g, V_PUNTO, F_PUNTO), som = claro && programa(g, V_SOMBRA, F_SOMBRA);
  const tex = (c) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]].forEach(([k, v]) => g.texParameteri(g.TEXTURE_2D, k, v)); return t; };
  const T = Object.fromEntries(Object.entries(texturas).map(([k, c]) => [k, tex(c)])), atlas = document.createElement("canvas"); atlas.width = 512; atlas.height = 256; const ac = atlas.getContext("2d"); ac.font = "400 46px Fraunces, Georgia, serif"; ac.textAlign = "center"; ac.textBaseline = "middle"; ac.fillStyle = "#fff"; letras.slice(0, 32).forEach((l, i) => ac.fillText(l, (i % 8) * 64 + 32, Math.floor(i / 8) * 64 + 34)); T.atlas = tex(atlas);
  const malla = []; for (let i = 0; i <= N; i++) malla.push(i / N, 0, i / N, 1); const bm = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, bm); g.bufferData(g.ARRAY_BUFFER, new Float32Array(malla), g.STATIC_DRAW); const bf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, bf); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); const bp = g.createBuffer();
  const cf = color(fondo), ct = color(tinta), datos = new Float32Array(3 * (N + 1)), datos2 = new Float32Array(3 * (N + 1)); g.viewport(0, 0, z.width, z.height);
  const pon = (b, l, n, paso = 0, des = 0) => { g.bindBuffer(g.ARRAY_BUFFER, b); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, paso, des); };
  return {
    fondo({ x, y, rx, ry, luz, t }) { g.disable(g.BLEND); g.useProgram(atras.p); g.uniform2f(atras.u("R"), W, H); g.uniform3fv(atras.u("fondo"), cf); g.uniform4f(atras.u("S"), x, y, rx, ry); g.uniform1f(atras.u("luz"), luz); g.uniform1f(atras.u("T"), t); pon(bf, atras.a("a"), 2); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); },
    hoja(cara, rev, x, y, w, h, ang, { comba = 1, foco = 1000, tapa = 0, vel = 0, abre = 1, sem = 1, giro = 0, onda = 0, fase = 0 } = {}) {
      // dos curvas, la orilla de arriba y la de abajo: si se jala de una esquina, esa esquina va adelante. La onda es el temblor del papel al moverse
      const paso = w / N, sn = Math.sin(ang); [[datos, 1], [datos2, -1]].forEach(([D, lado]) => { let X = 0, Z = 0; for (let i = 0; i <= N; i++) { const s = (i + 0.5) / N, a = Math.min(Math.PI, Math.max(0, ang - sn * comba * (s - 0.35) * 0.9 + sn * giro * lado * (0.25 + s) + sn * onda * s * 0.16 * Math.sin(s * 9 - fase * 21 + lado * 0.7))); D.set([X, Z, a], i * 3); X += Math.cos(a) * paso; Z += Math.sin(a) * paso; } });
      g.disable(g.BLEND); g.useProgram(hoja.p); g.uniform3fv(hoja.u("P[0]"), datos); g.uniform3fv(hoja.u("Q[0]"), datos2); g.uniform1f(hoja.u("claro"), claro ? 1 : 0); g.uniform4f(hoja.u("U"), x, y, h, foco); g.uniform2f(hoja.u("R"), W, H); [["tapa", tapa], ["vel", vel], ["abre", abre], ["sem", sem], ["prop", h / w]].forEach(([k, v]) => g.uniform1f(hoja.u(k), v));
      g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, T[cara]); g.uniform1i(hoja.u("A"), 0); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, T[rev]); g.uniform1i(hoja.u("B"), 1); pon(bm, hoja.a("a"), 2); g.drawArrays(g.TRIANGLE_STRIP, 0, (N + 1) * 2);
    },
    limpiar() { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); },
    sombra(x, y, w, h, ang, sola) { const f = Math.sin(ang), e = Math.cos(ang) * w * 0.95, a = sola ? 0 : Math.min(0, e) - w * 0.16 * f, b = Math.max(0, e) + w * 0.16 * f; if (f < 0.02 || b - a < 2) return; g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.useProgram(som.p); g.uniform2f(som.u("R"), W, H); g.uniform4f(som.u("C"), x + a, y - h / 2, b - a, h); g.uniform1f(som.u("f"), 0.42 * f); pon(bf, som.a("a"), 2); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); },
    puntos(l) { if (!l.length) return; const f = new Float32Array(l.length * 8); l.forEach((q, i) => f.set([q.x, q.y, q.s, 0, q.l, q.a, q.g, 0], i * 8)); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.useProgram(pto.p); g.uniform2f(pto.u("R"), W, H); g.uniform1f(pto.u("D"), d); g.uniform3fv(pto.u("tinta"), ct); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, T.atlas); g.uniform1i(pto.u("A"), 0); g.bindBuffer(g.ARRAY_BUFFER, bp); g.bufferData(g.ARRAY_BUFFER, f, g.DYNAMIC_DRAW); pon(bp, pto.a("a"), 4, 32, 0); pon(bp, pto.a("b"), 4, 32, 16); g.drawArrays(g.POINTS, 0, l.length); g.disableVertexAttribArray(pto.a("b")); },
    soltar() { g.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}

/* Física del polvo y las letras: salen del lomo, las frena el aire, las sube el calor y un remolino las mueve */
export function polvo(n, letras, azar = Math.random) {
  const l = []; let emitidas = 0;
  return { lista: l, paso(dt, { x, y, w, h, abre, sopla }) {
    dt = Math.min(0.04, dt); const quiero = Math.floor(n * Math.min(1, sopla)); while (emitidas < quiero) { const letra = emitidas % 3 === 0, r = (azar() - 0.5) * 1.9; l.push({ x: x + (azar() - 0.5) * w * 0.5, y: y - h * 0.1 + azar() * h * 0.3, vx: Math.sin(r) * w * (1 + azar()), vy: -Math.cos(r) * h * (0.9 + azar() * 1.2), g: r, vg: (azar() - 0.5) * 5, l: letra ? Math.floor(azar() * letras) : -1, s: letra ? 20 + azar() * 20 : 5 + azar() * 13, t: 0, vida: 0.7 + azar() * 0.7, a: 0, f: azar() * 7 }); emitidas++; }
    for (let i = l.length - 1; i >= 0; i--) { const q = l[i]; q.t += dt; if (q.t > q.vida) { l.splice(i, 1); continue; } const fr = Math.exp(-dt * (q.l < 0 ? 2.6 : 1.9)); q.vx = q.vx * fr + Math.sin(q.y * 0.02 + q.f + q.t * 4) * 170 * dt; q.vy = q.vy * fr + (q.l < 0 ? -26 : 130) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.g += q.vg * dt * abre; q.a = Math.sin((Math.PI * q.t) / q.vida) * (q.l < 0 ? 0.8 : 0.9); }
  } };
}
