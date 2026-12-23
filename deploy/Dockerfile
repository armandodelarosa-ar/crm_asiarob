FROM node:24-bookworm-slim
WORKDIR /app
COPY --chown=node:node package*.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund
COPY --chown=node:node server/ server/
COPY --chown=node:node src/lib/ src/lib/
COPY --chown=node:node db/ db/
USER node
CMD ["node","server/production.js"]
