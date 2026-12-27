#!/usr/bin/env bash
# Baut public/spiel.js (klein gepackt) und stempelt die Versionen in index.html, damit nie Alt und Neu gemischt werden
set -e; cd "$(dirname "$0")/.."
npx esbuild src/main.js --bundle --minify --format=esm --target=es2020 --legal-comments=none --outfile=public/spiel.js --log-level=warning
for f in spiel.js spiel.css; do v=$(md5sum "public/$f" | cut -c1-8); sed -i -E "s#(\"$f)(\?v=[0-9a-f]+)?\"#\1?v=$v\"#" public/index.html; done
ls -la public/spiel.js | awk '{print "spiel.js", int($5/1024), "KB"}'
