FROM node:24-bookworm-slim

ENV NEXT_TELEMETRY_DISABLED=1
ENV CHROME_PATH=/usr/bin/chromium
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# Install Chromium + Arabic & Latin fonts for crisp bilingual 2-page PDF generation
RUN apt-get update && apt-get install -y --no-install-recommends \
    chromium \
    fonts-noto-core \
    fonts-dejavu-core \
    fonts-liberation \
    ca-certificates \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --include=dev

COPY . .

RUN mkdir -p /app/data /app/public/uploads && npm run build

ENV NODE_ENV=production

EXPOSE 3000

CMD ["sh", "-c", "mkdir -p /app/data /app/public/uploads && exec npx next start -H 0.0.0.0 -p ${PORT:-3000}"]
