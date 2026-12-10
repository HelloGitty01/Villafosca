# Villafosca

Survival horror a telecamere fisse, ispirato ai classici dei primi anni '90. Valli di Malacqua, novembre 1924.
Un progetto Hopthop Studio.

Si gioca nel browser: apri `index.html` da un server web (per esempio GitHub Pages).
Three.js viene caricato da CDN; texture e audio sono generati via codice.

## Struttura

- `js/core.js` - renderer, post-processing, texture procedurali, materiali, costruzione delle stanze, collisioni
- `js/audio.js` - suoni sintetizzati con Web Audio
- `js/actors.js` - il perito e i Risaliti
- `js/rooms.js` - le dieci stanze dei tre atti, descritte come dati
- `js/main.js` - logica di gioco, porte, inventario, combattimento, salvataggi

## Comandi

Tastiera: frecce o WASD, Maiusc per correre, ci si avvicina alle cose per esaminarle, E/Spazio chiude i messaggi, F per colpire, R per lanciare olio, trascina col mouse (o I J K L) per ruotare la visuale.
Touch: joystick a sinistra, pulsanti a destra, trascina sullo schermo per ruotare la visuale.
