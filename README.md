[![Tre momenti del gioco: un quadro da trascinare, la pista che si riempie e la sala che balla](anteprima.png)](https://lucasalici.github.io/pinacodisco/)

# Pinacodisco

### Di giorno museo, di notte club

C'è una pinacoteca ribelle che vuole diventare una discoteca e far festa. Servono le giuste opere d'arte e un pizzico di strategia.

**[Gioca a Pinacodisco](https://lucasalici.github.io/pinacodisco/)**

## Come si gioca

Un quadro alla volta si presenta alla porta. Se ha voglia di ballare trascinalo a destra, se no a sinistra. Si capisce da come si muove: chi ha voglia va a tempo di musica, chi sta fermo o va fuori tempo non ne ha.

Hai pochi battiti per decidere. Uno sbaglio a destra o il tempo scaduto fanno baccano: al terzo il guardasala chiude la sala. Se riempi la pista la sala balla e la festa della serata raddoppia.

Le sale sono cinque. Di sala in sala il tempo stringe e l'indizio si fa più difficile.

## I quadri

Sono 18, dalla Gioconda all'Urlo, con due versioni: l'originale e quella Disco.

## Com'è fatto

È un gioco web in pixel art, pensato per lo smartphone in verticale. Ci sono manifest e icone per metterlo nella schermata iniziale del telefono. HTML, CSS e JavaScript, senza librerie e senza niente da compilare. Il suono è generato dal codice con la Web Audio API.

Per provarlo senza connessione basta scaricare la cartella e aprire `index.html`.

- `logica.js`: le regole, i quadri e le sale
- `sala.js`: la sala, le luci, il guardasala e la trasformazione dei quadri
- `ui.js`: i testi, i tasti e le schermate
- `musica.js`: la musica e gli effetti
- `o-*.png` e `d-*.png`: i quadri originali e Disco
- da `s1` a `s5`: le cinque sale e i loro guardasala

Il gioco è ancora in lavorazione: mancano un finale più ricco e brani più lunghi.

## Crediti

La prima versione partiva da *Party House*, uno dei giochi di *UFO 50*: ogni ospite della festa, qui, è un quadro.

Il carattere è Jersey 15, con licenza SIL Open Font License (file [jersey-OFL.txt](jersey-OFL.txt)).

## La filosofia

Ogni progetto parte da idee mie. Poi le propongo a diverse intelligenze artificiali generative per lo sviluppo delle applicazioni, mettendo a confronto approcci e soluzioni differenti.

Le scelte editoriali e la direzione artistica restano sempre mie. E anche il gusto nel realizzare qualcosa che, da solo, non sarei riuscito a fare.

Le AI mi servono per provare, discutere e costruire.

## Licenza

Tutti i diritti riservati. Il codice si può leggere su GitHub, ma codice, versioni Disco dei quadri, sale e guardasala non si possono copiare né riutilizzare senza il mio permesso.

I dipinti originali sono di pubblico dominio. Il carattere Jersey 15 segue la sua licenza.

Un progetto di [Luca Salici](https://www.lucasalici.it/).
