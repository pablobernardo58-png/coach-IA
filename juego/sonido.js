// Sonido del juego, todo sintetizado. El motor simula las explosiones de cada cilindro y las resonancias
// del escape, y genera tomas en bucle a distintas vueltas que después se mezclan según régimen y acelerador.
const MOTORES={
 real:{n:'V8 real (grabado)',cil:8,max:18300,min:5600,real:true,tomas:[]},
 v10:{n:'V10 clásico',cil:10,max:18500,min:5200,cig:[0,1,2,3,4,5,6,7,8,9].map(i=>i*72),res:[[480,1.6,.9],[1250,1.6,.8],[2500,2,1.25],[3900,2.2,1.15],[6200,2,.7]],seco:.45,ap:.00036,banco:.62,des:.75,tomas:[6500,9500,12800,16400]},
 v6:{n:'V6 turbo',cil:6,max:12600,min:4300,cig:[0,90,240,330,480,570],res:[[240,2.2,1],[560,3,1],[1120,3.5,.75],[2300,3,.75],[4100,2.5,.45]],seco:.5,ap:.00085,banco:1,des:.5,tomas:[4800,7000,9400,11800]}};
function tomaMotor(M,rpm,carga,sr){
 const T=120/rpm*sr,ciclos=Math.max(8,Math.round(1.3*sr/T)),N=Math.round(T*ciclos),e=new Float32Array(N),az=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(rpm*7+carga*13+M.cil);
 // cada cilindro tiene su carácter fijo, y cada explosión una variación chica
 const am=M.cig.map((_,i)=>(1+(az()-.5)*M.des)*(i%2?M.banco:1)),ds=M.cig.map(()=>(az()-.5)*.016*T/M.cil*2),dur=M.ap*sr*(carga?1:1.5);
 for(let c=0;c<ciclos;c++)M.cig.forEach((g,i)=>{const t0=(c+g/720)*T+ds[i]+(az()-.5)*(carga?.02:.07)*T/M.cil,a=am[i]*(1+(az()-.5)*(carga?.14:.5))*(carga?1:.5),n0=Math.ceil(t0),K=dur*5|0;
  for(let k=0;k<K;k++){const x=(n0+k-t0)/dur,j=((n0+k)%N+N)%N;e[j]+=a*(x*Math.exp(1-x)*(1-x*.55)+(az()-.5)*.32*Math.exp(-x))}});
 const o=new Float32Array(N);for(let i=0;i<N;i++)o[i]=e[i]*M.seco;
 // resonancias del escape: se recorre dos veces para que el bucle cierre sin salto
 for(const [f,Q,g] of M.res){const w=2*Math.PI*Math.min(f,sr*.45)/sr,al=Math.sin(w)/(2*Q),a0=1+al,b0=al/a0,a1=-2*Math.cos(w)/a0,a2=(1-al)/a0,gg=g*(carga?1:f>1500?.35:.9)*2.2;let x1=0,x2=0,y1=0,y2=0;
  for(let v=0;v<2;v++)for(let i=0;i<N;i++){const x=e[i],y=b0*(x-x2)-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;if(v)o[i]+=y*gg}}
 let m=0,r=0;for(const v of o)m+=v;m/=N;for(let i=0;i<N;i++){o[i]-=m;r+=o[i]*o[i]}r=Math.sqrt(r/N);const dr=carga?1.25:.8;let q=0;for(let i=0;i<N;i++){o[i]=Math.tanh(o[i]/r*.8*dr);q+=o[i]*o[i]}q=Math.sqrt(q/N);for(let i=0;i<N;i++)o[i]*=.26/q;return o}
const MR=[0,21,32,43,54,64,74,84,97];
function marcha(c){const v=Math.abs(c.v);let m=c.mr||1;while(m<8&&v>MR[m]*.985)m++;while(m>1&&v<MR[m-1]*.86)m--;c.mr=m;return[m,lim(v/MR[m],.28,1)]}
const Sonido={ac:null,o:null,vol:.8,tipo:'v10',mudo:null,rpm:0,mr:1,carga:0,corte:0,
 despertar(tactil){if(!this.vol)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}if(this.ac&&this.ac.state!=='running')this.ac.resume().catch(()=>{});
  // en iPhone el modo silencio calla el audio web: un silencio en bucle mantiene viva la sesión de reproducción
  if(tactil&&!this.mudo){const n=800,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,s)=>{for(let i=0;i<s.length;i++)b[o+i]=s.charCodeAt(i)};w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);const a=this.mudo=new Audio(URL.createObjectURL(new Blob([b],{type:'audio/wav'})));a.loop=true;a.playsInline=true}
  if(this.mudo?.paused)this.mudo.play().catch(()=>{})},
 iniciar(tactil){try{if(!this.ac)this.ac=new(window.AudioContext||webkitAudioContext)();this.despertar(tactil);if(!this.o)this.armar();if(this.o.tipo!==this.tipo&&!this.pide)this.motor()}catch(e){console.warn('Sonido no disponible',e)}},
 armar(){const ac=this.ac,G=(v,d)=>{const g=ac.createGain();g.gain.value=v;if(d)g.connect(d);return g},cp=ac.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=4;cp.attack.value=.004;cp.release.value=.12;cp.connect(ac.destination);
  const m=G(0,cp),nb=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const ru=(f,q,ty)=>{const n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=G(0,m);n.buffer=nb;n.loop=true;b.type=ty;b.frequency.value=f;b.Q.value=q;n.connect(b);b.connect(g);n.start(0,Math.random());return g};
  // el motor pasa por un filtro según la cámara y un rebote corto contra muros y tribunas
  const fil=ac.createBiquadFilter();fil.type='lowpass';fil.frequency.value=9000;const en=G(1,fil);fil.connect(m);const L=ac.sampleRate*.55|0,ir=ac.createBuffer(2,L,ac.sampleRate);for(let c=0;c<2;c++){const x=ir.getChannelData(c);for(let i=0;i<L;i++)x[i]=(Math.random()*2-1)*Math.exp(-i/L*7)*(i<ac.sampleRate*.018?0:1)}const co=ac.createConvolver();co.buffer=ir;const hu=G(.28,m);fil.connect(co);co.connect(hu);
  const tu=ac.createOscillator(),tg=G(0,m);tu.connect(tg);tu.start();const pa=ac.createStereoPanner?ac.createStereoPanner():G(1);pa.connect(m);
  this.o={m,cp,nb,en,fil,tu,tg,pa,vi:ru(620,.5,'bandpass'),go:ru(1050,6,'bandpass'),gl:ru(130,1,'lowpass'),pi:ru(88,4,'bandpass'),llu:ru(3400,.5,'highpass'),pub:ru(760,.9,'bandpass'),tipo:'',fu:[]};this.ambiente()},
 pcm(b64,sr,k=1){const s=atob(b64),n=s.length/2,x=new Float32Array(n);for(let i=0;i<n;i++){let v=s.charCodeAt(i*2)|s.charCodeAt(i*2+1)<<8;if(v>32767)v-=65536;x[i]=v/32768*k}const b=this.ac.createBuffer(1,n,sr);b.copyToChannel(x,0);return b},
 // público y gomas grabados: reemplazan al ruido filtrado apenas cargan
 ambiente(){const o=this.o;Rec.traer('ambiente').then(r=>{if(!r)return;for(const[k,c]of[['pub','publico'],['go','gomas']]){const n=this.ac.createBufferSource(),g=this.ac.createGain();g.gain.value=0;n.buffer=this.pcm(r[c][1],r[c][0]);n.loop=true;n.connect(g);g.connect(o.m);n.start();o[k].gain.cancelScheduledValues(0);o[k].disconnect();o[k]=g}o.grab=true})},
 motor(){const o=this.o,ac=this.ac;let M=MOTORES[this.tipo]||MOTORES.v10;const gr=RECURSOS.motor;if(M.real&&!gr){if(!this.pide){this.pide=true;Rec.traer('motor').then(()=>{this.pide=false;if(RECURSOS.motor)this.motor()})}if(o.fu.length)return;M=MOTORES.v10;var falta=true}if(M.real&&!M.tomas.length)M.tomas=gr.map(x=>x[0]);for(const f of o.fu){f.s.stop();f.g.disconnect()}o.fu=[];o.tipo=falta?'v10':this.tipo;
  const pon=(r,c,d)=>{let b;if(M.real){const k='b'+r;b=this[k];if(!b){b=this[k]=this.pcm(gr.find(q=>q[0]===r)[1],32000,1.25)}}else{const x=tomaMotor(M,r,c,ac.sampleRate);b=ac.createBuffer(1,x.length,ac.sampleRate);b.copyToChannel(x,0)}const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g);g.connect(d);s.start();return{s,g,r,c}};
  if(!o.sg){o.sg=ac.createBiquadFilter();o.sg.type='lowpass';o.sg.frequency.value=1250;o.sg.connect(o.en)}for(const r of M.tomas)for(const c of[1,0])o.fu.push(pon(r,c,M.real&&!c?o.sg:o.en));o.fu.push(o.ri=pon(M.tomas[2],1,o.pa))},
 callar(){if(this.o)this.o.m.gain.setTargetAtTime(0,this.ac.currentTime,.05)},
 estallido(f,g,d,ty='lowpass',q=1){const o=this.o;if(!o||!this.vol)return;const ac=this.ac,t=ac.currentTime,n=ac.createBufferSource(),b=ac.createBiquadFilter(),k=ac.createGain();n.buffer=o.nb;b.type=ty;b.frequency.value=f;b.Q.value=q;k.gain.setValueAtTime(g*this.vol,t);k.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(b);b.connect(k);k.connect(o.cp);n.start(t,Math.random());n.stop(t+d)},
 bip(f,d=.12){const ac=this.ac;if(!ac||!this.vol)return;const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.setValueAtTime(.3*this.vol,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+d)},
 // mezcla de tomas para un régimen dado
 regimen(rpm,carga,vol){const o=this.o,t=this.ac.currentTime,T=MOTORES[o.tipo].tomas;let i=0;while(i<T.length-2&&rpm>T[i+1])i++;const x=lim((rpm-T[i])/(T[i+1]-T[i]),0,1);
  for(const f of o.fu){if(f===o.ri)continue;const j=T.indexOf(f.r),p=j===i?Math.cos(x*Math.PI/2):j===i+1?Math.sin(x*Math.PI/2):0,k=f.c?Math.sqrt(carga):Math.sqrt(1-carga)*.6;f.s.playbackRate.setTargetAtTime(rpm/f.r,t,.012);f.g.gain.setTargetAtTime(p*k*vol,t,.018)}},
 cuadro(ca,vista,dt){const o=this.o;if(!o)return{};const c=ca.yo,ac=this.ac,t=ac.currentTime,M=MOTORES[o.tipo],[m,q]=marcha(c),S=(p,v,k=.05)=>p.setTargetAtTime(v,t,k);
  S(o.m.gain,.95*this.vol*(this.baja?.55:1)*(ca.gan??1),.08);S(o.llu.gain,ca.agua*.3,.3);S(o.pub.gain,ca.rep?0:(o.grab?.16:.1)*lim(1-Math.min(c.s,ca.p.L-c.s)/170,0,1)*lim(1.4-c.v/70,.35,1),.25);
  let ob=ca.estado==='luces'?.36+c.gas*.5+(c.gas>.9?Math.sin(t*70)*.03:0):lim(c.v<14?Math.max(q,.34+c.gas*.32):q,.3,1);ob*=M.max;
  if(m!==this.mr){if(c.v>12){if(m>this.mr){this.corte=.055;this.estallido(1500,.34,.07,'bandpass',.8)}else{this.rpm*=1.07;this.golpe=.12;this.estallido(500,.24,.08,'bandpass')}}this.mr=m}
  this.rpm=(this.rpm||ob)+(ob-(this.rpm||ob))*Math.min(1,dt*(ca.estado==='luces'?9:26));this.corte=Math.max(0,this.corte-dt);this.golpe=Math.max(0,(this.golpe||0)-dt);
  const g=this.golpe>0?.7:c.gas;this.carga+=(g-this.carga)*Math.min(1,dt*18);const fz=this.corte>0?.18:.62+.38*this.carga;this.regimen(this.rpm*(ca.dop||1)*(1+Math.sin(t*41)*.0025),lim(this.carga,0,1),fz*(.7+.3*this.rpm/M.max));
  if(this.carga<.35&&c.gas<.1&&this.rpm>M.max*.62&&Math.random()<dt*9)this.estallido(700+Math.random()*900,.22+Math.random()*.2,.05,'bandpass',1.5);
  S(o.fil.frequency,vista===0?8500:vista===1?13000:5600);S(o.tu.frequency,o.tipo==='v6'?3500+this.rpm*.45:5200+this.rpm*.2,.09);S(o.tg.gain,o.tipo==='v6'?.02*this.carga:0,.1);
  const s=ca.agua>.5,ao=Math.abs(c.off),pia=ao>HW-.4&&ao<HW+1.3&&!c.box&&c.v>8;S(o.vi.gain,Math.min(.42,c.v*c.v*.00005),.1);S(o.go.gain,!s&&c.des>.3&&c.v>10?Math.min(.34,(c.des-.2)*.5):0,.06);S(o.gl.gain,ao>HW+1.2&&!c.box&&c.v>5?1.1:0,.03);S(o.pi.gain,pia?1.7:0,.02);
  let ce=null,dm=60;for(const a of ca.autos)if(a!==c){const d=Math.hypot(a.x-c.x,a.z-c.z);if(d<dm){dm=d;ce=a}}
  if(ce&&o.ri){const dx=ce.x-c.x,dz=ce.z-c.z,rel=((Math.sin(c.h0)*dx+Math.cos(c.h0)*dz)/(dm||1))*(c.v-ce.v),r=marcha(ce)[1]*M.max;S(o.ri.s.playbackRate,r/o.ri.r*lim(1+rel/170,.7,1.35),.04);if(o.pa.pan)S(o.pa.pan,lim((-Math.cos(c.h0)*dx+Math.sin(c.h0)*dz)/8,-.9,.9))}if(o.ri)S(o.ri.g.gain,ce?.55*(1-dm/60)**2:0);
  return{pia}}};
