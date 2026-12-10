#!/bin/sh
# aggiorna il numero di build (piè di pagina dei menu e cache dell'app) prima di un commit
cd "$(dirname "$0")/.." && N=$(( $(git rev-list --count HEAD) + 1 ))
sed -i -E "s/<span class=\"bn\">build [0-9]+<\/span>/<span class=\"bn\">build $N<\/span>/g" index.html
sed -i -E "s/const V = 'villafosca-[^']*'/const V = 'villafosca-b$N'/" sw.js
echo "build $N"
