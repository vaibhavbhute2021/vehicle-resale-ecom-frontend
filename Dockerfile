# Frontend Dockerfile (Angular SSR)
FROM node:22-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --silent

COPY . .
RUN npm run build

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
ENV BACKEND_URL=http://backend:4000
ENV API_INTERNAL_URL=http://backend:4000/api/v1

COPY --from=builder /app/dist ./dist

EXPOSE 3000
USER node
CMD ["node", "dist/vehicle-resale-ecom-frontend/server/server.mjs"]
