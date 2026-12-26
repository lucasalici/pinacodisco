/* ---- condividere il risultato ----
   Un'immagine verticale disegnata al momento, con gli archi delle sale che ballano, i punti e i guardasala.
   Dove il telefono sa condividere si apre il suo menu; altrove si copia il testo, pronto da incollare. */
const SITO='https://lucasalici.github.io/pinacodisco/';
const esito=()=>{const n=S.pieni.filter(Boolean).length;return n===SALE.length?'Tutto il museo balla':n===1?'Una sala balla':n?n+' sale ballano':'Che noia, oggi'};
const invito=()=>'Pinacodisco: '+S.festa+' festa. '+esito()+'! Tu quante ne fai ballare?';
async function cartolina(){
  const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),I='#2a0f26',C='#fff0d2';
  await Promise.all(['400 90px Caprasimo','600 40px Jost'].map(f=>document.fonts.load(f)));
  const foto=await Promise.all(SALE.map((_,i)=>new Promise(si=>{const n='g'+(i+1)+'.png';Foto.quando(n,()=>si(Foto.chiedi(n)));setTimeout(()=>si(null),4000)})));
  x.fillStyle=I;x.fillRect(0,0,W,H);
  // un arco per sala, acceso se balla
  FESTA.forEach((k,i)=>{x.lineWidth=92;x.strokeStyle=S.pieni[i]?k:'#43203e';const r=900-i*110;x.beginPath();x.moveTo(1130-r,H);x.lineTo(1130-r,1050);x.arc(1130,1050,r,Math.PI,Math.PI*1.5);x.lineTo(W+90,1050-r);x.stroke()});
  const scrivi_=(t,X,Y,f,col,ombre)=>{x.font=f;x.textBaseline='alphabetic';(ombre?['#2f5fb8','#16877c','#ffb21c','#d62a43']:[]).forEach((o,i)=>{x.fillStyle=o;const d=(4-i)*ombre;x.fillText(t,X+d,Y+d)});x.fillStyle=col;x.fillText(t,X,Y)};
  scrivi_('Pinaco',64,190,'400 176px Caprasimo',C,6);scrivi_('disco',64,336,'400 176px Caprasimo',C,6);
  // l'insegna con le lampadine
  x.font='400 210px Caprasimo';const n=''+S.festa,l=x.measureText(n).width,w=l+290;x.fillStyle=C;x.beginPath();x.roundRect(56,424,w+16,316,58);x.fill();x.fillStyle=I;x.beginPath();x.roundRect(66,434,w-4,296,50);x.fill();
  for(let X=110,k=0;X<w+20;X+=34,k++)for(const Y of[462,702]){x.fillStyle=(k+(Y>600))%2?'#8a4a2c':'#ffd23f';x.beginPath();x.arc(X,Y,9,0,7);x.fill()}
  scrivi_(n,106,656,'400 210px Caprasimo','#ffd23f');scrivi_('festa',l+134,656,'600 56px Jost',C);
  x.font='400 64px Caprasimo';x.lineWidth=22;x.lineJoin='round';x.strokeStyle=I;x.strokeText(esito()+'!',64,834);
  scrivi_(esito()+'!',64,834,'400 64px Caprasimo',C);
  x.imageSmoothingEnabled=false;foto.forEach((g,i)=>{if(!g)return;const p=S.pieni[i]?POSE.ballo[i&1]:POSE.fermo;x.drawImage(g,p*56,0,56,72,34+i*204,936,196,252)});
  x.fillStyle=I;x.fillRect(0,1188,W,162);['#d62a43','#ffb21c','#16877c','#ff7aa8'].forEach((k,i)=>{x.fillStyle=k;x.fillRect(0,1188+i*8,W,8)});
  scrivi_('Tu quante sale fai ballare?',64,1294,'400 54px Caprasimo','#ffd23f');
  return new Promise(si=>c.toBlob(si,'image/png'));
}
async function condividi(e){
  const detto=t=>{e.textContent=t;setTimeout(()=>{e.textContent='Condividi'},2200)},testo=invito();
  if(e.dataset.occupato)return;e.dataset.occupato=1;
  try{
    if(navigator.share){
      const f=pronta_&&new File([pronta_],'pinacodisco.png',{type:'image/png'});
      try{
        if(f&&navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],text:testo+' '+SITO});
        else await navigator.share({title:'Pinacodisco',text:testo,url:SITO});
        return;
      }catch(x){if(x.name==='AbortError')return} // chi chiude il menu non va disturbato; per gli altri rifiuti si copia
    }
    await navigator.clipboard.writeText(testo+' '+SITO);detto('Copiato!');
  }catch(x){detto('Non riesco')}
  finally{delete e.dataset.occupato}
}
// l'immagine si prepara appena si apre il finale: al tocco il menu del telefono deve aprirsi subito
let pronta_=null;
const preparaCartolina=()=>{pronta_=null;cartolina().then(b=>{pronta_=b}).catch(()=>{})};
