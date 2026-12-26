[![Quattro momenti del gioco: i tre piani, i quadri che ballano, il trenino e il finale in discoteca](anteprima.png)](https://lucasalici.github.io/pinacodisco/)

# Pinacodisco

### Di giorno museo, di notte club

C'è una pinacoteca ribelle che vuole diventare una discoteca e far festa. Servono le giuste opere d'arte e un pizzico di strategia.

**[Gioca a Pinacodisco](https://lucasalici.github.io/pinacodisco/)**

## Come si gioca

Tre piani, uno dopo l’altro, tutti con un dito.

1. **Un, due, tre, Disco!** Tieni premuto per far ballare i quadri. Molla quando il guardasala guarda.
2. **Trenino.** Unisci col dito tre o più quadri uguali. Più il trenino è lungo, più vale: da sei in su ballano tutti. Hai dodici mosse per arrivare a 60 di festa.
3. **Sei in lista?** A destra entra solo chi è invitato.

Se perdi, ricominci dal piano 1. Se li superi tutti e tre la pinacoteca diventa una discoteca e ballano tutti i 25 quadri.

Si gioca bene anche senza audio, in metro o in treno: la musica si spegne con un tasto. Il punto a cui sei arrivato resta nel telefono.

## Lo sapevi che?

Dopo ogni piano il gioco racconta la storia di due opere. Nel finale basta toccare un quadro per leggere la sua. È pensato per chi ha dai dieci anni in su e per gli adulti che vogliono scoprire qualcosa.

## I quadri

Sono 25, dalla Gioconda all’Urlo, con due versioni: l’originale e quella Disco. Le versioni Disco sono fotomontaggi in due fotogrammi, realizzati con il codice a partire dagli originali.

## Com’è fatto

È un gioco web pensato per lo smartphone in verticale. Ci sono manifest e icone per metterlo nella schermata iniziale del telefono. HTML, CSS e JavaScript, senza librerie e senza niente da compilare. La musica è fatta di tre brani originali, divisi in sei tracce che si accendono man mano che la festa cresce. Balli, guardasala e carte seguono il tempo del brano, anche a musica spenta. Gli effetti sono generati dal codice con la Web Audio API.

- `index.html`: il gioco, con regole, testi e schermate
- `storie.js`: le storie di "Lo sapevi che?"
- `musica.js`: la musica e gli effetti
- da `s1-` a `s3-`, `colpo-*.mp3`: le tracce dei brani
- `o-*.webp`: i quadri come si vedono in pista
- `v-*.webp`: i quadri interi, per le storie
- `d-*.webp` ed `e-*.webp`: i due fotogrammi delle versioni Disco
- da `g1` a `g3`: i guardasala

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
