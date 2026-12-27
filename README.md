[![Quattro momenti del gioco: i tre piani, i quadri che ballano, il trenino e il finale in discoteca](anteprima.png)](https://lucasalici.github.io/pinacodisco/)

# Pinacodisco

### Di giorno museo, di notte club

C'è una pinacoteca ribelle che vuole diventare una discoteca e far festa. Servono le giuste opere d'arte e un pizzico di strategia.

**[Gioca a Pinacodisco](https://lucasalici.github.io/pinacodisco/)**

## Come si gioca

Nove sale su tre piani e poi il Direttore, tutto con un dito.

1. **Trenino** (1-1, 1-2, 1-3). Unisci col dito tre o più quadri uguali. Prima riempi la festa, poi accendi tutta la pista, poi fai scendere fino in fondo tre ospiti d’onore.
2. **Un, due, tre, Disco!** (2-1, 2-2, 2-3). Tieni premuto per far ballare i quadri e molla quando il guardasala si gira. Poi guarda un lato alla volta, poi la festa conta solo se molli in tempo.
3. **Sei in lista?** (3-1, 3-2, 3-3). Prima decidi chi entra, poi riconosci un quadro da un particolare, poi ritrovi le coppie di giorno e di notte.

Ogni sala pesca fra i quadri che hai incontrato meno.

**Il Direttore** mette in fila le tre prove, più difficili e senza pause. Se perdi, ricominci dalla prima sala del piano. Se arrivi in fondo, la pinacoteca diventa una discoteca.

Ogni quadro che fai ballare finisce nell’album: toccandolo si legge la sua storia. Ci sono dodici sfide da vincere una alla volta e un tasto per condividere la sala a cui sei arrivato. Album, sfide e progressi restano nel telefono.

Si gioca bene anche senza audio, in metro o in treno.

## Lo sapevi che?

Dopo ogni piano il gioco racconta la storia di due opere. Dall’album e dal finale basta toccare un quadro per leggere la sua. È pensato per chi ha dai dieci anni in su e per gli adulti che vogliono scoprire qualcosa.

## I quadri

Sono 25, dalla Gioconda all’Urlo, con due versioni: l’originale e quella Disco. Le versioni Disco sono fotomontaggi in due fotogrammi, realizzati con il codice a partire dagli originali.

## Com’è fatto

È un gioco web pensato per lo smartphone in verticale. Ci sono manifest e icone per metterlo nella schermata iniziale del telefono. HTML, CSS e JavaScript, senza librerie e senza niente da compilare. La musica è fatta di quattro brani originali, divisi in sei tracce che si accendono man mano che la festa cresce. Balli, guardasala e carte seguono il tempo del brano, anche a musica spenta. Gli effetti sono generati dal codice con la Web Audio API.

- `index.html`: il gioco, con regole, testi e schermate
- `storie.js`: le storie di "Lo sapevi che?"
- `musica.js`: la musica e gli effetti
- `s1-`, `s2-`, `s4-`, `s5-`, `colpo-*.mp3`: le tracce dei brani
- `o-*.webp`: i quadri come si vedono in pista
- `v-*.webp`: i quadri interi, per le storie
- `d-*.webp` ed `e-*.webp`: i due fotogrammi delle versioni Disco
- da `g1` a `g3`: i guardasala dei piani; `g5`: il Direttore
- `sagome.webp`: le carte che mancano all’album

Il gioco è ancora in lavorazione.

## Crediti

La prima versione partiva da *Party House*, uno dei giochi di *UFO 50*: ogni ospite della festa, qui, è un quadro.

Le immagini dei quadri vengono dalle raccolte aperte di Metropolitan Museum, Art Institute of Chicago, Rijksmuseum e Princeton University Art Museum, e da Wikimedia Commons.

Gli strumenti della musica vengono dal soundfont [GeneralUser GS](https://github.com/mrbumpy409/GeneralUser-GS) di S. Christian Collins.

I caratteri sono Caprasimo e Jost, con licenza SIL Open Font License (file [caprasimo-OFL.txt](caprasimo-OFL.txt) e [jost-OFL.txt](jost-OFL.txt)).

## La filosofia

Ogni progetto parte da idee mie. Poi le propongo a diverse intelligenze artificiali generative per lo sviluppo delle applicazioni, mettendo a confronto approcci e soluzioni differenti.

Le scelte editoriali e la direzione artistica restano sempre mie. E anche il gusto nel realizzare qualcosa che, da solo, non sarei riuscito a fare.

Le AI mi servono per provare, discutere e costruire.

## Licenza

Tutti i diritti riservati. Il codice si può leggere su GitHub, ma codice, versioni Disco dei quadri, pareti, guardasala, musica e testi non si possono copiare né riutilizzare senza il mio permesso.

I dipinti originali sono di pubblico dominio. I caratteri seguono la loro licenza.

Un progetto di [Luca Salici](https://www.lucasalici.it/).
