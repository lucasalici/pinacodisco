/* ---- la musica: cinque brani originali, uno per sala, ognuno un anno di discoteca ----
   1974 funk con il wah, 1977 archi e basso a ottave, 1979 sequencer, 1982 boogie con lo slap, 1984 hi-energy.
   Ogni brano sono 16 battute in sei tracce mp3 (s1-batteria, s1-basso, ...) che girano insieme, sempre al passo con le luci.
   Gli strati seguono la pista: con la pista vuota la musica arriva ovattata, come da dietro la porta del club; ogni quadro
   apre la porta e accende uno strumento; a pista piena rullata, colpo d'orchestra e il tema in primo piano.
   Se le tracce non sono ancora arrivate suona intanto il giro generato dal codice (funzione suona), sugli stessi accordi. */
const Musica=(()=>{
  let ctx,out,filtro,porta,alto,nastri,pompa,rev,rumore,on=true,timer,step=0,next=0,strati=0,esplode=0,nastro=null,attesa=0,colpi={},drop=false,zitto=0,sotto=false,spento=0; // spento = quanta noia c'e' in sala: ogni grado toglie uno strumento e chiude un po' la porta
  const VOL=.8,BPM=[112,118,124,116,130],SEDICI=()=>60/BPM[room]/4,GIRO=256;
  // accordi: [fondamentale 0-11, 0 maggiore / 1 minore], uno per battuta; mot = gradini dell'accordo per il tema; ritmo = colpi del piano
  const GIRI=[
    {a:[[4,1],[9,0],[4,1],[9,0]],b:[[0,0],[2,0],[11,1],[4,1]],ritmo:[0,3,6,10,13],mot:[4,0,0,3,0,0,4,0,5,0,4,0,3,0,2,0]},      // 1974, funk
    {a:[[7,1],[0,0],[5,0],[10,0]],b:[[3,0],[5,0],[2,1],[2,0]],ritmo:[0,3,6,8,11,14],mot:[5,0,4,0,0,3,0,4,0,0,3,0,2,0,3,0]},    // 1977, archi in primo piano
    {a:[[2,1],[10,0],[5,0],[0,0]],b:[[7,1],[10,0],[0,0],[9,0]],ritmo:[2,3,6,10,11,14],mot:[3,0,3,4,0,3,0,5,0,4,0,3,0,0,2,0]},   // 1979, elettronica
    {a:[[11,1],[7,0],[2,0],[9,0]],b:[[4,1],[6,1],[7,0],[9,0]],ritmo:[0,3,6,9,12,14],mot:[2,3,4,3,2,3,5,3,2,3,4,3,2,4,3,2]},     // 1982, boogie
    {a:[[0,1],[8,0],[10,0],[7,1]],b:[[5,1],[8,0],[10,0],[7,0]],ritmo:[2,5,6,10,13,14],mot:[5,0,0,5,0,4,0,0,3,0,4,0,3,2,0,0]}];  // 1984, hi-energy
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
    out=ctx.createGain();out.gain.value=on?VOL:0;
    filtro=ctx.createBiquadFilter();filtro.type='lowpass';filtro.frequency.value=18000;
    filtro.connect(comp);
    // il gruppo della musica: porta = quanto e' aperta la porta del club, pompa = si abbassa a ogni colpo di cassa
    porta=ctx.createBiquadFilter();porta.type='lowpass';porta.frequency.value=800;porta.Q.value=.8;pompa=ctx.createGain();pompa.connect(porta);porta.connect(filtro);comp.connect(out);
    const tetto=ctx.createDynamicsCompressor();tetto.threshold.value=-4;tetto.knee.value=0;tetto.ratio.value=20;tetto.attack.value=.002;tetto.release.value=.08;out.connect(tetto);tetto.connect(ctx.destination); // il colpo a pista piena non deve gracchiare
    rumore=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=rumore.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    alto=ctx.createBiquadFilter();alto.type='highpass';alto.frequency.value=20;nastri=ctx.createGain();nastri.connect(alto);alto.connect(porta);
    rev=ctx.createDelay(1);rev.delayTime.value=SEDICI()*3;const fb=ctx.createGain(),mix=ctx.createGain();fb.gain.value=.32;mix.gain.value=.3;rev.connect(fb);fb.connect(rev);rev.connect(mix);mix.connect(pompa);
    next=ctx.currentTime+.08;timer=setInterval(programma,30);ctx.resume();prepara(room);
    for(const k of['mag','min'])prendi('colpo-'+k+'.mp3').then(b=>leggi(b)).then(b=>{colpi[k]=b}).catch(()=>{});
  }
  /* ---- le tracce ----
     Ogni mp3 ha un decimo di secondo in piu' prima e due dopo il giro, cosi' il giro si chiude senza stacchi.
     In memoria c'e' solo la sala in cui si gioca, piu' la prossima mentre si legge la carta fra una sala e l'altra. */
  const TRACCE=['batteria','basso','chitarra','archi','fiati','gancio'],ENTRA=[0,0,1,2,3,4],PRIMA=.1,DOPO=.2; // ENTRA = da quale strato suona ciascuna
  const prese={},pronte={},aspetta=ms=>new Promise(si=>setTimeout(si,ms));
  const prendi=(f,n=0)=>fetch(f+(window.V||'')).then(r=>r.ok?r.arrayBuffer():Promise.reject(f)).catch(e=>n>3?Promise.reject(e):aspetta(500*2**n).then(()=>prendi(f,n+1)));
  // tre tracce alla volta, dopo le immagini che servono subito: prima si vede, poi si sente
  const scarica=async i=>{await Foto.calme(4,5000);const l=[],f=TRACCE.map((_,j)=>j),fila=async()=>{while(f.length){const j=f.shift();l[j]=await prendi('s'+(i+1)+'-'+TRACCE[j]+'.mp3')}};await Promise.all([fila(),fila(),fila()]);return l};
  const leggi=b=>new Promise((si,no)=>{const p=ctx.decodeAudioData(b,si,no);if(p&&p.catch)p.catch(no)});
  // scarica le tracce di una sala; quando il suono e' acceso le prepara anche
  function prepara(i){
    if(i>=GIRI.length)return;
    if(!prese[i]){prese[i]=scarica(i);prese[i].catch(()=>{delete prese[i]})}
    const p=prese[i];if(!ctx||pronte[i])return p;
    pronte[i]={};prese[i].then(l=>Promise.all(l.map(b=>leggi(b.slice(0))))).then(l=>{if(pronte[i])pronte[i].l=l}).catch(()=>{delete pronte[i]});return p;
  }
  const giro=i=>256*60/BPM[i]/4;
  function parte(t){
    const l=pronte[room].l,L=giro(room);
    // alcuni telefoni lasciano in testa il silenzio aggiunto dall'mp3: si riconosce dalla durata e si salta
    const da=PRIMA+(l[0].duration-(PRIMA+L+DOPO)>.012?1105/44100:0);
    const voci=l.map((b,i)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;s.loopStart=da;s.loopEnd=da+L;g.gain.value=0;s.connect(g);g.connect(nastri);s.start(t,da);return{s,g:g.gain,v:-1,b}});
    const z=nastri.gain,ora=ctx.currentTime;z.cancelScheduledValues(ora);z.setValueAtTime(1,ora);alto.frequency.cancelScheduledValues(ora);alto.frequency.setValueAtTime(20,ora);
    attesa=0;nastro={room,t0:t,L,da,voci};livelli(t);for(const k in pronte)if(+k!==room)delete pronte[k];
  }
  function ferma(){if(!nastro)return;const t=ctx.currentTime;nastro.voci.forEach(v=>{v.g.cancelScheduledValues(t);v.g.setTargetAtTime(0,t,.03);v.s.stop(t+.25)});nastro=null}
  // quanto sono alte le tracce adesso: gli strati meno la noia; a pista piena tutte, dal colpo in poi
  function livelli(t){
    const n=drop?(t>=esplode-.02?5:3):Math.max(0,strati-spento);
    nastro.voci.forEach((v,i)=>{const q=n>=ENTRA[i]?(i===5&&!drop?.8:1):0;if(q!==v.v){v.v=q;v.g.setTargetAtTime(q,Math.max(t,ctx.currentTime),q?.035:.12)}});
  }
  // il disco frenato con un dito: una copia di quello che suona rallenta fino a fermarsi, sotto la musica vera aspetta in silenzio
  function frena(dur,ritorno){
    const t=ctx.currentTime+.01,p=((t-nastro.t0)%nastro.L+nastro.L)%nastro.L+nastro.da,m=ctx.createGain();m.gain.value=.9;m.gain.setValueAtTime(.9,t+dur*.75);m.gain.linearRampToValueAtTime(0,t+dur);m.connect(filtro);
    nastro.voci.forEach(v=>{if(v.v<=0)return;const s=ctx.createBufferSource();s.buffer=v.b;s.loop=true;s.loopStart=nastro.da;s.loopEnd=nastro.da+nastro.L;s.playbackRate.setValueAtTime(1,t);s.playbackRate.linearRampToValueAtTime(.08,t+dur);s.connect(m);s.start(t,p);s.stop(t+dur+.02)});
    const g=nastri.gain;g.cancelScheduledValues(t);g.setValueAtTime(0,t);if(ritorno){g.setValueAtTime(0,t+dur);g.linearRampToValueAtTime(1,t+dur+.06)}
  }
  // l'accordo che suona al tempo t
  function accordo(t){const q=nastro?Math.floor((((t-nastro.t0)%nastro.L+nastro.L)%nastro.L)/nastro.L*16):step>>4;return(q>7?GIRI[room].b:GIRI[room].a)[q%4]}
  // il colpo d'orchestra, sulla nota dell'accordo del momento
  function colpo(t,vol){const[r,m]=accordo(t+.02),b=colpi[m?'min':'mag'];if(!b)return false;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=2**((r>6?r-12:r)/12);g.gain.value=vol;s.connect(g);g.connect(filtro);s.start(t);return true}
  // il prossimo battito, almeno fra `min` secondi
  function battere(min,ogni=4){const S=SEDICI(),t0=nastro?nastro.t0:next-step*S,t=ctx.currentTime+min;return t0+Math.ceil((t-t0)/(S*ogni))*S*ogni}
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
    // cambio di sala: il brano nuovo parte dall'inizio
    if(nastro&&nastro.room!==room){ferma();step=0}
    if(!nastro)prepara(room);
    while(next<ctx.currentTime+.14){
      if(!nastro&&step%16===0&&pronte[room]&&pronte[room].l){step=0;parte(next)}
      if(nastro)ritmo(step,next);
      else if(prese[room]&&(attesa+=SEDICI())<6){if(step%4===0){porta.frequency.setTargetAtTime(700,next,.05);colpoCassa(next,.6)}} // le tracce stanno arrivando: intanto la cassa
      else suona(step,next);
      next+=SEDICI();step=(step+1)%GIRO;
    }
  }
  // a ogni sedicesimo si aggiornano porta e tracce
  function ritmo(s,t){
    if(s%4===0||drop)livelli(t);
    if(s%4===0){const n=drop?5:Math.max(0,strati-spento);porta.Q.value=n?.5:1.1;porta.frequency.setTargetAtTime([950,5200,9500,18000,18000,18000][n]*(drop?1:[1,.55,.3,.2][spento]),t,n?.12:.3)}
    // la rullata prima del botto
    if(drop&&t<esplode-.01){const k=1-(esplode-t)/(SEDICI()*16);soffio(t,.09,.1+.3*Math.max(0,k),1500,'bandpass');if(s%2===0)soffio(t,.05,.15,6000)}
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
    const v=voci(accordo(ctx.currentTime));
    [v[0]-12,...v].forEach((n,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createBiquadFilter();o.type=i?'sawtooth':'square';o.frequency.setValueAtTime(hz(n),t);o.frequency.exponentialRampToValueAtTime(hz(n)*.22,t+dur);
      l.type='lowpass';l.frequency.setValueAtTime(3600,t);l.frequency.exponentialRampToValueAtTime(420,t+dur);g.gain.setValueAtTime(vol*(i?.5:.7),t);g.gain.setValueAtTime(vol*(i?.5:.7),t+dur*.6);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.05);
      o.connect(l);l.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.1)});
  }
  const pronto=()=>ctx&&ctx.state==='running';
  // prove: gli strati cambiano subito sotto il dito, senza aspettare il battito
  function adesso(){if(!nastro||!pronto())return;const t=ctx.currentTime;livelli(t);const n=drop?5:Math.max(0,strati-spento);porta.Q.value=n?.5:1.1;porta.frequency.setTargetAtTime([950,5200,9500,18000,18000,18000][n],t,n?.05:.12)}
  // prove: a schermo spento o app in secondo piano tace tutto
  document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend();else ctx.resume()});
  // distanza dal battere più vicino, in frazione di battito (0 = perfetto)
  function battito(){if(!pronto())return null;const l=SEDICI()*4,lat=(ctx.outputLatency||ctx.baseLatency||0),t0=nastro&&nastro.room===room?nastro.t0:next-step%4*SEDICI();const x=((ctx.currentTime-lat-t0)/l)%1;return x<0?x+1:x}
  const suoni={
    carta(c){const t=battere(0,1),G=GIRI[room],b=voci((step>>7?G.b:G.a)[(step>>4)%4]);(c==='red'?[0,1,2]:c==='blue'?[2,1]:[1,2,0]).forEach((k,i)=>nota(hz(b[k]+12),t+i*.055,.18,c==='blue'?'triangle':'square',c==='blue'?.2:.08,4500,true))},
    tempo(){const t=ctx.currentTime;soffio(t,.14,.4,1500,'bandpass');nota(1568,t,.16,'triangle',.18,8000,true)},
    shh(){const t=ctx.currentTime;soffio(t,.75,.5,4200,'bandpass');filtro.frequency.cancelScheduledValues(t);filtro.frequency.setValueAtTime(420,t+.05);filtro.frequency.exponentialRampToValueAtTime(18000,t+1.4)},
    riaccende(){const t=ctx.currentTime,[b]=soffio(t,.45,.3,700,'bandpass');b.frequency.exponentialRampToValueAtTime(8000,t+.4);const v=voci(accordo(ctx.currentTime));[...v,...v.map(x=>x+12),v[0]+24].forEach((m,i)=>nota(hz(m),t+i*.055,.4,'square',.08,6500,true))},
    // prove: il trenino che si allunga sale di nota in nota
    passo(n){const t=battere(0,1),v=voci(accordo(t));nota(hz(v[n%3]+12+12*Math.min(2,Math.floor(n/3))),t,.16,'triangle',.2,7000,true)},
    // prove: il guardasala si insospettisce
    occhio(){const t=ctx.currentTime;nota(hz(88),t,.07,'square',.09,5000);nota(hz(93),t+.11,.09,'square',.09,5000)},
    scudo(){const t=ctx.currentTime;[72,79].forEach((m,i)=>nota(hz(m),t+i*.07,.3,'triangle',.2,6000,true))},
    colpo(i){const t=ctx.currentTime;cassa(t,.9);nota(hz(60+i*5),t,.2,'square',.1,3000)},
    apri(){const t=ctx.currentTime;[60,64,67,72,76,79,84].forEach((m,i)=>nota(hz(m),t+i*.05,.35,'square',.08,6000,true))},
    // il quadro diventa Disco: il soffio sale e il colpo d'orchestra cade sul battito
    evolvi(){const t=ctx.currentTime,q=battere(.34),d=q-t,[b,g]=soffio(t,d+.05,.35,500,'bandpass');b.frequency.exponentialRampToValueAtTime(7000,q);g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(.02,t);g.gain.linearRampToValueAtTime(.32,q-.02);g.gain.linearRampToValueAtTime(.0001,q+.03);
      if(!colpo(q,.5))voci(accordo(q)).forEach(m=>nota(hz(m),q,1,'sawtooth',.07,6000,true));[0,1,2,3].forEach(i=>nota(hz(voci(accordo(q))[i%3]+24+(i>2?12:0)),q+.09+i*SEDICI(),.16,'triangle',.07,9000,true))},
    // la voce del quadro quando atterra: una nota dell'accordo, oppure un semitono fuori che scivola giu'
    canta(bene){const t=ctx.currentTime,v=voci(accordo(t)),f=hz(v[Math.random()*3|0]+12);if(bene)return nota(f,t,.24,'triangle',.16,7000,true);
      [1.06,1.5].forEach(q=>{const o=ctx.createOscillator(),g=ctx.createGain(),l=ctx.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(f*q,t);o.frequency.exponentialRampToValueAtTime(f*q*.8,t+.3);l.type='lowpass';l.frequency.value=2600;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.075,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.32);o.connect(l);l.connect(g);g.connect(filtro);o.start(t);o.stop(t+.34)})},
    // smascherato: due strisciate di puntina
    scarta(){const t=ctx.currentTime;[[0,900,3200],[.085,3000,700]].forEach(([d,a,z])=>{const[b]=soffio(t+d,.09,.55,a,'bandpass');b.Q.value=3;b.frequency.setValueAtTime(a,t+d);b.frequency.exponentialRampToValueAtTime(z,t+d+.08)});nota(hz(voci(accordo(t))[0]+12),t+.17,.14,'square',.06,4000,true)},
    drop(){const t=ctx.currentTime,[b]=soffio(t,.5,.4,600,'bandpass');b.frequency.exponentialRampToValueAtTime(9000,t+.4);cassa(t+.02,1);nota(55,t,.7,'sawtooth',.35,900)},
    // la noia: il disco rallenta, la musica si affloscia e poi riparte. Il tempo non si ferma mai: serve alla pedana
    noia(){if(nastro){soffio(ctx.currentTime,.09,.25,1200,'bandpass');return frena(.95,true)}const t=ctx.currentTime;rallenta(t,.75,.16);filtro.frequency.cancelScheduledValues(t);filtro.frequency.setValueAtTime(6000,t);filtro.frequency.exponentialRampToValueAtTime(260,t+.7);filtro.frequency.setValueAtTime(260,t+.95);filtro.frequency.exponentialRampToValueAtTime(18000,t+1.9)},
    perso(){if(nastro){frena(1.9,false);const t=ctx.currentTime;nastri.gain.setValueAtTime(0,t+3.2);nastri.gain.linearRampToValueAtTime(1,t+4.6);soffio(t+1.95,.05,.25,900,'bandpass');return}const t=ctx.currentTime;zitto=t+3.2;rallenta(t+.05,1.5,.2);soffio(t+1.45,.05,.2,900,'bandpass')}
  };
  return{BPM,avvia,battito,pronto,adesso,
    fx(n,x){if(pronto()&&on)suoni[n](x)},
    livello(n){strati=Math.max(0,Math.min(4,n))},su(){strati=Math.min(4,strati+1)},giu(n=1){strati=Math.max(0,strati-n)},
    spegni(n){spento=n},
    // pista piena: la musica si assottiglia, rulla, e sulla prima battuta utile esplode
    drop(v){
      if(v===drop)return;drop=v;if(!ctx)return;const t=ctx.currentTime;
      alto.frequency.cancelScheduledValues(t);alto.frequency.setValueAtTime(20,t);nastri.gain.cancelScheduledValues(t);nastri.gain.setValueAtTime(1,t);
      if(!v||!nastro){esplode=0;return}
      const q=esplode=battere(SEDICI()*6,16);alto.frequency.exponentialRampToValueAtTime(700,q-.03);alto.frequency.setValueAtTime(20,q);nastri.gain.linearRampToValueAtTime(.7,q-.02);nastri.gain.setValueAtTime(1,q);
      if(on){const[b,g]=soffio(t,q-t+.05,.3,400,'bandpass');b.frequency.exponentialRampToValueAtTime(8000,q);g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(.01,t);g.gain.linearRampToValueAtTime(.3,q-.02);g.gain.linearRampToValueAtTime(.0001,q+.02);soffio(q,1.8,.28,5000);cassa(q,.8);colpo(q,.7)}
    },
    get esplode(){return esplode},prepara:i=>Promise.resolve(prepara(i)),daCapo(){ferma();step=0},get nastro(){return nastro&&{room:nastro.room,v:nastro.voci.map(v=>v.v)}},get inDrop(){return drop},get strati(){return strati},get on(){return on},
    volume(v){on=v;if(muto){v?muto.play().catch(()=>{}):muto.pause()}if(out)out.gain.setTargetAtTime(v?(sotto?VOL*.3:VOL):0,ctx.currentTime,.03)},
    piano(v){sotto=v;if(out&&on)out.gain.setTargetAtTime(v?VOL*.3:VOL,ctx.currentTime,.08)}
  };
})();

