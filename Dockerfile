FROM node:24-bookworm-slim

ENV NEXT_TELEMETRY_DISABLED=1
ENV WEASYPRINT_PATH=/usr/bin/weasyprint
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# Install WeasyPrint (~35MB RAM, fast native Pango/HarfBuzz Arabic RTL) + Arabic & Latin fonts
RUN apt-get update && apt-get install -y --no-install-recommends \
    weasyprint \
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
