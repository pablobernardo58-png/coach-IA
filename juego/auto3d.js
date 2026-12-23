// Modelo original del monoplaza, generado por código en dos niveles de detalle:
// 2 = auto propio y garage, 1 = rivales y equipos con poca potencia.
let geoAuto;const _geos={};
// Superficie entre secciones cerradas: secs[i] = lista de puntos [x,y,z]
function piel(secs,tapas=true){const v=[],ix=[],R=secs[0].length+1;for(const s of secs)for(let j=0;j<R;j++)v.push(...s[j%s.length]);
 for(let i=0;i<secs.length-1;i++)for(let j=0;j<R-1;j++){const a=i*R+j,b=a+R;ix.push(a,b,a+1,a+1,b,b+1)}
 if(tapas)for(const i of[0,secs.length-1]){const s=secs[i],c=v.length/3,m=[0,1,2].map(k=>s.reduce((q,p)=>q+p[k],0)/s.length);v.push(...m);const b=v.length/3;for(const p of s)v.push(...p);for(let j=0;j<s.length;j++){const n=(j+1)%s.length;i?ix.push(c,b+j,b+n):ix.push(c,b+n,b+j)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g}
// Ala con perfil aerodinámico. est: [x, y, z del borde de ataque, cuerda, inclinación, espesor]
function ala(est,n=8){const pf=[];for(let i=0;i<=n;i++){const t=(1-Math.cos(Math.PI*i/n))/2;pf.push([t,1])}for(let i=n-1;i>0;i--){const t=(1-Math.cos(Math.PI*i/n))/2;pf.push([t,-1])}
 return piel(est.map(([x,y,z,c,a,e=.1])=>pf.map(([t,l])=>{const g=e*c*(1.48*Math.sqrt(t)-.63*t-1.76*t*t+1.42*t*t*t-.5*t**4)*2.4,b=-.22*c*t*(1-t),h=l*g/2+b;return[x,y+t*c*Math.sin(a)+h*Math.cos(a),z-t*c*Math.cos(a)+h*Math.sin(a)]})))}
const tubo=(ps,r,n=20,m=8)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ps.map(p=>new THREE.Vector3(...p))),n,r,m);
// Placa delgada a partir de un contorno [z,y], colocada en x
function placa(ct,x,e=.014,incl=0){const s=new THREE.Shape(ct.map(([z,y])=>new THREE.Vector2(z,y)));return new THREE.ExtrudeGeometry(s,{depth:e,bevelEnabled:false,curveSegments:6}).translate(0,0,-e/2).rotateY(-Math.PI/2).applyMatrix4(new THREE.Matrix4().makeShear(0,0,incl,0,0,0)).translate(x,0,0)}
// Brazo de suspensión con sección de gota
function brazo(a,b,an=.05,al=.016){const s=[];for(const p of[a,b])s.push([...Array(8).keys()].map(i=>{const q=i/8*Math.PI*2;return[p[0],p[1]+Math.sin(q)*al,p[2]+Math.cos(q)*an/2]}));return piel(s,false)}

function geometriaAuto(det=2){if(_geos[det])return _geos[det];const D=det>1,L=[-1,1],M=D?44:16,K=D?6:2,C=(s,m=M)=>casco(s,m,K);
 // ---- carrocería pintada
 const pint=[
  // trompa y monocasco: ancha y baja, con lomo marcado
  C([[-.62,0,.5,.3,.3,2.7],[-.3,0,.475,.36,.255,3.1],[.2,0,.465,.365,.235,3.4],[.75,0,.455,.325,.215,3.3],[1.3,0,.43,.255,.17,3],[1.85,0,.385,.195,.125,2.7],[2.35,0,.32,.155,.085,2.5],[2.7,0,.265,.12,.05,2.3],[2.8,0,.25,.08,.03,2]]),
  // tapa de motor que cae hacia la cola
  C([[-2.3,0,.4,.075,.1,2.2],[-1.9,0,.46,.12,.17,2.3],[-1.4,0,.54,.19,.27,2.4],[-.95,0,.6,.25,.34,2.5],[-.6,0,.64,.27,.35,2.6],[-.4,0,.68,.24,.31,2.6]]),
  // toma de aire
  C([[-1.35,0,.77,.05,.08,2],[-1,0,.84,.095,.12,2.3],[-.7,0,.91,.135,.13,2.7],[-.44,0,.945,.15,.115,3]]),
  // pontones con caída hacia atrás y corte por debajo
  ...L.map(s=>C([[-1.9,s*.2,.25,.08,.08,2.4],[-1.5,s*.3,.3,.17,.13,2.6],[-1,s*.42,.37,.25,.175,3],[-.5,s*.51,.43,.29,.18,3.4],[0,s*.55,.47,.29,.165,3.8],[.36,s*.56,.49,.275,.145,4.2],[.5,s*.56,.49,.265,.135,4.4]])),
  // aletas dobles de cola, rasgo propio de este auto
  ...L.map(s=>placa([[-.75,.93],[-1.15,1.02],[-1.95,.98],[-2.02,.72],[-1.6,.6],[-1.1,.74]],s*.075,.012,s*.05)),
  // laterales del alerón trasero, con borde curvo
  ...L.map(s=>placa([[-2.05,.98],[-2.14,1.03],[-2.68,1.03],[-2.72,.98],[-2.7,.72],[-2.56,.58],[-2.5,.3],[-2.28,.3],[-2.2,.55],[-2.08,.72]],s*.5,.016)),
  // laterales del alerón delantero
  ...L.map(s=>placa([[2.98,.1],[2.96,.2],[2.72,.31],[2.42,.33],[2.36,.27],[2.36,.1]],s*.945,.014,s*.18))];
 // ---- segundo color
 const est=(y,z,c,a,ys,zs,e)=>{const r=[];const X=D?[-.94,-.8,-.6,-.4,-.22,-.1,0,.1,.22,.4,.6,.8,.94]:[-.94,-.55,-.18,.18,.55,.94];for(const x of X){const t=Math.abs(x)/.94;r.push([x,y+ys*Math.sin(t*Math.PI),z+zs*(t*t-.3),c*(1-.18*t),a*(.55+.75*Math.sin(t*2.2)),e])}return r};
 const ac=[ala(est(.225,2.62,.17,.42,.035,-.12,.075),D?8:4),ala(est(.268,2.5,.14,.62,.04,-.12,.07),D?8:4),
  ala([-.49,-.35,0,.35,.49].map(x=>[x,.94-.03*Math.cos(x*3),-2.38,.2,.75,.08]),D?10:5),
  ...L.map(s=>C([[.6,s*.665,.735,.075,.035,3.4],[.66,s*.665,.735,.09,.045,3.4],[.74,s*.665,.735,.05,.025,2.4]],D?20:10)),
  ...(D?L.map(s=>placa([[.2,.1],[.75,.1],[.78,.2],[.55,.27],[.25,.2]],s*.82,.012,s*.15)):[]),caja(.05,.035,.2,0,1.085,-.62)];
 // ---- carbono
 const pl=s=>{const q=new THREE.Shape(),P=[[1.15,.16],[.95,.34],[.62,.72],[.2,.79],[-.7,.78],[-1.15,.6],[-1.45,.5],[-2.2,.5]];q.moveTo(-P[0][1],P[0][0]);for(const [z,x] of P)q.lineTo(-x,z);for(const [z,x] of[...P].reverse())q.lineTo(x,z);return new THREE.ExtrudeGeometry(q,{depth:.03,bevelEnabled:D,bevelSize:.012,bevelThickness:.008,bevelSegments:2}).rotateX(Math.PI/2).translate(0,.115,0)};
 const carb=[pl(),ala(est(.135,2.92,.24,.1,.025,-.16,.06),D?8:4),ala(est(.18,2.76,.19,.26,.03,-.14,.07),D?8:4),
  ala([-.49,-.3,0,.3,.49].map(x=>[x,.84-.035*Math.cos(x*3),-2.1,.34,.3,.07]),D?10:5),ala([-.49,0,.49].map(x=>[x,.42,-2.24,.2,.45,.09]),D?8:4),
  piel([[[-.5,.1,-1.75],[.5,.1,-1.75],[.5,.13,-1.75],[-.5,.13,-1.75]],[[-.52,.2,-2.15],[.52,.2,-2.15],[.52,.225,-2.15],[-.52,.225,-2.15]],[[-.52,.33,-2.42],[.52,.33,-2.42],[.52,.35,-2.42],[-.52,.35,-2.42]]].map(s=>s)),
  ...(D?[-.42,-.25,-.09,.09,.25,.42]:[-.4,.4]).map(x=>placa([[-1.75,.08],[-2.42,.12],[-2.42,.34],[-2.15,.21],[-1.75,.12]],x,.01)),
  // soportes tipo cuello de cisne y mando del alerón
  ...L.map(s=>tubo([[s*.1,.42,-2.05],[s*.1,.75,-1.98],[s*.1,.9,-2.06],[s*.1,.85,-2.2]],.016,D?16:6,D?8:5)),caja(.035,.05,.22,0,.92,-2.3),
  // arco de protección
  tubo([[-.31,.8,-.34],[-.33,.95,-.12],[-.31,.995,.12],[-.2,.985,.38],[0,.975,.52],[.2,.985,.38],[.31,.995,.12],[.33,.95,-.12],[.31,.8,-.34]],D?.034:.036,D?48:14,D?12:6),tubo([[0,.975,.52],[0,.86,.62],[0,.67,.8]],.022,D?12:4,D?10:5),
  // espejos y antenas
  ...L.flatMap(s=>[brazo([s*.3,.62,.6],[s*.64,.72,.67],.05,.01),brazo([s*.58,.6,.45],[s*.68,.71,.67],.03,.008)]),caja(.012,.14,.03,0,.74,1.05),
  // cubrefrenos
  ...L.flatMap(s=>[[1.72,.6],[-1.6,.52]].map(([z,x])=>new THREE.CylinderGeometry(.2,.2,.06,D?24:10).rotateZ(Math.PI/2).translate(s*x,.35,z)))];
 for(const s of L){for(const [z,xi,xo,yi] of[[1.72,.2,.63,.5],[-1.6,.17,.57,.5]]){const dz=z>0?-.3:.32;carb.push(brazo([s*xi,yi,z+.16],[s*xo,.47,z]),brazo([s*xi,yi,z+dz],[s*xo,.47,z]),brazo([s*(xi+.02),yi-.22,z+.2],[s*xo,.22,z]),brazo([s*(xi+.02),yi-.22,z+dz],[s*xo,.22,z]),brazo([s*(xi+.02),yi+.03,z-.06],[s*xo,.25,z],.03,.014),brazo([s*xi,yi-.1,z+.12],[s*xo,.36,z+.1],.03,.01))}
  if(D){for(let i=0;i<4;i++)carb.push(placa([[.98-i*.07,.1],[1.02-i*.08,.3-i*.025],[.7-i*.07,.24-i*.02],[.55-i*.06,.1]],s*(.36+i*.09),.01,s*.25));for(let i=0;i<5;i++)carb.push(caja(.2,.008,.035,s*.47,.6-i*.021,-.45-i*.12,.5,0,s*-.12))}}
 // ---- negro mate: tomas de aire, habitáculo y escape
 const neg=[...L.map(s=>casco([[.495,s*.56,.49,.235,.105,4.4],[.508,s*.56,.49,.235,.105,4.4]],D?32:12,1)),casco([[-.445,0,.945,.122,.088,3],[-.432,0,.945,.122,.088,3]],D?28:12,1),
  new THREE.SphereGeometry(1,D?32:14,8,0,Math.PI*2,0,Math.PI/2).scale(.255,.035,.44).translate(0,.692,.07),
  // apoyacabeza
  tubo([[-.24,.74,.3],[-.265,.775,0],[-.22,.815,-.28],[0,.835,-.36],[.22,.815,-.28],[.265,.775,0],[.24,.74,.3]],.048,D?36:10,D?10:5),
  new THREE.CylinderGeometry(.055,.06,.2,D?20:8,1,true).rotateX(Math.PI/2).translate(0,.5,-2.33),new THREE.CircleGeometry(.055,12).rotateY(Math.PI).translate(0,.5,-2.36)];
 // ---- ruedas: goma con perfil, llanta de rayos, disco y anillo de compuesto
 const N=D?56:20,perf=w=>[[.215,-.47],[.24,-.505],[.3,-.51],[.326,-.485],[.342,-.44],[.349,-.37],[.35,-.2],[.35,.2],[.349,.37],[.342,.44],[.326,.485],[.3,.51],[.24,.505],[.215,.47]].map(([r,y])=>new THREE.Vector2(r,y*w));
 const rueda=w=>{const l=[new THREE.LatheGeometry([[.215,-.47],[.2,-.44],[.19,-.2],[.19,.2],[.2,.44],[.215,.47]].map(([r,y])=>new THREE.Vector2(r,y*w)),N).rotateZ(Math.PI/2)];
  for(const s of L){const n=D?10:5;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,p=(r,q,x)=>[s*x,Math.cos(a+q)*r,Math.sin(a+q)*r];l.push(piel([[p(.045,-.25,w*.42),p(.045,.25,w*.42),p(.045,.25,w*.36),p(.045,-.25,w*.36)],[p(.13,.02,w*.4),p(.13,.2,w*.4),p(.13,.2,w*.34),p(.13,.02,w*.34)],[p(.205,.14,w*.46),p(.205,.27,w*.46),p(.205,.27,w*.38),p(.205,.14,w*.38)]],false))}
   l.push(new THREE.CylinderGeometry(.05,.055,w*.1,D?18:8).rotateZ(Math.PI/2).translate(s*w*.42,0,0),new THREE.CylinderGeometry(.024,.024,.03,6).rotateZ(Math.PI/2).translate(s*w*.5,0,0))}
  l.push(new THREE.CylinderGeometry(.165,.165,.03,D?32:10).rotateZ(Math.PI/2));
  const an=s=>new THREE.TorusGeometry(.283,.0075,D?6:4,N,Math.PI*.8);return[new THREE.LatheGeometry(perf(w),N).rotateZ(Math.PI/2),unir(l),unir([an().rotateY(Math.PI/2),an().rotateZ(Math.PI).rotateY(Math.PI/2)])]};
 // ---- piloto
 const casq=unir([new THREE.SphereGeometry(.148,D?36:14,D?26:10).scale(.94,1.02,1.14).translate(0,.835,-.02),C([[-.2,0,.86,.035,.03,2],[-.1,0,.965,.055,.03,2.4],[.04,0,.985,.03,.012,2.2]],D?16:8)]),
  vis=new THREE.SphereGeometry(.1505,D?30:14,10,Math.PI*.1,Math.PI*.8,1.22,.46).scale(.94,1.02,1.14).translate(0,.835,-.02);
 const hom=[C([[-.24,0,.68,.13,.06,2.4],[-.1,0,.7,.21,.065,2.6],[.05,0,.67,.2,.06,2.4],[.16,0,.63,.12,.05,2.2]],D?24:10)];
 const esp=unir(L.map(s=>caja(.145,.06,.004,s*.665,.737,.597)));
 const g=_geos[det]={pint:uvLados(unir(pint)),ac:unir(ac),carb:unir(carb),neg:unir(neg),hom:unir(hom),esp,rd:rueda(.34),rt:rueda(.42),casq,vis,luz:unir([caja(.09,.13,.025,0,.31,-2.45),...L.map(s=>caja(.012,.2,.02,s*.5,.86,-2.725))])};
 geoAuto=geoAuto||{};return g}

function crearAuto(eq,yo,goma='M',nro=0,det=2){const g=geometriaAuto(det),o=new THREE.Group(),cu=new THREE.Group(),A=geoAuto;o.add(cu);
 const E=p=>new THREE.MeshStandardMaterial({side:2,...p}),des=yo?m=>m:desvanece,comp=(k,p)=>yo?E(p):A[k]||(A[k]=desvanece(E(p)));
 const P=p=>des(yo?new THREE.MeshPhysicalMaterial({roughness:.34,metalness:.2,clearcoat:1,clearcoatRoughness:.05,side:2,...p}):E({roughness:.24,metalness:.25,...p}));
 const mk=(ge,m,p=cu,som=true)=>{const x=new THREE.Mesh(ge,m);x.castShadow=som;x.receiveShadow=yo;p.add(x);return x};
 mk(g.pint,P({color:'#fff',map:decoracion(eq,nro)}));mk(g.ac,P({color:eq.a}));mk(g.carb,comp('mc',{color:'#1b1c20',roughness:.36,metalness:.45,map:null}));mk(g.neg,comp('mn',{color:'#060607',roughness:.92}),cu,false);
 mk(g.esp,comp('me',{color:'#dfe8ee',roughness:.04,metalness:1}),cu,false);
 const cs=[mk(g.casq,P({color:nro%2?eq.a:'#ffffff'})),mk(g.vis,des(E({color:'#1a0f26',roughness:.04,metalness:.9}))),mk(g.hom,des(E({color:_c(eq.c).lerp(_c('#1a1a1f'),.45),roughness:.85})))];
 // volante, brazos y guantes: solo en el auto propio
 let vo=null;if(yo){vo=new THREE.Group();vo.position.set(0,.735,.5);vo.rotation.x=.3;
  mk(unir([C3(.19,.1),...[-1,1].map(s=>tubo([[s*.09,.055,0],[s*.13,.045,-.005],[s*.14,0,-.012],[s*.125,-.055,-.005],[s*.085,-.055,0]],.017,16,10)),new THREE.CylinderGeometry(.022,.03,.16,14).rotateX(Math.PI/2).translate(0,0,.09)]),E({color:'#1d1e23',roughness:.5}),vo);
  mk(unir([-1,1].flatMap(s=>[new THREE.SphereGeometry(.034,16,12).scale(.8,1.15,1).translate(s*.136,0,-.014),tubo([[s*.138,-.005,-.02],[s*.15,-.03,-.07]],.03,6,10)])),E({color:eq.a,roughness:.9}),vo);
  mk(unir([-1,1].map(s=>tubo([[s*.148,-.028,-.06],[s*.185,-.1,-.17],[s*.22,-.2,-.3]],.03,12,10))),E({color:_c(eq.c).lerp(_c('#121216'),.6),roughness:.95}),vo);
  const pa=new THREE.Mesh(new THREE.PlaneGeometry(.098,.056).rotateY(Math.PI).translate(0,.016,-.0135),new THREE.MeshBasicMaterial({map:lienzo(256,144,x=>{x.fillStyle='#07130f';x.fillRect(0,0,256,144);x.fillStyle='#e6ff3a';x.fillRect(14,12,228,12);x.font='800 84px sans-serif';x.textAlign='center';x.fillStyle='#fff';x.fillText('V',128,112);x.font='700 26px sans-serif';x.fillStyle='#7df0c0';x.fillText('ERS',48,74);x.fillText('100',48,108);x.fillStyle='#ff8fa8';x.fillText('GOMA',208,74);x.fillText('OK',208,108)})}));vo.add(pa);
  for(const [x,y,c] of[[-.075,.03,'#5fe08a'],[-.075,0,'#ff4d5e'],[-.06,-.034,'#e6ff3a'],[-.022,-.036,'#fff'],[.022,-.036,'#ff9d2e'],[.06,-.034,'#4d9bff'],[.075,0,'#e0489b'],[.075,.03,'#5fd4ff']]){const b=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.012,12).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:c}));b.position.set(x,y,-.016);vo.add(b)}
  cu.add(vo)}
 const luz=mk(g.luz,E({color:'#400',emissive:'#ff1a1a',emissiveIntensity:.2}));
 const mg=comp('mg',{color:'#1a1a1c',roughness:.82}),ml=comp('ml',{color:'#3b3d44',roughness:.28,metalness:.85}),mb=new THREE.MeshBasicMaterial({color:GOMAS[goma].c}),ru=[];
 for(const [x,z,d] of[[-.79,1.72,1],[.79,1.72,1],[-.765,-1.6,0],[.765,-1.6,0]]){const p=new THREE.Group(),q=new THREE.Group();p.position.set(x,.35,z);p.add(q);o.add(p);const R=d?g.rd:g.rt,w=d?.34:.42;mk(R[0],mg,q);mk(R[1],ml,q);const b=new THREE.Mesh(R[2],mb);b.position.x=Math.sign(x)*w*.511;q.add(b);ru.push({p,q,d})}
 const so=new THREE.Mesh(A.gs||(A.gs=new THREE.PlaneGeometry(2.7,6.4).rotateX(-Math.PI/2)),A.ms||(A.ms=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,map:lienzo(64,128,c=>{c.clearRect(0,0,64,128);c.filter='blur(7px)';c.fillStyle='rgba(0,0,0,.75)';c.fillRect(12,14,40,100)})})));so.position.y=.03;o.add(so);
 o.userData={cu,ru,luz,mb,vo,casc:cs};return o}
// cuerpo del volante: rectángulo redondeado con bisel
function C3(w,h){const s=new THREE.Shape(),r=.028,a=w/2,b=h/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2}).translate(0,0,-.009)}

// Versión lejana: junta los vértices cercanos y une todo el auto en una sola malla con color por vértice
function reducir(g,c){if(g.index)g=g.toNonIndexed();const P=g.attributes.position,N=g.attributes.normal,m=new Map(),cl=[];
 for(let i=0;i<P.count;i++){const k=[P.getX(i),P.getY(i),P.getZ(i)].map((v,j)=>Math.round(v/(j===2?c*1.7:c))).join();let q=m.get(k);if(!q)m.set(k,q={k,x:0,y:0,z:0,n:0});q.x+=P.getX(i);q.y+=P.getY(i);q.z+=P.getZ(i);q.n++;cl.push(q)}
 const p=[],n=[],vis=new Set(),a=new THREE.Vector3(),b=new THREE.Vector3(),d=new THREE.Vector3(),nn=new THREE.Vector3();
 for(let i=0;i<cl.length;i+=3){const t=[cl[i],cl[i+1],cl[i+2]];if(t[0]===t[1]||t[1]===t[2]||t[0]===t[2])continue;const k=t.map(q=>q.k).sort().join('|');if(vis.has(k))continue;vis.add(k);const [A,B,C]=t.map((q,j)=>[a,b,d][j].set(q.x/q.n,q.y/q.n,q.z/q.n));nn.copy(B).sub(A).cross(C.clone().sub(A));if(nn.lengthSq()<1e-9)continue;nn.normalize();
  for(const [j,V] of[A,B,C].entries()){p.push(V.x,V.y,V.z);const u=new THREE.Vector3(N.getX(i+j),N.getY(i+j),N.getZ(i+j));u.lerp(nn,.35).normalize();n.push(u.x,u.y,u.z)}}
 return{p,n}}
function autoLejano(eq,nro,goma){const g=geometriaAuto(1);if(!g.lejos){const r=(k,geo,c)=>({k,...reducir(geo,c)}),ru=(d,x,z)=>[0,1].map(j=>r(j?'#3b3d44':'#1a1a1c',(d?g.rd:g.rt)[j].clone().translate(x,.35,z),j?.17:.13));
  _lejos=[r('c',g.pint,.11),r('a',g.ac,.13),r('#1b1c20',g.carb,.15),r('#060607',g.neg,.16),r('h',g.casq,.09),r('#1a0f26',g.vis,.1),r('#ff1a1a',g.luz,.03),...ru(1,-.79,1.72),...ru(1,.79,1.72),...ru(0,-.765,-1.6),...ru(0,.765,-1.6)];g.lejos=new THREE.BufferGeometry();g.lejos.setAttribute('position',new THREE.Float32BufferAttribute(_lejos.flatMap(x=>x.p),3));g.lejos.setAttribute('normal',new THREE.Float32BufferAttribute(_lejos.flatMap(x=>x.n),3))}
 const o=new THREE.BufferGeometry();o.setAttribute('position',g.lejos.attributes.position.clone());o.setAttribute('normal',g.lejos.attributes.normal.clone());const co=[],q=new THREE.Color();for(const x of _lejos){q.set(x.k==='c'?eq.c:x.k==='a'?eq.a:x.k==='h'?(nro%2?eq.a:'#ffffff'):x.k);for(let i=0;i<x.p.length;i+=3)co.push(q.r,q.g,q.b)}o.setAttribute('color',new THREE.Float32BufferAttribute(co,3));
 const m=new THREE.Mesh(o,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.25,side:2}));m.castShadow=true;return m}
let _lejos;
