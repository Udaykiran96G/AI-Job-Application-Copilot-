FROM node:22-alpine AS base

WORKDIR /app

# Install dependencies first (layer caching)
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev

# Copy source
COPY src/ ./src/

# Non-root user
USER node

EXPOSE 3001

CMD ["node", "src/server.js"]
