/* ---- la musica: disco anni Novanta, tutta generata dal codice ----
   Ogni sala ha un giro originale di 16 battute (8 + 8), con pianoforte da house, basso in levare, archi e sintetizzatore.
   Gli strati seguono la pista: con la pista vuota la musica arriva ovattata, come da dietro la porta del club;
   ogni quadro apre il filtro e aggiunge uno strumento; a sala piena suona tutto. */
const Musica=(()=>{
  let ctx,out,filtro,porta,pompa,rev,rumore,on=true,timer,step=0,next=0,strati=0,drop=false,zitto=0,sotto=false,spento=0; // spento = quanta noia c'e' in sala: ogni grado toglie uno strumento e chiude un po' la porta
  const BPM=[114,118,122,126,132],SEDICI=()=>60/BPM[room]/4,GIRO=256;
  // accordi: [fondamentale 0-11, 0 maggiore / 1 minore], uno per battuta; mot = gradini dell'accordo per il tema; ritmo = colpi del piano
  const GIRI=[
    {a:[[9,1],[5,0],[0,0],[7,0]],b:[[2,1],[5,0],[9,1],[7,0]],ritmo:[0,3,6,10,13],mot:[4,0,0,3,0,0,4,0,5,0,4,0,3,0,2,0]},      // house al pianoforte
    {a:[[4,1],[0,0],[7,0],[2,0]],b:[[9,1],[0,0],[2,0],[4,1]],ritmo:[0,3,6,8,11,14],mot:[5,0,4,0,0,3,0,4,0,0,3,0,2,0,3,0]},     // italodisco
    {a:[[2,1],[10,0],[5,0],[0,0]],b:[[7,1],[10,0],[0,0],[9,0]],ritmo:[2,3,6,10,11,14],mot:[3,0,3,4,0,3,0,5,0,4,0,3,0,0,2,0]},   // eurodance
    {a:[[11,1],[7,0],[2,0],[9,0]],b:[[4,1],[7,0],[9,0],[6,0]],ritmo:[0,3,6,9,12,14],mot:[2,3,4,3,2,3,5,3,2,3,4,3,2,4,3,2]},     // dream al pianoforte
    {a:[[0,1],[8,0],[10,0],[7,0]],b:[[5,1],[8,0],[7,0],[7,0]],ritmo:[2,5,6,10,13,14],mot:[5,0,0,5,0,4,0,0,3,0,4,0,3,2,0,0]}];   // finale
  // le tre note dell'accordo portate nella stessa zona della tastiera: cosi' le mani si muovono poco
  const voci=([r,m])=>[r,r+(m?3:4),r+7].map(n=>{n=n%12+60;return n>67?n-12:n}).sort((a,b)=>a-b);
  const basso=([r])=>r+36<41?r+48:r+36;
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
    filtro.connect(comp);
    // il gruppo della musica: porta = quanto e' aperta la porta del club, pompa = si abbassa a ogni colpo di cassa
    porta=ctx.createBiquadFilter();porta.type='lowpass';porta.frequency.value=800;porta.Q.value=.8;pompa=ctx.createGain();pompa.connect(porta);porta.connect(filtro);comp.connect(out);out.connect(ctx.destination);
    rumore=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=rumore.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    rev=ctx.createDelay(1);rev.delayTime.value=SEDICI()*3;const fb=ctx.createGain(),mix=ctx.createGain();fb.gain.value=.32;mix.gain.value=.3;rev.connect(fb);fb.connect(rev);rev.connect(mix);mix.connect(pompa);
    next=ctx.currentTime+.08;timer=setInterval(programma,30);ctx.resume();
  }
  function nota(f,t,dur,tipo,vol,taglio,eco,att=.005){
    const o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createBiquadFilter();o.type=tipo;o.frequency.value=f;l.type='lowpass';l.frequency.setValueAtTime(taglio,t);l.frequency.exponentialRampToValueAtTime(Math.max(120,taglio*.35),t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(l);l.connect(g);g.connect(filtro);if(eco)g.connect(rev);o.start(t);o.stop(t+dur+.02);
  }
  function cassa(t,v=1){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(44,t+.12);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g);g.connect(filtro);o.start(t);o.stop(t+.32)}
  function soffio(t,dur,vol,f,tipo='highpass'){const s=ctx.createBufferSource(),b=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=rumore;b.type=tipo;b.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b);b.connect(g);g.connect(filtro);s.start(t,Math.random()*.5);s.stop(t+dur+.02);return[b,g]}
  // le voci del giro passano dalla pompa e dalla porta
  function voce(f,t,dur,tipo,vol,taglio,{eco,att=.004,coda=.35,stona=0}={}){
    const o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createBiquadFilter();o.type=tipo;o.frequency.value=f;o.detune.value=stona;
    l.type='lowpass';l.frequency.setValueAtTime(taglio,t);l.frequency.exponentialRampToValueAtTime(Math.max(150,taglio*coda),t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(l);l.connect(g);g.connect(pompa);if(eco)g.connect(rev);o.start(t);o.stop(t+dur+.02);
  }
  // pianoforte da house: attacco secco e brillante, corpo corto
  function piano90(m,t,dur,v){voce(hz(m),t,dur,'triangle',.3*v,6500);voce(hz(m),t,dur*.8,'sawtooth',.1*v,5600,{eco:true,coda:.2});voce(hz(m+12),t,dur*.5,'square',.055*v,7000,{coda:.3});voce(hz(m+24),t,.05,'sine',.05*v,9000)}
  // basso a organo: le armoniche lo fanno sentire anche dal telefono
  function basso90(m,t,dur){voce(hz(m),t,dur,'sine',.2,2000);voce(hz(m+12),t,dur,'square',.13,2200);voce(hz(m+19),t,dur*.7,'triangle',.14,3500);voce(hz(m+24),t,dur*.5,'sawtooth',.06,4000)}
  const seghe=(m,t,dur,v,taglio,x)=>[-11,0,12].forEach(d=>voce(hz(m),t,dur,'sawtooth',v,taglio,{...x,stona:d}));
  function mani(t,v){[0,.011,.024].forEach((d,i)=>soffio(t+d,i===2?.17:.02,v,1500,'bandpass'))}
  function colpoCassa(t,v){cassa(t,v);soffio(t,.012,.22*v,2500);const g=pompa.gain;g.setValueAtTime(.38,t);g.linearRampToValueAtTime(1,t+SEDICI()*3)}
  function programma(){
    if(document.hidden||!ctx||ctx.state!=='running'){if(ctx)next=Math.max(next,ctx.currentTime+.08);return}
    if(next<ctx.currentTime)next=ctx.currentTime+.05;
    while(next<ctx.currentTime+.14){suona(step,next);next+=SEDICI();step=(step+1)%GIRO}
  }
  function suona(s,t){
    const G=GIRI[room],b=s>>4,q=s%16,B=b>7,ac=(B?G.b:G.a)[b%4],n=drop?5:Math.max(0,strati-spento),v=voci(ac),S16=SEDICI(),riga=[v[0]-12,...v,...v.map(x=>x+12)];
    if(q===0)porta.frequency.setTargetAtTime(Math.max(420,[800,2600,6500,12000,18000,18000][n]*(drop?1:[1,.6,.35,.35][spento])),t,.25);
    if(t<zitto)return;
    const stacco=b%8===7&&q>=12; // l'ultima misura di ogni parte gira
    if(q%4===0)colpoCassa(t,n?.62:.5);
    if(stacco&&n>=3)mani(t,.1+.05*(q-12));
    // basso in levare, con il salto d'ottava
    if(q%4===2||(n>=2&&(q===7||q===15)))basso90(basso(ac)+(q===7||q===15?12:0),t,S16*1.7);
    if(G.ritmo.includes(q))v.forEach(m=>piano90(m,t,q===14?.2:.34,n<2?.75:1));
    if(n>=1&&q%4===2)soffio(t,.13,.13,7500);          // piatto aperto in levare
    if(n>=2){if(q===4||q===12)mani(t,.3);if(q%2)soffio(t,.03,.055,10000)}
    if(n>=3&&q===0)v.forEach(m=>seghe(m,t,S16*15,.028,3200,{att:.12,coda:.7}));   // archi
    if(n>=3&&q===10&&b%2)soffio(t,.04,.12,5000,'bandpass');
    // il tema: arriva nella seconda meta', oppure sempre a sala piena
    if(G.mot[q]&&(drop||(n>=4)||(n===3&&b%4>1)))seghe(riga[G.mot[q]]+(room===3?12:0),t,room===3?.16:.26,.075,6000,{eco:true,coda:.45});
    if(drop&&q%2===0)voce(hz(riga[1+(q>>1)%6]+12),t,.1,'square',.05,6000,{eco:true});
    if(drop&&q===0&&b%4===0)soffio(t,1.1,.22,6000);
  }
  // l'accordo del momento che scende di tono, come un vinile frenato con un dito
  function rallenta(t,dur,vol){
    const G=GIRI[room],v=voci((step>>7?G.b:G.a)[(step>>4)%4]);
    [v[0]-12,...v].forEach((n,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createBiquadFilter();o.type=i?'sawtooth':'square';o.frequency.setValueAtTime(hz(n),t);o.frequency.exponentialRampToValueAtTime(hz(n)*.22,t+dur);
      l.type='lowpass';l.frequency.setValueAtTime(3600,t);l.frequency.exponentialRampToValueAtTime(420,t+dur);g.gain.setValueAtTime(vol*(i?.5:.7),t);g.gain.setValueAtTime(vol*(i?.5:.7),t+dur*.6);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.05);
      o.connect(l);l.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.1)});
  }
  const pronto=()=>ctx&&ctx.state==='running';
  // distanza dal battere più vicino, in frazione di battito (0 = perfetto)
  function battito(){if(!pronto())return null;const l=SEDICI()*4,lat=(ctx.outputLatency||ctx.baseLatency||0),t0=next-step%4*SEDICI();const x=((ctx.currentTime-lat-t0)/l)%1;return x<0?x+1:x}
  const suoni={
    carta(c){const t=ctx.currentTime,G=GIRI[room],b=voci((step>>7?G.b:G.a)[(step>>4)%4]);(c==='red'?[0,1,2]:c==='blue'?[2,1]:[1,2,0]).forEach((k,i)=>nota(hz(b[k]+12),t+i*.055,.18,c==='blue'?'triangle':'square',c==='blue'?.2:.08,4500,true))},
    tempo(){const t=ctx.currentTime;soffio(t,.14,.4,1500,'bandpass');nota(1568,t,.16,'triangle',.18,8000,true)},
    shh(){const t=ctx.currentTime;soffio(t,.75,.5,4200,'bandpass');filtro.frequency.cancelScheduledValues(t);filtro.frequency.setValueAtTime(420,t+.05);filtro.frequency.exponentialRampToValueAtTime(18000,t+1.4)},
    riaccende(){const t=ctx.currentTime,[b]=soffio(t,.45,.3,700,'bandpass');b.frequency.exponentialRampToValueAtTime(8000,t+.4);const G=GIRI[room],v=voci((step>>7?G.b:G.a)[(step>>4)%4]);[...v,...v.map(x=>x+12),v[0]+24].forEach((m,i)=>nota(hz(m),t+i*.055,.4,'square',.08,6500,true))},
    scudo(){const t=ctx.currentTime;[72,79].forEach((m,i)=>nota(hz(m),t+i*.07,.3,'triangle',.2,6000,true))},
    colpo(i){const t=ctx.currentTime;cassa(t,.9);nota(hz(60+i*5),t,.2,'square',.1,3000)},
    apri(){const t=ctx.currentTime;[60,64,67,72,76,79,84].forEach((m,i)=>nota(hz(m),t+i*.05,.35,'square',.08,6000,true))},
    evolvi(){const t=ctx.currentTime,[b,g]=soffio(t,1,.35,400,'bandpass');b.frequency.exponentialRampToValueAtTime(7000,t+.9);g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(.02,t);g.gain.linearRampToValueAtTime(.4,t+.85);g.gain.linearRampToValueAtTime(.0001,t+1);[60,67,72,76,84].forEach(m=>nota(hz(m),t+.95,1.1,'sawtooth',.07,6000,true))},
    drop(){const t=ctx.currentTime,[b]=soffio(t,.5,.4,600,'bandpass');b.frequency.exponentialRampToValueAtTime(9000,t+.4);cassa(t+.02,1);nota(55,t,.7,'sawtooth',.35,900)},
    // la noia: il disco rallenta, la musica si affloscia e poi riparte. Il tempo non si ferma mai: serve alla pedana
    noia(){const t=ctx.currentTime;rallenta(t,.75,.16);filtro.frequency.cancelScheduledValues(t);filtro.frequency.setValueAtTime(6000,t);filtro.frequency.exponentialRampToValueAtTime(260,t+.7);filtro.frequency.setValueAtTime(260,t+.95);filtro.frequency.exponentialRampToValueAtTime(18000,t+1.9)},
    perso(){const t=ctx.currentTime;zitto=t+3.2;rallenta(t+.05,1.5,.2);soffio(t+1.45,.05,.2,900,'bandpass')}
  };
  return{BPM,avvia,battito,pronto,
    fx(n,x){if(pronto()&&on)suoni[n](x)},
    livello(n){strati=Math.max(0,Math.min(4,n))},su(){strati=Math.min(4,strati+1)},giu(n=1){strati=Math.max(0,strati-n)},
    spegni(n){spento=n},
    drop(v){drop=v},get inDrop(){return drop},get strati(){return strati},get on(){return on},
    volume(v){on=v;if(muto){v?muto.play().catch(()=>{}):muto.pause()}if(out)out.gain.setTargetAtTime(v?(sotto?.17:.55):0,ctx.currentTime,.03)},
    piano(v){sotto=v;if(out&&on)out.gain.setTargetAtTime(v?.17:.55,ctx.currentTime,.08)}
  };
})();

