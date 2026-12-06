/* Invigala · partículas: polvo dorado mientras el sobre está cerrado, chispas del sello al tocarlo,
   polvo al abrir y pétalos al aparecer la invitación (solo si la demo no trae los suyos). */
(()=>{if(window.__invifx)return;window.__invifx=1;
const op=document.querySelector('#op')||document.querySelector('#intro');if(!op)return;
const hasPetals=/petals\(/.test(document.documentElement.innerHTML);
const cv=document.createElement('canvas');cv.id='invifx';
cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000';
document.body.appendChild(cv);const x=cv.getContext('2d');let W=0,H=0;const dpr=Math.min(2,devicePixelRatio||1);
function rs(){W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;x.setTransform(dpr,0,0,dpr,0,0)}rs();addEventListener('resize',rs);
const gold=['#E4C68F','#F7E7BE','#FFF6DF','#D2AE68'];
const pc=(window.C&&C.conf&&C.conf.length?C.conf:['#F4C9D2','#FFFFFF','#E4C68F']);
const P=[];let open=false,tOpen=0,last=performance.now(),acc=0;
const R=Math.random;
function dust(n,cx,cy,spread){for(let i=0;i<n;i++){P.push({k:'d',x:cx==null?R()*W:cx+(R()-.5)*spread,y:cy==null?H*(.15+R()*.8):cy+(R()-.5)*spread*.6,
  vx:(R()-.5)*14,vy:-6-R()*16,r:.6+R()*1.7,life:3+R()*4,t:0,c:gold[i%4],tw:R()*6})}}
function sparks(cx,cy,n){for(let i=0;i<n;i++){const a=R()*Math.PI*2,v=60+R()*190;
  P.push({k:'s',x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-40,r:1+R()*1.8,life:.6+R()*.8,t:0,c:gold[i%4],px:cx,py:cy})}}
function petals(n){for(let i=0;i<n;i++)P.push({k:'p',x:R()*W,y:-20-R()*H*.5,vx:(R()-.5)*20,vy:45+R()*55,r:5+R()*5,life:7,t:0,c:pc[i%pc.length],rot:R()*6,vr:(R()-.5)*3,sw:R()*6})}
function sealPt(){const s=op.querySelector('.seal')||op.querySelector('#stg')||op;const r=s.getBoundingClientRect();
  return r.width?[r.left+r.width/2,r.top+r.height/2]:[W/2,H/2]}
function start(){if(open)return;open=true;tOpen=performance.now();const [sx,sy]=sealPt();sparks(sx,sy,70);
  setTimeout(()=>dust(110,W/2,H*.45,W*.9),700);
  if(!hasPetals)setTimeout(()=>petals(26),1500)}
op.addEventListener('pointerdown',start,true);op.addEventListener('click',start,true);
dust(26);
function draw(p){const u=p.t/p.life;
  if(p.k==='d'){const a=Math.min(1,p.t/.6)*Math.min(1,(1-u)*3)*(.55+.45*Math.sin(p.t*3+p.tw));
    x.globalAlpha=Math.max(0,a);const g=x.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*4);g.addColorStop(0,p.c);g.addColorStop(1,'rgba(255,240,200,0)');
    x.fillStyle=g;x.beginPath();x.arc(p.x,p.y,p.r*4,0,7);x.fill();x.fillStyle='#fffaf0';x.beginPath();x.arc(p.x,p.y,p.r*.6,0,7);x.fill()}
  else if(p.k==='s'){x.globalAlpha=Math.max(0,1-u);x.strokeStyle=p.c;x.lineWidth=p.r;x.lineCap='round';x.beginPath();x.moveTo(p.px,p.py);x.lineTo(p.x,p.y);x.stroke();
    x.fillStyle='#fffaf0';x.beginPath();x.arc(p.x,p.y,p.r*.8,0,7);x.fill()}
  else{x.globalAlpha=Math.max(0,Math.min(1,(1-u)*2.5))*.9;x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.fillStyle=p.c;
    x.beginPath();x.ellipse(0,0,p.r,p.r*.55,0,0,7);x.fill();x.globalAlpha*=.35;x.fillStyle='#fff';x.beginPath();x.ellipse(-p.r*.25,-p.r*.12,p.r*.45,p.r*.18,0,0,7);x.fill();x.restore()}}
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;x.clearRect(0,0,W,H);
  const gone=open&&(now-tOpen)>3200;
  if(!open||!gone){acc+=dt;if(!open&&acc>.12){acc=0;dust(1)}}
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.t+=dt;if(p.t>p.life){P.splice(i,1);continue}
    if(p.k==='s'){p.px=p.x;p.py=p.y;p.vx*=.94;p.vy=p.vy*.94+260*dt}
    if(p.k==='p'){p.rot+=p.vr*dt;p.vx+=Math.sin(p.t*2+p.sw)*30*dt}
    p.x+=p.vx*dt;p.y+=p.vy*dt;draw(p)}
  x.globalAlpha=1;
  if(open&&(now-tOpen)>9000&&!P.length){cv.remove();return}
  requestAnimationFrame(loop)}
requestAnimationFrame(loop);
})();
