# Stage 1 - Builder

FROM node:24-bookworm-slim AS builder

# set working directory
WORKDIR /app

# copy dependency manifests to maximize Docker cache usage
COPY package*.json ./

# install all dependencies
RUN npm ci

# copy the remaining application source
COPY . . 

# generate prisma client
RUN npx prisma generate

# compile typescript
RUN npm run build


# Stage 2 - Production

FROM node:24-bookworm-slim AS production

# set production environment
ENV NODE_ENV=production

# set the working directory
WORKDIR /app

# copy dependency manifest
COPY package*.json ./

# install only production dependencies
RUN npm ci --omit=dev && npm cache clean --force

# copy compiled application
COPY --from=builder /app/dist ./dist

# copy prisma client and schema
COPY --from=builder /app/generated ./generated
COPY --from=builder /app/prisma ./prisma

# run as non-root user
USER node

# document the application post
EXPOSE 3000

# health-check
HEALTHCHECK \
    --interval=30s \
    --timeout=5s \
    --start-period=20s \
    --retries=3 \
    CMD node -e "fetch('http://127.0.0.1:4000/health-check/ready').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

# start the application
CMD [ "node", "dist/index.js" ]

