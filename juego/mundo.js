// Gráficos 3D: autos, circuito, cielo, clima y cámaras. Todo se genera por código.
const TEMAS={
 costa:{cen:'#2f7fc4',hor:'#cfe6ee',sol:[.5,.55,.4],luz:'#fff0d6',iS:3.2,iA:.9,suelo:['#7d9448','#8fa257'],copa:'#4e7a35',tronco:'#7a5c3e',arb:'palma',cerros:14,mar:true},
 bosque:{cen:'#3a76b0',hor:'#d7e3df',sol:[-.5,.6,.3],luz:'#fff3dc',iS:3,iA:.85,suelo:['#4f7a34','#5f8a3f'],copa:'#2d5a2c',tronco:'#4e3b2a',arb:'pino',cerros:40},
 noche:{cen:'#070a1c',hor:'#3a2350',sol:[.3,.8,.2],luz:'#dfe6ff',iS:1.9,iA:.9,suelo:['#3c4046','#44484f'],copa:'#2b4a37',tronco:'#33302c',arb:'pino',cerros:0,noche:true,ciudad:true},
 desierto:{cen:'#4a8fc9',hor:'#f3e3c8',sol:[.2,.8,-.5],luz:'#fff2d8',iS:3.6,iA:1,suelo:['#d2b58a','#dcc197'],copa:'#7b8a4a',tronco:'#8c7350',arb:'cactus',cerros:60},
 montana:{cen:'#2c69ad',hor:'#dbe9f2',sol:[.6,.45,-.3],luz:'#fff1df',iS:3.1,iA:.9,suelo:['#5b7d43','#6b8b4d'],copa:'#24503a',tronco:'#4e3b2a',arb:'pino',cerros:170},
 ocaso:{cen:'#40417c',hor:'#f7a46c',sol:[-.75,.2,.35],luz:'#ffb877',iS:3.3,iA:.75,suelo:['#5c6b34','#6c783c'],copa:'#3b5228',tronco:'#4a3526',arb:'pino',cerros:55}};
const AVISOS=['VÉRTICE','Yerbalito','NUBARRÓN','Tornillo & Hijos','GRAVA','Mate Cósmico','POLEA','Río Seco'];
const _c=h=>new THREE.Color(h);
let semilla=7;const rnd=()=>{semilla=(semilla*16807)%2147483647;return semilla/2147483647};
function lienzo(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
function ruido(base,am,n=9000,s=256){return lienzo(s,s,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?`rgba(0,0,0,${Math.random()*am})`:`rgba(255,255,255,${Math.random()*am*.8})`;g.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}})}
function unir(gs){const P=[],N=[],U=[];for(let g of gs){if(g.index)g=g.toNonIndexed();P.push(g.attributes.position.array);N.push(g.attributes.normal.array);U.push(g.attributes.uv?g.attributes.uv.array:new Float32Array(g.attributes.position.count*2))}
 const j=(l,k)=>{const o=new Float32Array(l.reduce((a,b)=>a+b.length,0));let i=0;for(const a of l){o.set(a,i);i+=a.length}return new THREE.BufferAttribute(o,k)};
 const r=new THREE.BufferGeometry();r.setAttribute('position',j(P,3));r.setAttribute('normal',j(N,3));r.setAttribute('uv',j(U,2));return r}
const caja=(w,h,l,x,y,z,rx=0,ry=0,rz=0)=>new THREE.BoxGeometry(w,h,l).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz))).translate(x,y,z);
function barra(a,b,r=.022){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);return new THREE.CylinderGeometry(r,r,d.length(),6).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())).translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2)}
// Carrocería: secciones redondeadas [z, centroX, centroY, semiAncho, semiAlto, exponente]
function casco(secs,M=20){const v=[],ix=[],pt=(s,j)=>{const a=j/M*Math.PI*2,c=Math.cos(a),n=Math.sin(a),e=2/s[5];return[s[1]+Math.sign(c)*Math.abs(c)**e*s[3],s[2]+Math.sign(n)*Math.abs(n)**e*s[4],s[0]]};
 for(const s of secs)for(let j=0;j<=M;j++)v.push(...pt(s,j));const R=M+1;for(let i=0;i<secs.length-1;i++)for(let j=0;j<M;j++){const a=i*R+j,b=a+R;ix.push(a,a+1,b,a+1,b+1,b)}
 for(const [i,f] of[[0,0],[secs.length-1,1]]){const s=secs[i],c=v.length/3;v.push(s[1],s[2],s[0]);for(let j=0;j<M;j++)f?ix.push(c,i*R+j,i*R+j+1):ix.push(c,i*R+j+1,i*R+j)}
 // la sucesión de secciones va de atrás hacia adelante
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix.reverse());g.computeVertexNormals();return g}
// UV por lado: la decoración se lee bien desde la izquierda y desde la derecha
function uvLados(g){const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i+=3){const cx=p.getX(i)+p.getX(i+1)+p.getX(i+2);for(let j=i;j<i+3;j++){const t=lim((p.getZ(j)+2.8)/5.8,0,1);u.setXY(j,cx<=0?t*.5:1-t*.5,p.getY(j)/1.16)}}return g}
function decoracion(eq,nro){return lienzo(2048,256,(g,W,H)=>{for(const l of[0,1]){g.save();g.beginPath();g.rect(l*W/2,0,W/2,H);g.clip();const X=t=>l?W-t*W/2:t*W/2,poli=(c,...q)=>{g.fillStyle=c;g.beginPath();for(const [a,b] of q)g.lineTo(X(a),H-b/1.16*H);g.fill()};
  g.fillStyle=eq.c;g.fillRect(l*W/2,0,W/2,H);poli(eq.a,[.08,.12],[.3,.3],[.62,.36],[1,.3],[1,.25],[.62,.27],[.32,.12]);poli(eq.a,[.2,.7],[.36,.98],[.4,.98],[.25,.66]);poli('rgba(0,0,0,.45)',[0,0],[1,0],[1,.19],[.6,.2],[.3,.17],[0,.17]);
  g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=5;const tx=(s,t,y,k)=>{g.font=`800 ${k}px "Saira Condensed",Impact,sans-serif`;g.strokeText(s,X(t),H-y/1.16*H);g.fillText(s,X(t),H-y/1.16*H)};
  tx(AVISOS[(nro*3)%8].toUpperCase(),.45,.47,34);tx(nro+2,.25,.98,40);tx(nro+2,.83,.41,30);tx(eq.n.toUpperCase(),.29,.62,26);g.restore()}})}
let geoAuto;
function geometriaAuto(){if(geoAuto)return geoAuto;const L=[-1,1];
 const pint=[casco([[-2.25,0,.42,.10,.13,2.4],[-1.5,0,.5,.2,.24,2.6],[-.7,0,.56,.31,.33,2.8],[-.2,0,.52,.39,.28,3],[.5,0,.47,.38,.24,3.2],[1.2,0,.45,.29,.18,3],[2,0,.38,.19,.12,2.8],[2.62,0,.29,.12,.06,2.5]]),
  casco([[-1.75,0,.72,.05,.07,2],[-1.1,0,.8,.12,.15,2.2],[-.5,0,.88,.17,.19,2.4],[-.32,0,.9,.17,.18,2.6]]),
  ...L.map(s=>casco([[-1.7,s*.24,.3,.12,.12,2.6],[-1,s*.42,.38,.26,.19,3],[-.2,s*.56,.42,.3,.21,3.4],[.32,s*.6,.44,.27,.18,3.6]])),
  caja(.025,.34,.95,0,.94,-1.35),...L.map(s=>caja(.03,.55,.62,s*.5,.72,-2.42)),...L.map(s=>caja(.025,.2,.55,s*.93,.2,2.68))];
 const ac=[caja(1,.035,.3,0,.93,-2.4,-.24),caja(1.86,.025,.2,0,.17,2.55,-.12),...L.map(s=>caja(.7,.022,.16,s*.55,.25,2.36,-.35)),casco([[-.3,0,.905,.125,.12,2],[-.36,0,.905,.1,.1,2]].reverse()),...L.map(s=>caja(.17,.09,.07,s*.62,.72,.62))];
 const carb=[caja(1.42,.035,3,0,.1,-.35),caja(1,.03,.2,0,.99,-2.56,-.62),caja(.95,.16,.42,0,.2,-2.2,.35),caja(1.86,.02,.3,0,.12,2.72),...L.map(s=>caja(.12,.24,.04,s*.6,.44,.6)),...L.map(s=>caja(.5,.24,.03,s*.6,.44,.595)),
  caja(.46,.05,.8,0,.71,.12),caja(.04,.42,.2,0,.68,-2.35),new THREE.TorusGeometry(.3,.035,8,20,Math.PI).rotateX(Math.PI/2).scale(1,1,1.5).translate(0,.98,.12),barra([0,.98,.56],[0,.66,.8],.022),...L.map(s=>barra([s*.3,.98,.12],[s*.29,.75,-.3],.035))];
 for(const s of L){for(const [z,y,x] of[[1.72,.42,.2],[-1.6,.42,.16]]){for(const q of[-.24,.24]){carb.push(barra([s*x,y+.05,z+q],[s*.72,.46,z]),barra([s*x,y-.15,z+q],[s*.72,.24,z]))}}carb.push(barra([s*.38,.62,.55],[s*.6,.7,.6],.015))}
 const goma=[],llan=[];const rueda=(w)=>[new THREE.CylinderGeometry(.35,.35,w,28,1).rotateZ(Math.PI/2),unir([new THREE.CylinderGeometry(.235,.235,w+.015,20).rotateZ(Math.PI/2),...[0,1,2,3,4].map(i=>caja(w+.04,.03,.4,0,0,0,i*Math.PI/5)),new THREE.CylinderGeometry(.05,.05,w+.07,10).rotateZ(Math.PI/2)]),new THREE.TorusGeometry(.285,.013,5,30).rotateY(Math.PI/2)];
 const casq=new THREE.SphereGeometry(.15,18,14).scale(.95,1,1.12).translate(0,.8,-.02),vis=new THREE.SphereGeometry(.153,18,8,Math.PI*.12,Math.PI*.76,1.25,.5).scale(.95,1,1.12).translate(0,.8,-.02);
 return geoAuto={pint:uvLados(unir(pint)),ac:unir(ac),carb:unir(carb),rd:rueda(.36),rt:rueda(.44),casq,vis,luz:caja(.12,.1,.03,0,.33,-2.42)}}
const matC=()=>geoAuto.mc||(geoAuto.mc=new THREE.MeshStandardMaterial({color:'#17181b',roughness:.38,metalness:.35,side:2}));
function crearAuto(eq,yo,goma='M',nro=0){const g=geometriaAuto(),o=new THREE.Group(),cu=new THREE.Group();o.add(cu);
 const P=c=>yo?new THREE.MeshPhysicalMaterial({color:c,roughness:.32,metalness:.25,clearcoat:1,clearcoatRoughness:.06,side:2}):new THREE.MeshStandardMaterial({color:c,roughness:.25,metalness:.3,side:2});
 const mk=(ge,m,p=cu)=>{const x=new THREE.Mesh(ge,m);x.castShadow=true;x.receiveShadow=yo;p.add(x);return x};
 const mp=P('#fff');mp.map=decoracion(eq,nro);mk(g.pint,mp);mk(g.ac,P(eq.a));mk(g.carb,matC());const cs=mk(g.casq,new THREE.MeshStandardMaterial({color:nro%2?eq.a:'#ffffff',roughness:.2}));const vi=mk(g.vis,new THREE.MeshStandardMaterial({color:'#120a1c',roughness:.05,metalness:.8,side:2}));
 const luz=mk(g.luz,new THREE.MeshStandardMaterial({color:'#400',emissive:'#ff1a1a',emissiveIntensity:.2}));
 const mg=g.mg||(g.mg=new THREE.MeshStandardMaterial({color:'#18181a',roughness:.85})),ml=g.ml||(g.ml=new THREE.MeshStandardMaterial({color:'#34363c',roughness:.3,metalness:.8}));
 const mb=new THREE.MeshBasicMaterial({color:GOMAS[goma].c}),ru=[];
 for(const [x,z,d] of[[-.8,1.72,1],[.8,1.72,1],[-.77,-1.6,0],[.77,-1.6,0]]){const p=new THREE.Group(),q=new THREE.Group();p.position.set(x,.35,z);p.add(q);o.add(p);const R=d?g.rd:g.rt;mk(R[0],mg,q);mk(R[1],ml,q);const b=new THREE.Mesh(R[2],mb);b.position.x=Math.sign(x)*(d?.183:.223);q.add(b);ru.push({p,q,d})}
 const so=new THREE.Mesh(g.gs||(g.gs=new THREE.PlaneGeometry(2.7,6.4).rotateX(-Math.PI/2)),g.ms||(g.ms=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,map:lienzo(64,128,(c)=>{c.clearRect(0,0,64,128);c.filter='blur(7px)';c.fillStyle='rgba(0,0,0,.75)';c.fillRect(12,14,40,100)})})));so.position.y=.03;o.add(so);
 o.userData={cu,ru,luz,mb,casc:[cs,vi]};return o}

function cielo(T,agua){return new THREE.Mesh(new THREE.SphereGeometry(3000,32,20),new THREE.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:{a:{value:_c(T.cen)},b:{value:_c(T.hor)},s:{value:new THREE.Vector3(...T.sol).normalize()},l:{value:_c(T.luz)},w:{value:agua},n:{value:T.noche?1:0},t:{value:0}},
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 a,b,s,l;uniform float w,n,t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 void main(){vec3 D=normalize(d);float y=max(D.y,0.);vec3 c=mix(b,a,pow(min(y*1.5,1.),.55));float m=max(dot(D,s),0.);c+=l*(pow(m,500.)*6.+pow(m,12.)*.3)*(1.-w)*(1.-n);
 if(D.y>.01){vec2 p=D.xz/(D.y+.12)*1.4+t;float f=N(p)*.5+N(p*2.1)*.28+N(p*4.3)*.15+N(p*9.)*.07;float k=smoothstep(.52-w*.4,.85-w*.2,f)*smoothstep(.01,.2,D.y);vec3 nub=mix(mix(l,vec3(1),.6),vec3(.42,.45,.5),w);c=mix(c,mix(nub,vec3(.09,.08,.15),n),k*.85);if(n>.5&&h(floor(D.xz/D.y*140.))>.996)c+=(1.-k)*.6;}
 c=mix(c,mix(vec3(.5,.54,.58),vec3(.05,.05,.09),n),w*.72);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}))}

class Mundo{
 constructor(cv){this.r=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});const r=this.r;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.82;r.shadowMap.type=THREE.PCFSoftShadowMap;
  this.pm=new THREE.PMREMGenerator(r);this.cam=new THREE.PerspectiveCamera(60,1,.08,6000);this.vista=0;this.q=2;this.esc=null;this.cx=new THREE.Vector3()}
 // posproceso: resplandor, desenfoque radial por velocidad y revelado final
 posIni(){const v='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',mt=(un,f)=>new THREE.ShaderMaterial({uniforms:un,vertexShader:v,fragmentShader:'varying vec2 u;'+f,depthTest:false,depthWrite:false}),V=()=>({value:null});
  this.cPos=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.qd=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.qd.frustumCulled=false;this.ePos=new THREE.Scene();this.ePos.add(this.qd);
  this.pBr=mt({t:V(),p:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0);for(int i=0;i<4;i++)c+=min(texture2D(t,u+p*(vec2(i&1,i>>1)*2.-1.)).rgb,vec3(12.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.95,2.,l),1.);}');
  this.pBl=mt({t:V(),p:{value:new THREE.Vector2()}},'uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+p*1.385).rgb+texture2D(t,u-p*1.385).rgb)*.316;c+=(texture2D(t,u+p*3.231).rgb+texture2D(t,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}');
  this.pFin=mt({t:V(),a:V(),b:V(),v:{value:0},n:{value:0}},`uniform sampler2D t,a,b;uniform float v,n;void main(){vec2 d=u-vec2(.5,.52);float r=smoothstep(.22,.75,length(d))*v;vec3 c=vec3(0);float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5);for(int i=0;i<8;i++)c+=min(texture2D(t,u-d*r*(float(i)+j)/8.).rgb,vec3(20.));c/=8.;
   c+=texture2D(a,u).rgb*.3+texture2D(b,u).rgb*.45;float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.13);c*=mix(vec3(.96,.99,1.05),vec3(1.04,1.,.95),smoothstep(0.,1.,l));c*=1.-.32*smoothstep(.35,.85,length(d));gl_FragColor=vec4(max(c,0.),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   gl_FragColor.rgb+=(j-.5)*.012;}`)}
 posTam(){for(const k of['rt','r1','r2','r3','r4'])this[k]?.dispose();this.rt=null;if(!this.q)return;if(!this.qd)this.posIni();const z=this.r.getDrawingBufferSize(new THREE.Vector2()),o={type:THREE.HalfFloatType},R=(k,s)=>new THREE.WebGLRenderTarget(Math.max(1,z.x/k|0),Math.max(1,z.y/k|0),{...o,samples:s,depthBuffer:k===1});this.rt=R(1,this.q>1?4:2);this.r1=R(4,0);this.r2=R(4,0);this.r3=R(10,0);this.r4=R(10,0)}
 pasada(m,un,d){for(const k in un)m.uniforms[k].value=un[k];this.qd.material=m;this.r.setRenderTarget(d);this.r.render(this.ePos,this.cPos)}
 dibujar(vel=0){const r=this.r;if(!this.rt)return r.render(this.esc,this.cam);r.setRenderTarget(this.rt);r.render(this.esc,this.cam);const P=(x,y)=>new THREE.Vector2(x,y),t=this.rt.texture,W=this.rt.width,H=this.rt.height,{r1,r2,r3,r4}=this;
  this.pasada(this.pBr,{t,p:P(1/W,1/H)},r1);this.pasada(this.pBl,{t:r1.texture,p:P(1/r1.width,0)},r2);this.pasada(this.pBl,{t:r2.texture,p:P(0,1/r1.height)},r1);
  this.pasada(this.pBl,{t:r1.texture,p:P(1.3/r3.width,0)},r3);this.pasada(this.pBl,{t:r3.texture,p:P(0,1.3/r3.height)},r4);this.pasada(this.pBl,{t:r4.texture,p:P(2.6/r3.width,0)},r3);this.pasada(this.pBl,{t:r3.texture,p:P(0,2.6/r3.height)},r4);
  this.pasada(this.pFin,{t,a:r1.texture,b:r4.texture,v:vel},null)}
 calidad(q){this.q=q;this.r.shadowMap.enabled=q>0;this.dpr=Math.min(devicePixelRatio||1,[1,1.5,2][q]);this.tam()}
 tam(){const w=innerWidth,h=innerHeight;this.r.setPixelRatio(this.dpr);this.r.setSize(w,h,false);this.posTam();this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
 limpiar(){if(!this.esc)return;const fijos=new Set();if(geoAuto)for(const v of Object.values(geoAuto))for(const x of[v].flat())fijos.add(x);this.esc.traverse(o=>{if(o.geometry&&!fijos.has(o.geometry))o.geometry.dispose();for(const m of[o.material].flat())if(m&&!fijos.has(m)){for(const k of['map','normalMap'])m[k]?.dispose();m.dispose()}});this.env?.dispose();this.esc=null;this.pista=null}
 entorno(T,agua){const s=new THREE.Scene(),c=cielo(T,agua);s.add(c);const p=new THREE.Mesh(new THREE.CircleGeometry(2500,24).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:_c(T.suelo[0]).multiplyScalar(.5)}));p.position.y=-60;s.add(p);
  if(T.noche)for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(90,30,90),new THREE.MeshBasicMaterial({color:_c('#dfe6ff').multiplyScalar(6)}));b.position.set(Math.cos(i)*600,350,Math.sin(i)*600);s.add(b)}
  this.env?.dispose();this.env=this.pm.fromScene(s,.01,1,6000);return this.env.texture}
 garage(eq){this.limpiar();const e=this.esc=new THREE.Scene();e.background=_c('#3a0d24');e.fog=new THREE.Fog('#3a0d24',9,24);
  const s=new THREE.Scene();s.background=_c('#1d0612');for(const [x,y,z,w,h,c,k] of[[0,7,0,9,2,'#fff',9],[-8,3,2,1,7,'#ffd9e0',6],[8,3,-3,1,7,'#e6ff3a',2.5],[0,3,9,8,1,'#fff',4]]){const b=new THREE.Mesh(new THREE.BoxGeometry(w,.3,h),new THREE.MeshBasicMaterial({color:_c(c).multiplyScalar(k)}));b.position.set(x,y,z);b.lookAt(0,0,0);s.add(b)}
  this.env?.dispose();this.env=this.pm.fromScene(s,.02);e.environment=this.env.texture;
  const l=new THREE.SpotLight('#fff4e8',260,30,.6,.7);l.position.set(3,9,4);l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0004;e.add(l);const l2=new THREE.SpotLight('#ff7aa8',120,30,.8,.9);l2.position.set(-7,4,-5);e.add(l2);
  const p=new THREE.Mesh(new THREE.CircleGeometry(30,60).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#4a1230',roughness:.28,metalness:.4}));p.receiveShadow=true;e.add(p);
  this.g=crearAuto(eq,true,'S');e.add(this.g);this.modo='garage'}
 pintarGarage(t){const c=this.cam,v=c.aspect<1;c.fov=v?50:34;c.updateProjectionMatrix();c.clearViewOffset();const a=t*.22+.7,R=v?10:11.5;c.position.set(Math.sin(a)*R,2.3,Math.cos(a)*R);c.lookAt(0,.45,0);if(!v)c.setViewOffset(innerWidth,innerHeight,-innerWidth*.26,0,innerWidth,innerHeight);else c.setViewOffset(innerWidth,innerHeight,0,innerHeight*.3,innerWidth,innerHeight);this.dibujar()}

 cargar(pista,autos,agua,yo){
  this.cam.clearViewOffset();this.limpiar();this.modo='pista';semilla=pista.def.n.length*977+31;const p=this.pista=pista,T=this.T=TEMAS[pista.def.tema],e=this.esc=new THREE.Scene(),q=this.q;this.agua=agua;
  const ho=_c(T.hor);e.fog=new THREE.FogExp2(ho.clone().lerp(_c(T.noche?'#0d0c18':'#7d868e'),T.noche?.6:agua*.8),.0007+agua*.0016);
  this.ci=cielo(T,agua);e.add(this.ci);e.environment=this.entorno(T,agua);
  const sol=this.sol=new THREE.DirectionalLight(T.luz,T.iS*(1-.72*agua));this.ds=new THREE.Vector3(...T.sol).normalize();sol.castShadow=q>0;sol.shadow.mapSize.setScalar(q>1?2048:1024);const sc=sol.shadow.camera;sc.left=sc.bottom=-42;sc.right=sc.top=42;sc.far=260;sol.shadow.bias=-.0005;sol.shadow.normalBias=.04;e.add(sol,sol.target);
  e.add(new THREE.HemisphereLight(T.noche?'#9fb0e8':T.cen,T.suelo[0],T.iA*.7));
  // distancia a la pista y altura del terreno
  const M=[];for(let i=0;i<p.N;i+=4)M.push([p.x[i],p.z[i],p.y[i]]);
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const m of M){x0=Math.min(x0,m[0]);x1=Math.max(x1,m[0]);z0=Math.min(z0,m[1]);z1=Math.max(z1,m[1])}
  const terr=(x,z)=>{let w=0,h=0,d=1e9;for(const m of M){const r=(x-m[0])**2+(z-m[1])**2+.01,k=1/(r*r);w+=k;h+=k*m[2];if(r<d)d=r}d=Math.sqrt(d);const l=lim((d-60)/260,0,1),on=Math.sin(x*.009+1)*Math.cos(z*.011)+.6*Math.sin(x*.021+z*.017);
   let y=h/w-.9*(1-lim((d-19)/14,0,1))+(d>19?-.1:0)+l*l*T.cerros*(1.1+on*.8);if(T.mar&&z<-60)y=mezcla(y,-14,lim((-60-z)/160,0,1)*lim((d-30)/40,0,1));return[y,d]};
  const PA=320,W=x1-x0+PA*2,H=z1-z0+PA*2,nx=Math.round(W/(q?9:12)),nz=Math.round(H/(q?9:12)),tg=new THREE.PlaneGeometry(W,H,nx,nz).rotateX(-Math.PI/2).translate((x0+x1)/2,0,(z0+z1)/2),tp=tg.attributes.position,uv=tg.attributes.uv,col=new Float32Array(tp.count*3),roca=_c(T.arb==='cactus'?'#b07a4e':'#8b8a86'),ca=_c('#fff'),k=new THREE.Color();
  for(let i=0;i<tp.count;i++){const x=tp.getX(i),z=tp.getZ(i),[y,d]=terr(x,z);tp.setY(i,y);uv.setXY(i,x/9,z/9);k.copy(ca).multiplyScalar(.86+.2*Math.sin(x*.03)*Math.sin(z*.027));if(d>120&&T.cerros>50)k.lerp(roca,lim((d-150)/200,0,.8));k.toArray(col,i*3)}
  tg.setAttribute('color',new THREE.BufferAttribute(col,3));tg.computeVertexNormals();
  const tp1=ruido(T.suelo[0],.16,14000),mP=new THREE.MeshStandardMaterial({map:tp1,roughness:1,vertexColors:true});const te=new THREE.Mesh(tg,mP);te.receiveShadow=true;e.add(te);
  // horizonte
  const far=new THREE.Mesh(new THREE.RingGeometry(400,5000,40).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:T.mar?'#1d5f7d':T.suelo[0],roughness:T.mar?.12:1,metalness:T.mar?.3:0}));far.position.set((x0+x1)/2,T.mar?-6:-9,(z0+z1)/2);e.add(far);
  // cinta entre dos desplazamientos laterales
  const cinta=(a,b,y,mat,uvf,i0=0,i1=p.N,colf)=>{const v=[],u=[],ix=[],cc=[];for(let i=i0;i<=i1;i++){const j=p.w(i),A=typeof a==='function'?a(j):a,B=typeof b==='function'?b(j):b;for(const [o,s] of[[A,0],[B,1]]){const [x,z]=p.pos(j,o);v.push(x,p.y[j]+(Array.isArray(y)?y[s]:y),z);u.push(...(uvf?uvf(i,o,s,x,z):[s,i*p.ds/8]));if(colf)cc.push(...colf(j))}if(i<i1){const n=(i-i0)*2;ix.push(n,n+1,n+2,n+1,n+3,n+2)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));if(colf)g.setAttribute('color',new THREE.Float32BufferAttribute(cc,3));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;e.add(m);return m};
  const S=2,mu=(i,o,s,x,z)=>[x/9,z/9],pasto=new THREE.MeshStandardMaterial({map:tp1,roughness:1,side:S});
  cinta(j=>-p.izq[j]-4,-HW-.1,[-.9,-.05],pasto,mu);cinta(HW+.1,j=>p.der[j]+4,[-.05,-.9],pasto,mu);
  this.mA=new THREE.MeshStandardMaterial({side:S,roughness:.88,map:lienzo(256,512,(g,w,h)=>{g.fillStyle='#4b4c50';g.fillRect(0,0,w,h);const r=g.createLinearGradient(0,0,w,0);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(.3,'rgba(8,8,10,.42)');r.addColorStop(.7,'rgba(8,8,10,.42)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,w,h);for(let i=0;i<26000;i++){g.fillStyle=Math.random()<.5?'rgba(0,0,0,.2)':'rgba(255,255,255,.09)';g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}g.fillStyle='#f3f3ef';g.fillRect(4,0,5,h);g.fillRect(w-9,0,5,h)})});
  // relieve fino y manchas de brillo del asfalto
  const crudo=(s,f)=>{const t=lienzo(s,s,f);t.colorSpace=THREE.NoColorSpace;return t};this.mA.normalMap=crudo(512,(g,w)=>{const d=g.createImageData(w,w);for(let i=0;i<d.data.length;i+=4){d.data[i]=128+(Math.random()-.5)*110;d.data[i+1]=128+(Math.random()-.5)*110;d.data[i+2]=235;d.data[i+3]=255}g.putImageData(d,0,0)});this.mA.normalMap.repeat.set(2,1);this.mA.normalScale.setScalar(.55);
  this.mA.roughnessMap=crudo(256,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);g.filter='blur(9px)';for(let i=0;i<26;i++){g.fillStyle=`rgba(0,60,0,${.25+Math.random()*.4})`;g.beginPath();g.ellipse(Math.random()*w,30+Math.random()*(w-60),12+Math.random()*30,8+Math.random()*18,0,0,7);g.fill()}});
  cinta(-HW,HW,.02,this.mA);
  // marcas de goma en las frenadas
  const vr=p.perfil(auto(.7)),fz=new Float32Array(p.N);for(let i=0;i<p.N;i++)fz[i]=vr[i]>vr[p.w(i+3)]+1.2?1:Math.abs(p.lk[i])>.012?.45:0;const fs=j=>{let s=0;for(let q=-4;q<=4;q++)s+=fz[p.w(j+q)];return s/9};
  const mGo=new THREE.MeshBasicMaterial({color:'#08080a',transparent:true,opacity:.5,vertexColors:true,side:S,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  for(const d of[-.95,-.6,.62,.98]){const m=cinta(j=>p.lin[j]+d-.13,j=>p.lin[j]+d+.13,.03,mGo,null),c=new Float32Array(m.geometry.attributes.position.count*4).fill(1);for(let i=0;i<c.length/4;i++)c[i*4+3]=fs(p.w(i>>1));m.geometry.setAttribute('color',new THREE.BufferAttribute(c,4))}
  // pianitos en las curvas
  const mPi=new THREE.MeshStandardMaterial({side:S,roughness:.6,map:lienzo(8,64,(g)=>{g.fillStyle='#f4f1ea';g.fillRect(0,0,8,64);g.fillStyle=T.noche?'#1b6fe0':'#d6202e';g.fillRect(0,0,8,32)})});
  const act=new Uint8Array(p.N);for(let i=0;i<p.N;i++)if(Math.abs(p.k[i])>.006)for(let j=-5;j<=5;j++)act[p.w(i+j)]=1;
  for(let i=0,a=-1;i<=p.N;i++){if(i<p.N&&act[i]){if(a<0)a=i}else if(a>=0){for(const s of[-1,1])cinta(s<0?-HW-1.15:HW-.02,s<0?-HW+.02:HW+1.15,s<0?[.09,.03]:[.03,.09],mPi,(i,o,s)=>[s,i*p.ds/3],a,Math.min(i,p.N));a=-1}}
  // boxes
  const n1=Math.round(PIT0/p.ds),mB=new THREE.MeshStandardMaterial({color:'#5c5d62',roughness:.9,side:S});cinta(HW+3,HW+11,.0,mB,null,-n1,n1);const bl=new THREE.MeshBasicMaterial({color:'#ecebe4',side:S});cinta(HW+3,HW+3.2,.02,bl,null,-n1+8,n1-8);
  // muros, alambrado y carteles
  const mM=new THREE.MeshStandardMaterial({side:S,roughness:.5,map:lienzo(1024,64,(g)=>{g.fillStyle='#e8e6df';g.fillRect(0,0,1024,64);g.font='800 38px "Saira Condensed",Impact,sans-serif';g.textBaseline='middle';g.textAlign='center';const f=['#3a0d24','#0f6e66','#e8481c','#1656c9'];for(let i=0;i<4;i++){g.fillStyle=f[i];g.fillRect(i*256,0,250,64);g.fillStyle='#fff';g.fillText(AVISOS[(i+semilla%8)%8],i*256+125,34,235)}})});mM.map.wrapT=THREE.ClampToEdgeWrapping;
  for(const s of[-1,1]){const lado=j=>s<0?-p.izq[j]:p.der[j],v=[],u=[],ix=[];for(let i=0;i<=p.N;i++){const j=p.w(i),[x,z]=p.pos(j,lado(j));v.push(x,p.y[j]-.6,z,x,p.y[j]+1,z);const m=i*p.ds/34*(s<0?1:-1);u.push(m,-.6,m,1);if(i<p.N){const n=i*2;ix.push(n,n+1,n+2,n+1,n+3,n+2)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,mM);m.castShadow=m.receiveShadow=true;e.add(m)}
  const inst=(g,m,l,som=true)=>{const M4=new THREE.Matrix4(),o=new THREE.InstancedMesh(g,m,l.length),Q=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);l.forEach((a,i)=>{M4.compose(new THREE.Vector3(a[0],a[1],a[2]),Q.setFromAxisAngle(Y,a[3]||0),new THREE.Vector3(a[4]||1,a[5]||a[4]||1,a[6]||a[4]||1));o.setMatrixAt(i,M4);if(a[7])o.setColorAt(i,a[7])});o.castShadow=som;o.receiveShadow=true;o.frustumCulled=false;e.add(o);return o};
  const post=[];for(let i=0;i<p.N;i+=5)for(const s of[-1,1]){const [x,z]=p.pos(i,s<0?-p.izq[i]-.3:p.der[i]+.3);post.push([x,p.y[i]+1.8,z])}inst(new THREE.CylinderGeometry(.05,.05,3.4,5),new THREE.MeshStandardMaterial({color:'#8d9096',metalness:.6,roughness:.5}),post,false);
  // árboles
  const V=[],esp=q?1500:600;for(let i=0;i<esp*4&&V.length<(T.arb==='cactus'?esp/4:T.ciudad?esp/8:esp);i++){const x=x0-250+rnd()*(W-140),z=z0-250+rnd()*(H-140),[y,d]=terr(x,z);if(d<30||y<-3||d<44&&rnd()<.4)continue;V.push([x,y,z,rnd()*6,.75+rnd()*.8])}
  const mt=new THREE.MeshStandardMaterial({color:T.tronco,roughness:1}),mc=new THREE.MeshStandardMaterial({color:'#fff',roughness:.95,flatShading:true,side:S});V.forEach(a=>{a[5]=a[6]=a[4];a[7]=_c(T.copa).multiplyScalar(.7+rnd()*.8)});
  if(T.arb==='pino'){inst(new THREE.CylinderGeometry(.18,.3,2.4,6).translate(0,1.1,0),mt,V.map(a=>a.slice(0,7)));inst(unir([[2.5,4,3.4],[2,3.6,5.3],[1.4,3.2,7.2]].map(c=>new THREE.ConeGeometry(c[0],c[1],8).translate(0,c[2],0))),mc,V)}
  else if(T.arb==='palma'){inst(new THREE.CylinderGeometry(.14,.26,7,6).translate(0,3.5,0),mt,V.map(a=>a.slice(0,7)));inst(unir([0,1,2,3,4,5,6,7].map(i=>new THREE.ConeGeometry(.42,3.6,4).scale(1,1,.25).rotateZ(-Math.PI/2-.35).translate(1.6,6.6,0).rotateY(i*Math.PI/4))),mc,V)}
  else inst(unir([new THREE.CapsuleGeometry(.3,3,3,8).translate(0,1.6,0),new THREE.CapsuleGeometry(.2,1,3,8).translate(.7,2.4,0),caja(.7,.3,.3,.4,1.9,0)]),mc,V);
  // matas de pasto junto a la pista
  if(q&&!T.ciudad&&T.arb!=='cactus'){const hoja=lienzo(64,64,g=>{g.clearRect(0,0,64,64);for(let i=0;i<26;i++){const x=6+Math.random()*52;g.strokeStyle=`hsl(70,8%,${50+Math.random()*35}%)`;g.lineWidth=2.4;g.beginPath();g.moveTo(x,64);g.quadraticCurveTo(x,34,x+(Math.random()-.5)*22,6+Math.random()*26);g.stroke()}});
   const l=[],n=q>1?11000:4000;for(let i=0;i<n;i++){const j=rnd()*p.N|0,s=rnd()<.5?-1:1,m=(s<0?p.izq[j]:p.der[j])-.5,o=HW+1.7+rnd()*(m-HW-1.7);if(o<HW+1.6||s>0&&(j*p.ds<PIT0+15||j*p.ds>p.L-PIT0-15))continue;const [x,z]=p.pos(j,s*o),k=.35+rnd()*.35;l.push([x,p.y[j]-.05-.85*(o-HW)/(m+4.5-HW),z,rnd()*6,k,k*.6,k,_c(T.suelo[1]).multiplyScalar(1.5+rnd()*.7)])}
   const gm=unir([new THREE.PlaneGeometry(1,1).translate(0,.5,0),new THREE.PlaneGeometry(1,1).rotateY(Math.PI/2).translate(0,.5,0)]);const N=gm.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,0,1,0);inst(gm,new THREE.MeshStandardMaterial({map:hoja,alphaTest:.45,side:S,roughness:1}),l,false)}
  // tribunas con público
  const pub=lienzo(256,128,(g)=>{g.fillStyle='#50525a';g.fillRect(0,0,256,128);for(let y=0;y<16;y++)for(let x=0;x<64;x++)if(Math.random()<.85){g.fillStyle=['#e8481c','#f4f1e6','#1656c9','#ffcf33','#0fb5a6','#e0489b','#2a2b30'][Math.random()*7|0];g.fillRect(x*4+Math.random(),y*8+3,3,5);g.fillStyle='#d8a582';g.fillRect(x*4+.6,y*8+1,2,2)}});
  const gt=caja(26,.4,9,0,4.1,-3.8,.62),gb=unir([caja(26.4,8,.4,0,4,-8),caja(27,.25,9.5,0,9.6,-4,-.08),...[-12,-4,4,12].map(x=>caja(.25,9,.25,x,5,-7.6)),caja(26,1.4,.3,0,.7,0)]),tr=[];
  const pon=(i,s,d)=>{const j=p.w(i),o=s*((s<0?p.izq[j]:p.der[j])+d),[x,z]=p.pos(j,o);tr.push([x,p.y[j]-.3,z,Math.atan2(s*p.tz[j],-s*p.tx[j])])};
  for(let k=-4;k<=4;k++)pon(Math.round(k*28/p.ds),-1,3);let ul=0;for(let i=60;i<p.N-70;i++)if(Math.abs(p.k[i])>.013&&i-ul>70){const s=p.k[i]>0?-1:1;pon(i-6,s,4);pon(i+5,s,4);ul=i}
  inst(gt,new THREE.MeshStandardMaterial({map:pub,roughness:.9,emissive:T.noche?'#fff':'#000',emissiveMap:T.noche?pub:null,emissiveIntensity:.25}),tr);inst(gb,new THREE.MeshStandardMaterial({color:'#dcdad3',roughness:.6,metalness:.2}),tr);
  // edificio de boxes y pórtico de largada
  const rec=(j,o)=>{const [x,z]=p.pos(p.w(j),o);return[x,p.y[p.w(j)],z,Math.atan2(p.tx[p.w(j)],p.tz[p.w(j)])]};
  const ed=[],pu=[];for(let k=-7;k<=7;k++){const a=rec(Math.round(k*13/p.ds),p.der[0]+6);ed.push(a);pu.push(rec(Math.round(k*13/p.ds),p.der[0]+1.2))}
  inst(unir([caja(9,7,13.2,0,3.5,0),caja(11,.3,13.2,1,7.2,0)]),new THREE.MeshStandardMaterial({color:'#e9e7e0',roughness:.5}),ed);inst(unir([caja(.3,2,12.8,.1,5.2,0)]),new THREE.MeshStandardMaterial({color:'#18303c',roughness:.08,metalness:.7}),pu);inst(caja(.3,3,9.5,.15,1.5,0),new THREE.MeshStandardMaterial({color:'#25262b',roughness:.7}),pu.map((a,i)=>[...a,1,1,1,_c(EQUIPOS[i%8].c).lerp(_c('#fff'),.25)]));
  const po=new THREE.Group(),r0=rec(2,0);po.position.set(r0[0],r0[1],r0[2]);po.rotation.y=r0[3];const mo=new THREE.MeshStandardMaterial({color:'#3a0d24',roughness:.5});for(const s of[-1,1])po.add(new THREE.Mesh(caja(.5,8,.5,s*(HW+2.2),4,0),mo));po.add(new THREE.Mesh(caja(HW*2+5,1.3,.7,0,7.6,0),mo));
  const ca2=new THREE.Mesh(new THREE.PlaneGeometry(9,1.1).rotateY(Math.PI),new THREE.MeshBasicMaterial({map:lienzo(512,64,g=>{g.fillStyle='#3a0d24';g.fillRect(0,0,512,64);g.fillStyle='#e6ff3a';g.font='800 46px "Saira Condensed",Impact,sans-serif';g.textAlign='center';g.fillText(p.def.n.toUpperCase(),256,48,490)})}));ca2.position.set(0,7.6,-.37);po.add(ca2);
  this.luces=[];for(let i=0;i<5;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.24,12,8),new THREE.MeshBasicMaterial({color:'#2a0a0a'}));l.position.set(1.6-i*.8,6.55,-.3);po.add(l);this.luces.push(l)}e.add(po);
  // línea de meta y cajones
  const cuad=lienzo(128,16,g=>{for(let x=0;x<16;x++)for(let y=0;y<2;y++){g.fillStyle=(x+y)%2?'#f5f5f2':'#121214';g.fillRect(x*8,y*8,8,8)}});cinta(-HW,HW,.035,new THREE.MeshStandardMaterial({map:cuad,side:S}),(i,o,s)=>[s,i],0,1);
  const caj=[];for(let i=0;i<16;i++){const j=Math.round((p.L-11.4-i*9)/p.ds);const a=rec(j,i%2?2.9:-2.9);a[1]+=.04;caj.push(a)}inst(unir([caja(2.3,.01,.14,0,0,0),caja(.12,.01,1,-1.1,0,-.5),caja(.12,.01,1,1.1,0,-.5)]),new THREE.MeshBasicMaterial({color:'#f1f1ec'}),caj,false);
  // carteles de frenada
  for(const [m,t] of[[150,'150'],[100,'100'],[50,'50']]){const l=[];for(let i=20;i<p.N;i++)if(Math.abs(p.k[i])>.012&&Math.abs(p.k[p.w(i-1)])<=.012&&Math.abs(p.k[p.w(i-Math.round(150/p.ds))])<.004){const j=p.w(i-Math.round(m/p.ds)),s=p.k[i]>0?-1:1,a=rec(j,s*(HW+2.4));l.push(a)}if(l.length)inst(new THREE.PlaneGeometry(1.3,1).rotateY(Math.PI).translate(0,1.3,0),new THREE.MeshStandardMaterial({side:2,map:lienzo(64,48,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,48);g.fillStyle='#121214';g.font='800 34px sans-serif';g.textAlign='center';g.fillText(t,32,36)})}),l)}
  // ciudad y torres de luz
  if(T.ciudad){const vent=lienzo(64,128,g=>{g.fillStyle='#14161f';g.fillRect(0,0,64,128);for(let y=0;y<16;y++)for(let x=0;x<8;x++)if(Math.random()<.5){g.fillStyle=['#ffd98a','#a8c8ff','#ffb3c8'][Math.random()*3|0];g.globalAlpha=.4+Math.random()*.6;g.fillRect(x*8+2,y*8+2,4,5)}});const l=[];for(let i=0;i<900&&l.length<170;i++){const x=x0-240+rnd()*(W-160),z=z0-240+rnd()*(H-160),[y,d]=terr(x,z);if(d<52)continue;l.push([x,y,z,(rnd()*4|0)*Math.PI/2,14+rnd()*16,18+rnd()*rnd()*110,14+rnd()*16])}inst(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),new THREE.MeshStandardMaterial({map:vent,emissiveMap:vent,emissive:'#fff',emissiveIntensity:1.1,roughness:.4}),l,false)}
  if(T.noche){const l=[];for(let i=0;i<p.N;i+=13){const s=(i/13|0)%2?1:-1;l.push([...p.pos(i,s*((s<0?p.izq[i]:p.der[i])+2)),i,s])}const a=l.map(q=>[q[0],p.y[q[2]],q[1],Math.atan2(q[3]*p.tz[q[2]],-q[3]*p.tx[q[2]])]);inst(caja(.2,12,.2,0,6,0),mt,a,false);inst(caja(2.6,.7,.3,0,12,.3,.5),new THREE.MeshBasicMaterial({color:_c('#eaf0ff').multiplyScalar(3)}),a,false);
   const ch=lienzo(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(220,230,255,.5)');r.addColorStop(1,'rgba(220,230,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)});inst(new THREE.PlaneGeometry(26,26).rotateX(-Math.PI/2).translate(0,.06,12),new THREE.MeshBasicMaterial({map:ch,transparent:true,depthWrite:false,blending:2,opacity:.35,polygonOffset:true,polygonOffsetFactor:-4}),a,false)}
  // línea de carrera coloreada (ayuda)
  this.mL=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.55,side:S,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
  this.lineaAyuda=cinta(j=>p.lin[j]-.28,j=>p.lin[j]+.28,.045,this.mL,null,0,p.N,()=>[0,1,0]);this.tL=0;
  // lluvia, humo y marcas
  const nl=q?2600:1100,lp=new Float32Array(nl*6);for(let i=0;i<nl;i++){const x=(Math.random()-.5)*44,y=Math.random()*18,z=(Math.random()-.5)*44;lp.set([x,y,z,x,y+.55,z],i*6)}this.llu=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(lp,3)),new THREE.LineBasicMaterial({color:'#cfdbe8',transparent:true,opacity:.35}));this.llu.frustumCulled=false;e.add(this.llu);
  const np=this.np=q?260:110;this.hp=new Float32Array(np*3).fill(-999);this.hv=Array.from({length:np},()=>({t:0,v:[0,0,0]}));this.hi=0;const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.BufferAttribute(this.hp,3));this.humo=new THREE.Points(hg,new THREE.PointsMaterial({size:3.2,transparent:true,depthWrite:false,opacity:.16,color:'#e6e9ee',map:lienzo(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)})}));this.humo.frustumCulled=false;e.add(this.humo);
  this.au=autos.map((c,i)=>{const o=crearAuto(c.eq||EQUIPOS[c.e],c===yo,c.goma,i);o.rotation.order='YXZ';e.add(o);o.userData.gm=c.goma;return o});
  this.cr=yo.h0;this.cam.position.set(yo.x,yo.y+3,yo.z);this.sac=0;this.r.compile(e,this.cam)}
 colorLinea(yo,ideal,ver){this.lineaAyuda.visible=ver;if(!ver||(this.tL=(this.tL+1)%4))return;const p=this.pista,a=this.lineaAyuda.geometry.attributes.color,n=Math.round(200/p.ds);let v=Math.max(yo.v,12);for(let j=0;j<n;j++){const i=p.w(yo.idx+j),d=v-ideal[i]*.98,r=lim(d/9,0,1),g=lim(1-d/16,0,1);for(const q of[i*2,i*2+1])a.setXYZ(q,r,g*.85,.1);const f=ideal[i];if(f<v)v=Math.max(f,v-.35*p.ds)}a.needsUpdate=true}
 emitir(x,y,z,s=1){const i=this.hi=(this.hi+1)%this.np,h=this.hv[i];h.t=.7;h.v=[(Math.random()-.5)*2,1+Math.random()*1.5,(Math.random()-.5)*2].map(v=>v*s);this.hp.set([x,y,z],i*3)}
 pintar(ca,dt,ver){const p=this.pista,yo=ca.yo,cam=this.cam,ag=ca.agua;
  ca.autos.forEach((c,i)=>{const o=this.au[i],u=o.userData;o.position.set(c.x,c.y+.02,c.z);const pn=Math.atan((p.y[p.w(c.idx+2)]-p.y[p.w(c.idx-2)])/(4*p.ds));o.rotation.set(-pn,c.h0,0);
   u.cu.rotation.x+=((c.fre>.2?.014:c.gas>.5&&c.v<70?-.008:0)-u.cu.rotation.x)*.12;u.cu.rotation.z+=((c.latG||c.vol*2)*.006-u.cu.rotation.z)*.12;u.cu.position.y=c.v>5?Math.sin(ca.t*61+i)*.0035:0;
   for(const r of u.ru){r.q.rotation.x+=c.v*dt/.35;if(r.d)r.p.rotation.y=-c.vol*lim(.32-c.v*.003,.06,.32)}
   if(u.gm!==c.goma){u.gm=c.goma;u.mb.color.set(GOMAS[c.goma].c)}u.luz.material.emissiveIntensity=ag>.3?(Math.sin(ca.t*18)>0?6:.3):c.box?3:.2;
   const sx=Math.sin(c.h0),cz=Math.cos(c.h0);if(ag>.25&&c.v>18&&Math.random()<ag*.75&&(c!==yo||this.vista===0))this.emitir(c.x-sx*2.4,c.y+.35,c.z-cz*2.4,1.2);if(c===yo&&(c.des>.25||c.fre>.95&&c.v>20&&Math.random()<.15))this.emitir(c.x-sx*1.7+cz*.8*(Math.random()<.5?1:-1),c.y+.2,c.z-cz*1.7)});
  for(let i=0;i<this.np;i++){const h=this.hv[i];if(h.t>0){h.t-=dt;for(let k=0;k<3;k++)this.hp[i*3+k]+=h.v[k]*dt;if(h.t<=0)this.hp[i*3+1]=-999}}this.humo.geometry.attributes.position.needsUpdate=true;
  // clima
  if(Math.abs(ag-this.agua)>.12){this.agua=ag;this.ci.material.uniforms.w.value=ag;this.esc.environment=this.entorno(this.T,ag);this.sol.intensity=this.T.iS*(1-.72*ag);const T=this.T;this.esc.fog.color.copy(_c(T.hor).lerp(_c(T.noche?'#0d0c18':'#7d868e'),T.noche?.6:ag*.8));this.esc.fog.density=.0007+ag*.0016}
  this.mA.roughness=mezcla(.88,.13,ag);this.mA.metalness=ag*.25;this.mA.color.setScalar(1-.35*ag);this.llu.visible=ag>.08;this.llu.material.opacity=.4*ag;
  for(let i=0;i<5;i++)this.luces[i].material.color.set(ca.estado==='luces'&&i<ca.luz?'#ff2020':'#2a0a0a');
  // cámara
  const at=this.atras?-1:1,f=[Math.sin(yo.h0),Math.cos(yo.h0)],vi=this.vista;this.sac=Math.max(0,this.sac-dt*2);const te=yo.v*yo.v*.0000022+this.sac*.12+(Math.abs(yo.off)>HW+1&&!yo.box?.03*Math.min(1,yo.v/20):0),R=()=>(Math.random()-.5)*te;
  const cas=vi===2;for(const m of this.au[yo.i].userData.casc)m.visible=!cas;
  let dif=yo.rumbo-this.cr;dif=Math.atan2(Math.sin(dif),Math.cos(dif));this.cr+=dif*Math.min(1,dt*7);const ang=this.cr+(at<0?Math.PI:0),v=cam.aspect<1;
  if(vi===0){const D=5.6+yo.v*.012,a=[Math.sin(ang),Math.cos(ang)];cam.position.set(yo.x-a[0]*D+R(),yo.y+1.95+R(),yo.z-a[1]*D+R());cam.lookAt(yo.x+a[0]*5,yo.y+.85,yo.z+a[1]*5)}
  else{const y=vi===1?1.24:.88,z=vi===1?-.55:.06;cam.position.set(yo.x+f[0]*z+R()*.4,yo.y+y+R()*.4,yo.z+f[1]*z+R()*.4);const gi=yo.h0-yo.vol*(vi===2?.07:.03);cam.lookAt(cam.position.x+Math.sin(gi)*at*10,cam.position.y-(vi===1?.75:.35),cam.position.z+Math.cos(gi)*at*10)}
  cam.fov=(v?78:vi===2?68:58)+yo.v*.13+(yo.usaErs?3:0);cam.updateProjectionMatrix();
  this.ci.position.copy(cam.position);this.ci.material.uniforms.t.value=ca.t*.002;this.llu.position.set(cam.position.x+f[0]*8,cam.position.y-6-(ca.t*22%4),cam.position.z+f[1]*8);
  const sx=Math.round(yo.x+f[0]*18),sz=Math.round(yo.z+f[1]*18);this.sol.target.position.set(sx,yo.y,sz);this.sol.position.set(sx,yo.y,sz).addScaledVector(this.ds,120);
  this.colorLinea(yo,ca.ideal,ver);this.dibujar(vi===2?0:lim((yo.v-25)/70,0,1)*.075)}
}
