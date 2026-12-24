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

Tastiera: frecce o WASD, Maiusc per correre, ci si avvicina alle cose per esaminarle, E/Spazio chiude i messaggi, F per colpire, R per lanciare olio, trascina col mouse (o I J K L) per ruotare la visuale, rotella (o + e −) per lo zoom.
Touch: joystick a sinistra, pulsanti a destra, trascina sullo schermo per ruotare la visuale, due dita per lo zoom.

## App, opzioni e controlli touch

Installabile come app (manifest e service worker; su iPhone: Condividi → Aggiungi alla schermata Home), funziona anche offline dopo il primo avvio.
Opzioni: visuale cinematografica o dalle spalle (tasto V), volume, nome della stanza all'ingresso.
Touch: joystick a destra relativo allo schermo (spingi in su e il perito va avanti), Colpisci e Olio a sinistra quando servono.

## Atti

L'atto primo è in `js/rooms.js`; gli atti dal secondo al sesto (piano nobile, ala ovest, valli, sotterranei, grotta della Fonte, tre finali) sono in `js/atti.js`. Il percorso giocabile completo è descritto nello storyboard.

## Pianta della villa

Le stanze rispettano la villa vista da fuori: corpo centrale 30×20 m (x -16..14, z -30..-10 nel parco), torretta a sinistra della facciata, avancorpo del biliardo a destra, ala di servizio sul retro a destra. Le coordinate di ogni stanza sono in `js/mappa.js` (la mappa del taccuino) e le porte di ogni coppia di stanze stanno sulla parete in comune.

## Crediti

Modelli 3D da Sketchfab, con licenza Sketchfab Standard:

- Perito (`models/perito.glb`): «Black Suite Man», personaggio con scheletro Mixamo fornito da Giorgio, senza texture; convertito in GLB con colori assegnati per parte (occhi dipinti per vertice). Fonte e licenza da indicare
- Risaliti (`models/risalito.glb`): pacchetto «Zombie animation» (modello e animazioni in FBX/Maya, senza texture) fornito da Giorgio; convertito in GLB con colori assegnati per parte. Fonte e licenza da indicare
- Risaliti a quattro zampe (`models/lupo.glb`): «Cry Wolf» (FBX con animazioni, texture non incluse) fornito da Giorgio; convertito in GLB tenendo solo gli ossi che deformano la mesh. Fonte e licenza da indicare
- Arredi (`models/arredi/`): sedie, tavoli, scrivanie, credenza, librerie, scaffale, armadio, pianoforte, grammofono, pendola, letti, applique, vasi, botti e la raccolta di dipinti, modelli forniti da Giorgio (nomi originali: chair, old table, coffee table, serving table, victorian style tabledesk, post apocalyptic old desk, dusty old bookshelf, scaffale 01, psx cabinet, dusty piano, old gramophone, vintage grandfather clock, gothic bed 01, bed frame model, old bed frame, antique victorian wall lamp, clay pot, old wooden barrel, small wooden barrel, free medieval paintings pack); alleggeriti con glTF Transform (geometria semplificata, texture WebP 512 px, meshopt). Autori e licenze da indicare
- Arredi aggiunti (`models/arredi/`): «Retro Vintage Furniture Pack» di michałko (vetrina, armadio, cassettoni, credenza, scrittoio, poltrona, divano), «Metal sinks» di Sousinho, «Bathroom sink set» di rxdevebg, «white ceramic bathtub» di erinbrar17, «Moldy Old Mattres» di SPietras, «BlueCheeseWheelAndSlices» di null.void.nan, «Mouse» di charliecatling (animato: attesa e corsa), tutti Sketchfab Standard; «Laundry Cloth Basket (2K) (14 Variations)» di Minh Nguyen, CC BY-NC 4.0 (uso non commerciale, con attribuzione)
- Pareti (`tex/`): «Wall Interior 2 (pack)» di Frice, «Modular Wall 04» e «Modular Wall 06» di Prince Obrymec (Sketchfab Standard): i pannelli 3D sono stati fotografati di fronte e trasformati in texture di colore e di rilievo che si ripetono lungo i muri
- Fumetto delle deduzioni (`js/vignette.js`): disegni a mano generati con rough.js di Preet Shihn (licenza MIT, copia in `js/lib/`)
- Alberi del parco (gli stessi di Guido, texture convertite in WebP): «Tree 3d model linden tree» di High Quality Work (Varleyhal), «Cypress tree» di ElectroNick, «Poplar tree» di Georgeous (intice184)
- Animazioni: «Universal Animation Library» 1 e 2 di Quaternius, CC0, adattate agli scheletri dei modelli. Perito (`models/perito_anim.json`): attesa con la lanterna, camminata formale, corsa, lancio, colpo subito, morte, tre mosse di spada, affondo, capriola e gancio a mani nude

Suoni (cartella `audio/`, convertiti in MP3; nell'artifact sono caricati come asset AAC):

- versi dei Risaliti: pacchetto di effetti zombie (attacco, sconfitta, fiuto, attesa, pasto), alternati e sovrapposti con intonazione variata
- `door_slam`: porte pesanti che si chiudono senza riaprirsi (il portone della villa)
- `ghost`: presenze d'atmosfera quando il protagonista è solo
- `main_theme`: tema del menu, della sigla e dei titoli di coda

Suoni da Pixabay (licenza Pixabay, uso libero; autori dal nome dei file), tagliati e convertiti in `audio/` (nell'artifact come asset AAC):

- passi: «Footsteps on hard floor» (oxidvideos), «Footsteps on wooden floor» e «Steps on wooden stairs» (freesound_community), «Walking up the stairs» (freeeverythingxx), «Wet steps on liquid and dirt» (freesound_community), «Nature walk steps sound in the rain» (mind_out_of_office, filtrato per togliere gli uccelli): ogni registrazione è divisa in singoli passi, scelti a caso
- spada: «Violent sword slice 2» (dragon-studio), «Sword sound» (musicholder); porte: «Old wooden door» (universfield)
- sottofondi di zona: «Haunted house ambience» (u_4m3ri7r09j), «Haunted background» (worldlikeall), «Monster and underwater» (freesound_community), «Ghost atmosphere, ghostly singing» e «Lurking horror monster» (alesiadavina)
- eventi: «Ghost voice, moany ghost» (shut_up_ghost), «Creepy whistles», «Sing 1», «Detuned piano random», «Growling zombie» (freesound_community), «Haunted objects moving» (alex_jauk)

Il resto dell'audio (vento, ululati, cigolii, musica della paura) è sintetizzato in tempo reale con Web Audio.
