// Repetición: graba la carrera completa a 15 muestras por segundo y la reproduce con cámaras de televisión.
const RC=8,RHZ=15; // x, y, z, rumbo del auto, velocidad, volante, posición en la vuelta, estado
class Grabacion{
 constructor(ca){this.n=ca.autos.length;this.tz=[];this.b=[];this.go=[];this.ag=[];this.ult=-9;this.ca=ca}
 tomar(ca){
  if(ca.t-this.ult<1/RHZ&&ca.t>=this.ult)return;
  while(this.tz.length&&this.tz[this.tz.length-1]>=ca.t){this.tz.pop();this.b.pop();this.go.pop();this.ag.pop()}
  const f=new Float32Array(this.n*RC);ca.autos.forEach((c,i)=>f.set([c.x,c.y,c.z,c.h0,c.v,c.vol,c.s,(c.box?1:0)+(c.gas>.5?2:0)+(c.fre>.2?4:0)+(c.des>.3?8:0)],i*RC));
  this.tz.push(ca.t);this.b.push(f);this.go.push(ca.autos.map(c=>c.goma).join(''));this.ag.push(ca.agua);this.ult=ca.t}
 get ini(){return this.tz[0]||0}get fin(){return this.tz[this.tz.length-1]||0}
 // arma un estado como el de la carrera, para dibujarlo y sonorizarlo igual
 abrir(foco){const o=this.ca,p=o.p,autos=o.autos.map((c,i)=>({i,e:c.e,n:c.n,id:c.id,yo:c.yo,goma:c.goma,x:0,y:0,z:0,off:0,idx:0,dano:0,des:0,latG:0,vueltas:0,ers:1}));return this.v={p,autos,o:o.o,t:this.ini,estado:'pista',luz:-1,agua:0,ideal:o.ideal,yo:autos[foco],rep:true}}
 poner(t){const v=this.v,p=v.p,T=this.tz;v.t=t;let a=0,b=T.length-1;while(b-a>1){const m=(a+b)>>1;T[m]<=t?a=m:b=m}const k=lim((t-T[a])/(T[b]-T[a]||1),0,1),A=this.b[a],B=this.b[b];v.agua=this.ag[a];
  v.autos.forEach((c,i)=>{const q=i*RC,m=j=>mezcla(A[q+j],B[q+j],k);c.x=m(0);c.y=m(1);c.z=m(2);let h=B[q+3]-A[q+3];h=Math.atan2(Math.sin(h),Math.cos(h));c.h0=c.rumbo=A[q+3]+h*k;c.v=m(4);c.vol=m(5);c.s=A[q+6];c.idx=p.w(Math.floor(c.s/p.ds));const e=A[q+7];c.box=e&1;c.gas=e&2?1:0;c.fre=e&4?1:0;c.des=e&8?.5:0;c.goma=this.go[a][i];const dx=c.x-p.x[c.idx],dz=c.z-p.z[c.idx];c.off=-dx*p.tz[c.idx]+dz*p.tx[c.idx]});return v}
}
// Cámaras fijas al costado de la pista: una cada tanto, del lado externo y a distinta altura
function camarasTV(p){const l=[],n=Math.max(8,Math.round(p.L/210));for(let k=0;k<n;k++){const i=p.w(Math.round((k+.5)*p.N/n)),s=p.k[i]>0?-1:1,m=s<0?p.izq[i]:p.der[i],[x,z]=p.pos(i,s*(m+(k%3===1?1.4:.9)));l.push({i,x,z,y:p.y[i]+[2.6,6.5,3.6][k%3]})}return l}
function camaraTV(l,p,c){let b=l[0],m=1e9;for(const q of l){let d=q.i-c.idx;if(d<-p.N/2)d+=p.N;if(d>p.N/2)d-=p.N;d=d<0?-d*1.5:d;if(d<m){m=d;b=q}}return b}
