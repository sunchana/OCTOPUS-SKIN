(function(){
  var PI2 = Math.PI * 2;
  function clamp(v,a,b){ return v<a?a:v>b?b:v; }
  function sstep(a,b,x){ x=clamp((x-a)/(b-a),0,1); return x*x*(3-2*x); }
  function rand(a,b){ return a+Math.random()*(b-a); }

  // live params
  var P = { FLEE_R:110, FLEE_F:0.9, WAVE:1, SWIRL:0.4, SZ:1, SPARK:1, DENS:1, FRIC:0.9, TRAIL:0.35 };

  // canvas
  var cv=document.getElementById('c'), ctx=cv.getContext('2d');
  var stage=document.getElementById('stage');
  var W,H,OCX,OCY,DPR,bg;

  // skin sites
  var N=0, hr,ha,vx,vy,yr,hasB,br,ex,ph,hasR,rox,roy,rsz;
  // sparkles
  var NSP=0, sx,sy,sph,scol,ssz,sspd;

  function makeBg(){
    bg=document.createElement('canvas');
    bg.width=W*DPR; bg.height=H*DPR;
    var b=bg.getContext('2d'); b.scale(DPR,DPR);
    var g=b.createLinearGradient(0,0,W,H);
    g.addColorStop(0.00,'#0f2459');
    g.addColorStop(0.28,'#1c4c8a');
    g.addColorStop(0.46,'#7f95cf');
    g.addColorStop(0.52,'#a3b3df');
    g.addColorStop(0.60,'#5a86b8');
    g.addColorStop(0.76,'#1d6a86');
    g.addColorStop(1.00,'#0b4650');
    b.fillStyle=g; b.fillRect(0,0,W,H);
    var v=b.createRadialGradient(W/2,H/2,Math.min(W,H)*0.3,W/2,H/2,Math.max(W,H)*0.78);
    v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,'rgba(3,8,22,0.55)');
    b.fillStyle=v; b.fillRect(0,0,W,H);
  }

  function build(){
    DPR=Math.min(window.devicePixelRatio||1,1.5);
    W=Math.max(2,stage.clientWidth); H=Math.max(2,stage.clientHeight);
    cv.width=W*DPR; cv.height=H*DPR;
    ctx.setTransform(DPR,0,0,DPR,0,0);
    OCX=W/2; OCY=H/2;

    // jittered hex grid covering the circle around the screen, so swirl never shows edges
    var R=Math.sqrt(W*W+H*H)/2+30;
    var sp=(W<600?19:23)/Math.sqrt(P.DENS);
    var k=sp/23;
    var pts=[], row=0;
    for(var y=-R; y<=R; y+=sp*0.866, row++){
      for(var x=-R; x<=R; x+=sp){
        var xx=x+(row%2)*sp*0.5+rand(-0.32,0.32)*sp;
        var yy=y+rand(-0.32,0.32)*sp;
        var d=Math.sqrt(xx*xx+yy*yy);
        if(d<=R) pts.push(d, Math.atan2(yy,xx));
      }
    }
    N=pts.length/2;
    hr=new Float32Array(N); ha=new Float32Array(N);
    vx=new Float32Array(N); vy=new Float32Array(N);
    yr=new Float32Array(N); br=new Float32Array(N);
    ex=new Float32Array(N); ph=new Float32Array(N);
    hasB=new Uint8Array(N); hasR=new Uint8Array(N);
    rox=new Float32Array(N); roy=new Float32Array(N); rsz=new Float32Array(N);
    for(var i=0;i<N;i++){
      hr[i]=pts[2*i]; ha[i]=pts[2*i+1];
      yr[i]=rand(4,7.5)*k;
      hasB[i]=Math.random()<0.38?1:0;
      br[i]=rand(6.5,11.5)*k;
      ph[i]=rand(0,PI2);
      hasR[i]=Math.random()<0.28?1:0;
      rox[i]=rand(-0.55,0.55)*sp; roy[i]=rand(-0.55,0.55)*sp;
      rsz[i]=rand(1.1,2.3)*k;
    }

    // screen-space sparkles (parallax against the drifting cells)
    NSP=Math.round(W*H/420*2);
    sx=new Float32Array(NSP); sy=new Float32Array(NSP);
    sph=new Float32Array(NSP); sspd=new Float32Array(NSP);
    scol=new Uint8Array(NSP); ssz=new Float32Array(NSP);
    for(var j=0;j<NSP;j++){
      sx[j]=Math.random()*W; sy[j]=Math.random()*H;
      sph[j]=rand(0,PI2); sspd[j]=rand(1.2,4.5);
      scol[j]=(Math.random()*3)|0;
      ssz[j]=Math.random()<0.7?1.2:2;
    }
    makeBg();
    ctx.globalAlpha=1; ctx.drawImage(bg,0,0,W,H);
  }
  build();
  // rebuild only when the size really changes
  window.addEventListener('resize', function(){ if(stage.clientWidth!==W || stage.clientHeight!==H) build(); });

  // fields: smooth travelling patterns that group the colours
  function fWave(x,y,t){
    var a=Math.sin(x*0.0042+t*0.33+Math.sin(y*0.0033-t*0.19)*1.9);
    var b=Math.sin(y*0.0051-t*0.26+Math.sin(x*0.0029+t*0.17)*2.2);
    var c=Math.sin((x-y)*0.0024+t*0.41);
    return (a+b+c*0.7)/5.4+0.5;
  }
  function fGroup(x,y,t){
    var a=Math.sin(x*0.0061-t*0.12+Math.sin(y*0.0047+t*0.09)*1.6);
    var b=Math.sin(y*0.0039+t*0.15+Math.sin(x*0.0053-t*0.11)*1.4);
    return (a+b)/4+0.5;
  }

  var YCOL=['rgba(150,168,70,0.50)','rgba(196,206,84,0.58)','rgba(232,198,70,0.62)','rgba(226,160,52,0.64)'];
  var SCOL=['120,236,220','96,196,255','170,255,205'];
  var SALPHA=[0.45,0.75,1.0];

  // input
  var mx=-9999,my=-9999,smx=-9999,smy=-9999,mIn=false, ripples=[];
  function pointer(x,y){ mx=x; my=y; if(!mIn){ smx=x; smy=y; } mIn=true; }
  function burst(x,y){
    for(var i=0;i<N;i++){
      var hx=OCX+Math.cos(ha[i])*hr[i]+vx[i], hy=OCY+Math.sin(ha[i])*hr[i]+vy[i];
      var dx=hx-x, dy=hy-y, d=Math.sqrt(dx*dx+dy*dy)||1;
      if(d<160){ var s=(1-d/160)*4; vx[i]+=dx/d*s; vy[i]+=dy/d*s; ex[i]=Math.min(1,ex[i]+(1-d/160)); }
    }
    ripples.push({x:x,y:y,r:0,spd:4.5,alpha:0.8});
  }
  function at(e){ var r=cv.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; }
  cv.addEventListener('mousemove', function(e){ var p=at(e); pointer(p[0],p[1]); });
  cv.addEventListener('mouseleave', function(){ mIn=false; });
  cv.addEventListener('click', function(e){ var p=at(e); burst(p[0],p[1]); });
  cv.addEventListener('touchstart', function(e){ var p=at(e.touches[0]); pointer(p[0],p[1]); }, {passive:true});
  cv.addEventListener('touchmove', function(e){ var p=at(e.touches[0]); pointer(p[0],p[1]); }, {passive:true});
  cv.addEventListener('touchend', function(){ mIn=false; });

  function glow(x,y,r,col,a){
    var g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+col+','+a+')');
    g.addColorStop(1,'rgba('+col+',0)');
    ctx.fillStyle=g; ctx.fillRect(x-r,y-r,r*2,r*2);
  }

  var T=0;
  function frame(){
    requestAnimationFrame(frame);   // schedule first, so one bad frame can't stop the loop
    T+=0.016;
    var tw=T*P.WAVE;

    // background with trail
    ctx.globalAlpha=P.TRAIL;
    ctx.drawImage(bg,0,0,W,H);
    ctx.globalAlpha=1;
    var M=Math.max(W,H);
    glow(W*(0.5+0.32*Math.sin(T*0.05)), H*(0.45+0.28*Math.cos(T*0.07)), M*0.45, '205,212,250', 0.07*P.TRAIL);
    glow(W*(0.5+0.35*Math.cos(T*0.04+1)), H*(0.55+0.3*Math.sin(T*0.06+2)), M*0.4, '40,205,190', 0.06*P.TRAIL);

    // sparkles
    var sp=[]; for(var q=0;q<9;q++) sp.push(new Path2D());
    var nDraw=Math.min(NSP, Math.round(NSP*0.5*P.SPARK));
    for(var j=0;j<nDraw;j++){
      var v=0.5+0.5*Math.sin(T*sspd[j]+sph[j]);
      if(v<0.35) continue;
      var lvl=v<0.65?0:v<0.88?1:2;
      sx[j]+=Math.sin(T*0.2+sph[j])*0.04;
      sy[j]+=Math.cos(T*0.17+sph[j])*0.04;
      var s=ssz[j];
      sp[scol[j]*3+lvl].rect(sx[j],sy[j],s,s);
    }
    for(var c=0;c<3;c++) for(var l=0;l<3;l++){
      ctx.fillStyle='rgba('+SCOL[c]+','+SALPHA[l]+')';
      ctx.fill(sp[c*3+l]);
    }

    // pointer smoothing
    smx+=(mx-smx)*0.15; smy+=(my-smy)*0.15;

    // update cells, batch into paths
    var yP=[new Path2D(),new Path2D(),new Path2D(),new Path2D()];
    var bO=new Path2D(), bI=new Path2D(), rP=new Path2D();
    var sw=P.SWIRL*0.0006, FR=P.FLEE_R, FR2=FR*FR, FF=P.FLEE_F, FRIC=P.FRIC, SZ=P.SZ;
    var nr=ripples.length;

    for(var i=0;i<N;i++){
      ha[i]+=sw/(1+hr[i]/700);
      var hx=OCX+Math.cos(ha[i])*hr[i];
      var hy=OCY+Math.sin(ha[i])*hr[i];
      var fx=hx+vx[i], fy=hy+vy[i];

      if(mIn){
        var dx=fx-smx, dy=fy-smy, d2=dx*dx+dy*dy;
        if(d2<FR2){
          var d=Math.sqrt(d2)||1, pr=1-d/FR;
          var lb=Math.sin(ph[i]*5.1+i*0.37)*0.6;
          vx[i]+=(dx/d+dy/d*lb)*FF*pr;
          vy[i]+=(dy/d-dx/d*lb)*FF*pr;
          ex[i]+=0.05*pr;
        }
      }
      for(var r=0;r<nr;r++){
        var rp=ripples[r];
        var rdx=fx-rp.x, rdy=fy-rp.y, rd=Math.sqrt(rdx*rdx+rdy*rdy)||1;
        var shell=Math.abs(rd-rp.r);
        if(shell<45){
          var f=(1-shell/45);
          vx[i]+=rdx/rd*f*1.6*rp.alpha; vy[i]+=rdy/rd*f*1.6*rp.alpha;
          ex[i]+=f*0.25*rp.alpha;
        }
      }
      vx[i]*=FRIC; vy[i]*=FRIC;
      if(ex[i]>1) ex[i]=1;
      ex[i]*=0.965;
      fx=hx+vx[i]; fy=hy+vy[i];

      if(fx<-30||fx>W+30||fy<-30||fy>H+30) continue;

      // yellow layer
      var g=fGroup(hx,hy,tw);
      var ry=yr[i]*SZ*(0.3+0.9*sstep(0.15,0.85,g));
      if(ry>0.5){
        var gk=g+(ph[i]/PI2-0.5)*0.25;
        var b=gk<0.32?0:gk<0.5?1:gk<0.68?2:3;
        yP[b].moveTo(fx+ry,fy); yP[b].arc(fx,fy,ry,0,PI2);
      }

      // brown chromatophore over the yellow
      if(hasB[i]){
        var a=sstep(0.42,0.78,fWave(hx,hy,tw)+0.06*Math.sin(T*1.1+ph[i]))+ex[i];
        if(a>1) a=1;
        var rb=br[i]*SZ*(0.15+a);
        if(rb>0.7){
          bO.moveTo(fx+rb,fy); bO.arc(fx,fy,rb,0,PI2);
          if(rb>3){ var ri=rb*0.55; bI.moveTo(fx+ri,fy); bI.arc(fx,fy,ri,0,PI2); }
        }
      }

      // red erythrophore
      if(hasR[i]){
        var rx=fx+rox[i], ry2=fy+roy[i];
        var rs=rsz[i]*(0.75+0.35*Math.sin(T*2+ph[i]))*SZ;
        rP.moveTo(rx+rs,ry2); rP.arc(rx,ry2,rs,0,PI2);
      }
    }

    for(var y=0;y<4;y++){ ctx.fillStyle=YCOL[y]; ctx.fill(yP[y]); }
    ctx.fillStyle='rgba(70,38,16,0.9)'; ctx.fill(bO);
    ctx.fillStyle='rgba(36,17,6,0.78)'; ctx.fill(bI);
    ctx.fillStyle='rgba(214,24,62,0.9)'; ctx.fill(rP);

    // ripples
    for(var k=ripples.length-1;k>=0;k--){
      var rr=ripples[k];
      rr.r+=rr.spd; rr.spd=Math.max(1.6,rr.spd*0.975);
      rr.alpha*=0.965;
      if(rr.alpha<0.015){ ripples.splice(k,1); continue; }
      ctx.beginPath(); ctx.arc(rr.x,rr.y,rr.r,0,PI2);
      ctx.strokeStyle='rgba(124,242,220,'+(rr.alpha*0.25)+')';
      ctx.lineWidth=1.2; ctx.stroke();
    }

  }
  frame();

  makePanel({
    sliders: [
      ['Radius',   40,   220,  1,    110,  function(v){ P.FLEE_R=v; }],
      ['Force',    0.1,  3,    0.1,  0.9,  function(v){ P.FLEE_F=v; }],
      ['Waves',    0,    4,    0.1,  1,    function(v){ P.WAVE=v; }],
      ['Swirl',    0,    3,    0.1,  0.4,  function(v){ P.SWIRL=v; }],
      ['Cell size',0.5,  2.5,  0.1,  1,    function(v){ P.SZ=v; }],
      ['Sparkle',  0,    2,    0.1,  1,    function(v){ P.SPARK=v; }],
      ['Density',  0.5,  2,    0.1,  1,    function(v){ P.DENS=v; }, build],
      ['Friction', 0.7,  0.98, 0.01, 0.9,  function(v){ P.FRIC=v; }],
      ['Trail',    0.05, 1,    0.01, 0.35, function(v){ P.TRAIL=v; }],
    ],
  });
})();
