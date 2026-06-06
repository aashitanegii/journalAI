# Stage 1: Build the React Frontend
FROM node:18-alpine AS frontend-build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Build the Node Backend & Serve
FROM node:18-alpine
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --production
COPY server/ ./
COPY --from=frontend-build /app/dist ./dist

# Cloud Run defaults to port 8080
EXPOSE 8080
ENV PORT=8080
ENV NODE_ENV=production

CMD ["node", "server.js"]
