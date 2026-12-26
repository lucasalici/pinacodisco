const Musica=(()=>{
  let ctx,out,filtro,rev,rumore,on=true,timer,step=0,next=0,strati=0,drop=false,zitto=0,sotto=false;
  const BPM=[104,112,118,124,132],SEDICI=()=>60/BPM[room]/4;
  // cinque giri originali, uno per sala (note MIDI)
  const GIRI=[
    {bassi:[45,41,48,43],acc:[[57,60,64],[53,57,60],[55,60,64],[55,59,62]],mel:[76,0,0,74,0,72,0,0,69,0,72,0,74,0,0,0]},
    {bassi:[40,40,45,47],acc:[[55,59,64],[55,59,62],[57,60,64],[57,59,66]],mel:[71,0,74,0,0,76,0,0,79,0,0,76,0,74,0,0]},
    {bassi:[38,43,46,45],acc:[[57,62,65],[58,62,67],[58,62,65],[57,61,64]],mel:[74,0,0,81,0,0,74,0,0,77,0,74,0,72,0,0]},
    {bassi:[47,43,40,42],acc:[[59,62,66],[59,62,67],[59,64,67],[58,61,66]],mel:[78,0,0,83,0,78,0,0,83,0,81,0,78,0,0,0]},
    {bassi:[36,44,46,43],acc:[[60,63,67],[60,63,68],[58,62,65],[59,62,67]],mel:[79,0,0,79,0,67,0,0,75,0,74,0,72,0,0,0]}
  ];
  const hz=m=>440*2**((m-69)/12);
  // iPhone in modalita' muto: di suo il browser zittisce l'audio generato. Si chiede la sessione
  // "riproduzione" (Safari 16.4+) e, per i telefoni piu' vecchi, si tiene acceso un file muto in loop.
  let muto;
  function sbloccaIphone(){
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    if(!/iPhone|iPad|iPod/.test(navigator.userAgent)&&!(navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent)))return;
    if(!muto){
      const n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),t=(o,x)=>[...x].forEach((c,i)=>b[o+i]=c.charCodeAt(0));
      t(0,'RIFF');v.setUint32(4,36+n,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);t(36,'data');v.setUint32(40,n,true);b.fill(128,44);
      muto=new Audio('data:audio/wav;base64,'+btoa(String.fromCharCode(...b)));muto.loop=true;muto.setAttribute('playsinline','');
    }
    if(on)muto.play().catch(()=>{});
  }
  addEventListener('touchend',()=>{if(ctx&&ctx.state!=='running'&&!document.hidden){ctx.resume();sbloccaIphone()}},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(!muto)return;if(document.hidden)muto.pause();else if(on)muto.play().catch(()=>{})});
  function avvia(){
    sbloccaIphone();
    if(ctx){ctx.resume();return}
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    ctx=new AC();
    const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;
    out=ctx.createGain();out.gain.value=on?.55:0;
    filtro=ctx.createBiquadFilter();filtro.type='lowpass';filtro.frequency.value=18000;
    filtro.connect(comp);comp.connect(out);out.connect(ctx.destination);
    rumore=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=rumore.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    rev=ctx.createDelay(1);rev.delayTime.value=SEDICI()*3;const fb=ctx.createGain(),mix=ctx.createGain();fb.gain.value=.32;mix.gain.value=.3;rev.connect(fb);fb.connect(rev);rev.connect(mix);mix.connect(filtro);
    next=ctx.currentTime+.08;timer=setInterval(programma,30);ctx.resume();
  }
  function nota(f,t,dur,tipo,vol,taglio,eco,att=.005){
    const o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createBiquadFilter();o.type=tipo;o.frequency.value=f;l.type='lowpass';l.frequency.setValueAtTime(taglio,t);l.frequency.exponentialRampToValueAtTime(Math.max(120,taglio*.35),t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(l);l.connect(g);g.connect(filtro);if(eco)g.connect(rev);o.start(t);o.stop(t+dur+.02);
  }
  function cassa(t,v=1){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(44,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g);g.connect(filtro);o.start(t);o.stop(t+.32)}
  function soffio(t,dur,vol,f,tipo='highpass'){const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=rumore;b.type=tipo;b.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b);b.connect(g);g.connect(filtro);s.start(t,Math.random()*.5);s.stop(t+dur+.02);return[b,g]}
  function programma(){
    if(document.hidden||!ctx||ctx.state!=='running'){if(ctx)next=Math.max(next,ctx.currentTime+.08);return}
    if(next<ctx.currentTime)next=ctx.currentTime+.05;
    while(next<ctx.currentTime+.14){suona(step,next);next+=SEDICI();step=(step+1)%64}
  }
  function suona(s,t){
    const G=GIRI[room],b=s>>4,q=s%16,n=drop?5:strati;
    if(q%4===0&&t>=zitto)cassa(t,n?1:.55);
    if(n>=1&&(q%4===2||q===7||(drop&&q%2===1)))nota(hz(G.bassi[b]+(q===7||q===14?12:0)),t,SEDICI()*1.5,'sawtooth',.3,drop?1500:700);
    if(n>=2){if(q%4===2)soffio(t,.07,.17,8000);else if(q%2)soffio(t,.03,.06,9500);if(q===4||q===12)soffio(t,.16,.32,1700,'bandpass')}
    if(n>=3&&[3,6,11,14].includes(q))G.acc[b].forEach(m=>nota(hz(m),t,.2,'square',.085,3000,true));
    if(n>=4&&G.mel[q]&&(b%2===0||q<8||drop))nota(hz(G.mel[q]+(drop&&b===3?12:0)),t,.22,'triangle',.3,5200,true);
    if(drop&&q%2===0)nota(hz(G.acc[b][(q>>1)%3]+12),t,.1,'square',.075,5000,true);
  }
  const pronto=()=>ctx&&ctx.state==='running';
  // distanza dal battere più vicino, in frazione di battito (0 = perfetto)
  function battito(){if(!pronto())return null;const l=SEDICI()*4,lat=(ctx.outputLatency||ctx.baseLatency||0),t0=next-step%4*SEDICI();const x=((ctx.currentTime-lat-t0)/l)%1;return x<0?x+1:x}
  const suoni={
    carta(c){const t=ctx.currentTime,b=GIRI[room].acc[step>>4];(c==='red'?[0,1,2]:c==='blue'?[2,1]:[1,2,0]).forEach((k,i)=>nota(hz(b[k]+12),t+i*.055,.18,c==='blue'?'triangle':'square',c==='blue'?.2:.08,4500,true))},
    tempo(){const t=ctx.currentTime;soffio(t,.14,.4,1500,'bandpass');nota(1568,t,.16,'triangle',.18,8000,true)},
    shh(){const t=ctx.currentTime;soffio(t,.75,.5,4200,'bandpass');filtro.frequency.cancelScheduledValues(t);filtro.frequency.setValueAtTime(420,t+.05);filtro.frequency.exponentialRampToValueAtTime(18000,t+1.4)},
    scudo(){const t=ctx.currentTime;[72,79].forEach((m,i)=>nota(hz(m),t+i*.07,.3,'triangle',.2,6000,true))},
    colpo(i){const t=ctx.currentTime;cassa(t,.9);nota(hz(60+i*5),t,.2,'square',.1,3000)},
    apri(){const t=ctx.currentTime;[60,64,67,72,76,79,84].forEach((m,i)=>nota(hz(m),t+i*.05,.35,'square',.08,6000,true))},
    evolvi(){const t=ctx.currentTime,[b,g]=soffio(t,1,.35,400,'bandpass');b.frequency.exponentialRampToValueAtTime(7000,t+.9);g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(.02,t);g.gain.linearRampToValueAtTime(.4,t+.85);g.gain.linearRampToValueAtTime(.0001,t+1);[60,67,72,76,84].forEach(m=>nota(hz(m),t+.95,1.1,'sawtooth',.07,6000,true))},
    drop(){const t=ctx.currentTime,[b]=soffio(t,.5,.4,600,'bandpass');b.frequency.exponentialRampToValueAtTime(9000,t+.4);cassa(t+.02,1);nota(55,t,.7,'sawtooth',.35,900)},
    perso(){const t=ctx.currentTime;[64,60,57,52].forEach((m,i)=>nota(hz(m),t+i*.16,.4,'triangle',.22,2500));zitto=t+3}
  };
  return{avvia,battito,pronto,
    fx(n,x){if(pronto()&&on)suoni[n](x)},
    livello(n){strati=Math.max(0,Math.min(4,n))},su(){strati=Math.min(4,strati+1)},giu(n=1){strati=Math.max(0,strati-n)},
    drop(v){drop=v},get inDrop(){return drop},get strati(){return strati},get on(){return on},
    volume(v){on=v;if(muto){v?muto.play().catch(()=>{}):muto.pause()}if(out)out.gain.setTargetAtTime(v?(sotto?.17:.55):0,ctx.currentTime,.03)},
    piano(v){sotto=v;if(out&&on)out.gain.setTargetAtTime(v?.17:.55,ctx.currentTime,.08)}
  };
})();

