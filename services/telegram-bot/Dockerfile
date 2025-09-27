FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json* ./
RUN npm ci --only=production

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S telegram-bot -u 1001

# Change ownership of the app directory
RUN chown -R telegram-bot:nodejs /app
USER telegram-bot

EXPOSE 3004

CMD ["npm", "start"]
