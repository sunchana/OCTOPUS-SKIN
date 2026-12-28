(function(){
  var PI2  = Math.PI * 2;
  var lerp = function(a,b,t){ return a+(b-a)*t; };
  var rand = function(a,b){ return a+Math.random()*(b-a); };
  var clamp= function(v,mn,mx){ return Math.max(mn,Math.min(mx,v)); };

  // ── Live params ──
  var P = { FLEE_R:100, FLEE_F:0.9, FRIC:0.92, TRAIL:0.18, SZ_MUL:1 };

  // ── Canvas setup ──
  var cv  = document.getElementById('c');
  var ctx = cv.getContext('2d');
  var stage = document.getElementById('stage');
  var W, H, OCX, OCY;

  function resize(){
    var DPR = Math.min(window.devicePixelRatio||1, 2);
    W = Math.max(2, stage.clientWidth); H = Math.max(2, stage.clientHeight);
    cv.width = W*DPR; cv.height = H*DPR;
    ctx.setTransform(DPR,0,0,DPR,0,0);
    OCX = W/2; OCY = H/2;
  }
  resize();
  window.addEventListener('resize', function(){ if(stage.clientWidth!==W || stage.clientHeight!==H){ resize(); setup(); } });

  // ── Particles ──
  var ISMOB = window.innerWidth < 600, N = ISMOB ? 700 : 1900, ARMS = 5;
  var px  = new Float32Array(N), py  = new Float32Array(N);
  var pvx = new Float32Array(N), pvy = new Float32Array(N);
  var pr  = new Float32Array(N), pph = new Float32Array(N);
  var pspd= new Float32Array(N), psz = new Float32Array(N);
  var pcol= new Uint8Array(N);

  // The cells of sketch 11. share: how many of each, size: smallest and largest radius,
  // core: colour of the centre. No background, so the browns are a little lighter than in 11.
  var CELLS = [
    { share:0.30, size:[2.0,4.6], col:'142,80,38',   core:'58,27,10' },   // chromatophore, brown on brown
    { share:0.16, size:[1.6,3.8], col:'232,198,70',  core:'84,44,16' },   // xanthophore, yellow
    { share:0.14, size:[1.6,3.8], col:'226,160,52',  core:'84,44,16' },   // xanthophore, gold
    { share:0.12, size:[1.4,3.4], col:'186,196,84',  core:'84,44,16' },   // xanthophore, olive
    { share:0.18, size:[0.7,1.7], col:'224,34,70' },                      // erythrophore, red
    { share:0.10, size:[0.5,1.1], col:'120,236,220' }                     // sparkle
  ];
  var GLOW = 1.9;   // particle brightness

  function setup(){
    var rMin = Math.min(W,H)*0.058, rMax = Math.min(W,H)*0.41;
    for(var i=0; i<N; i++){
      var arm = i % ARMS, t = Math.random(), r = rMin+t*rMax;
      var ang = arm*(PI2/ARMS) + t*Math.PI*3.4 + rand(-0.6,0.6);
      px[i]  = OCX + Math.cos(ang)*r + rand(-18,18);
      py[i]  = OCY + Math.sin(ang)*r + rand(-18,18);
      pvx[i] = pvy[i] = 0;
      pr[i]  = r; pph[i] = ang;
      pspd[i]= rand(0.0002, 0.0009);
      var rn = Math.random(), c = 0;
      for(var sum=CELLS[0].share; rn>sum && c<CELLS.length-1; ) sum += CELLS[++c].share;
      psz[i] = rand(CELLS[c].size[0], CELLS[c].size[1]);
      pcol[i]= c;
    }
  }
  setup();

  var hmx=OCX, hmy=OCY, thmx=OCX, thmy=OCY;
  var pvmx=0, pvmy=0, mIn=false;
  var ripples = [];

  function at(e){ var r=cv.getBoundingClientRect(); return {x:e.clientX-r.left, y:e.clientY-r.top}; }
  cv.addEventListener('mousemove', function(e){ var m=at(e); thmx=m.x; thmy=m.y; mIn=true; });
  cv.addEventListener('mouseleave', function(){ mIn=false; });
  cv.addEventListener('click', function(e){
    var m=at(e);
    for(var i=0; i<N; i++){
      var dx=px[i]-m.x, dy=py[i]-m.y;
      var d=Math.sqrt(dx*dx+dy*dy)||1;
      if(d<160){ var s=(1-d/160)*1.8; pvx[i]+=(dx/d)*s; pvy[i]+=(dy/d)*s; }
    }
    ripples.push({x:m.x, y:m.y, r:0, spd:4, alpha:0.7});
  });

  var T=0, prevHmx=OCX, prevHmy=OCY;

  function draw(){
    T += 0.007;
    prevHmx=hmx; prevHmy=hmy;
    hmx = lerp(hmx, mIn?thmx:OCX, 0.09);
    hmy = lerp(hmy, mIn?thmy:OCY, 0.09);
    pvmx = lerp(pvmx, hmx-prevHmx, 0.25);
    pvmy = lerp(pvmy, hmy-prevHmy, 0.25);
    var spd = Math.sqrt(pvmx*pvmx+pvmy*pvmy);

    // fade the last frame towards transparent, which leaves the trails
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,'+P.TRAIL+')';
    ctx.fillRect(0,0,W,H);
    ctx.globalCompositeOperation = 'source-over';
    var unit = P.SZ_MUL*Math.min(W,H)/510;

    for(var i=0; i<N; i++){
      pph[i] += pspd[i];
      var ox   = OCX + Math.cos(pph[i])*pr[i];
      var oy   = OCY + Math.sin(pph[i])*pr[i];
      var wave = Math.sin(T*0.5+pph[i])*3;
      var wax  = ox + Math.cos(pph[i]+Math.PI/2)*wave;
      var way  = oy + Math.sin(pph[i]+Math.PI/2)*wave;
      var dx   = wax-hmx, dy=way-hmy, dist=Math.sqrt(dx*dx+dy*dy)||1;

      if(mIn && dist<P.FLEE_R){
        var prox=1-dist/P.FLEE_R, lb=Math.sin(pph[i]*5.1+i*0.37);
        var sm=clamp(1+spd*0.35,1,2.8);
        pvx[i]+=((dx/dist)*P.FLEE_F*prox+(dy/dist)*lb*P.FLEE_F*0.6*prox)*sm;
        pvy[i]+=((dy/dist)*P.FLEE_F*prox-(dx/dist)*lb*P.FLEE_F*0.6*prox)*sm;
      }

      for(var k=0; k<ripples.length; k++){
        var rdx=wax-ripples[k].x, rdy=way-ripples[k].y;
        var rd=Math.sqrt(rdx*rdx+rdy*rdy)||1;
        var shell=Math.abs(rd-ripples[k].r);
        if(shell<40){ var f=(1-shell/40)*2.2; pvx[i]+=(rdx/rd)*f; pvy[i]+=(rdy/rd)*f; }
      }

      pvx[i]*=P.FRIC; pvy[i]*=P.FRIC;
      var fx=wax+pvx[i], fy=way+pvy[i];
      var depth=0.18+(pr[i]/(Math.min(W,H)*0.5))*0.65;
      var alpha=clamp(GLOW*depth*(0.5+Math.sin(T*0.9+pph[i])*0.18),0,1);

      var cell=CELLS[pcol[i]], rad=psz[i]*unit;
      ctx.beginPath(); ctx.arc(fx, fy, rad, 0, PI2);
      ctx.fillStyle='rgba('+cell.col+','+alpha+')'; ctx.fill();
      if(cell.core){
        ctx.beginPath(); ctx.arc(fx, fy, rad*0.5, 0, PI2);
        ctx.fillStyle='rgba('+cell.core+','+alpha+')'; ctx.fill();
      }
    }

    for(var k=ripples.length-1; k>=0; k--){
      var rp=ripples[k];
      rp.r   += rp.spd||5;
      if(rp.spd) rp.spd=Math.max(1.5, rp.spd*0.97);
      rp.alpha*=0.962;
      if(rp.alpha<0.012){ ripples.splice(k,1); continue; }
      ctx.beginPath(); ctx.arc(rp.x,rp.y,rp.r,0,PI2);
      ctx.strokeStyle='rgba(0,229,204,'+(rp.alpha*0.28)+')';
      ctx.lineWidth=1.2; ctx.stroke();
    }

    requestAnimationFrame(draw);
  }
  draw();

  makePanel({
    sliders: [
      ['Radius',   20,   200,  1,    100,  function(v){ P.FLEE_R=v; }],
      ['Force',    0.1,  3,    0.1,  0.9,  function(v){ P.FLEE_F=v; }],
      ['Friction', 0.7,  0.99, 0.01, 0.92, function(v){ P.FRIC=v; }],
      ['Trail',    0.05, 0.6,  0.01, 0.18, function(v){ P.TRAIL=v; }],
      ['Size',     0.3,  3,    0.1,  1,    function(v){ P.SZ_MUL=v; }],
    ],
  });
})();
