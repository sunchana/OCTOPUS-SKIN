const CV = document.getElementById('c');
const [W, H] = stageShape(520);
const SCALE = stageScale(H, 3);   // drawn larger so the cells stay sharp; lower the 3 if it runs slowly
coverStage(CV, W, H);
CV.width = W*SCALE; CV.height = H*SCALE;
const ctx = CV.getContext('2d');
ctx.scale(SCALE, SCALE);

const [RW,RH]=stageShape(160),RN=RW*RH;
let rdA=new Float32Array(RN).fill(1),rdB=new Float32Array(RN).fill(0);
let rdnA=new Float32Array(RN),rdnB=new Float32Array(RN);
const [BW,BH]=stageShape(80),BN=BW*BH;
let bgA=new Float32Array(BN).fill(1),bgB=new Float32Array(BN).fill(0);
let bgnA=new Float32Array(BN),bgnB=new Float32Array(BN);

function seedGrid(A,B,gw,gh,n){
  A.fill(1);B.fill(0);
  for(let s=0;s<n;s++){
    const cx=(Math.random()*gw)|0,cy=(Math.random()*gh)|0,r=1+(Math.random()*3|0);
    for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){
      const x=((cx+dx)%gw+gw)%gw,y=((cy+dy)%gh+gh)%gh;
      B[y*gw+x]=1;A[y*gw+x]=0;
    }
  }
}

function rdStepGrid(A,B,nA2,nB2,gw,gh,f,k){
  const dA=0.21,dB=0.105;
  for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){
    const i=y*gw+x;
    const l=y*gw+((x-1+gw)%gw),r2=y*gw+((x+1)%gw);
    const u=((y-1+gh)%gh)*gw+x,d=((y+1)%gh)*gw+x;
    const lapA=A[l]+A[r2]+A[u]+A[d]-4*A[i];
    const lapB=B[l]+B[r2]+B[u]+B[d]-4*B[i];
    const a=A[i],b=B[i],react=a*b*b;
    nA2[i]=Math.max(0,Math.min(1,a+dA*lapA-react+f*(1-a)));
    nB2[i]=Math.max(0,Math.min(1,b+dB*lapB+react-(f+k)*b));
  }
  A.set(nA2);B.set(nB2);
}

const [EW,EH]=stageShape(180),EN=EW*EH;
let exc=new Float32Array(EN),refr=new Float32Array(EN);
let etmp=new Float32Array(EN),rtmp=new Float32Array(EN);

const MODES={
  calm:  {f:0.035,k:0.065,thresh:0.62,decay:0.93,refDecay:0.89,spark:0.010,expandMax:0.60},
  ripple:{f:0.055,k:0.062,thresh:0.42,decay:0.89,refDecay:0.84,spark:0.030,expandMax:0.85},
  alarm: {f:0.046,k:0.063,thresh:0.26,decay:0.84,refDecay:0.78,spark:0.060,expandMax:1.0},
  hide:  {f:0.022,k:0.051,thresh:0.80,decay:0.97,refDecay:0.95,spark:0.003,expandMax:0.15},
};
let curMode=MODES.calm,waveSpeed=0.18,cellSize=1.0,iridAmt=0.55,excAcc=0;

let cells=[];
function buildCells(){
  cells=[];
  const spacing=9*cellSize;
  const rows=Math.ceil(H/(spacing*0.866))+2;
  const cols=Math.ceil(W/spacing)+2;
  for(let row=-1;row<rows;row++){
    for(let col=-1;col<cols;col++){
      const xOff=(row%2)*spacing*0.5;
      const cx=col*spacing+xOff+(Math.random()-0.5)*spacing*0.35;
      const cy=row*spacing*0.866+(Math.random()-0.5)*spacing*0.35;
      if(cx<-spacing||cx>W+spacing||cy<-spacing||cy>H+spacing)continue;
      const rnd=Math.random();
      let type,baseR;
      if(rnd<0.12){type='large';baseR=(5.5+Math.random()*4.5)*cellSize;}
      else if(rnd<0.55){type='medium';baseR=(2.8+Math.random()*2.5)*cellSize;}
      else if(rnd<0.88){type='small';baseR=(1.2+Math.random()*1.8)*cellSize;}
      else{type='red';baseR=(0.8+Math.random()*1.4)*cellSize;}
      const a1=(Math.random()-0.5)*0.28,p1=Math.random()*Math.PI*2;
      const a2=(Math.random()-0.5)*0.14,p2=Math.random()*Math.PI*2;
      cells.push({x:cx,y:cy,baseR,type,phase:Math.random()*Math.PI*2,a1,p1,a2,p2});
    }
  }
}

function fullReseed(){
  seedGrid(rdA,rdB,RW,RH,280);
  seedGrid(bgA,bgB,BW,BH,120);
  exc.fill(0);refr.fill(0);
  buildCells();
  for(let i=0;i<8;i++){
    const x=(Math.random()*EW)|0,y=(Math.random()*EH)|0;
    exc[y*EW+x]=1.0;
  }
}
fullReseed();

function canvasXY(cx,cy){
  const r=CV.getBoundingClientRect();
  return[(cx-r.left)*(W/r.width),(cy-r.top)*(H/r.height)];
}
function inject(wx,wy){
  const ex=Math.min(EW-1,Math.max(0,(wx/W*EW)|0));
  const ey=Math.min(EH-1,Math.max(0,(wy/H*EH)|0));
  const er=16;
  for(let dy=-er;dy<=er;dy++)for(let dx=-er;dx<=er;dx++){
    if(dx*dx+dy*dy>er*er)continue;
    const x=((ex+dx)%EW+EW)%EW,y=((ey+dy)%EH+EH)%EH;
    if(refr[y*EW+x]<0.05)exc[y*EW+x]=1.0;
  }
  const rx=Math.min(RW-1,Math.max(0,(wx/W*RW)|0));
  const ry=Math.min(RH-1,Math.max(0,(wy/H*RH)|0));
  const rr=10;
  for(let dy=-rr;dy<=rr;dy++)for(let dx=-rr;dx<=rr;dx++){
    if(dx*dx+dy*dy>rr*rr)continue;
    const x=((rx+dx)%RW+RW)%RW,y=((ry+dy)%RH+RH)%RH;
    rdB[y*RW+x]=Math.min(1,rdB[y*RW+x]+0.8);
    rdA[y*RW+x]=Math.max(0,rdA[y*RW+x]-0.5);
  }
}
let dragging=false;
CV.addEventListener('mousedown',e=>{dragging=true;const[x,y]=canvasXY(e.clientX,e.clientY);inject(x,y);});
CV.addEventListener('mousemove',e=>{if(dragging){const[x,y]=canvasXY(e.clientX,e.clientY);inject(x,y);}});
window.addEventListener('mouseup',()=>dragging=false);
CV.addEventListener('touchstart',e=>{e.preventDefault();const[x,y]=canvasXY(e.touches[0].clientX,e.touches[0].clientY);inject(x,y);},{passive:false});
CV.addEventListener('touchmove',e=>{e.preventDefault();const[x,y]=canvasXY(e.touches[0].clientX,e.touches[0].clientY);inject(x,y);},{passive:false});

function excStep(){
  const{thresh,decay,refDecay,spark}=curMode;
  const ns=Math.ceil(spark*6);
  for(let i=0;i<ns;i++){
    const x=(Math.random()*EW)|0,y=(Math.random()*EH)|0;
    if(refr[y*EW+x]<0.05)exc[y*EW+x]=1.0;
  }
  for(let y=0;y<EH;y++)for(let x=0;x<EW;x++){
    const i=y*EW+x;
    const l=y*EW+((x-1+EW)%EW),r2=y*EW+((x+1)%EW);
    const u=((y-1+EH)%EH)*EW+x,d=((y+1)%EH)*EW+x;
    const ul=((y-1+EH)%EH)*EW+((x-1+EW)%EW),ur=((y-1+EH)%EH)*EW+((x+1)%EW);
    const dl=((y+1)%EH)*EW+((x-1+EW)%EW),dr=((y+1)%EH)*EW+((x+1)%EW);
    const cMax=Math.max(exc[l],exc[r2],exc[u],exc[d]);
    const dMax=Math.max(exc[ul],exc[ur],exc[dl],exc[dr])*0.707;
    const nMax=Math.max(cMax,dMax);
    const rx=Math.min(RW-1,(x/EW*RW)|0),ry=Math.min(RH-1,(y/EH*RH)|0);
    const rdMod=rdB[ry*RW+rx]*0.15;
    let s=exc[i];
    if(s<thresh&&nMax>thresh+rdMod&&refr[i]<0.05)s=0.9+Math.random()*0.1;
    etmp[i]=s*decay;
    rtmp[i]=Math.max(0,(refr[i]+(s>0.5?0.045:0))*refDecay);
  }
  exc.set(etmp);refr.set(rtmp);
}

function sampleExc(wx,wy){
  const gx=Math.min(EW-1,Math.max(0,(wx/W*EW)|0));
  const gy=Math.min(EH-1,Math.max(0,(wy/H*EH)|0));
  return exc[gy*EW+gx];
}
function sampleRdB(wx,wy){
  const gx=Math.min(RW-1,Math.max(0,(wx/W*RW)|0));
  const gy=Math.min(RH-1,Math.max(0,(wy/H*RH)|0));
  return rdB[gy*RW+gx];
}

const bgCanvas=document.createElement('canvas');
bgCanvas.width=W;bgCanvas.height=H;
const bgCtx=bgCanvas.getContext('2d');
const imgData=bgCtx.createImageData(W,H);
function drawBackground(){
  const d=imgData.data;
  const ir=iridAmt;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=(y*W+x)*4;
    const gx=Math.min(BW-1,(x*(BW/W))|0);
    const gy=Math.min(BH-1,(y*(BH/H))|0);
    const b=bgB[gy*BW+gx],a=bgA[gy*BW+gx];
    const ex=sampleExc(x,y)*0.5;
    const rv=(118+b*ir*35+a*12+ex*40)|0;
    const gv=(148+b*ir*110+a*8+ex*60)|0;
    const bv=(200+b*ir*30-a*18+ex*20)|0;
    d[i]=Math.min(255,Math.max(0,rv));
    d[i+1]=Math.min(255,Math.max(0,gv));
    d[i+2]=Math.min(255,Math.max(0,bv));
    d[i+3]=255;
  }
  bgCtx.putImageData(imgData,0,0);
  ctx.drawImage(bgCanvas,0,0,W,H);
}

function drawCells(){
  const em=curMode.expandMax;
  cells.forEach(c=>{
    const s=sampleExc(c.x,c.y);
    const rd=sampleRdB(c.x,c.y);
    const presence=0.18+rd*0.25+s*em*0.57;
    const r=c.baseR*Math.min(1.0,presence);
    if(r<0.35)return;
    if(c.type==='large'){
      ctx.beginPath();
      const steps=16;
      for(let k=0;k<=steps;k++){
        const ang=(k/steps)*Math.PI*2;
        const wobble=1+c.a1*Math.sin(ang+c.p1)+c.a2*Math.sin(2*ang+c.p2);
        const rr=r*Math.max(0.65,wobble);
        const px=c.x+Math.cos(ang)*rr,py=c.y+Math.sin(ang)*rr*0.93;
        k===0?ctx.moveTo(px,py):ctx.lineTo(px,py);
      }
      ctx.closePath();
      const g=ctx.createRadialGradient(c.x,c.y,r*0.05,c.x,c.y,r);
      const bright=s+rd;
      g.addColorStop(0,'rgba(10,4,1,0.98)');
      g.addColorStop(0.38,`rgba(${(48+bright*40)|0},${(22+bright*15)|0},4,0.95)`);
      g.addColorStop(0.75,`rgba(${(70+bright*35)|0},${(35+bright*12)|0},7,0.72)`);
      g.addColorStop(1,'rgba(55,28,5,0)');
      ctx.fillStyle=g;ctx.fill();
    }else if(c.type==='medium'){
      ctx.beginPath();ctx.arc(c.x,c.y,r,0,Math.PI*2);
      const warmth=rd;
      const rVal=(190+warmth*35+s*20)|0;
      const gVal=(185+warmth*20+s*25)|0;
      const bVal=(20+warmth*10)|0;
      ctx.fillStyle=`rgba(${Math.min(255,rVal)},${Math.min(255,gVal)},${bVal},${0.78+s*0.18})`;
      ctx.fill();
      if(r>2.5){
        ctx.beginPath();ctx.arc(c.x,c.y,r*0.32,0,Math.PI*2);
        ctx.fillStyle=`rgba(30,14,3,${0.55+s*0.25})`;ctx.fill();
      }
    }else if(c.type==='small'){
      ctx.beginPath();ctx.arc(c.x,c.y,r,0,Math.PI*2);
      ctx.fillStyle=`rgba(18,8,2,${0.65+s*0.30})`;ctx.fill();
    }else{
      ctx.beginPath();ctx.arc(c.x,c.y,r,0,Math.PI*2);
      ctx.fillStyle=`rgba(210,22,60,${0.72+s*0.25})`;ctx.fill();
    }
  });
}

let lastTs=0;
function loop(ts){
  const dt=Math.min((ts-lastTs)/1000,0.05);
  lastTs=ts;
  for(let i=0;i<4;i++)rdStepGrid(rdA,rdB,rdnA,rdnB,RW,RH,curMode.f,curMode.k);
  for(let i=0;i<2;i++)rdStepGrid(bgA,bgB,bgnA,bgnB,BW,BH,0.029,0.057);
  excAcc+=waveSpeed*3.5;
  const steps=Math.floor(excAcc);excAcc-=steps;
  for(let i=0;i<steps;i++)excStep();
  drawBackground();
  drawCells();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

makePanel({
  modes: { start:'calm', set:m=>curMode=MODES[m], list:[['calm','Calm'],['ripple','Ripple'],['alarm','Alarm'],['hide','Fade']] },
  sliders: [
    ['Wave speed',  0.03, 1,   0.01, 0.18, v=>waveSpeed=v],
    ['Cell size',   0.5,  2.5, 0.1,  1,    v=>{cellSize=v;buildCells();}],
    ['Iridescence', 0,    1,   0.05, 0.55, v=>iridAmt=v],
  ],
  button: ['Reseed', fullReseed],
});
