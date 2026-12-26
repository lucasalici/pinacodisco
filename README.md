[![Tre momenti del gioco: i quadri entrano nel museo, cambiano a tessere e diventano Disco](anteprima.png)](https://lucasalici.github.io/pinacodisco/)

# Pinacodisco

### Di giorno museo, di notte club

C'è una pinacoteca ribelle che vuole diventare una discoteca e far festa. Servono le giuste opere d'arte e un pizzico di strategia.

**[Gioca a Pinacodisco](https://lucasalici.github.io/pinacodisco/)**

## Come si gioca

Apri la porta e i quadri del tuo mazzo entrano uno dopo l'altro, in ordine casuale. La fila si ferma da sola quando rischi qualcosa, e il tasto ti dice quanto. Dal terzo quadro parte la musica: la sala si spegne, scendono le palle a specchi e i quadri passano nella loro versione Disco.

Puoi continuare o fermarti e incassare. Alcuni quadri fanno baccano: al terzo il guardasala chiude la sala e la serata è persa.

Fra una notte e l'altra c'è la bottega, dove fai un solo acquisto: un quadro nuovo o un posto in più in pista.

Le sale sono cinque, ognuna con il suo guardasala e la sua regola. Si vincono in due modi: con tre capolavori in pista nella stessa serata, oppure con la seconda strada, che cambia da sala a sala.

## I quadri

Sono 18, dalla Gioconda all'Urlo, ognuno con un effetto diverso e due versioni: l'originale e quella Disco.

## Com'è fatto

È un gioco web in pixel art, pensato per lo smartphone in verticale. Ci sono manifest e icone per metterlo nella schermata iniziale del telefono. HTML, CSS e JavaScript, senza librerie e senza niente da compilare. Il suono è generato dal codice con la Web Audio API.

Per provarlo senza connessione basta scaricare la cartella e aprire `index.html`.

- `logica.js`: le regole, i quadri e le sale
- `sala.js`: la sala, le luci, il guardasala e la trasformazione dei quadri
- `ui.js`: i testi, i tasti e le schermate
- `musica.js`: la musica e gli effetti
- `o-*.png` e `d-*.png`: i quadri originali e Disco
- da `s1` a `s5`: le cinque sale e i loro guardasala

Il gioco è ancora in lavorazione: mancano la prima notte guidata, un finale più ricco e brani più lunghi.

## Crediti

L'idea di partenza viene da *Party House*, uno dei giochi di *UFO 50*: ogni ospite della festa, qui, è un quadro.

Il carattere è Jersey 15, con licenza SIL Open Font License (file [jersey-OFL.txt](jersey-OFL.txt)).

## La filosofia

Ogni progetto parte da idee mie. Poi le propongo a diverse intelligenze artificiali generative per lo sviluppo delle applicazioni, mettendo a confronto approcci e soluzioni differenti.

Le scelte editoriali e la direzione artistica restano sempre mie. E anche il gusto nel realizzare qualcosa che, da solo, non sarei riuscito a fare.

Le AI mi servono per provare, discutere e costruire.

## Licenza

Tutti i diritti riservati. Il codice si può leggere su GitHub, ma codice, versioni Disco dei quadri, sale e guardasala non si possono copiare né riutilizzare senza il mio permesso.

I dipinti originali sono di pubblico dominio. Il carattere Jersey 15 segue la sua licenza.

Un progetto di [Luca Salici](https://www.lucasalici.it/).
