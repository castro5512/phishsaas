FROM node:18-alpine

# Build tools needed for sqlite3 native module
RUN apk add --no-cache python3 make g++

WORKDIR /app

# Copy package files first (better layer caching)
COPY package*.json ./

# Install dependencies and rebuild sqlite3 for this platform
RUN npm install
RUN npm rebuild sqlite3 --build-from-source

# Copy rest of the application
COPY . .

EXPOSE 5000

CMD ["node", "server.js"]
