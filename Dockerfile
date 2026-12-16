FROM node:24-bookworm-slim

LABEL org.opencontainers.image.title="CUMIO"
LABEL org.opencontainers.image.authors="Oscar"
LABEL org.opencontainers.image.description="Tienda de equipamiento de montana"

WORKDIR /app/cumio-api

COPY cumio-api/package.json cumio-api/package-lock.json ./

RUN npm ci --omit=dev

COPY cumio-api/server.js cumio-api/setup.js ./
COPY cumio-api/sql/ ./sql/
COPY cumio-web/ /app/cumio-web/

ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3000

USER node

EXPOSE 3000

CMD ["node", "server.js"]
