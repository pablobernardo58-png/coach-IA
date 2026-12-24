// Pista, línea de carrera, perfiles de velocidad, física del jugador e IA. Sin dependencias gráficas.
const HW=6.5, G=9.81, PIT0=170, PITOFF=HW+8, PITPASO=HW+3.9, boxDe=e=>(e<4?e+1:e-7)*13; // lugar de cada equipo, frente a su garage
const lim=(v,a,b)=>v<a?a:v>b?b:v, mezcla=(a,b,t)=>a+(b-a)*t;

class Pista{
 constructor(def){
  this.def=def; const E=1.25,P=def.pts.map(p=>[p[0]*E,p[1]*E,p[2]]),n=P.length,fino=[];
  for(let i=0;i<n;i++){const a=P[(i+n-1)%n],b=P[i],c=P[(i+1)%n],d=P[(i+2)%n];
   for(let j=0;j<60;j++){const t=j/60,q=[];for(let k=0;k<3;k++)q.push(.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t));fino.push(q)}}
  const ac=[0];for(let i=0;i<fino.length;i++){const a=fino[i],b=fino[(i+1)%fino.length];ac.push(ac[i]+Math.hypot(b[0]-a[0],b[1]-a[1]))}
  this.L=ac[fino.length]; const N=this.N=Math.round(this.L/3), ds=this.ds=this.L/N, F=()=>new Float32Array(N);
  for(const k of['x','z','y','tx','tz','k','lin','izq','der'])this[k]=F();
  for(let i=0,j=0;i<N;i++){const s=i*ds;while(ac[j+1]<s)j++;const t=(s-ac[j])/(ac[j+1]-ac[j]),a=fino[j],b=fino[(j+1)%fino.length];
   this.x[i]=mezcla(a[0],b[0],t);this.z[i]=mezcla(a[1],b[1],t);this.y[i]=mezcla(a[2],b[2],t)}
  for(let i=0;i<N;i++){const a=this.w(i-1),b=this.w(i+1),dx=this.x[b]-this.x[a],dz=this.z[b]-this.z[a],l=Math.hypot(dx,dz);this.tx[i]=dx/l;this.tz[i]=dz/l}
  this.k.set(this.curva(this.x,this.z));
  // Muros: se acercan en el lado interno de las curvas cerradas para que no se crucen
  for(const [arr,sg] of[[this.izq,-1],[this.der,1]]){const t=F();
   for(let i=0;i<N;i++){let m=HW+13;for(let j=-8;j<=8;j++){const k=this.k[this.w(i+j)]*sg;if(k>0)m=Math.min(m,.72/k)}t[i]=Math.max(HW+2.5,m)}
   for(let i=0;i<N;i++){let s=0;for(let j=-6;j<=6;j++)s+=t[this.w(i+j)];arr[i]=s/13}}
  this.linea();
 }
 w(i){return((i%this.N)+this.N)%this.N}
 // curvatura con signo: positiva = curva a la derecha
 curva(X,Z){const N=this.N,o=new Float32Array(N),r=new Float32Array(N);for(let i=0;i<N;i++){const a=this.w(i-2),b=this.w(i+2),x1=X[i]-X[a],z1=Z[i]-Z[a],x2=X[b]-X[i],z2=Z[b]-Z[i];
   const l1=Math.hypot(x1,z1),l2=Math.hypot(x2,z2);o[i]=2*Math.asin(lim((x1*z2-z1*x2)/(l1*l2),-1,1))/(l1+l2)}
  for(let i=0;i<N;i++)r[i]=(o[this.w(i-1)]+2*o[i]+o[this.w(i+1)])/4;return r}
 pos(i,o){return[this.x[i]-this.tz[i]*o,this.z[i]+this.tx[i]*o]}
 linea(){ // mínima curvatura por relajación en varias escalas
  const N=this.N,o=this.lin,M=HW-1.4,X=new Float32Array(N),Z=new Float32Array(N);
  const act=i=>{X[i]=this.x[i]-this.tz[i]*o[i];Z[i]=this.z[i]+this.tx[i]*o[i]};for(let i=0;i<N;i++)act(i);
  for(const m of[16,10,6,3,2,1])for(let it=0;it<140;it++)for(let i=0;i<N;i++){
   const a=this.w(i-2*m),b=this.w(i-m),c=this.w(i+m),d=this.w(i+2*m),gx=X[a]-4*X[b]+6*X[i]-4*X[c]+X[d],gz=Z[a]-4*Z[b]+6*Z[i]-4*Z[c]+Z[d];
   o[i]=lim(o[i]-.12*(-this.tz[i]*gx+this.tx[i]*gz),-M,M);act(i)}
  this.lk=this.curva(X,Z);this.lx=X;this.lz=Z;
 }
 // Velocidad máxima posible en cada punto para un auto dado
 perfil(a){const N=this.N,v=new Float32Array(N),ds=this.ds;
  for(let i=0;i<N;i++){const k=Math.abs(this.lk[i]),d=k-a.df;v[i]=d>1e-4?Math.min(100,Math.sqrt(a.mu*G/d)):100}
  for(let p=0;p<2;p++){
   for(let i=N-1;i>=0;i--){const u=v[this.w(i+1)],A=a.mu*G+a.df*u*u,l=u*u*Math.abs(this.lk[i]),fr=Math.sqrt(Math.max(.04,1-(l/A)**2))*A*.88+a.dr*u*u;v[i]=Math.min(v[i],Math.sqrt(u*u+2*fr*ds))}
   for(let i=0;i<N;i++){const u=v[this.w(i-1)],A=a.mu*G+a.df*u*u,l=u*u*Math.abs(this.lk[i]),tr=Math.sqrt(Math.max(.02,1-(l/A)**2))*A*.62,ac=Math.min(tr,a.pw/Math.max(u,8))-a.dr*u*u;v[i]=Math.min(v[i],Math.sqrt(Math.max(9,u*u+2*ac*ds)))}}
  return v}
 tiempo(v){let t=0;for(let i=0;i<this.N;i++)t+=this.ds/v[i];return t}
 muestra(arr,s){const f=s/this.ds,i=Math.floor(f),t=f-i;return mezcla(arr[this.w(i)],arr[this.w(i+1)],t)}
}
function auto(nivel,m={}){return{pw:750*(1+.06*(nivel-.6)+.012*(m.motor||0)),dr:.0011,mu:1.68*(1+.035*(nivel-.6)+.008*(m.chasis||0)),df:.0034*(1+.12*(nivel-.6)+.025*(m.aero||0)),box:2.9-.18*(m.boxes||0)}}
function agarre(goma,uso,agua){const g=GOMAS[goma].g,mojado=goma==='W'?.84:.62;return mezcla(g,mojado,agua)*(1-.045*uso-Math.max(0,uso-.75)*.3)}
// vueltas que dura cada goma antes de caerse: en carreras cortas llegan todas, en las largas hay que parar
const vidaGoma=(goma,V)=>GOMAS[goma].v*(4+.25*V);
// goma más blanda que llega al final con lo que falta
const gomaPara=(q,V)=>q<=vidaGoma('S',V)*.95?'S':q<=vidaGoma('M',V)*.95?'M':'H';

class Carrera{
 // parrilla: [{n,e,h,nivel,mej,yo}] en orden de largada. modo: 'carrera' | 'clasi' | 'libre'
 constructor(pista,parrilla,o){
  this.p=pista;this.o=o;this.t=0;this.estado=o.modo==='carrera'?'luces':'pista';this.luz=0;this.tl=0;this.agua=o.agua||0;this.meta=o.metaAgua??this.agua;this.cambio=o.vueltaClima||0;this.fin=null;this.ev=[];
  this.azar=1+Math.random()*1.6;
  this.autos=parrilla.map((d,i)=>{const c={...d,...auto(d.nivel,d.mej),i,vueltas:-1,v:0,off:i%2?2.9:-2.9,s:pista.L-14-i*9,uso:0,dano:0,goma:d.goma||(this.agua>.4?'W':'SMSMH'[(i*7+Math.floor(Math.random()*5))%5]),ers:1,pide:false,box:0,paradas:0,tv:0,mejor:0,ultima:0,gas:0,fre:0,vol:0,beta:0,giro:0,des:0,ruta:0};
   if(o.modo!=='carrera'){c.s=pista.L-330;c.off=pista.muestra(pista.lin,c.s);c.v=55}
   this.ubicar(c);if(!c.yo){c.reac=.15+Math.random()*.3;this.perfilar(c)}return c});
  this.yo=this.autos.find(c=>c.yo);this.orden=[...this.autos];
  this.ideal=this.p.perfil({...this.yo,mu:this.yo.mu*agarre(this.yo.goma,0,this.agua)});
 }
 perfilar(c){const g=agarre(c.goma,c.uso,this.agua),r=this.o.ritmo*(.94+.06*c.h)*(1-.04*c.dano)*(1+(Math.random()-.5)*.008);c.vp=this.p.perfil({pw:c.pw*(.75+.25*r),dr:c.dr,mu:c.mu*g*r*r,df:c.df*g*r*r})}
 ubicar(c){const p=this.p,i=c.idx=p.w(Math.floor(c.s/p.ds));const f=c.s-i*p.ds;c.x=p.x[i]+p.tx[i]*f-p.tz[i]*c.off;c.z=p.z[i]+p.tz[i]*f+p.tx[i]*c.off;c.h0=c.rumbo=Math.atan2(p.tx[i],p.tz[i]);c.y=p.muestra(p.y,c.s)}
 avance(c){return c.vueltas*this.p.L+c.s}
 vuelta(c){ // cruza la meta
  c.vueltas++;if(c.vueltas>0){c.ultima=c.tv;if(!c.invalida&&(!c.mejor||c.tv<c.mejor)){c.mejor=c.tv;if(c.yo)this.ev.push('mejor')}if(c.yo)this.ev.push('vuelta')}
  c.vInval=c.invalida;c.tv=0;c.invalida=false;
  if(this.o.modo==='carrera'){
   if(c.yo&&c.vueltas>0)this.ideal=this.p.perfil({...c,mu:c.mu*agarre(c.goma,c.uso,this.agua)});
   if(c.yo&&this.cambio&&c.vueltas===this.cambio-1)this.ev.push(this.meta>.4?'vienelluvia':'vieneseco');
   if(c.yo&&this.cambio&&c.vueltas===this.cambio){this.agua0=this.meta;this.ev.push(this.meta>.4?'lluvia':'seca')}
   if(c.vueltas>=this.o.vueltas&&!c.tf){c.tf=this.t;if(c.yo)this.terminar()}
   if(!c.yo){this.perfilar(c);const q=this.o.vueltas-c.vueltas,a=this.agua0??this.agua;
    if(q>=1&&(c.uso>.72&&q>=3&&this.o.vueltas>=10&&q/vidaGoma(c.goma,this.o.vueltas)+c.uso>1.12||(a>.5&&c.goma!=='W')||(a<.2&&c.goma==='W')))c.pide=true}}
  else if(c.yo&&this.o.modo==='clasi'&&c.vueltas>=this.o.vueltas)this.terminar();
 }
 // foto del estado para poder retroceder unos segundos
 foto(){const f={t:this.t,agua:this.agua,agua0:this.agua0,autos:this.autos.map(c=>({...c}))};this.fotos=(this.fotos||[]).filter(x=>x.t<f.t);this.fotos.push(f);if(this.fotos.length>40)this.fotos.shift()}
 retroceder(s=5){const f=this.fotos;if(!f||!f.length||this.fin||this.estado!=='pista')return false;let i=f.length-1;while(i>0&&this.t-f[i].t<s)i--;const q=f[i];this.t=q.t;this.agua=q.agua;this.agua0=q.agua0;this.autos.forEach((c,j)=>{for(const k in c)if(!(k in q.autos[j]))delete c[k];Object.assign(c,q.autos[j])});this.fotos=f.slice(0,i+1);this.ideal=this.p.perfil({...this.yo,mu:this.yo.mu*agarre(this.yo.goma,0,this.agua)});this.ordenar();return true}
 // orden final: tiempo real o estimado, más penalizaciones
 clasificar(){for(const c of this.autos)c.total=(c.tf||this.t+Math.max(0,this.o.vueltas*this.p.L-this.avance(c))/60)+(c.penal||0);this.orden.sort((a,b)=>a.total-b.total);this.fin=[...this.orden]}
 terminar(){if(this.fin)return;this.estado='fin';this.ordenar();this.fin=this.orden.map(c=>c)}
 ordenar(){this.orden.sort((a,b)=>(a.tf||b.tf)?((a.tf||1e9)-(b.tf||1e9)):this.avance(b)-this.avance(a))}
 desgaste(c,dt,carga){const vida=vidaGoma(c.goma,Math.min(this.o.vueltas,20))*this.p.L*(c.goma==='W'&&this.agua<.3?.4:1);c.uso=Math.min(1.3,c.uso+c.v*dt/vida*(.68+.8*carga))}
 enBox(c,dt){ // recorrido automático de boxes. c.box: 1 entra, 2 parado, 3 sale
  const L=this.p.L,d=c.s>L/2?c.s-L:c.s,D=d-boxDe(c.e);
  if(c.box===1){c.v+=lim(22-c.v,-42*dt,12*dt);if(D<0)c.v=Math.min(c.v,Math.sqrt(2*20*Math.max(.02,-D)));if(D>-.3){c.box=2;c.v=0;c.tb=c.box0;c.sig=this.agua>.4||this.agua0>.4?'W':gomaPara(this.o.vueltas-c.vueltas,this.o.vueltas)}}
  else if(c.box===2){c.v=0;c.tb-=dt;if(c.tb<=0){c.box=3;c.goma=c.prox||c.sig;c.uso=0;c.dano=0;c.paradas++;if(c.yo){this.ev.push('listo');this.ideal=this.p.perfil({...c,mu:c.mu*agarre(c.goma,0,this.agua)})}else this.perfilar(c)}}
  else{c.v+=lim(22-c.v,-30*dt,11*dt);if(d>PIT0-25){c.box=0;c.pide=false}}
  const meta=c.box===3&&d>PIT0-60?HW-2:c.box===3?(D<3?PITOFF:PITPASO):D>-26?PITOFF:PITPASO;c.off+=lim(meta-c.off,-7*dt,7*dt);c.s+=c.v*dt;if(c.s>=L){c.s-=L;this.vuelta(c)}this.ubicar(c);c.gas=.3;c.fre=0;c.vol=0;
 }
 entraBox(c){if(c.pide&&!c.box&&this.o.modo==='carrera'&&c.vueltas>=0&&c.vueltas<this.o.vueltas-0&&c.s>this.p.L-PIT0&&c.s<this.p.L-90){c.box=1;c.box0=(c.yo?auto(0,c.mej).box:2.9)+Math.random()*.5+c.dano*3}}
 paso(dt,ctl){
  this.t+=dt;
  if(this.agua0!=null)this.agua+=lim(this.agua0-this.agua,-.02*dt,.02*dt);
  if(this.estado==='luces'){this.tl+=dt;this.luz=Math.min(5,Math.floor(this.tl/.9));if(this.tl>4.5+this.azar){this.estado='pista';this.luz=-1;this.t=0;this.ev.push('largada')}this.yo.gas=ctl.gas;return}
  this.jugador(this.yo,dt,ctl);
  for(const c of this.autos)if(!c.yo)this.ia(c,dt);
  this.choques();if(!this.fin)this.ordenar();
 }
 rebufo(c){let r=0;for(const a of this.autos)if(a!==c&&!a.box){let d=a.s-c.s;if(d<-this.p.L/2)d+=this.p.L;if(d>3&&d<38&&Math.abs(a.off-c.off)<1.8)r=Math.max(r,1-d/38)}return r}
 jugador(c,dt,k){
  const p=this.p;c.tv+=dt;this.entraBox(c);if(c.box)return this.enBox(c,dt);
  if(this.fin)k={gas:.25,fre:c.v>40?.4:0,vol:lim(this.guia(c),-1,1),ers:false};
  const i=c.idx,fuera=Math.abs(c.off)>HW+1.1&&!(c.off>HW+3&&c.off<HW+11&&(c.s<PIT0||c.s>p.L-PIT0));
  c.reb=this.rebufo(c);const kk=p.lk[i],g=agarre(c.goma,c.uso,this.agua)*(fuera?.5:1)*(Math.abs(kk)>.006?1-.04*c.reb:1),A=c.mu*G*g+c.df*(1-.3*c.dano)*g*c.v*c.v;
  let gas=k.gas,fre=k.fre;const va=p.muestra(this.ideal,(c.s+c.v*.12)%p.L);
  // freno asistido: frena solo antes de la curva. Adentro y a la salida respeta el pie: dosifica el gas pero nunca lo corta
  if(this.o.ayudaFreno){const vb=p.muestra(this.ideal,(c.s+c.v*.45)%p.L),entra=vb<va*.985,w=lim(this.agua,0,1),lim0=va*(entra?.96-.01*w:.98-.02*w),ma=va*(.05+.01*w);
   if(c.v>lim0){const e=c.v-lim0;if(entra||e>ma){gas=0;fre=Math.max(fre,lim(e/4,0,1))}else gas*=mezcla(1,.45,lim(e/ma,0,1))}}
  c.gas=gas;c.fre=fre;
  c.usaErs=k.ers&&c.ers>0&&gas>.5;if(c.usaErs)c.ers=Math.max(0,c.ers-dt/14);else c.ers=Math.min(1,c.ers+dt*(fre>.2&&c.v>15?.09:.012));
  let mot=gas*Math.min(c.pw*(1-.08*c.dano)*(c.usaErs?1.18:1)/Math.max(c.v,9),A);const trac=A*.62;let patina=0;
  if(mot>trac){if(this.o.tc)mot=trac;else{patina=(mot-trac)/A;mot=trac*.93}}
  const fr=fre*A*.95,lon=mot-fr,uso=Math.min(.97,Math.abs(lon)/A),latMax=A*Math.sqrt(1-uso*uso*(this.o.abs?.55:.95));
  // dirección: el volante pide una curva; la trompa gira primero, las gomas toman ángulo y recién ahí cambia la trayectoria
  let vol=k.vol;const ay=this.o.ayudaDir;
  // ayuda de dirección: en recta endereza el auto con la pista y en curva no deja pedir más de lo que dan las gomas
  if(ay&&!fuera&&c.v>12&&Math.abs(vol)<.06&&Math.abs(kk)<.005){const j=p.w(i+Math.round(c.v*.15/p.ds)),e=c.rumbo-Math.atan2(p.tx[j],p.tz[j]);vol=lim(Math.atan2(Math.sin(e),Math.cos(e))*2.4,-.3,.3)}
  const vb=Math.max(Math.abs(c.v),.1),quiere=vol*Math.min(vb/8.5,(ay?.98:1.06)*A/Math.max(vb,6))*vb,obj=lim(quiere,-latMax,latMax),exceso=Math.max(0,Math.abs(quiere)-latMax)/A;
  const SM=.07,cg=A/SM,len=lim((vb-4)/6,0,1),der=(c.rumbo-c.h0)||0;let gr=obj/vb+(obj/cg-der)*(patina>.05?3:8);if(patina>.05)gr+=Math.sign(quiere)*patina*1.3;
  c.r=(c.r||0)+(gr-(c.r||0))*Math.min(1,dt*15);const lat=mezcla(obj,lim(cg*der,-latMax,latMax),len);
  c.des=lim(exceso*2.5+patina*2+Math.max(0,Math.abs(der)/SM-1)*1.2+(fuera?.4:0),0,1);
  const pend=(p.y[p.w(i+2)]-p.y[p.w(i-2)])/(4*p.ds);
  c.v+=(lon-c.dr*(1-.32*c.reb)*c.v*c.v-(gas<.05?1.2:0)-exceso*4-(fuera?c.v*.16:0)-G*pend)*dt;
  if(c.v<.4&&fre>.3){c.v=Math.max(-6,c.v-8*dt)}else if(c.v<0&&fre<.1)c.v=Math.min(0,c.v+10*dt);if(gas<.02&&fre<.02&&Math.abs(c.v)<.3)c.v=0;
  const sg0=c.v<0?-1:1;c.rumbo-=lat/Math.max(vb,2)*sg0*dt;c.h0=mezcla(c.rumbo,c.h0-c.r*sg0*dt,len);{const e=c.rumbo-c.h0,q=.32;if(Math.abs(e)>q)c.h0=c.rumbo-Math.sign(e)*q}
  c.vol+=(k.vol-c.vol)*Math.min(1,dt*14);c.latG=lat/G;c.lonG=lon/G;
  c.x+=Math.sin(c.rumbo)*c.v*dt;c.z+=Math.cos(c.rumbo)*c.v*dt;this.desgaste(c,dt,Math.abs(lat)/A+exceso);
  this.proyectar(c);
  const m=(c.off>0?p.der:p.izq)[c.idx]-1;
  if(Math.abs(c.off)>m){const sg=Math.sign(c.off),j=c.idx,nx=-p.tz[j]*sg,nz=p.tx[j]*sg,vn=(Math.sin(c.rumbo)*nx+Math.cos(c.rumbo)*nz)*c.v,ex=Math.abs(c.off)-m;
   c.x-=nx*ex;c.z-=nz*ex;c.off=sg*m;if(vn>0){const tg=Math.atan2(p.tx[j],p.tz[j]),al=Math.cos(c.rumbo-tg)>=0?0:Math.PI;c.rumbo=tg+al-(-sg)*.03*(al?-1:1);c.h0=c.rumbo;c.r=0;/* golpe: resta lo que pega de frente; roce sostenido: frena poco */c.v=Math.max(0,c.v-(vn>2.5?vn*1.1:vn*.12))*(vn>2.5?.985:1-Math.min(.001,vn*.0008));if(vn>5){c.dano=Math.min(1,c.dano+vn/70);this.ev.push('golpe')}}}
  // límites de pista: opcionales. En carrera, tres avisos y después 5 s por cada salida
  if(fuera&&Math.abs(c.off)>HW+2.2){if(!c.afuera&&this.o.pen&&!this.fin&&this.estado==='pista'){c.afuera=true;c.invalida=true;if(this.o.modo==='carrera'){c.avisos=(c.avisos||0)+1;if(c.avisos>3){c.penal=(c.penal||0)+5;this.ev.push('penal')}else this.ev.push('aviso')}else this.ev.push('anulada')}}else if(!fuera)c.afuera=false;
  if(this.o.sinDano)c.dano=0;
  // ayuda si quedó trabado o en contramano
  const dir=Math.sin(c.rumbo)*p.tx[c.idx]+Math.cos(c.rumbo)*p.tz[c.idx];c.contra=dir<-.2&&c.v>3;c.trab=(Math.abs(c.v)<2&&gas>.5||c.contra)?(c.trab||0)+dt:0;if(c.trab>2.5)this.reponer(c);
 }
 reponer(c){c.off=lim(c.off,-3,3);this.ubicar(c);c.v=8;c.trab=0;c.r=0}
 proyectar(c){const p=this.p;let b=c.idx,m=1e9;for(let j=-8;j<=8;j++){const i=p.w(c.idx+j),d=(c.x-p.x[i])**2+(c.z-p.z[i])**2;if(d<m){m=d;b=i}}
  c.idx=b;const dx=c.x-p.x[b],dz=c.z-p.z[b],L=p.L;c.off=-dx*p.tz[b]+dz*p.tx[b];let s=b*p.ds+lim(dx*p.tx[b]+dz*p.tz[b],-p.ds,p.ds);if(s<0)s+=L;if(s>=L)s-=L;
  if(c.s>L*.75&&s<L*.25)this.vuelta(c);else if(c.s<L*.25&&s>L*.75){c.vueltas--;c.tv=0;c.invalida=true}
  c.s=s;c.y=p.muestra(p.y,s)}
 guia(c){ // volante que seguiría la línea de carrera
  const p=this.p,d=6+Math.abs(c.v)*.32,i=p.w(c.idx+Math.round(d/p.ds)),dx=p.lx[i]-c.x,dz=p.lz[i]-c.z;let a=c.rumbo*.5+c.h0*.5-Math.atan2(dx,dz);a=Math.atan2(Math.sin(a),Math.cos(a));
  const A=c.mu*G+c.df*c.v*c.v;return 2*Math.sin(a)/Math.hypot(dx,dz)*c.v/Math.min(c.v/8.5+.01,1.12*A/Math.max(c.v,6))}
 ia(c,dt){
  if(this.estado==='fin'&&c.tf&&c.v<1)return;if(this.t<c.reac)return;c.tv+=dt;this.entraBox(c);if(c.box)return this.enBox(c,dt);
  const p=this.p,L=p.L;let vt=p.muestra(c.vp,(c.s+c.v*.03)%L),obj=p.muestra(p.lin,(c.s+c.v*.25)%L);if(this.t<5)obj=c.off;
  if(c.tf)vt=Math.min(vt,45);
  const recta=Math.abs(p.lk[c.idx])<.006&&Math.abs(p.lk[p.w(c.idx+Math.round(c.v*.7/p.ds))])<.008;let presion=false;
  let mn=-HW+1.1,mx=HW-1.1;
  for(const a of this.autos){if(a===c||a.box)continue;let d=a.s-c.s;if(d>L/2)d-=L;if(d<-L/2)d+=L;const o=a.off-c.off,ao=Math.abs(o);if(d<0&&d>-14)presion=true;
   if(Math.abs(d)<6.2&&ao>=1.5){if(o>0)mx=Math.min(mx,a.off-2.3);else mn=Math.max(mn,a.off+2.3)}
   else if(d>0&&d<9+c.v*.4&&ao<2.3&&c.v>a.v-2){
    // para pasar hace falta recta y venir más rápido, o que el de adelante falle; si no, espera detrás
    const dv=c.v-a.v;if(!c.ruta&&!(c.enf>0)&&(a.err>0||vt>a.v*1.12+2||recta&&(dv>1.3||vt>a.v+1.5&&d<14))){const der=HW-1.1-a.off,izq=a.off+HW-1.1;c.ruta=der>izq?1:-1;c.tr=2.4}
    if(c.ruta){obj=a.off+c.ruta*2.7;if(Math.abs(obj)>HW-1){c.ruta=-c.ruta;obj=a.off+c.ruta*2.7}}
    const hueco=c.ruta?6.5:8.5;if(d<hueco+1+Math.max(0,dv)*.45)vt=Math.min(vt,a.v+(d-hueco)*1.2)}
   // defensa: un solo cambio de trayectoria por recta, hacia el lado interno de la curva que viene
   else if(d<-4&&d>-17&&ao<2.6&&recta&&a.v>c.v+.4&&!(c.def>0)&&!(c.enfD>0)){let m=0;for(let j=10;j<80;j+=4){const q=p.lk[p.w(c.idx+j)];if(Math.abs(q)>Math.abs(m))m=q;if(Math.abs(m)>.012)break}c.defL=m>0?1:-1;c.def=2;c.enfD=9}}
  if(c.ruta){c.tr-=dt;if(c.tr<=0){c.ruta=0;c.enf=2.5}}if(c.enf>0)c.enf-=dt;if(c.enfD>0)c.enfD-=dt;
  if(c.def>0){c.def-=dt;if(!c.ruta){obj=c.defL*2.7;vt*=.992}}
  // errores: más probables en pilotos flojos y con alguien encima. Se pasan en la frenada y se abren
  if(!(c.err>0)&&this.t>12&&c.fre&&!c.frA&&!c.tf&&Math.random()<(1.03-c.h)*.02*(presion?1.7:1)*(1+this.agua)){c.err=1.4+Math.random()*1.3;const q=p.lk[p.w(c.idx+Math.round(c.v*.8/p.ds))];c.errL=q>0?-1:1}
  c.frA=c.fre;if(c.err>0){c.err-=dt;obj=c.errL*(HW-1);vt*=.87}
  if(mn>mx)obj=(mn+mx)/2;else obj=lim(obj,mn,mx);
  const lat=lim((obj-c.off)*2.2,-1,1)*Math.min(4.5,c.v*.12);c.off=lim(c.off+lat*dt,-HW+.8,HW-.8);
  const reb=this.rebufo(c),mot=Math.min((c.mu*G+c.df*c.v*c.v)*.62,c.pw/Math.max(c.v,9))-c.dr*(1-.3*reb)*c.v*c.v;
  const v0=c.v,vm=vt*(recta?1+.02*reb:1-.012*reb);c.v=lim(vm,Math.max(0,c.v-46*dt),c.v+Math.max(0,mot)*dt);c.fre=c.v<v0-.05*dt*100?1:0;c.gas=c.fre?0:1;
  c.s+=c.v*dt/(1-lim(p.k[c.idx]*c.off,-.3,.3));this.desgaste(c,dt,.4);if(c.s>=L){c.s-=L;this.vuelta(c)}
  this.ubicar(c);const j=c.idx;c.vol=lim(p.lk[j]*30,-1,1);c.ls=(c.ls||0)+(lat-(c.ls||0))*Math.min(1,dt*6);c.h0=c.rumbo-Math.atan2(c.ls,Math.max(c.v,8));
 }
 choques(){const p=this.p,L=p.L;
  // rivales entre sí: el de atrás frena o los dos se corren
  for(let i=0;i<this.autos.length;i++){const a=this.autos[i];if(a.yo||a.box)continue;for(let j=i+1;j<this.autos.length;j++){const b=this.autos[j];if(b.yo||b.box)continue;let d=b.s-a.s;if(d>L/2)d-=L;if(d<-L/2)d+=L;const o=b.off-a.off;if(Math.abs(d)>4.9||Math.abs(o)>1.85)continue;
   if(Math.abs(o)<1.3&&Math.abs(d)>3){const at=d>0?a:b,de=d>0?b:a;if(at.v>de.v){if(at.v-de.v>5){at.dano=Math.min(1,at.dano+.06);de.dano=Math.min(1,de.dano+.04)}at.v=de.v-.8}}
   else{const e=(o>=0?1:-1)*.02;a.off=lim(a.off-e,-HW+.6,HW-.6);b.off=lim(b.off+e,-HW+.6,HW-.6)}}}
  const c=this.yo;if(c.box)return;for(const a of this.autos){if(a===c||a.box)continue;let d=a.s-c.s;if(d>p.L/2)d-=p.L;if(d<-p.L/2)d+=p.L;const o=a.off-c.off;
   if(Math.abs(d)<5.2&&Math.abs(o)<1.9){const rel=Math.abs(a.v-c.v);
    if(Math.abs(d)>3.9&&Math.abs(o)<1.5){const del=d>0?a:c,atr=d>0?c:a;if(atr.v>del.v){const m=(atr.v+del.v)/2;atr.v=m-1.5;del.v=m+1}}
    else{const e=lim((1.9-Math.abs(o))*(o>=0?1:-1)*.5,-.035,.035),j=c.idx;a.off=lim(a.off+e,-HW,HW);c.x+=p.tz[j]*e;c.z-=p.tx[j]*e;c.v*=.998}
    if(rel>7&&this.t-(c.tg||-9)>.8){c.tg=this.t;c.dano=Math.min(1,c.dano+rel/170);a.dano=Math.min(1,a.dano+rel/170);this.ev.push('golpe')}}}}
}
if(typeof module!=='undefined')module.exports={Pista,Carrera,auto,agarre,vidaGoma,HW};
