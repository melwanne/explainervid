FROM node:22-bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive
ENV CHROME_PATH=/usr/bin/chromium
ENV EXPLAINER_PYTHON=/opt/venv/bin/python
ENV PORT=4173
ENV NODE_OPTIONS="--max-old-space-size=160"

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    chromium \
    ffmpeg \
    fonts-dejavu-core \
    fonts-freefont-ttf \
    fonts-liberation \
    python3 \
    python3-pip \
    python3-venv \
  && rm -rf /var/lib/apt/lists/*

RUN python3 -m venv /opt/venv \
  && /opt/venv/bin/pip install --no-cache-dir --upgrade pip \
  && /opt/venv/bin/pip install --no-cache-dir edge-tts numpy scipy pillow

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci --omit=dev || npm install --omit=dev

COPY . .

EXPOSE 4173

CMD ["node", "core/studio/server.mjs"]
