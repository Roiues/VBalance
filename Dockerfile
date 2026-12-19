FROM node:22-alpine

RUN apk add --no-cache git bash curl

WORKDIR /app
COPY . /app
RUN chmod +x /app/deploy.sh /app/install.sh

ENV NODE_ENV=production \
    PORT=8080 \
    HOST=0.0.0.0

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8080/api/health || exit 1

CMD ["node", "server.js"]
