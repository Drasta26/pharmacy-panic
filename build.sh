#!/bin/sh
# Builds the public website into a folder: the game, the site extras and a content security policy. Usage: sh build.sh dist
set -eu
out="${1:-dist}"; mkdir -p "$out"
cp index.html style.css inside.css figtree.woff2 figtree-LICENSE.txt logo.svg cards.js meds.js scripts.js config.js scene.js game.js leaderboard.js clinic.js cases.js mystery.js clash.js ask.js "$out"/
cp site-extras/* site-extras/.nojekyll "$out"/
policy="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'"
{ sed '/<meta charset/q' index.html
  echo "<meta http-equiv=\"Content-Security-Policy\" content=\"$policy\">"
  echo '<meta name="referrer" content="no-referrer"><link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="favicon-32.png" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="apple-touch-icon.png">'
  sed '1,/<meta charset/d' index.html; } > "$out/index.html"
grep -q Content-Security-Policy "$out/index.html"
