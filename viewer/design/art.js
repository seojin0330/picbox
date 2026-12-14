// 자동 생성 파일 — 직접 고치지 말고 포토부스를 고친 뒤 node tools/sync-art.js
// (makeLayout은 쓰는 쪽에서 만들어 둬야 해요)
// ---------- 기본 프레임: 그림 파일 없이 코드로 그려요 ----------
// A = 꾸밀 영역 {W,H,slots,footers}. 스트립은 왼쪽 줄만 그리고 오른쪽에 복사해요.
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashStr(t){let h=2166136261;for(const ch of t)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
const marg=A=>({l:Math.min(...A.slots.map(s=>s.x)),r:A.W-Math.max(...A.slots.map(s=>s.x+s.w)),t:Math.min(...A.slots.map(s=>s.y))});
function speckle(x,A,r,n,colors,size){for(let i=0;i<n;i++){x.fillStyle=colors[i%colors.length];x.beginPath();x.arc(r()*A.W,r()*A.H,(.4+r())*size,0,7);x.fill()}}
function ring(x,A,pad,color){x.fillStyle=color;A.slots.forEach(s=>x.fillRect(s.x-pad,s.y-pad,s.w+pad*2,s.h+pad*2))}
function footerPanel(x,A,fill){A.footers.forEach(f=>{const i=Math.round(f.h*.08);x.fillStyle=fill;x.beginPath();x.roundRect(f.x+i+6,f.y+i,f.w-i*2-12,f.h-i*2,Math.min(16,f.h*.12));x.fill()})}
function tape(x,cx,cy,w,h,deg,color){
  x.save();x.translate(cx,cy);x.rotate(deg*Math.PI/180);x.fillStyle=color;x.beginPath();
  const n=5,t=h/n;x.moveTo(-w/2,-h/2);x.lineTo(w/2,-h/2);
  for(let i=0;i<n;i++){x.lineTo(w/2-(i%2?0:t*.45),-h/2+t*(i+1))}
  x.lineTo(-w/2,h/2);for(let i=n-1;i>=0;i--){x.lineTo(-w/2+(i%2?0:t*.45),-h/2+t*i)}
  x.closePath();x.fill();x.restore();
}
function starPath(x,cx,cy,r,inner){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*(inner||.45):r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}x.closePath()}
function heartPath(x,cx,cy,r){x.beginPath();x.moveTo(cx,cy+r*.9);x.bezierCurveTo(cx-r*1.4,cy-r*.1,cx-r*.6,cy-r*1.1,cx,cy-r*.35);x.bezierCurveTo(cx+r*.6,cy-r*1.1,cx+r*1.4,cy-r*.1,cx,cy+r*.9)}
function sparkle(x,cx,cy,r){x.beginPath();x.moveTo(cx,cy-r);x.quadraticCurveTo(cx,cy,cx+r,cy);x.quadraticCurveTo(cx,cy,cx,cy+r);x.quadraticCurveTo(cx,cy,cx-r,cy);x.quadraticCurveTo(cx,cy,cx,cy-r);x.fill()}
// 마커로 두 번 그은 듯한 선
function marker(x,draw,color,lw,r){x.save();x.strokeStyle=color;x.lineWidth=lw;x.lineCap='round';x.lineJoin='round';for(let k=0;k<2;k++){x.save();x.translate((r()-.5)*lw*.5,(r()-.5)*lw*.5);draw();x.stroke();x.restore()}x.restore()}
function flower(x,cx,cy,p,petal,center){x.fillStyle=petal;for(let i=0;i<5;i++){const a=i*Math.PI*2/5;x.beginPath();x.arc(cx+Math.cos(a)*p,cy+Math.sin(a)*p,p*.78,0,7);x.fill()}x.fillStyle=center;x.beginPath();x.arc(cx,cy,p*.55,0,7);x.fill()}

// 리본: 고리 두 개 + 매듭 + 꼬리
function bow(x,cx,cy,R,col,dark){x.save();x.translate(cx,cy);x.fillStyle=col;x.strokeStyle=dark;x.lineWidth=Math.max(1.5,R*.06);x.lineJoin='round';
  for(const g of [-1,1]){x.beginPath();x.moveTo(g*R*.08,R*.05);x.quadraticCurveTo(g*R*.35,R*.7,g*R*.55,R*1.15);x.lineTo(g*R*.3,R*1.0);x.lineTo(g*R*.18,R*1.2);x.quadraticCurveTo(g*R*.12,R*.6,-g*R*.04,R*.12);x.closePath();x.fill();x.stroke()}
  for(const g of [-1,1]){x.beginPath();x.moveTo(0,0);x.bezierCurveTo(g*R*.55,-R*.75,g*R*1.25,-R*.45,g*R*1.05,R*.1);x.bezierCurveTo(g*R*.9,R*.5,g*R*.35,R*.3,0,0);x.fill();x.stroke()}
  x.beginPath();x.ellipse(0,R*.02,R*.2,R*.24,0,0,7);x.fill();x.stroke();x.restore()}
// 체리 한 쌍
function cherryAt(x,cx,cy,R){x.save();x.strokeStyle='#4f7d32';x.lineWidth=Math.max(1.5,R*.2);x.lineCap='round';x.beginPath();
  x.moveTo(cx-R*.9,cy);x.quadraticCurveTo(cx-R*.6,cy-R*1.7,cx+R*.15,cy-R*2.3);x.moveTo(cx+R*.85,cy-R*.15);x.quadraticCurveTo(cx+R*.55,cy-R*1.5,cx+R*.15,cy-R*2.3);x.stroke();
  x.fillStyle='#5c9a3a';x.beginPath();x.ellipse(cx+R*.75,cy-R*2.4,R*.62,R*.26,-.45,0,7);x.fill();
  x.fillStyle='#d7263d';for(const [ox,oy] of [[-R*.9,R*.5],[R*.85,R*.3]]){x.beginPath();x.arc(cx+ox,cy+oy,R*.72,0,7);x.fill()}
  x.fillStyle='rgba(255,255,255,.6)';for(const [ox,oy] of [[-R*1.12,R*.28],[R*.62,R*.08]]){x.beginPath();x.arc(cx+ox,cy+oy,R*.17,0,7);x.fill()}x.restore()}
// 뭉게구름 (아래는 평평)
function cloudAt(x,cx,cy,R){x.beginPath();x.arc(cx-R*.62,cy,R*.42,Math.PI*.5,Math.PI*1.5);x.arc(cx-R*.15,cy-R*.32,R*.55,Math.PI,Math.PI*1.9);x.arc(cx+R*.5,cy-R*.1,R*.45,Math.PI*1.3,Math.PI*.5);x.closePath();x.fill()}
// 칸 사이 간격 (꾸밈이 옆 칸까지 넘어가지 않게)
const slotGap=A=>{let g=1e9;A.slots.forEach(a=>A.slots.forEach(b=>{if(a===b)return;
  if(Math.abs(a.x-b.x)<1&&b.y>a.y)g=Math.min(g,b.y-(a.y+a.h));if(Math.abs(a.y-b.y)<1&&b.x>a.x)g=Math.min(g,b.x-(a.x+a.w))}));return g===1e9?40:g};
// ---------- 캐릭터 (직접 디자인한 동물 친구들) ----------
const CRITTERS={
  bear:{fill:'#c99366',line:'#6e4526',inner:'#e9b98c',muzzle:'#f2d7b6',ears:'round'},
  cat:{fill:'#ffb562',line:'#8a4b14',inner:'#ffd9b8',ears:'tri',whisker:true,stripe:'#e8913a'},
  bunny:{fill:'#ffffff',line:'#9b8089',inner:'#ffc3d3',ears:'long'},
  puppy:{fill:'#f6e6cc',line:'#7a5a3a',inner:'#a97a50',muzzle:'#ffffff',ears:'flop'},
  chick:{fill:'#ffd94f',line:'#b88a00',ears:'tuft',beak:'#ff9a3c'},
  frog:{fill:'#86d273',line:'#3d7a33',ears:'frog',wide:true},
  dino:{fill:'#93d8bb',line:'#3f8a6b',inner:'#f6a96b',ears:'spikes'},
  panda:{fill:'#ffffff',line:'#2b2b2b',inner:'#2b2b2b',ears:'round',patch:true},
  penguin:{fill:'#3b4766',line:'#232a3d',ears:'none',mask:'#ffffff',beak:'#ffa53c'},
  fox:{fill:'#ff9a4d',line:'#9a4a14',inner:'#ffffff',tip:'#5a3420',ears:'tall',lower:'#ffffff',nose:true},
  hamster:{fill:'#f7c992',line:'#9a6a3a',inner:'#ffb3bd',ears:'small',lower:'#fffaf2',nose:true},
  pig:{fill:'#ffc4cf',line:'#b8657a',inner:'#ff9fb2',ears:'pig',snout:true},
  koala:{fill:'#b9bfc9',line:'#5d6470',inner:'#f1f2f5',ears:'koala',bignose:'#3b3f47'},
  sheep:{fill:'#f7e3cf',line:'#8b7360',wool:'#ffffff',ears:'wool',face:.74,nose:true},
  tiger:{fill:'#ffb547',line:'#8a4f0c',inner:'#ffe2b8',ears:'round',muzzle:'#ffffff',tiger:'#5a3410'},
  raccoon:{fill:'#a9a9b3',line:'#4a4a55',inner:'#7c7c88',ears:'round',band:'#4c4c58',muzzle:'#ffffff'}
};
// 동물 얼굴 하나 그리기. cx,cy = 얼굴 가운데, R = 얼굴 반지름. paws면 아래에 앞발 두 개 (난간에 매달린 모양)
function critter(x,cx,cy,R,kind,paws){
  const c=CRITTERS[kind]||CRITTERS.bear,lw=Math.max(1.5,R*.075);
  x.save();x.translate(cx,cy);x.lineWidth=lw;x.strokeStyle=c.line;x.lineJoin='round';x.lineCap='round';
  const blob=(px,py,rx,ry,fill,rot)=>{x.beginPath();x.ellipse(px,py,rx,ry,rot||0,0,7);x.fillStyle=fill;x.fill();x.stroke()};
  // 귀 (얼굴 뒤)
  if(c.ears==='round'){for(const g of [-1,1]){blob(g*R*.72,-R*.68,R*.3,R*.3,c.fill);x.beginPath();x.arc(g*R*.72,-R*.68,R*.16,0,7);x.fillStyle=c.inner;x.fill()}}
  if(c.ears==='tri'){for(const g of [-1,1]){x.beginPath();x.moveTo(g*R*.95,-R*.15);x.lineTo(g*R*.78,-R*1.05);x.lineTo(g*R*.2,-R*.78);x.closePath();x.fillStyle=c.fill;x.fill();x.stroke();
    x.beginPath();x.moveTo(g*R*.8,-R*.35);x.lineTo(g*R*.72,-R*.85);x.lineTo(g*R*.38,-R*.7);x.closePath();x.fillStyle=c.inner;x.fill()}}
  if(c.ears==='long'){for(const g of [-1,1]){blob(g*R*.36,-R*1.12,R*.22,R*.62,c.fill,g*.12);blob(g*R*.36,-R*1.1,R*.1,R*.42,c.inner,g*.12);x.beginPath()}}
  if(c.ears==='spikes'){x.fillStyle=c.inner;for(let i=-2;i<=2;i++){const a=-Math.PI/2+i*.38,px=Math.cos(a)*R*.92,py=Math.sin(a)*R*.86;x.save();x.translate(px,py);x.rotate(a+Math.PI/2);
    x.beginPath();x.moveTo(-R*.16,R*.05);x.lineTo(0,-R*.26);x.lineTo(R*.16,R*.05);x.closePath();x.fill();x.stroke();x.restore()}}
  if(c.ears==='frog'){for(const g of [-1,1])blob(g*R*.45,-R*.62,R*.3,R*.28,c.fill)}
  if(c.ears==='tall'){for(const g of [-1,1]){x.beginPath();x.moveTo(g*R*.96,-R*.05);x.lineTo(g*R*.74,-R*1.22);x.lineTo(g*R*.14,-R*.8);x.closePath();x.fillStyle=c.fill;x.fill();x.stroke();
    x.save();x.clip();x.beginPath();x.moveTo(g*R*.95,-R*.95);x.lineTo(g*R*.74,-R*1.3);x.lineTo(g*R*.45,-R*1.02);x.closePath();x.fillStyle=c.tip;x.fill();x.restore();
    x.beginPath();x.moveTo(g*R*.78,-R*.32);x.lineTo(g*R*.7,-R*.88);x.lineTo(g*R*.36,-R*.7);x.closePath();x.fillStyle=c.inner;x.fill()}}
  if(c.ears==='small'){for(const g of [-1,1]){blob(g*R*.62,-R*.78,R*.2,R*.2,c.fill);x.beginPath();x.arc(g*R*.62,-R*.78,R*.1,0,7);x.fillStyle=c.inner;x.fill()}}
  if(c.ears==='pig'){for(const g of [-1,1]){x.beginPath();x.moveTo(g*R*.86,-R*.38);x.lineTo(g*R*.92,-R*1.0);x.lineTo(g*R*.34,-R*.84);x.closePath();x.fillStyle=c.fill;x.fill();x.stroke();
    x.beginPath();x.moveTo(g*R*.8,-R*.5);x.lineTo(g*R*.84,-R*.86);x.lineTo(g*R*.5,-R*.78);x.closePath();x.fillStyle=c.inner;x.fill()}}
  if(c.ears==='koala'){for(const g of [-1,1]){blob(g*R*.9,-R*.42,R*.44,R*.42,c.fill);x.beginPath();x.arc(g*R*.92,-R*.4,R*.26,0,7);x.fillStyle=c.inner;x.fill()}}
  if(c.ears==='wool'){x.fillStyle=c.wool;const n=11;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;x.beginPath();x.arc(Math.cos(a)*R*.88,Math.sin(a)*R*.82-R*.05,R*.32,0,7);x.fill();x.stroke()}
    x.beginPath();x.ellipse(0,-R*.05,R*.95,R*.88,0,0,7);x.fill();
    for(const g of [-1,1])blob(g*R*.82,R*.05,R*.26,R*.13,c.fill,g*.35)}
  if(c.ears==='tuft'){x.beginPath();x.moveTo(-R*.08,-R*.92);x.quadraticCurveTo(-R*.2,-R*1.3,R*.02,-R*1.25);x.moveTo(R*.04,-R*.94);x.quadraticCurveTo(R*.1,-R*1.32,R*.3,-R*1.15);x.stroke()}
  // 얼굴
  const fs2=c.face||1;blob(0,c.face?R*.05:0,R*(c.wide?1.12:1.04)*fs2,R*(c.wide?.88:.96)*fs2,c.fill);
  if(c.lower){x.save();x.beginPath();x.ellipse(0,0,R*1.04-lw/2,R*.96-lw/2,0,0,7);x.clip();x.beginPath();x.ellipse(-R*.42,R*.5,R*.55,R*.42,.25,0,7);x.ellipse(R*.42,R*.5,R*.55,R*.42,-.25,0,7);x.fillStyle=c.lower;x.fill();x.restore()}
  if(c.mask){x.beginPath();x.ellipse(-R*.3,R*.05,R*.4,R*.5,0,0,7);x.ellipse(R*.3,R*.05,R*.4,R*.5,0,0,7);x.ellipse(0,R*.35,R*.62,R*.45,0,0,7);x.fillStyle=c.mask;x.fill()}
  if(c.tiger){x.strokeStyle=c.tiger;x.lineWidth=lw*1.2;
    [[-.2,-.9,-.12,-.62],[0,-.95,0,-.66],[.2,-.9,.12,-.62]].forEach(([a,b,cc,d])=>{x.beginPath();x.moveTo(a*R,b*R);x.lineTo(cc*R,d*R);x.stroke()});
    for(const g of [-1,1])for(const yy of [-.15,.08]){x.beginPath();x.moveTo(g*R*1.0,yy*R);x.lineTo(g*R*.74,(yy+.05)*R);x.stroke()}
    x.strokeStyle=c.line;x.lineWidth=lw}
  if(c.band){x.beginPath();x.ellipse(0,-R*.04,R*.82,R*.2,0,0,7);x.fillStyle=c.band;x.fill()}
  // 강아지: 머리 위쪽 옆에서 시작해 얼굴 옆으로 축 늘어진 귀
  if(c.ears==='flop'){for(const g of [-1,1]){x.beginPath();x.moveTo(g*R*.3,-R*.9);x.bezierCurveTo(g*R*.95,-R*1.08,g*R*1.32,-R*.35,g*R*1.12,R*.32);x.bezierCurveTo(g*R*1.02,R*.6,g*R*.72,R*.55,g*R*.7,R*.2);x.bezierCurveTo(g*R*.68,-R*.2,g*R*.6,-R*.55,g*R*.3,-R*.62);x.closePath();x.fillStyle=c.inner;x.fill();x.stroke()}}
  if(c.stripe){x.strokeStyle=c.stripe;x.lineWidth=lw*1.1;for(const dx of [-.22,0,.22]){x.beginPath();x.moveTo(dx*R,-R*.92);x.lineTo(dx*R*.8,-R*.66);x.stroke()}x.strokeStyle=c.line;x.lineWidth=lw}
  if(c.patch){for(const g of [-1,1]){x.beginPath();x.ellipse(g*R*.36,-R*.02,R*.2,R*.26,g*-.5,0,7);x.fillStyle=c.inner;x.fill()}}
  if(c.ears==='frog'){for(const g of [-1,1]){x.beginPath();x.arc(g*R*.45,-R*.64,R*.15,0,7);x.fillStyle='#ffffff';x.fill()}}
  if(c.muzzle){x.beginPath();x.ellipse(0,R*.3,R*.36,R*.27,0,0,7);x.fillStyle=c.muzzle;x.fill()}
  // 눈
  const ey=c.ears==='frog'?-R*.64:-R*.02,ex=c.ears==='frog'?R*.45:R*.36;
  if(c.band){for(const g of [-1,1]){x.beginPath();x.arc(g*ex,ey,R*.15,0,7);x.fillStyle='#ffffff';x.fill()}}
  for(const g of [-1,1]){x.beginPath();x.arc(g*ex,ey,R*.1,0,7);x.fillStyle='#2a2121';x.fill();x.beginPath();x.arc(g*ex+R*.035,ey-R*.04,R*.035,0,7);x.fillStyle='#ffffff';x.fill()}
  // 볼
  x.fillStyle='rgba(255,120,140,.45)';for(const g of [-1,1]){x.beginPath();x.ellipse(g*R*.6,R*.3,R*.15,R*.09,0,0,7);x.fill()}
  // 코·입
  if(c.beak){x.beginPath();x.moveTo(-R*.14,R*.18);x.lineTo(R*.14,R*.18);x.lineTo(0,R*.36);x.closePath();x.fillStyle=c.beak;x.fill();x.lineWidth=lw*.7;x.stroke()}
  else{
    if(c.snout){x.beginPath();x.ellipse(0,R*.28,R*.3,R*.21,0,0,7);x.fillStyle=c.inner;x.fill();x.lineWidth=lw*.8;x.stroke();
      for(const g of [-1,1]){x.beginPath();x.ellipse(g*R*.1,R*.28,R*.05,R*.08,0,0,7);x.fillStyle=c.line;x.fill()}}
    if(c.bignose){x.beginPath();x.ellipse(0,R*.14,R*.17,R*.22,0,0,7);x.fillStyle=c.bignose;x.fill()}
    else if(c.muzzle||c.nose||kind==='cat'||kind==='bunny'||kind==='panda'){x.beginPath();x.ellipse(0,R*.2,R*.08,R*.055,0,0,7);x.fillStyle=c.line;x.fill()}
    if(!c.snout){x.lineWidth=lw*.8;x.beginPath();
    if(c.wide){x.moveTo(-R*.3,R*.25);x.quadraticCurveTo(0,R*.45,R*.3,R*.25)}
    else{const my=c.bignose?R*.4:R*.3;x.moveTo(-R*.14,my);x.quadraticCurveTo(-R*.07,my+R*.1,0,my);x.quadraticCurveTo(R*.07,my+R*.1,R*.14,my)}
    x.stroke()}
  }
  if(c.whisker){x.lineWidth=lw*.6;for(const g of [-1,1])for(const dy of [-.04,.1]){x.beginPath();x.moveTo(g*R*.62,R*(.18+dy));x.lineTo(g*R*1.05,R*(.12+dy*1.6));x.stroke()}}
  // 앞발
  if(paws){x.lineWidth=lw;for(const g of [-1,1])blob(g*R*.42,R*.92,R*.22,R*.15,c.fill)}
  x.restore();
}
// 작은 무늬들
function pawPrint(x,cx,cy,r,col){x.fillStyle=col;x.beginPath();x.ellipse(cx,cy+r*.25,r*.55,r*.45,0,0,7);x.fill();
  [[-.62,-.3],[-.22,-.62],[.22,-.62],[.62,-.3]].forEach(([dx,dy])=>{x.beginPath();x.ellipse(cx+dx*r,cy+dy*r,r*.2,r*.25,0,0,7);x.fill()})}
function boneAt(x,cx,cy,l,col,rot){x.save();x.translate(cx,cy);x.rotate(rot);x.fillStyle=col;const t=l*.16;x.fillRect(-l/2,-t/2,l,t);
  for(const g of [-1,1])for(const h of [-1,1]){x.beginPath();x.arc(g*l/2,h*t*.55,t*.6,0,7);x.fill()}x.restore()}
function dinoPrint(x,cx,cy,r,col,rot){x.save();x.translate(cx,cy);x.rotate(rot);x.fillStyle=col;x.beginPath();x.ellipse(0,r*.2,r*.42,r*.38,0,0,7);x.fill();
  for(const a of [-.55,0,.55]){x.save();x.rotate(a);x.beginPath();x.moveTo(-r*.13,-r*.05);x.lineTo(0,-r*.85);x.lineTo(r*.13,-r*.05);x.fill();x.restore()}x.restore()}
function patternGrid(A,g,fn){for(let yy=g*.5,row=0;yy<A.H+g;yy+=g,row++)for(let xx=(row%2?g*.5:0)+g*.25;xx<A.W+g;xx+=g)fn(xx,yy,row)}
// 칸마다 아래 모서리에서 빼꼼 (앞발을 칸 아래 테두리에 걸침) + 문구 칸 왼쪽에 하나 더
function critterDeco(kinds){const fn=(x,A,r)=>{
  A.slots.forEach((sl,i)=>{const Rr=Math.min(sl.w,sl.h)*.13,side=A.slots.some(t=>t!==sl&&Math.abs(t.y-sl.y)<1),right=side?sl.x+sl.w/2>A.W/2:(A.slots.length-1-i)%2===0, /* 한 줄이면 아래 칸부터 오른쪽·왼쪽 번갈아 (문구 칸 캐릭터와 안 겹치게) */cx=right?sl.x+sl.w-Rr*1.35:sl.x+Rr*1.35;
    critter(x,cx,sl.y+sl.h-Rr*.88,Rr,kinds[i%kinds.length],true)});
  A.footers.forEach((ft,i)=>{const Rr=Math.min(ft.h*.27,ft.w*.08);critter(x,ft.x+Rr*1.6,ft.y+ft.h*.5,Rr,kinds[(i+1)%kinds.length],false)});
};fn.footerPet=true;return fn}
// ---------- 테마 소품 ----------
function snowflake(x,cx,cy,r,col){x.save();x.translate(cx,cy);x.strokeStyle=col;x.lineWidth=Math.max(1.2,r*.16);x.lineCap='round';
  for(let i=0;i<6;i++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(0,0);x.lineTo(0,-r);x.moveTo(0,-r*.55);x.lineTo(-r*.25,-r*.78);x.moveTo(0,-r*.55);x.lineTo(r*.25,-r*.78);x.stroke()}x.restore()}
function leafAt(x,cx,cy,l,rot,col){x.save();x.translate(cx,cy);x.rotate(rot);x.fillStyle=col;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.5,-l*.35,l,0);x.quadraticCurveTo(l*.5,l*.35,0,0);x.fill();x.restore()}
function seedAt(x,cx,cy,r,rot){x.save();x.translate(cx,cy);x.rotate(rot);x.fillStyle='rgba(120,90,60,.22)';x.beginPath();x.moveTo(0,-r);x.quadraticCurveTo(r*.7,0,0,r);x.quadraticCurveTo(-r*.7,0,0,-r);x.fill();x.restore()}
function petalFlower(x,cx,cy,r,rot,col,center){x.save();x.translate(cx,cy);x.rotate(rot);x.fillStyle=col;
  for(let i=0;i<5;i++){x.rotate(Math.PI*2/5);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(-r*.55,-r*.35,-r*.4,-r*1.05,-r*.1,-r);x.lineTo(0,-r*.82);x.lineTo(r*.1,-r);x.bezierCurveTo(r*.4,-r*1.05,r*.55,-r*.35,0,0);x.fill()}
  x.fillStyle=center;x.beginPath();x.arc(0,0,r*.18,0,7);x.fill();x.restore()}
function partyHat(x,cx,cy,h,rot,c1,c2){x.save();x.translate(cx,cy);x.rotate(rot);const w=h*.62;
  x.beginPath();x.moveTo(-w/2,0);x.lineTo(0,-h);x.lineTo(w/2,0);x.closePath();x.fillStyle=c1;x.fill();x.save();x.clip();x.fillStyle=c2;
  for(let i=0;i<4;i++){x.beginPath();x.moveTo(-w,-h*(.15+i*.25));x.lineTo(w,-h*(.32+i*.25));x.lineTo(w,-h*(.4+i*.25));x.lineTo(-w,-h*(.23+i*.25));x.closePath();x.fill()}x.restore();
  x.strokeStyle='rgba(0,0,0,.25)';x.lineWidth=Math.max(1,h*.03);x.beginPath();x.moveTo(-w/2,0);x.lineTo(0,-h);x.lineTo(w/2,0);x.closePath();x.stroke();
  x.fillStyle='#ffffff';x.beginPath();x.arc(0,-h,h*.12,0,7);x.fill();x.stroke();x.restore()}
function gradCap(x,cx,cy,w,rot){x.save();x.translate(cx,cy);x.rotate(rot);x.fillStyle='#1d2340';x.strokeStyle='#0b0f22';x.lineWidth=Math.max(1,w*.02);
  x.beginPath();x.moveTo(-w*.32,0);x.lineTo(w*.32,0);x.lineTo(w*.28,w*.22);x.quadraticCurveTo(0,w*.3,-w*.28,w*.22);x.closePath();x.fill();
  x.beginPath();x.moveTo(0,-w*.25);x.lineTo(w*.55,0);x.lineTo(0,w*.12);x.lineTo(-w*.55,0);x.closePath();x.fill();x.stroke();
  x.strokeStyle='#f2c94c';x.lineWidth=Math.max(1.5,w*.03);x.beginPath();x.moveTo(0,-w*.06);x.lineTo(w*.4,w*.02);x.lineTo(w*.4,w*.32);x.stroke();
  x.fillStyle='#f2c94c';x.fillRect(w*.37,w*.3,w*.06,w*.12);x.restore()}
function balloon(x,cx,cy,r,col){x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=Math.max(1,r*.06);x.beginPath();x.moveTo(cx,cy+r*1.15);x.quadraticCurveTo(cx-r*.3,cy+r*1.8,cx+r*.1,cy+r*2.4);x.stroke();
  x.fillStyle=col;x.beginPath();x.ellipse(cx,cy,r*.85,r,0,0,7);x.fill();x.beginPath();x.moveTo(cx-r*.15,cy+r*1.12);x.lineTo(cx+r*.15,cy+r*1.12);x.lineTo(cx,cy+r*.95);x.fill();
  x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(cx-r*.3,cy-r*.4,r*.16,r*.26,-.4,0,7);x.fill()}
function starfish(x,cx,cy,r,rot,col){x.save();x.translate(cx,cy);x.rotate(rot);starPath(x,0,0,r,.5);x.fillStyle=col;x.fill();x.fillStyle='rgba(255,255,255,.55)';
  for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5;x.beginPath();x.arc(Math.cos(a)*r*.45,Math.sin(a)*r*.45,r*.07,0,7);x.fill()}x.restore()}
function lights(x,x0,x1,y,r,cols){const n=Math.max(3,Math.round((x1-x0)/(r*4.2)));x.strokeStyle='#2e5b2e';x.lineWidth=Math.max(1.5,r*.18);x.beginPath();
  for(let i=0;i<=n;i++){const px=x0+(x1-x0)*i/n;if(i===0)x.moveTo(px,y);else x.quadraticCurveTo(px-(x1-x0)/n/2,y+r*1.4,px,y)}x.stroke();
  for(let i=0;i<n;i++){const px=x0+(x1-x0)*(i+.5)/n,py=y+r*1.05;x.fillStyle='#2e5b2e';x.fillRect(px-r*.3,py-r*.55,r*.6,r*.45);x.fillStyle=cols[i%cols.length];x.beginPath();x.ellipse(px,py+r*.45,r*.5,r*.72,0,0,7);x.fill();
    x.fillStyle='rgba(255,255,255,.6)';x.beginPath();x.arc(px-r*.15,py+r*.25,r*.13,0,7);x.fill()}}
// 칸 위쪽 바깥 모서리 위치 (여러 줄이면 바깥쪽, 한 줄이면 번갈아)
function cornerSide(A,sl,i){const side=A.slots.some(t=>t!==sl&&Math.abs(t.y-sl.y)<1);return side?sl.x+sl.w/2>A.W/2:i%2===0}
// ---------- 스토리 프레임용 도구 (손그림 느낌: 둥근 칸, 굵은 선, 말풍선, 몸통 있는 캐릭터) ----------
// 사진 칸 모서리를 둥글게 깎고(바깥을 배경색으로 칠함) 굵은 선으로 테두리
function roundSlots(x,A,bg,line,lw,rr){A.slots.forEach(sl=>{const r=Math.min(rr,sl.w*.12,sl.h*.12);
  x.save();x.beginPath();x.rect(sl.x-1,sl.y-1,sl.w+2,sl.h+2);x.roundRect(sl.x,sl.y,sl.w,sl.h,r);x.fillStyle=bg;x.fill('evenodd');x.restore();
  x.save();x.strokeStyle=line;x.lineWidth=lw;x.beginPath();x.roundRect(sl.x,sl.y,sl.w,sl.h,r);x.stroke();x.restore()})}
// 한 칸을 하트 모양으로 (하트 밖은 배경색)
function heartSlot(x,sl,bg,line,lw){const cx=sl.x+sl.w/2,cy=sl.y+sl.h*.5,r=Math.min(sl.w*.36,sl.h*.5);
  const hp=()=>{x.moveTo(cx,cy+r*.95);x.bezierCurveTo(cx-r*1.5,cy-r*.05,cx-r*.75,cy-r*1.2,cx,cy-r*.42);x.bezierCurveTo(cx+r*.75,cy-r*1.2,cx+r*1.5,cy-r*.05,cx,cy+r*.95)};
  x.save();x.beginPath();x.rect(sl.x-2,sl.y-2,sl.w+4,sl.h+4);hp();x.fillStyle=bg;x.fill('evenodd');x.beginPath();hp();x.strokeStyle=line;x.lineWidth=lw;x.stroke();x.restore()}
// 말풍선 (꼬리는 아래 왼쪽/오른쪽)
function speech(x,cx,cy,text,size,tail,line){x.save();x.font=size+'px "Do Hyeon","Malgun Gothic",sans-serif';const w=x.measureText(text).width+size*1.1,h=size*1.55;
  x.fillStyle='#fff';x.strokeStyle=line||'#3b2f2f';x.lineWidth=Math.max(2,size*.09);x.lineJoin='round';
  x.beginPath();x.roundRect(cx-w/2,cy-h/2,w,h,h*.5);x.fill();x.stroke();
  const tx=cx+(tail>0?w*.18:-w*.18);x.beginPath();x.moveTo(tx-size*.25,cy+h/2-1);x.lineTo(tx+tail*size*.35,cy+h/2+size*.55);x.lineTo(tx+size*.25,cy+h/2-1);x.fill();x.stroke();
  x.fillStyle='#fff';x.fillRect(tx-size*.22,cy+h/2-x.lineWidth*1.5,size*.44,x.lineWidth*2);
  x.fillStyle=line||'#3b2f2f';x.textAlign='center';x.textBaseline='middle';x.fillText(text,cx,cy+size*.04);x.restore()}
// 몸통이 있는 캐릭터 (머리 가운데 cx,cy / 머리 반지름 R)
function critterBody(x,cx,cy,R,kind,opt){const c=CRITTERS[kind]||CRITTERS.bear,lw=Math.max(1.5,R*.075);opt=opt||{};
  x.save();x.lineWidth=lw;x.strokeStyle=c.line;x.fillStyle=c.mask?c.fill:c.fill;
  // 몸통·발
  x.beginPath();x.ellipse(cx,cy+R*1.2,R*.72,R*.62,0,0,7);x.fill();x.stroke();
  if(c.mask||c.lower){x.beginPath();x.ellipse(cx,cy+R*1.3,R*.42,R*.4,0,0,7);x.fillStyle=c.mask||c.lower;x.fill()}
  x.fillStyle=c.fill;for(const g of [-1,1]){x.beginPath();x.ellipse(cx+g*R*.38,cy+R*1.78,R*.26,R*.14,0,0,7);x.fill();x.stroke()}
  // 팔 (위로 들기 / 내리기)
  for(const g of [-1,1]){const up=opt.armsUp;x.beginPath();x.ellipse(cx+g*R*.72,cy+R*(up?.75:1.15),R*.18,R*.3,g*(up?-.9:.5),0,7);x.fillStyle=c.fill;x.fill();x.stroke()}
  x.restore();critter(x,cx,cy,R,kind,false);
  if(opt.crown)crownAt(x,cx,cy-R*.98,R*.8);
  if(opt.pom)for(const g of [-1,1])pompom(x,cx+g*R*.95,cy+R*(opt.armsUp?.45:1.1),R*.32,opt.pom[g<0?0:1]);
}
function crownAt(x,cx,cy,w){x.save();x.fillStyle='#ffd23f';x.strokeStyle='#8a6a00';x.lineWidth=Math.max(1.5,w*.05);x.lineJoin='round';x.beginPath();
  x.moveTo(cx-w/2,cy);x.lineTo(cx-w/2,cy-w*.42);x.lineTo(cx-w/4,cy-w*.2);x.lineTo(cx,cy-w*.5);x.lineTo(cx+w/4,cy-w*.2);x.lineTo(cx+w/2,cy-w*.42);x.lineTo(cx+w/2,cy);x.closePath();x.fill();x.stroke();
  x.fillStyle='#ff6b8b';x.beginPath();x.arc(cx,cy-w*.15,w*.08,0,7);x.fill();x.restore()}
function pompom(x,cx,cy,r,col){x.save();x.fillStyle=col;for(let i=0;i<9;i++){const a=i*Math.PI*2/9;x.beginPath();x.arc(cx+Math.cos(a)*r*.55,cy+Math.sin(a)*r*.55,r*.48,0,7);x.fill()}
  x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.arc(cx-r*.2,cy-r*.2,r*.25,0,7);x.fill();x.restore()}
function wand(x,cx,cy,len,rot){x.save();x.translate(cx,cy);x.rotate(rot);x.strokeStyle='#7a5ec2';x.lineWidth=Math.max(2,len*.06);x.lineCap='round';x.beginPath();x.moveTo(0,0);x.lineTo(0,-len);x.stroke();
  starPath(x,0,-len-len*.18,len*.26,.45);x.fillStyle='#ffd23f';x.fill();x.strokeStyle='#8a6a00';x.lineWidth=Math.max(1.5,len*.03);x.stroke();x.restore()}
function moonAt(x,cx,cy,r){x.save();x.fillStyle='#ffe9a8';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(cx+r*.45,cy-r*.25,r*.85,0,7);x.fill();x.restore()}
function speedLines(x,cx,cy,r0,r1,n,col){x.save();x.strokeStyle=col;x.lineCap='round';for(let i=0;i<n;i++){const a=i*Math.PI*2/n+.1;x.lineWidth=Math.max(1,r0*.05);x.beginPath();x.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);x.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);x.stroke()}x.restore()}
// 칸 안 아래 모서리에서 빼꼼(앞발) / 칸 위에 걸터앉기 용 위치 계산
// 캐릭터(cx,cy,R) 머리 위 말풍선. 칸 안쪽으로 조금 비켜서, 꼬리는 캐릭터 쪽
function bubbleOver(x,cx,cy,R,right,text,line){speech(x,cx+(right?-1:1)*R*.55,cy-R*2.05,text,R*.58,right?1:-1,line)}
const slotR=sl=>Math.min(sl.w,sl.h)*.17;
function storyDeco(draw){const fn=(x,A,r)=>draw(x,A,r);fn.footerPet=true;return fn}
const STYLES={
  classic:{name:'화이트',ink:'#2a2a2a',
    bg(x,A){x.fillStyle='#fbfaf6';x.fillRect(0,0,A.W,A.H)},
    deco(x,A){x.strokeStyle='rgba(0,0,0,.14)';x.lineWidth=2;A.slots.forEach(s=>x.strokeRect(s.x-7,s.y-7,s.w+14,s.h+14))}},
  film:{name:'필름',ink:'#efeae0',
    bg(x,A){x.fillStyle='#151515';x.fillRect(0,0,A.W,A.H)},
    deco(x,A){
      const m=marg(A),hl=Math.max(8,m.l*.42),hr=Math.max(8,m.r*.42),hh=hl*1.3,gap=hh*.95;x.fillStyle='#e9e4d8';
      for(let y=gap*.6;y<A.H-hh;y+=hh+gap){x.beginPath();x.roundRect(m.l*.29,y,hl,hh,3);x.fill();x.beginPath();x.roundRect(A.W-m.r*.29-hr,y,hr,hh,3);x.fill()}
      const fs=Math.max(11,Math.round(m.l*.36));x.fillStyle='#e8a33d';x.font=fs+'px "Do Hyeon",sans-serif';x.textBaseline='top';
      A.slots.forEach((sl,i)=>x.fillText((i+1)+'A  ▸',sl.x+2,sl.y+sl.h+3));
    }},
  kraft:{name:'크라프트',ink:'#4a2f1c',font:'Black Han Sans',
    bg(x,A,r){x.fillStyle='#c8a37d';x.fillRect(0,0,A.W,A.H);speckle(x,A,r,Math.round(A.W*A.H/700),['rgba(92,62,34,.16)','rgba(255,244,226,.16)','rgba(70,45,25,.1)'],1.4);ring(x,A,9,'#fbf8f1')}},
  ginghamPink:{name:'깅엄 핑크',ink:'#c44569',panel:'#fffaf8',
    bg(x,A){x.fillStyle='#fff';x.fillRect(0,0,A.W,A.H);const b=Math.max(14,A.W/22);x.fillStyle='rgba(236,120,150,.26)';
      for(let p=0;p<A.W;p+=b*2)x.fillRect(p,0,b,A.H);for(let p=0;p<A.H;p+=b*2)x.fillRect(0,p,A.W,b);ring(x,A,6,'#fff')}},
  ginghamBlue:{name:'깅엄 블루',ink:'#2f5d9e',panel:'#f8fbff',
    bg(x,A){x.fillStyle='#fff';x.fillRect(0,0,A.W,A.H);const b=Math.max(14,A.W/22);x.fillStyle='rgba(84,132,206,.24)';
      for(let p=0;p<A.W;p+=b*2)x.fillRect(p,0,b,A.H);for(let p=0;p<A.H;p+=b*2)x.fillRect(0,p,A.W,b);ring(x,A,6,'#fff')}},
  navyDots:{name:'네이비 도트',ink:'#ffffff',panel:'#1f2a44',
    bg(x,A){x.fillStyle='#1f2a44';x.fillRect(0,0,A.W,A.H);const g=Math.max(26,A.W/24),rad=g*.16;x.fillStyle='rgba(255,255,255,.9)';
      for(let row=0,y=g/2;y<A.H+g;y+=g,row++)for(let xx=row%2?g:g/2;xx<A.W+g;xx+=g){x.beginPath();x.arc(xx,y,rad,0,7);x.fill()}}},
  riso:{name:'리소',ink:'#2f63c9',font:'Black Han Sans',
    bg(x,A,r){x.fillStyle='#f2ede2';x.fillRect(0,0,A.W,A.H);x.save();x.globalCompositeOperation='multiply';
      x.fillStyle='rgba(255,98,86,.9)';x.beginPath();x.arc(A.W*.92,A.H*.05,A.W*.32,0,7);x.fill();
      x.fillStyle='rgba(47,99,201,.82)';x.beginPath();x.arc(A.W*.02,A.H*.5,A.W*.24,0,7);x.fill();
      x.fillStyle='rgba(255,98,86,.85)';x.beginPath();x.arc(-A.W*.02,A.H*1.0,A.W*.14,0,7);x.fill();x.restore();
      speckle(x,A,r,Math.round(A.W*A.H/1500),['rgba(0,0,0,.06)'],1)}},
  tape:{name:'마스킹 테이프',ink:'#4b4b4b',font:'Gaegu',fontScale:1.15,
    bg(x,A,r){x.fillStyle='#f6f3ec';x.fillRect(0,0,A.W,A.H);speckle(x,A,r,Math.round(A.W*A.H/2500),['rgba(0,0,0,.035)'],1.2);ring(x,A,7,'#ffffff')},
    deco(x,A,r){const cols=['rgba(229,210,160,.86)','rgba(240,186,186,.82)','rgba(180,210,226,.84)'];
      A.slots.forEach((sl,i)=>{const w=Math.min(sl.w*.34,A.W*.2),h=w*.3,c=cols[i%cols.length];
        tape(x,sl.x+w*.25,sl.y+h*.15,w,h,-14+r()*6,c);tape(x,sl.x+sl.w-w*.25,sl.y+sl.h-h*.15,w,h,-14+r()*6,c)})}},
  doodle:{name:'낙서',ink:'#2f63c9',font:'Nanum Pen Script',fontScale:1.45,
    bg(x,A){x.fillStyle='#ffffff';x.fillRect(0,0,A.W,A.H)},
    deco(x,A,r){const cols=['#ff5a5f','#2f63c9','#f2b705','#2bb07f'],lw=Math.max(4,A.W*.0075);
      A.slots.forEach((sl,i)=>{const c=cols[i%cols.length],sz=Math.min(sl.w,sl.h)*.13,corner=i%2;
        const cx=corner?sl.x+sl.w-sz*.4:sl.x+sz*.4,cy=sl.y+sz*.3;
        const kind=i%3;
        if(kind===0)marker(x,()=>starPath(x,cx,cy,sz,.45),c,lw,r);
        else if(kind===1)marker(x,()=>heartPath(x,cx,cy,sz*.8),c,lw,r);
        else marker(x,()=>{x.beginPath();for(let t=0;t<14;t+=.2){const rr=sz*.08*t;x.lineTo(cx+Math.cos(t)*rr,cy+Math.sin(t)*rr)}},c,lw,r);
        x.fillStyle=cols[(i+1)%cols.length];sparkle(x,corner?sl.x+sz*.5:sl.x+sl.w-sz*.5,sl.y+sl.h-sz*.4,sz*.35);
      });
    }},
  graph:{name:'모눈종이',ink:'#2b4a7a',
    bg(x,A){x.fillStyle='#fcfcf8';x.fillRect(0,0,A.W,A.H);const g=Math.max(16,A.W/38);
      for(let i=0,p=0;p<A.W;p+=g,i++){x.fillStyle=i%5?'#dbe7f3':'#b9cfe6';x.fillRect(p,0,1.5,A.H)}
      for(let i=0,p=0;p<A.H;p+=g,i++){x.fillStyle=i%5?'#dbe7f3':'#b9cfe6';x.fillRect(0,p,A.W,1.5)}
      const m=marg(A);x.fillStyle='#ef8a8a';x.fillRect(m.l*.55,0,2.5,A.H);ring(x,A,5,'#ffffff')}},
  night:{name:'밤하늘',ink:'#f3e3b3',
    bg(x,A,r){x.fillStyle='#111a33';x.fillRect(0,0,A.W,A.H);
      for(let i=0;i<Math.round(A.W*A.H/3500);i++){x.fillStyle='rgba(255,255,255,'+(.25+r()*.7)+')';x.beginPath();x.arc(r()*A.W,r()*A.H,.5+r()*1.8,0,7);x.fill()}
      x.fillStyle='#f3e3b3';const fy=A.footers[0].y;for(let i=0;i<7;i++)sparkle(x,r()*A.W,r()*fy,6+r()*Math.max(8,A.W*.018))}},
  flowers:{name:'들꽃',ink:'#c2577a',font:'Gaegu',fontScale:1.15,panel:'#fff7ee',
    bg(x,A,r){x.fillStyle='#fff7ee';x.fillRect(0,0,A.W,A.H);const cols=[['#f4a3b5','#f7d36b'],['#f7d36b','#ef8f5d'],['#a8d5ba','#fff1c1'],['#9fc6ea','#f7d36b']];
      const n=Math.round(A.W*A.H/9000);for(let i=0;i<n;i++){const [p,c]=cols[i%cols.length],sz=A.W*(.012+r()*.014);flower(x,r()*A.W,r()*A.H,sz,p,c)}
      ring(x,A,6,'#fff7ee')}},
  checker:{name:'레트로 체크',ink:'#2b2b2b',font:'Black Han Sans',panel:'#efe6d2',
    bg(x,A){x.fillStyle='#efe6d2';x.fillRect(0,0,A.W,A.H);const g=Math.max(22,A.W/14);x.fillStyle='#2b2b2b';
      for(let yy=0,i=0;yy<A.H;yy+=g,i++)for(let xx=(i%2)*g;xx<A.W;xx+=g*2)x.fillRect(xx,yy,g,g);ring(x,A,9,'#efe6d2')}},
  retro70:{name:'70s 줄무늬',ink:'#d9542b',font:'Black Han Sans',
    bg(x,A){x.fillStyle='#f4ead5';x.fillRect(0,0,A.W,A.H);const cols=['#d9542b','#ee9a3a','#f3c654','#5f9483'],m=marg(A),bh=Math.max(4,m.t*.14);
      cols.forEach((c,i)=>{x.fillStyle=c;x.fillRect(0,m.t*.18+i*bh,A.W,bh*.82);x.fillRect(0,A.H-m.t*.18-(i+1)*bh,A.W,bh*.82)})}},
  lavender:{name:'라벤더',ink:'#5d4e8c',
    bg(x,A,r){x.fillStyle='#e8e2f4';x.fillRect(0,0,A.W,A.H);ring(x,A,8,'#ffffff');x.fillStyle='rgba(255,255,255,.9)';const fy=A.footers[0].y;for(let i=0;i<9;i++)sparkle(x,r()*A.W,r()*fy,5+r()*Math.max(6,A.W*.012))}},
  newspaper:{name:'신문',ink:'#1b1b1b',font:'Black Han Sans',
    bg(x,A,r){x.fillStyle='#eee9dc';x.fillRect(0,0,A.W,A.H);const g=Math.max(9,A.W/80);x.fillStyle='rgba(0,0,0,.06)';
      for(let yy=0,i=0;yy<A.H;yy+=g,i++)for(let xx=(i%2)*g/2;xx<A.W;xx+=g){x.beginPath();x.arc(xx,yy,g*.2,0,7);x.fill()}
      speckle(x,A,r,Math.round(A.W*A.H/2200),['rgba(0,0,0,.05)'],1)},
    deco(x,A){const o=Math.min(8,slotGap(A)/2-1);x.strokeStyle='#1b1b1b';
      A.slots.forEach(sl=>{x.lineWidth=3;x.strokeRect(sl.x-1.5,sl.y-1.5,sl.w+3,sl.h+3);x.lineWidth=1;x.strokeRect(sl.x-o,sl.y-o,sl.w+o*2,sl.h+o*2)});
      A.footers.forEach(ft=>{x.fillStyle='#1b1b1b';const l=ft.x+ft.w*.07,w=ft.w*.86;x.fillRect(l,ft.y+ft.h*.1,w,3);x.fillRect(l,ft.y+ft.h*.1+6,w,1);x.fillRect(l,ft.y+ft.h*.92,w,1)})}},
  comic:{name:'만화',ink:'#111111',font:'Black Han Sans',panel:'#ffffff',
    bg(x,A){x.fillStyle='#ffd23f';x.fillRect(0,0,A.W,A.H);const g=Math.max(11,A.W/52);x.fillStyle='rgba(235,90,40,.32)';
      for(let yy=0,i=0;yy<A.H;yy+=g,i++)for(let xx=(i%2)*g/2;xx<A.W;xx+=g){x.beginPath();x.arc(xx,yy,g*(.1+.26*yy/A.H),0,7);x.fill()}},
    deco(x,A,r){x.strokeStyle='#111';x.lineWidth=Math.max(5,A.W*.01);x.lineJoin='miter';A.slots.forEach(sl=>x.strokeRect(sl.x,sl.y,sl.w,sl.h));
      A.footers.forEach(ft=>{const i=Math.round(ft.h*.08);x.lineWidth=Math.max(3,A.W*.006);x.beginPath();x.roundRect(ft.x+i+6,ft.y+i,ft.w-i*2-12,ft.h-i*2,Math.min(16,ft.h*.12));x.stroke()});
      const burst=(cx,cy,R,fill)=>{x.beginPath();const n=12;for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,rr=i%2?R*.6:R*(.92+r()*.16);x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}
        x.closePath();x.fillStyle=fill;x.fill();x.lineWidth=Math.max(3,R*.08);x.stroke()};
      const a=A.slots[0],b=A.slots[A.slots.length-1],Ra=Math.min(a.w,a.h)*.12;
      burst(a.x+a.w-Ra*.35,a.y+Ra*.35,Ra,'#ff4d4d');if(b!==a)burst(b.x+Ra*.35,b.y+b.h-Ra*.35,Ra*.85,'#3fa9f5')}},
  y2k:{name:'Y2K 크롬',ink:'#5a3fd0',font:'Black Han Sans',
    bg(x,A,r){const g=x.createLinearGradient(0,0,A.W,A.H);g.addColorStop(0,'#c3b4ff');g.addColorStop(.5,'#a6e0ff');g.addColorStop(1,'#ffbde9');x.fillStyle=g;x.fillRect(0,0,A.W,A.H);
      x.fillStyle='rgba(255,255,255,.95)';for(let i=0;i<14;i++)sparkle(x,r()*A.W,r()*A.H,3+r()*A.W*.012);ring(x,A,5,'rgba(255,255,255,.92)')},
    deco(x,A,r){const chrome=(cx,cy,R)=>{const gg=x.createLinearGradient(cx-R,cy-R,cx+R,cy+R);gg.addColorStop(0,'#ffffff');gg.addColorStop(.42,'#d3dbea');gg.addColorStop(.52,'#8a96b3');gg.addColorStop(.7,'#e8edf6');gg.addColorStop(1,'#ffffff');
        x.fillStyle=gg;starPath(x,cx,cy,R,.4);x.fill();x.strokeStyle='rgba(70,80,120,.45)';x.lineWidth=Math.max(1,R*.04);x.stroke()};
      A.slots.forEach((sl,i)=>{const R=Math.min(sl.w,sl.h)*(.1+r()*.03);if(i%2)chrome(sl.x+sl.w-R*.3,sl.y+sl.h-R*.3,R);else chrome(sl.x+R*.3,sl.y+R*.3,R)})}},
  ribbon:{name:'리본',ink:'#c0587e',font:'Gaegu',fontScale:1.15,panel:'#fff6f9',
    bg(x,A){x.fillStyle='#ffe3ec';x.fillRect(0,0,A.W,A.H);const g=Math.max(18,A.W/30);x.fillStyle='rgba(255,255,255,.8)';
      for(let yy=g/2,i=0;yy<A.H;yy+=g,i++)for(let xx=(i%2?g:g/2);xx<A.W;xx+=g){x.beginPath();x.arc(xx,yy,g*.1,0,7);x.fill()}ring(x,A,6,'#ffffff')},
    deco(x,A){A.slots.forEach((sl,i)=>{const R=Math.min(sl.w,sl.h)*.1;bow(x,i%2?sl.x+sl.w-R*.25:sl.x+R*.25,sl.y+R*.05,R,'#f08bab','rgba(150,40,80,.35)')})}},
  ticket:{name:'티켓',ink:'#b23a2e',font:'Black Han Sans',
    bg(x,A){x.fillStyle='#f6ecd6';x.fillRect(0,0,A.W,A.H);const m=marg(A),ins=Math.max(5,Math.min(m.l,m.t)*.35);
      x.strokeStyle='#b23a2e';x.lineWidth=2;x.strokeRect(ins,ins,A.W-ins*2,A.H-ins*2);
      ring(x,A,4,'#b23a2e');ring(x,A,2,'#f6ecd6');
      A.footers.forEach(ft=>{const ly=ft.y+Math.max(10,ft.h*.1);x.strokeStyle='#b23a2e';x.setLineDash([12,9]);x.lineWidth=3.5;x.beginPath();x.moveTo(ft.x+ins*3,ly);x.lineTo(ft.x+ft.w-ins*3,ly);x.stroke();x.setLineDash([]);
        // 양옆 반원 구멍 (뜯는 자리)
        x.save();x.globalCompositeOperation='destination-out';const rr=Math.max(10,ft.h*.09);x.beginPath();x.arc(ft.x,ly,rr,0,7);x.fill();x.beginPath();x.arc(ft.x+ft.w,ly,rr,0,7);x.fill();x.restore()})}},
  aurora:{name:'오로라',ink:'#3d3a6b',
    bg(x,A,r){x.fillStyle='#f5f2ff';x.fillRect(0,0,A.W,A.H);const cols=['rgba(255,150,190,.95)','rgba(130,180,255,.95)','rgba(150,240,200,.9)','rgba(255,205,130,.9)'];
      for(let i=0;i<9;i++){const cx=r()*A.W,cy=r()*A.H,Rr=A.W*(.25+r()*.35),g=x.createRadialGradient(cx,cy,0,cx,cy,Rr);g.addColorStop(0,cols[i%4]);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,A.W,A.H)}
      ring(x,A,6,'rgba(255,255,255,.9)')}},
  emerald:{name:'에메랄드 골드',ink:'#e6c97e',font:'Black Han Sans',
    bg(x,A,r){x.fillStyle='#0f3b2e';x.fillRect(0,0,A.W,A.H);speckle(x,A,r,Math.round(A.W*A.H/2500),['rgba(255,255,255,.035)'],1.5)},
    deco(x,A){const gold=x.createLinearGradient(0,0,A.W,A.H);gold.addColorStop(0,'#b38c3c');gold.addColorStop(.5,'#f3df9f');gold.addColorStop(1,'#a57f2e');
      const o=Math.min(5,slotGap(A)/2-4);x.strokeStyle=gold;
      A.slots.forEach(sl=>{x.lineWidth=2.5;x.strokeRect(sl.x-o,sl.y-o,sl.w+o*2,sl.h+o*2);const c=Math.min(sl.w,sl.h)*.07,q=o+4;x.lineWidth=1.5;
        [[sl.x-q,sl.y-q,1,1],[sl.x+sl.w+q,sl.y-q,-1,1],[sl.x-q,sl.y+sl.h+q,1,-1],[sl.x+sl.w+q,sl.y+sl.h+q,-1,-1]].forEach(([px,py,dx,dy])=>{x.beginPath();x.moveTo(px+dx*c,py);x.lineTo(px,py);x.lineTo(px,py+dy*c);x.stroke()})});
      A.footers.forEach(ft=>{x.lineWidth=1.5;x.beginPath();x.moveTo(ft.x+ft.w*.22,ft.y+ft.h*.12);x.lineTo(ft.x+ft.w*.78,ft.y+ft.h*.12);x.stroke();
        x.fillStyle=gold;x.save();x.translate(ft.x+ft.w/2,ft.y+ft.h*.12);x.rotate(Math.PI/4);const d=Math.max(4,ft.h*.03);x.fillRect(-d,-d,d*2,d*2);x.restore()})}},
  chalk:{name:'칠판',ink:'#f4f1e6',font:'Nanum Pen Script',fontScale:1.5,
    bg(x,A,r){x.fillStyle='#9a6a3e';x.fillRect(0,0,A.W,A.H);const m=Math.max(8,Math.min(marg(A).l,marg(A).t)*.42);
      const g=x.createLinearGradient(0,0,0,A.H);g.addColorStop(0,'#33503f');g.addColorStop(1,'#283f32');x.fillStyle=g;x.fillRect(m,m,A.W-m*2,A.H-m*2);
      for(let i=0;i<40;i++){x.fillStyle='rgba(255,255,255,'+(.015+r()*.03)+')';x.beginPath();x.ellipse(m+r()*(A.W-m*2),m+r()*(A.H-m*2),A.W*(.04+r()*.1),A.W*(.015+r()*.04),r()*3,0,7);x.fill()}},
    deco(x,A,r){const lw=Math.max(3,A.W*.0065),cols=['#f4f1e6','#ffd27a','#ff9fb5','#9fd8ff'];
      A.slots.forEach((sl,i)=>{const sz=Math.min(sl.w,sl.h)*.1,c=cols[i%4],cx=i%2?sl.x+sl.w-sz*.3:sl.x+sz*.3,cy=sl.y+sl.h-sz*.3,k=i%3;
        marker(x,()=>{if(k===0)starPath(x,cx,cy,sz,.45);else if(k===1)heartPath(x,cx,cy,sz*.8);else{x.beginPath();x.arc(cx,cy,sz*.7,0,7)}},c,lw,r)});
      A.footers.forEach(ft=>marker(x,()=>{x.beginPath();x.moveTo(ft.x+ft.w*.28,ft.y+ft.h*.6);x.quadraticCurveTo(ft.x+ft.w*.5,ft.y+ft.h*.64,ft.x+ft.w*.72,ft.y+ft.h*.58)},'rgba(244,241,230,.6)',lw*.7,r))}},
  sunset:{name:'노을',ink:'#ffffff',font:'Black Han Sans',
    bg(x,A,r){const g=x.createLinearGradient(0,0,0,A.H);g.addColorStop(0,'#ffc07f');g.addColorStop(.45,'#ff8193');g.addColorStop(1,'#6f4bb0');x.fillStyle=g;x.fillRect(0,0,A.W,A.H);
      x.fillStyle='rgba(255,255,255,.9)';for(let i=0;i<8;i++)sparkle(x,r()*A.W,r()*A.H,3+r()*A.W*.01);ring(x,A,5,'rgba(255,255,255,.88)')}},
  sky:{name:'하늘 구름',ink:'#2f6fb0',font:'Gaegu',fontScale:1.15,panel:'rgba(255,255,255,.82)',
    bg(x,A){const g=x.createLinearGradient(0,0,0,A.H);g.addColorStop(0,'#86ccff');g.addColorStop(1,'#d6efff');x.fillStyle=g;x.fillRect(0,0,A.W,A.H);ring(x,A,6,'#ffffff')},
    deco(x,A){x.fillStyle='#ffffff';A.slots.forEach((sl,i)=>{const R=Math.min(sl.w,sl.h)*.15;x.shadowColor='rgba(60,120,180,.18)';x.shadowBlur=R*.15;x.shadowOffsetY=R*.05;
      cloudAt(x,i%2?sl.x+sl.w-R*.45:sl.x+R*.45,sl.y+sl.h-R*.05,R);x.shadowColor='transparent'})}},
  cherry:{name:'체리',ink:'#c8102e',font:'Black Han Sans',panel:'#fffaf0',
    bg(x,A,r){x.fillStyle='#fff1dc';x.fillRect(0,0,A.W,A.H);const g=Math.max(46,A.W/8.5);
      for(let yy=g*.55,row=0;yy<A.H+g;yy+=g,row++)for(let xx=(row%2?g*.5:0)+g*.3;xx<A.W+g;xx+=g)cherryAt(x,xx+(r()-.5)*g*.15,yy,g*.15);ring(x,A,7,'#ffffff')}},
  hearts:{name:'하트 팝',ink:'#ffffff',font:'Black Han Sans',panel:'#e23d8a',
    bg(x,A,r){x.fillStyle='#ff5fa2';x.fillRect(0,0,A.W,A.H);const n=Math.round(A.W*A.H/5000),cols=['rgba(255,255,255,.88)','#ffc7e0','#d81b72'];
      for(let i=0;i<n;i++){const Rr=A.W*(.012+r()*.02);x.save();x.translate(r()*A.W,r()*A.H);x.rotate((r()-.5)*.9);heartPath(x,0,0,Rr);x.fillStyle=cols[i%3];x.fill();x.restore()}ring(x,A,6,'#ffffff')}},
  pixel:{name:'픽셀 게임',ink:'#ffffff',font:'Black Han Sans',
    bg(x,A,r){x.fillStyle='#2b2d5c';x.fillRect(0,0,A.W,A.H);const p=Math.max(6,Math.round(A.W/90));
      for(let i=0;i<Math.round(A.W*A.H/4500);i++){x.fillStyle=['#ffffff','#ffd166','#7bdff2'][i%3];x.fillRect(Math.floor(r()*A.W/p)*p,Math.floor(r()*A.H/p)*p,p,p)}
      ring(x,A,Math.min(p,slotGap(A)/2-1),'#ffffff')},
    deco(x,A){const H=['01100110','11111111','11111111','01111110','00111100','00011000'];
      A.slots.forEach((sl,i)=>{const q=Math.max(4,Math.round(Math.min(sl.w,sl.h)*.016)),ox=i%2?sl.x+sl.w-q*9:sl.x+q,oy=sl.y+q;
        H.forEach((row,ry)=>[...row].forEach((c,cx)=>{if(c==='1'){x.fillStyle='#1b1b2f';x.fillRect(ox+cx*q+q*.25,oy+ry*q+q*.25,q,q)}}));
        H.forEach((row,ry)=>[...row].forEach((c,cx)=>{if(c==='1'){x.fillStyle=ry<2&&cx<3?'#ff9fb0':'#ff4f6d';x.fillRect(ox+cx*q,oy+ry*q,q,q)}}))})}},
  leaves:{name:'초록 잎',ink:'#3f6b3a',font:'Gaegu',fontScale:1.15,
    bg(x,A){x.fillStyle='#f2f0e4';x.fillRect(0,0,A.W,A.H);ring(x,A,6,'#ffffff')},
    deco(x,A,r){const leaf=(cx,cy,Ln,a,col)=>{x.save();x.translate(cx,cy);x.rotate(a);x.fillStyle=col;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(Ln*.5,-Ln*.3,Ln,0);x.quadraticCurveTo(Ln*.5,Ln*.3,0,0);x.fill();
        x.strokeStyle='rgba(255,255,255,.45)';x.lineWidth=Math.max(1,Ln*.025);x.beginPath();x.moveTo(Ln*.06,0);x.lineTo(Ln*.88,0);x.stroke();x.restore()};
      const cols=['#6f9f5a','#8db87a','#4f7f45'];
      A.slots.forEach((sl,i)=>{const Ln=Math.min(sl.w,sl.h)*.17,tl=i%2===0,cx=tl?sl.x+Ln*.1:sl.x+sl.w-Ln*.1,cy=tl?sl.y+Ln*.1:sl.y+sl.h-Ln*.1,rot=tl?0:Math.PI;
        [-.28,.18,Math.PI/2-.18,Math.PI/2+.28].forEach((a,k)=>leaf(cx,cy,Ln*(.75+r()*.35),rot+a,cols[k%3]))})}},
  mono:{name:'미니멀 블랙',ink:'#ffffff',
    bg(x,A){x.fillStyle='#121212';x.fillRect(0,0,A.W,A.H)},
    deco(x,A){const o=Math.min(7,slotGap(A)/2-1);x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=1.5;A.slots.forEach(sl=>x.strokeRect(sl.x-o,sl.y-o,sl.w+o*2,sl.h+o*2));
      A.footers.forEach(ft=>{x.fillStyle='rgba(255,255,255,.5)';x.fillRect(ft.x+ft.w*.4,ft.y+ft.h*.14,ft.w*.2,1.5)})}},
  bearF:{name:'곰돌이',ink:'#8a5a33',font:'Gaegu',fontScale:1.15,
    bg(x,A){x.fillStyle='#f8ecdc';x.fillRect(0,0,A.W,A.H);patternGrid(A,Math.max(40,A.W/9),(px,py,row)=>pawPrint(x,px,py,Math.max(7,A.W*.012),'rgba(201,147,102,.22)'));ring(x,A,6,'#ffffff')},
    deco:critterDeco(['bear'])},
  catF:{name:'고양이',ink:'#c06a1f',font:'Gaegu',fontScale:1.15,
    bg(x,A){x.fillStyle='#fff1e0';x.fillRect(0,0,A.W,A.H);const g=Math.max(20,A.W/26);x.fillStyle='rgba(255,181,98,.28)';patternGrid(A,g,(px,py)=>{x.beginPath();x.arc(px,py,g*.14,0,7);x.fill()});ring(x,A,6,'#ffffff')},
    deco:critterDeco(['cat'])},
  bunnyF:{name:'토끼',ink:'#d0648a',font:'Gaegu',fontScale:1.15,panel:'#fff7fa',
    bg(x,A,r){x.fillStyle='#ffe6ee';x.fillRect(0,0,A.W,A.H);patternGrid(A,Math.max(36,A.W/11),(px,py)=>{heartPath(x,px,py,Math.max(5,A.W*.009));x.fillStyle='rgba(255,255,255,.85)';x.fill()});ring(x,A,6,'#ffffff')},
    deco:critterDeco(['bunny'])},
  puppyF:{name:'강아지',ink:'#4a78a8',font:'Gaegu',fontScale:1.15,
    bg(x,A,r){x.fillStyle='#e1f1ff';x.fillRect(0,0,A.W,A.H);patternGrid(A,Math.max(44,A.W/9),(px,py,row)=>boneAt(x,px,py,Math.max(16,A.W*.03),'rgba(255,255,255,.95)',row%2?.5:-.5));ring(x,A,6,'#ffffff')},
    deco:critterDeco(['puppy'])},
  chickF:{name:'병아리',ink:'#c98a00',font:'Gaegu',fontScale:1.15,
    bg(x,A){x.fillStyle='#fff7cc';x.fillRect(0,0,A.W,A.H);patternGrid(A,Math.max(40,A.W/10),(px,py)=>flower(x,px,py,Math.max(3,A.W*.006),'rgba(255,255,255,.95)','rgba(255,200,60,.9)'));ring(x,A,6,'#ffffff')},
    deco:critterDeco(['chick'])},
  frogF:{name:'개구리',ink:'#3d7a33',font:'Gaegu',fontScale:1.15,
    bg(x,A){x.fillStyle='#e6f6dc';x.fillRect(0,0,A.W,A.H);const g=Math.max(46,A.W/8);patternGrid(A,g,(px,py)=>{x.fillStyle='rgba(134,210,115,.35)';x.beginPath();x.moveTo(px,py);x.arc(px,py,g*.16,.5,Math.PI*2-.1);x.closePath();x.fill()});ring(x,A,6,'#ffffff')},
    deco:critterDeco(['frog'])},
  dinoF:{name:'공룡',ink:'#3f8a6b',font:'Gaegu',fontScale:1.15,
    bg(x,A){x.fillStyle='#e5f7ef';x.fillRect(0,0,A.W,A.H);patternGrid(A,Math.max(44,A.W/9),(px,py,row)=>dinoPrint(x,px,py,Math.max(8,A.W*.014),'rgba(63,138,107,.18)',row%2?.3:-.3));ring(x,A,6,'#ffffff')},
    deco:critterDeco(['dino'])},
  friendsF:{name:'동물 친구들',ink:'#555555',font:'Gaegu',fontScale:1.15,
    bg(x,A,r){x.fillStyle='#fffaf0';x.fillRect(0,0,A.W,A.H);speckle(x,A,r,Math.round(A.W*A.H/3000),['rgba(255,150,170,.5)','rgba(120,190,255,.5)','rgba(255,210,80,.6)','rgba(130,210,150,.5)'],2.2);ring(x,A,6,'#ffffff')},
    deco:critterDeco(['bear','bunny','cat','puppy','panda','chick'])},
  penguinF:{name:'펭귄',ink:'#3b4766',font:'Gaegu',fontScale:1.15,
    bg(x,A,r){x.fillStyle='#e3f2ff';x.fillRect(0,0,A.W,A.H);patternGrid(A,Math.max(40,A.W/10),(px,py,row)=>snowflake(x,px,py,Math.max(6,A.W*.011),'rgba(255,255,255,.95)'));ring(x,A,6,'#ffffff')},
    deco:critterDeco(['penguin'])},
  foxF:{name:'여우',ink:'#c0601e',font:'Gaegu',fontScale:1.15,
    bg(x,A,r){x.fillStyle='#fff3e3';x.fillRect(0,0,A.W,A.H);patternGrid(A,Math.max(40,A.W/10),(px,py,row)=>leafAt(x,px,py,Math.max(12,A.W*.022),row%2?.6:-.9,['rgba(255,154,77,.35)','rgba(214,120,60,.3)'][row%2]));ring(x,A,6,'#ffffff')},
    deco:critterDeco(['fox'])},
  hamsterF:{name:'햄스터',ink:'#a8743e',font:'Gaegu',fontScale:1.15,
    bg(x,A,r){x.fillStyle='#fff6ea';x.fillRect(0,0,A.W,A.H);patternGrid(A,Math.max(30,A.W/14),(px,py,row)=>seedAt(x,px,py,Math.max(5,A.W*.009),row%2?.5:-.5));ring(x,A,6,'#ffffff')},
    deco:critterDeco(['hamster'])},
  pigF:{name:'꿀꿀 돼지',ink:'#c25a76',font:'Gaegu',fontScale:1.15,panel:'#fff5f7',
    bg(x,A){x.fillStyle='#ffd9e1';x.fillRect(0,0,A.W,A.H);const g=Math.max(20,A.W/26);x.fillStyle='rgba(255,255,255,.75)';patternGrid(A,g,(px,py)=>{x.beginPath();x.arc(px,py,g*.16,0,7);x.fill()});ring(x,A,6,'#ffffff')},
    deco:critterDeco(['pig'])},
  koalaF:{name:'코알라',ink:'#5d6470',font:'Gaegu',fontScale:1.15,
    bg(x,A,r){x.fillStyle='#eef4ef';x.fillRect(0,0,A.W,A.H);patternGrid(A,Math.max(36,A.W/11),(px,py,row)=>{for(const k of [-1,1]){x.fillStyle='rgba(120,170,140,.32)';x.beginPath();x.ellipse(px+k*A.W*.008,py+k*A.W*.006,A.W*.009,A.W*.013,k*.5,0,7);x.fill()}});ring(x,A,6,'#ffffff')},
    deco:critterDeco(['koala'])},
  sheepF:{name:'양',ink:'#7a6a5a',font:'Gaegu',fontScale:1.15,
    bg(x,A){const g=x.createLinearGradient(0,0,0,A.H);g.addColorStop(0,'#e8f6ff');g.addColorStop(1,'#e6f5d8');x.fillStyle=g;x.fillRect(0,0,A.W,A.H);x.fillStyle='#ffffff';
      patternGrid(A,Math.max(56,A.W/7),(px,py)=>cloudAt(x,px,py,Math.max(9,A.W*.018)));ring(x,A,6,'#ffffff')},
    deco:critterDeco(['sheep'])},
  tigerF:{name:'호랑이',ink:'#8a4f0c',font:'Black Han Sans',
    bg(x,A,r){x.fillStyle='#ffe2b0';x.fillRect(0,0,A.W,A.H);x.fillStyle='#4a2a0c';const m=marg(A),n=Math.round(A.H/Math.max(34,A.W/13)),tk=Math.max(5,A.W*.011);
      const brush=(x0,y0,dx,len,bend)=>{for(let t=0;t<=1;t+=.04){const px=x0+dx*len*t,py=y0+bend*len*t*t,rr=tk*Math.pow(1-t,.7)+.5;x.beginPath();x.arc(px,py,rr,0,7);x.fill()}};
      for(let i=0;i<n;i++){const y=(i+.5)*A.H/n,len=Math.max(m.l,16)*(1.1+r()*.9),b=(r()-.5)*.6;brush(-2,y,1,len,b);brush(A.W+2,y+A.H/n*.4,-1,len*(.8+r()*.4),-b)}
      ring(x,A,6,'#ffffff')},
    deco:critterDeco(['tiger'])},
  raccoonF:{name:'너구리',ink:'#4a4a55',font:'Gaegu',fontScale:1.15,
    bg(x,A,r){x.fillStyle='#f1ede6';x.fillRect(0,0,A.W,A.H);patternGrid(A,Math.max(40,A.W/10),(px,py,row)=>leafAt(x,px,py,Math.max(12,A.W*.022),row%2?2.2:-.7,'rgba(130,150,90,.3)'));ring(x,A,6,'#ffffff')},
    deco:critterDeco(['raccoon'])},
  zooF:{name:'동물원',ink:'#555555',font:'Gaegu',fontScale:1.15,
    bg(x,A,r){x.fillStyle='#fdfbf3';x.fillRect(0,0,A.W,A.H);speckle(x,A,r,Math.round(A.W*A.H/3000),['rgba(255,154,77,.5)','rgba(120,190,255,.5)','rgba(255,196,207,.7)','rgba(150,200,160,.5)'],2.2);ring(x,A,6,'#ffffff')},
    deco:critterDeco(['penguin','fox','koala','pig','tiger','sheep','hamster','raccoon'])},
  birthday:{name:'생일 파티',ink:'#e2486f',font:'Black Han Sans',
    bg(x,A,r){x.fillStyle='#fff8ef';x.fillRect(0,0,A.W,A.H);const cols=['#ff6b8b','#ffc94d','#5cc8ff','#7be0a8','#b58cff'];
      for(let i=0;i<Math.round(A.W*A.H/2600);i++){x.save();x.translate(r()*A.W,r()*A.H);x.rotate(r()*3);x.fillStyle=cols[i%5];const w=Math.max(4,A.W*.009);x.fillRect(-w/2,-w*.3,w,w*.6);x.restore()}ring(x,A,6,'#ffffff')},
    deco:(()=>{const fn=(x,A,r)=>{const cols=[['#ff6b8b','#ffd1dc'],['#5cc8ff','#d6f1ff'],['#ffc94d','#fff1c4'],['#b58cff','#ece0ff']];
      A.slots.forEach((sl,i)=>{const h=Math.min(sl.w,sl.h)*.2,right=cornerSide(A,sl,i),[c1,c2]=cols[i%4];partyHat(x,right?sl.x+sl.w-h*.35:sl.x+h*.35,sl.y+h*.62,h,right?.45:-.45,c1,c2)});
      A.footers.forEach(ft=>{const b=Math.min(ft.h*.17,ft.w*.05);balloon(x,ft.x+b*1.6,ft.y+ft.h*.38,b,'#ff6b8b');balloon(x,ft.x+b*3.1,ft.y+ft.h*.3,b*.9,'#5cc8ff')})};fn.footerPet=true;return fn})()},
  grad:{name:'졸업 축하',ink:'#f2c94c',font:'Black Han Sans',
    bg(x,A,r){x.fillStyle='#1f2a4d';x.fillRect(0,0,A.W,A.H);x.fillStyle='rgba(242,201,76,.9)';for(let i=0;i<Math.round(A.W*A.H/14000);i++){starPath(x,r()*A.W,r()*A.H,3+r()*A.W*.008,.45);x.fill()}
      speckle(x,A,r,Math.round(A.W*A.H/4000),['rgba(255,255,255,.35)'],1);ring(x,A,6,'#f2c94c');ring(x,A,3,'#1f2a4d')},
    deco(x,A){A.slots.forEach((sl,i)=>{const w=Math.min(sl.w,sl.h)*.32,right=cornerSide(A,sl,i);gradCap(x,right?sl.x+sl.w-w*.5:sl.x+w*.5,sl.y+w*.2,w,right?.25:-.25)})}},
  sakura:{name:'벚꽃',ink:'#d06b8c',font:'Gaegu',fontScale:1.15,panel:'rgba(255,255,255,.85)',
    bg(x,A,r){const g=x.createLinearGradient(0,0,0,A.H);g.addColorStop(0,'#fff0f4');g.addColorStop(1,'#ffe1ea');x.fillStyle=g;x.fillRect(0,0,A.W,A.H);
      for(let i=0;i<Math.round(A.W*A.H/5000);i++)petalFlower(x,r()*A.W,r()*A.H,A.W*(.01+r()*.012),r()*3,['#ffc4d4','#ffb0c6','#ffffff'][i%3],'#f48fb1');ring(x,A,6,'#ffffff')},
    deco(x,A,r){A.slots.forEach((sl,i)=>{const rr=Math.min(sl.w,sl.h)*.07,right=cornerSide(A,sl,i),cx=right?sl.x+sl.w-rr*.6:sl.x+rr*.6,cy=sl.y+rr*.6;
      petalFlower(x,cx,cy,rr,r()*3,'#ffb7cb','#e8638f');petalFlower(x,cx+(right?-1:1)*rr*1.5,cy+rr*.4,rr*.7,r()*3,'#ffd3df','#e8638f');petalFlower(x,cx+(right?-.5:.5)*rr,cy+rr*1.5,rr*.55,r()*3,'#ffffff','#e8638f')})}},
  xmas:{name:'크리스마스',ink:'#ffffff',font:'Black Han Sans',
    bg(x,A,r){x.fillStyle='#b71c2c';x.fillRect(0,0,A.W,A.H);for(let i=0;i<Math.round(A.W*A.H/6000);i++)snowflake(x,r()*A.W,r()*A.H,3+r()*A.W*.01,'rgba(255,255,255,.8)');ring(x,A,6,'#ffffff')},
    deco(x,A){A.slots.forEach(sl=>lights(x,sl.x-4,sl.x+sl.w+4,sl.y-2,Math.max(6,Math.min(sl.w,sl.h)*.042),['#ffd54f','#4fc3f7','#81c784','#ff8a65','#f48fb1']))}},
  ocean:{name:'바다',ink:'#ffffff',font:'Black Han Sans',
    bg(x,A,r){const g=x.createLinearGradient(0,0,0,A.H);g.addColorStop(0,'#7fd6f2');g.addColorStop(1,'#2a7fc4');x.fillStyle=g;x.fillRect(0,0,A.W,A.H);
      x.strokeStyle='rgba(255,255,255,.55)';for(let i=0;i<Math.round(A.W*A.H/9000);i++){const cx=r()*A.W,cy=r()*A.H,rr=2+r()*A.W*.008;x.lineWidth=Math.max(1,rr*.25);x.beginPath();x.arc(cx,cy,rr,0,7);x.stroke()}
      A.footers.forEach(ft=>{x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=3;for(const k of [0,1]){x.beginPath();const y=ft.y+ft.h*(.9+k*.06),wv=ft.w/8;x.moveTo(ft.x,y);for(let px=ft.x;px<ft.x+ft.w;px+=wv)x.quadraticCurveTo(px+wv/4,y-wv*.18,px+wv/2,y),x.quadraticCurveTo(px+wv*.75,y+wv*.18,px+wv,y);x.stroke()}});
      ring(x,A,6,'#ffffff')},
    deco(x,A,r){A.slots.forEach((sl,i)=>{const rr=Math.min(sl.w,sl.h)*.08,right=cornerSide(A,sl,i);starfish(x,right?sl.x+sl.w-rr*.7:sl.x+rr*.7,sl.y+sl.h-rr*.7,rr,r()*1.2,['#ff8a65','#ffb74d','#f48fb1'][i%3])})}},
  rainbow:{name:'무지개',ink:'#6b5bd6',font:'Black Han Sans',
    bg(x,A){x.fillStyle='#ffffff';x.fillRect(0,0,A.W,A.H);const cols=['#ffadad','#ffd6a5','#fdffb6','#caffbf','#9bf6ff','#a0c4ff','#bdb2ff'],w=Math.max(16,A.W/18);
      x.save();x.translate(A.W/2,A.H/2);x.rotate(-Math.PI/5);for(let i=-Math.ceil(A.H/w*1.5);i<Math.ceil(A.H/w*1.5);i++){x.fillStyle=cols[((i%7)+7)%7];x.fillRect(i*w,-A.H,w,A.H*2)}x.restore();
      ring(x,A,6,'#ffffff');A.footers.forEach(ft=>{x.fillStyle='rgba(255,255,255,.88)';x.beginPath();x.roundRect(ft.x+ft.w*.04,ft.y+ft.h*.1,ft.w*.92,ft.h*.8,ft.h*.4);x.fill()})}},
  skyPicnicF:{name:'구름 소풍',ink:'#3e6aa8',font:'Gaegu',fontScale:1.15,
    bg(x,A,r){const g=x.createLinearGradient(0,0,0,A.H);g.addColorStop(0,'#bfe4ff');g.addColorStop(.75,'#e8f6ff');g.addColorStop(1,'#d7f2c4');x.fillStyle=g;x.fillRect(0,0,A.W,A.H);
      x.fillStyle='#fff';for(let i=0;i<Math.round(A.W*A.H/40000)+3;i++)cloudAt(x,r()*A.W,r()*A.H*.8,A.W*(.03+r()*.03));
      A.footers.forEach(ft=>{x.fillStyle='#a7dc85';x.beginPath();x.moveTo(ft.x,ft.y+ft.h*.35);x.quadraticCurveTo(ft.x+ft.w*.5,ft.y-ft.h*.05,ft.x+ft.w,ft.y+ft.h*.35);x.lineTo(ft.x+ft.w,ft.y+ft.h);x.lineTo(ft.x,ft.y+ft.h);x.fill();
        for(let i=0;i<6;i++)flower(x,ft.x+ft.w*(.1+i*.16),ft.y+ft.h*(.72+r()*.18),ft.h*.035,['#fff','#ffd1dc','#fff3a0'][i%3],'#ffc94d')})},
    deco:storyDeco((x,A,r)=>{roundSlots(x,A,'#e2f3ff','#4a6fa5',4,22);
      A.slots.forEach((sl,i)=>{const R=slotR(sl),right=cornerSide(A,sl,i);
        if(i%2===0)critter(x,right?sl.x+sl.w-R*1.4:sl.x+R*1.4,sl.y+sl.h-R*.88,R,['bunny','bear','puppy','chick'][i%4],true);
        else{x.fillStyle='#fff';cloudAt(x,right?sl.x+sl.w-R*.6:sl.x+R*.6,sl.y+sl.h-R*.1,R*1.2)}
        if(i===0)bubbleOver(x,right?sl.x+sl.w-R*1.4:sl.x+R*1.4,sl.y+sl.h-R*.88,R,right,'야호!','#4a6fa5')});
      A.footers.forEach(ft=>{const R=Math.min(ft.h*.24,ft.w*.07);critterBody(x,ft.x+R*1.6,ft.y+ft.h*.42,R,'puppy',{armsUp:true})})})},
  nightSnackF:{name:'밤하늘 야식',ink:'#f5e6b8',font:'Gaegu',fontScale:1.15,
    bg(x,A,r){x.fillStyle='#1f2758';x.fillRect(0,0,A.W,A.H);for(let i=0;i<Math.round(A.W*A.H/3000);i++){x.fillStyle='rgba(255,255,255,'+(.3+r()*.6)+')';x.beginPath();x.arc(r()*A.W,r()*A.H,.6+r()*1.6,0,7);x.fill()}
      x.fillStyle='#ffe9a8';for(let i=0;i<8;i++)sparkle(x,r()*A.W,r()*A.H*.85,4+r()*A.W*.012);const m=marg(A);moonAt(x,A.W-m.r*.5-A.W*.04,A.H*.02+A.W*.05,A.W*.045)},
    deco:storyDeco((x,A,r)=>{roundSlots(x,A,'#1f2758','#f5e6b8',4,22);
      A.slots.forEach((sl,i)=>{const R=slotR(sl),right=cornerSide(A,sl,i);
        const cx=right?sl.x+sl.w-R*1.4:sl.x+R*1.4,cy=sl.y+sl.h-R*.88;critter(x,cx,cy,R,['hamster','cat','bear','raccoon'][i%4],true);
        if(i===0)bubbleOver(x,cx,cy,R,right,'냠냠','#1f2758');
        if(i===A.slots.length-1&&i>0)bubbleOver(x,cx,cy,R,right,'음~','#1f2758')});
      A.footers.forEach(ft=>{const R=Math.min(ft.h*.24,ft.w*.07);critterBody(x,ft.x+R*1.6,ft.y+ft.h*.42,R,'cat')})})},
  heartRibbonF:{name:'하트 리본',ink:'#d0567e',font:'Gaegu',fontScale:1.15,
    bg(x,A,r){x.fillStyle='#ffdbe6';x.fillRect(0,0,A.W,A.H);const g=Math.max(22,A.W/26);x.fillStyle='rgba(255,255,255,.85)';
      for(let yy=g/2,i=0;yy<A.H;yy+=g,i++)for(let xx=(i%2?g:g/2);xx<A.W;xx+=g){heartPath(x,xx,yy,g*.13);x.fill()}
      x.fillStyle='#fff';for(let i=0;i<10;i++)sparkle(x,r()*A.W,r()*A.H,3+r()*A.W*.01)},
    deco:storyDeco((x,A,r)=>{roundSlots(x,A,'#ffdbe6','#c9557d',4,22);
      const last=A.slots[A.slots.length-1];if(A.slots.length>=3)heartSlot(x,last,'#ffdbe6','#c9557d',4);
      A.slots.forEach((sl,i)=>{const R=slotR(sl);if(A.slots.length>=3&&sl===last)return;
        bow(x,sl.x+R*.55,sl.y+R*.05,R*.75,'#e8547d','rgba(120,20,50,.45)');bow(x,sl.x+sl.w-R*.55,sl.y+R*.05,R*.75,'#e8547d','rgba(120,20,50,.45)');
        if(i===1||A.slots.length<3)critter(x,cornerSide(A,sl,i)?sl.x+sl.w-R*1.4:sl.x+R*1.4,sl.y+sl.h-R*.88,R,'bunny',true)});
      A.footers.forEach(ft=>{const R=Math.min(ft.h*.24,ft.w*.07);critterBody(x,ft.x+R*1.6,ft.y+ft.h*.42,R,'bunny',{armsUp:true})})})},
  cheerF:{name:'응원단',ink:'#3b2f2f',font:'Black Han Sans',
    bg(x,A,r){x.fillStyle='#ffe066';x.fillRect(0,0,A.W,A.H);const g=Math.max(24,A.W/22);x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=Math.max(1.5,g*.07);
      for(let yy=0,row=0;yy<A.H+g;yy+=g*.5,row++)for(let xx=(row%2?g/2:0);xx<A.W+g;xx+=g)for(const k of [1,.7,.4]){x.beginPath();x.arc(xx,yy,g*.5*k,Math.PI,0);x.stroke()}},
    deco:storyDeco((x,A,r)=>{roundSlots(x,A,'#ffe066','#3b2f2f',4,18);
      A.slots.forEach((sl,i)=>{const R=slotR(sl),right=cornerSide(A,sl,i),cx=right?sl.x+sl.w-R*1.4:sl.x+R*1.4,cy=sl.y+sl.h-R*.88;
        critter(x,cx,cy,R,['bear','bunny','chick','puppy','cat','panda'][i%6],true);
        pompom(x,cx-R*.9,cy+R*.75,R*.34,['#ff6b8b','#5cc8ff'][i%2]);pompom(x,cx+R*.9,cy+R*.75,R*.34,['#5cc8ff','#ff6b8b'][i%2]);
        if(i===0)bubbleOver(x,cx,cy,R,right,'화이팅!')});
      A.footers.forEach(ft=>{const R=Math.min(ft.h*.24,ft.w*.07);critterBody(x,ft.x+R*1.6,ft.y+ft.h*.42,R,'chick',{armsUp:true,pom:['#ff6b8b','#5cc8ff']})})})},
  magicF:{name:'마법 왕국',ink:'#5a4bb5',font:'Gaegu',fontScale:1.15,
    bg(x,A,r){const g=x.createLinearGradient(0,0,0,A.H);g.addColorStop(0,'#cfe6ff');g.addColorStop(1,'#e6dcff');x.fillStyle=g;x.fillRect(0,0,A.W,A.H);
      for(let i=0;i<Math.round(A.W*A.H/9000);i++){x.fillStyle=['#fff','#ffe680','#c9b8ff'][i%3];starPath(x,r()*A.W,r()*A.H,2+r()*A.W*.008,.45);x.fill()}},
    deco:storyDeco((x,A,r)=>{roundSlots(x,A,'#dde4ff','#5a4bb5',4,22);
      A.slots.forEach((sl,i)=>{const R=slotR(sl),right=cornerSide(A,sl,i),cx=right?sl.x+sl.w-R*1.4:sl.x+R*1.4,cy=sl.y+sl.h-R*.88;
        critter(x,cx,cy,R,['panda','bunny','cat','bear'][i%4],true);crownAt(x,cx,cy-R*.95,R*.75);
        wand(x,cx+(right?-1:1)*R*1.25,cy+R*.6,R*1.3,(right?-1:1)*.45);
        if(i===A.slots.length-1)bubbleOver(x,cx,cy-R*.3,R,right,'얍!','#5a4bb5')});
      A.footers.forEach(ft=>{const R=Math.min(ft.h*.24,ft.w*.07);critterBody(x,ft.x+R*1.6,ft.y+ft.h*.42,R,'panda',{crown:true,armsUp:true})})})},
  comicStoryF:{name:'만화 한 컷',ink:'#222222',font:'Gaegu',fontScale:1.2,
    bg(x,A,r){x.fillStyle='#fdfcf8';x.fillRect(0,0,A.W,A.H);A.footers.forEach(ft=>{const g=Math.max(7,ft.h*.06);x.fillStyle='rgba(0,0,0,.08)';for(let yy=ft.y;yy<ft.y+ft.h;yy+=g)for(let xx=ft.x+((yy/g)%2?g/2:0);xx<ft.x+ft.w;xx+=g){x.beginPath();x.arc(xx,yy,g*.18,0,7);x.fill()}})},
    deco:storyDeco((x,A,r)=>{roundSlots(x,A,'#fdfcf8','#222',5,16);
      const words=['헉!','?!','두근','짠!','후~','히히'];
      A.slots.forEach((sl,i)=>{const R=slotR(sl),right=cornerSide(A,sl,i),cx=right?sl.x+sl.w-R*1.4:sl.x+R*1.4,cy=sl.y+sl.h-R*.88;
        critter(x,cx,cy,R,['hamster','fox','koala','pig','sheep','tiger'][i%6],true);
        bubbleOver(x,cx,cy,R,right,words[i%words.length])});
      A.footers.forEach(ft=>{const R=Math.min(ft.h*.24,ft.w*.07);critterBody(x,ft.x+R*1.6,ft.y+ft.h*.42,R,'hamster')})})}
};
const styleCache={};
function styleCanvas(style,layKey){
  const id=style+'|'+layKey;if(styleCache[id])return styleCache[id];
  const lay=makeLayout(layKey),c=document.createElement('canvas');c.width=lay.W;c.height=lay.H;const x=c.getContext('2d');
  const A=lay.cut?{W:lay.W/2,H:lay.H,slots:lay.slots.filter(t=>t.x<lay.W/2),footers:[lay.footers[0]]}:{W:lay.W,H:lay.H,slots:lay.slots,footers:lay.footers};
  const st=STYLES[style],r=rng(hashStr(style+layKey));
  x.save();x.beginPath();x.rect(0,0,A.W,A.H);x.clip();
  st.bg(x,A,r);A.slots.forEach(t=>x.clearRect(t.x,t.y,t.w,t.h));if(st.panel)footerPanel(x,A,st.panel);if(st.deco)st.deco(x,A,r); // 판 위에 꾸밈(캐릭터 등)
  x.restore();
  if(lay.cut)x.drawImage(c,0,0,A.W,A.H,A.W,0,A.W,A.H);
  return styleCache[id]=c;
}

const FCATS=[['char','캐릭터'],['theme','행사'],['pattern','패턴·감성'],['simple','심플']];
const THEME_KEYS=['birthday','grad','sakura','xmas','ocean'];
const SIMPLE_KEYS=['classic','film','kraft','mono','emerald','newspaper','ticket','graph'];
function catOf(k){if(/F$/.test(k))return 'char';if(THEME_KEYS.includes(k))return 'theme';if(SIMPLE_KEYS.includes(k))return 'simple';return 'pattern'}
