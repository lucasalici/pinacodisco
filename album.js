/* ---- l'album e le sfide: quello che resta da una partita all'altra ----
   Tutto sta nel telefono di chi gioca (localStorage). Se la memoria non c'e', si gioca lo stesso.
   Album: quante volte ha ballato ogni quadro. Alla terza volta la cornice e' d'oro, alla sesta di specchi. */
const Album=(()=>{
  let q={};try{const x=JSON.parse(localStorage.getItem('pinacodisco-album'));if(x&&typeof x==='object')q=x}catch(e){}
  const n=k=>+q[k]||0,liv=v=>v>=6?3:v>=3?2:v?1:0;
  return{
    // risponde: 'nuova', 'oro', 'specchi' o ''
    segna(k){const a=liv(n(k));q[k]=n(k)+1;try{localStorage.setItem('pinacodisco-album',JSON.stringify(q))}catch(e){}const b=liv(q[k]);return a===b?'':['','nuova','oro','specchi'][b]},
    livello:k=>liv(n(k)),volte:n,get quante(){return TUTTI.filter(k=>n(k)).length},get oro(){return TUTTI.filter(k=>n(k)>2).length},
    mancanti:()=>mischia(TUTTI.filter(k=>!n(k)))};
})();
/* una sfida alla volta: quando e' vinta da' PREMIO festa e ne arriva un'altra. fatto(): guarda la partita in corso */
const PREMIO=15;
const Sfide=(()=>{
  const balla=k=>({t:'Fai ballare '+Q[k].n,ospite:k,fatto:()=>S.pista.some(c=>c.k===k)});
  const L=[
    {t:'Riempi la pista della sala 1',fatto:()=>S.pieni[0]},
    {t:'Arriva al moltiplicatore ×3',fatto:()=>S.massimo>=3},
    balla('gioconda'),
    {t:'Riempi una pista senza neanche una noia',fatto:()=>S.pulite>0},
    {t:'Smaschera 8 guastafeste in una partita',fatto:()=>S.smascherati>=8},
    balla('cigno'),
    {t:'Fai ballare tre sale in una partita',fatto:()=>S.pieni.filter(Boolean).length>=3},
    {t:'Arriva a 250 festa',fatto:()=>S.festa>=250},
    balla('urlo'),
    {t:'Due piste piene senza noia in una partita',fatto:()=>S.pulite>=2},
    {t:'Riempi la pista del Direttore',fatto:()=>S.pieni[4]},
    balla('ippo'),
    {t:'Smaschera 15 guastafeste in una partita',fatto:()=>S.smascherati>=15},
    {t:'Arriva a 450 festa',fatto:()=>S.festa>=450},
    {t:'Fai ballare tutto il museo',fatto:()=>S.pieni.filter(Boolean).length>=SALE.length}];
  let i=0;try{i=+localStorage.getItem('pinacodisco-sfida')||0}catch(e){}
  // finite le sfide scritte: prima le carte che mancano, poi battere il record
  const ora=()=>{if(L[i])return L[i];const k=TUTTI.find(k=>!Album.volte(k));return k?balla(k):{t:'Supera il tuo record',fatto:()=>record>0&&S.festa>record}};
  let att=ora();
  return{get ora(){return att},
    controlla(){if(!att.fatto())return null;const v=att;i++;try{localStorage.setItem('pinacodisco-sfida',i)}catch(e){}S.festa+=PREMIO;att=ora();return v}};
})();
// chi invitare di sicuro nella prossima sala: l'ospite della sfida e una carta che manca
const invitati=()=>[Sfide.ora.ospite,Album.mancanti()[0]].filter((k,i,a)=>k&&a.indexOf(k)===i&&!gia.has(k));
const gia=new Set(); // chi ha gia' ballato in questa partita: per una volta lascia il posto

/* la schermata dell'album: venticinque caselle, chi manca e' una sagoma */
function album(torna){
  Foto.chiedi('sagome.webp',0);
  const n=Album.quante,v=velo('<div class="testa"><h1 class="strisce">Album</h1><p>'+(n===TUTTI.length?'Completo!<br>'+Album.oro+' con cornice d’oro':n+' carte su '+TUTTI.length)+'</p></div>'+
    '<div class="caselle">'+TUTTI.map((k,i)=>{const l=Album.livello(k);return l?'<button class="casella l'+l+'" data-k="'+k+'" aria-label="'+Q[k].n+', ha ballato '+Album.volte(k)+(Album.volte(k)===1?' volta':' volte')+'"><img data-foto="d-'+k+'.webp" alt=""></button>':'<div class="casella" role="img" aria-label="Carta che manca"><i style="background-position:'+i%5*25+'% '+(i/5|0)*25+'%"></i></div>'}).join('')+'</div>'+
    '<div class="piede"><p>'+(n?'Balla 3 volte: cornice d’oro. 6 volte: di specchi':'Ogni quadro che fai ballare finisce qui')+'</p><button class="tasto" id="via">Indietro</button></div>','album');
  v.querySelectorAll('.casella[data-k]').forEach(e=>{e.onclick=()=>storia(e.dataset.k,'Album',()=>album(torna),true)});
  $('via').onclick=torna;
}
