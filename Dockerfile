# ---- Base Stage ----
# Define a base stage to install pnpm once. All other stages will use this.
FROM node:18-alpine AS base
WORKDIR /app
# Install pnpm using the recommended method
RUN corepack enable

# ---- Dependencies Stage ----
# This stage installs ALL dependencies (including dev) and is cached.
# It only re-runs if your package.json or pnpm-lock.yaml changes.
FROM base AS deps
COPY package.json pnpm-lock.yaml ./
# Install ALL dependencies needed for the build
RUN pnpm install --frozen-lockfile

# ---- Builder Stage ----
# This stage builds the Next.js application.
FROM base AS builder
# Copy the FULLY installed node_modules from the 'deps' stage. This layer is now cached!
COPY --from=deps /app/node_modules ./node_modules
# Copy the rest of your application code.
# If only code changes, the dependency layer above remains cached.
COPY . .

# Set build-time arguments for memory limits
ARG NODE_OPTIONS="--max-old-space-size=4096"
ENV NODE_OPTIONS=${NODE_OPTIONS}

# Build the Next.js application. No need to install again.
RUN pnpm build

# ---- Runner Stage (Final Image) ----
# This is the final, small, and secure production image.
FROM base AS runner
WORKDIR /app

# Set a non-root user for better security
USER node

ENV NODE_ENV production
ENV HOSTNAME 0.0.0.0
ENV PORT 3000
# Your other environment variables
ENV PROTOCOL http
ENV BASE_PATH /api

EXPOSE 3000

# Copy the standalone output from the builder stage.
# This includes the minimal server, .next/static, and a small node_modules.
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
# Copy the public folder
COPY --from=builder --chown=node:node /app/public ./public

# Your current CMD seems to be for the older custom server approach.
# For the modern standalone output, the command is simply to run server.js.
CMD ["node", "server.js"]