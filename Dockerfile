FROM node:22-bookworm
WORKDIR /app
RUN npm install --omit=dev playwright@1.58.2 && npx playwright install --with-deps chromium
COPY scripts/slots.cjs scripts/
CMD ["sh","-c","test -s data/nearest.js || echo 'window.nearest={}' >data/nearest.js; while true; do node scripts/slots.cjs; cut -d= -f2- data/nearest.js > data/nearest.json.tmp && mv data/nearest.json.tmp data/nearest.json; sleep 600; done"]
