# Deployment Guide

## Overview

This guide covers the deployment process for the Incentiwise application across different
environments and platforms.

## Environment Configuration

### Environment Variables

Create environment-specific `.env` files:

#### Development (.env.local)

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_ENVIRONMENT=development
```

#### Staging (.env.staging)

```env
NEXT_PUBLIC_API_BASE_URL=https://staging-api.incentiwise.com
NEXT_PUBLIC_APP_URL=https://staging.incentiwise.com
NEXT_PUBLIC_ENVIRONMENT=staging
```

#### Production (.env.production)

```env
NEXT_PUBLIC_API_BASE_URL=https://api.incentiwise.com
NEXT_PUBLIC_APP_URL=https://app.incentiwise.com
NEXT_PUBLIC_ENVIRONMENT=production
```

### Environment-Specific Builds

```bash
# Development
npm run dev

# Staging
npm run build:staging
npm run start:staging

# Production
npm run build:production
npm run start:production
```

## Docker Deployment

### Dockerfile

```dockerfile
# Use the official Node.js runtime as the base image
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json package-lock.json* ./
RUN npm ci --only=production

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
# Uncomment the following line in case you want to disable telemetry during the build.
ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

### Docker Commands

```bash
# Build Docker image
docker build -t incentiwise-web:latest .

# Run container
docker run -p 3000:3000 incentiwise-web:latest

# Run with environment variables
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_BASE_URL=https://api.incentiwise.com \
  -e NEXT_PUBLIC_APP_URL=https://app.incentiwise.com \
  incentiwise-web:latest

# Build for specific environment
docker build --build-arg ENVIRONMENT=production -t incentiwise-web:prod .
```

### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
    incentiwise-web:
        build: .
        ports:
            - '3000:3000'
        environment:
            - NEXT_PUBLIC_API_BASE_URL=https://api.incentiwise.com
            - NEXT_PUBLIC_APP_URL=https://app.incentiwise.com
        restart: unless-stopped
        healthcheck:
            test: ['CMD', 'curl', '-f', 'http://localhost:3000/api/health']
            interval: 30s
            timeout: 10s
            retries: 3
```

## Vercel Deployment

### Vercel Configuration

Create `vercel.json` in the root directory:

```json
{
    "version": 2,
    "builds": [
        {
            "src": "package.json",
            "use": "@vercel/next"
        }
    ],
    "env": {
        "NEXT_PUBLIC_API_BASE_URL": "@api_base_url",
        "NEXT_PUBLIC_APP_URL": "@app_url"
    },
    "functions": {
        "src/app/api/**/*.ts": {
            "maxDuration": 30
        }
    }
}
```

### Deployment Steps

1. **Install Vercel CLI**

    ```bash
    npm i -g vercel
    ```

2. **Login to Vercel**

    ```bash
    vercel login
    ```

3. **Deploy**

    ```bash
    vercel --prod
    ```

4. **Set Environment Variables**
    ```bash
    vercel env add NEXT_PUBLIC_API_BASE_URL
    vercel env add NEXT_PUBLIC_APP_URL
    ```

### Vercel Dashboard Configuration

1. Connect your GitHub repository
2. Configure build settings:
    - Framework Preset: Next.js
    - Build Command: `npm run build`
    - Output Directory: `.next`
    - Install Command: `npm install`

3. Set environment variables in the dashboard

## AWS Deployment

### AWS S3 + CloudFront

#### 1. Build and Export

```bash
# Update next.config.ts for static export
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true
  }
};

# Build for static export
npm run build
```

#### 2. Upload to S3

```bash
# Install AWS CLI
aws configure

# Create S3 bucket
aws s3 mb s3://incentiwise-web

# Upload build files
aws s3 sync out/ s3://incentiwise-web --delete

# Configure bucket for static website
aws s3 website s3://incentiwise-web --index-document index.html --error-document 404.html
```

#### 3. CloudFront Distribution

```bash
# Create CloudFront distribution
aws cloudfront create-distribution \
  --distribution-config file://cloudfront-config.json
```

### AWS ECS (Fargate)

#### 1. Create ECR Repository

```bash
aws ecr create-repository --repository-name incentiwise-web
```

#### 2. Push Docker Image

```bash
# Get login token
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 123456789012.dkr.ecr.us-east-1.amazonaws.com

# Tag image
docker tag incentiwise-web:latest 123456789012.dkr.ecr.us-east-1.amazonaws.com/incentiwise-web:latest

# Push image
docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/incentiwise-web:latest
```

#### 3. ECS Task Definition

```json
{
    "family": "incentiwise-web",
    "networkMode": "awsvpc",
    "requiresCompatibilities": ["FARGATE"],
    "cpu": "256",
    "memory": "512",
    "executionRoleArn": "arn:aws:iam::123456789012:role/ecsTaskExecutionRole",
    "containerDefinitions": [
        {
            "name": "incentiwise-web",
            "image": "123456789012.dkr.ecr.us-east-1.amazonaws.com/incentiwise-web:latest",
            "portMappings": [
                {
                    "containerPort": 3000,
                    "protocol": "tcp"
                }
            ],
            "environment": [
                {
                    "name": "NEXT_PUBLIC_API_BASE_URL",
                    "value": "https://api.incentiwise.com"
                },
                {
                    "name": "NEXT_PUBLIC_APP_URL",
                    "value": "https://app.incentiwise.com"
                }
            ],
            "logConfiguration": {
                "logDriver": "awslogs",
                "options": {
                    "awslogs-group": "/ecs/incentiwise-web",
                    "awslogs-region": "us-east-1",
                    "awslogs-stream-prefix": "ecs"
                }
            }
        }
    ]
}
```

## CI/CD Pipeline

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
    push:
        branches: [main]

jobs:
    test:
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v3
            - uses: actions/setup-node@v3
              with:
                  node-version: '18'
                  cache: 'npm'
            - run: npm ci
            - run: npm run lint
            - run: npm run build

    deploy:
        needs: test
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v3

            - name: Configure AWS credentials
              uses: aws-actions/configure-aws-credentials@v1
              with:
                  aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
                  aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
                  aws-region: us-east-1

            - name: Login to Amazon ECR
              id: login-ecr
              uses: aws-actions/amazon-ecr-login@v1

            - name: Build, tag, and push image to Amazon ECR
              env:
                  ECR_REGISTRY: ${{ steps.login-ecr.outputs.registry }}
                  ECR_REPOSITORY: incentiwise-web
                  IMAGE_TAG: ${{ github.sha }}
              run: |
                  docker build -t $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG .
                  docker push $ECR_REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG

            - name: Deploy to ECS
              run: |
                  aws ecs update-service --cluster incentiwise-cluster --service incentiwise-service --force-new-deployment
```

### GitLab CI/CD

Create `.gitlab-ci.yml`:

```yaml
stages:
    - test
    - build
    - deploy

variables:
    DOCKER_DRIVER: overlay2
    DOCKER_TLS_CERTDIR: '/certs'

test:
    stage: test
    image: node:18
    script:
        - npm ci
        - npm run lint
        - npm run build
    only:
        - main

build:
    stage: build
    image: docker:latest
    services:
        - docker:dind
    script:
        - docker build -t incentiwise-web:$CI_COMMIT_SHA .
        - docker tag incentiwise-web:$CI_COMMIT_SHA $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
        - docker push $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
    only:
        - main

deploy:
    stage: deploy
    image: alpine:latest
    before_script:
        - apk add --no-cache curl
    script:
        - curl -X POST $DEPLOY_WEBHOOK_URL
    only:
        - main
```

## Monitoring and Logging

### Application Monitoring

#### 1. Error Tracking

```typescript
// src/utils/errorTracking.ts
import * as Sentry from '@sentry/nextjs';

Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    environment: process.env.NEXT_PUBLIC_ENVIRONMENT,
    tracesSampleRate: 1.0,
});

export const captureError = (error: Error, context?: any) => {
    Sentry.captureException(error, {
        extra: context,
    });
};
```

#### 2. Performance Monitoring

```typescript
// src/utils/performance.ts
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

function sendToAnalytics(metric: any) {
    // Send to your analytics service
    console.log(metric);
}

getCLS(sendToAnalytics);
getFID(sendToAnalytics);
getFCP(sendToAnalytics);
getLCP(sendToAnalytics);
getTTFB(sendToAnalytics);
```

### Health Checks

Create health check endpoint:

```typescript
// src/app/api/health/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        // Check database connection
        // Check external services
        // Check application status

        return NextResponse.json({
            status: 'healthy',
            timestamp: new Date().toISOString(),
            version: process.env.npm_package_version,
            environment: process.env.NEXT_PUBLIC_ENVIRONMENT,
        });
    } catch (error) {
        return NextResponse.json(
            {
                status: 'unhealthy',
                error: error.message,
                timestamp: new Date().toISOString(),
            },
            { status: 503 },
        );
    }
}
```

## Security

### Security Headers

Configure security headers in `next.config.ts`:

```typescript
const nextConfig = {
    async headers() {
        return [
            {
                source: '/(.*)',
                headers: [
                    {
                        key: 'X-Frame-Options',
                        value: 'DENY',
                    },
                    {
                        key: 'X-Content-Type-Options',
                        value: 'nosniff',
                    },
                    {
                        key: 'Referrer-Policy',
                        value: 'origin-when-cross-origin',
                    },
                    {
                        key: 'Content-Security-Policy',
                        value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline';",
                    },
                ],
            },
        ];
    },
};
```

### Environment Variable Security

- Never commit sensitive environment variables
- Use secret management services (AWS Secrets Manager, Vercel Secrets)
- Rotate secrets regularly
- Use different secrets for different environments

## Backup and Recovery

### Database Backups

```bash
# Automated backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups"

# Create backup
pg_dump $DATABASE_URL > $BACKUP_DIR/backup_$DATE.sql

# Compress backup
gzip $BACKUP_DIR/backup_$DATE.sql

# Upload to S3
aws s3 cp $BACKUP_DIR/backup_$DATE.sql.gz s3://incentiwise-backups/

# Clean old backups (keep last 30 days)
find $BACKUP_DIR -name "backup_*.sql.gz" -mtime +30 -delete
```

### Disaster Recovery Plan

1. **Backup Strategy**
    - Daily automated backups
    - Point-in-time recovery capability
    - Cross-region backup replication

2. **Recovery Procedures**
    - Document recovery steps
    - Test recovery procedures regularly
    - Maintain recovery runbooks

3. **Monitoring**
    - Monitor backup success/failure
    - Alert on backup failures
    - Regular backup restoration tests

## Performance Optimization

### Build Optimization

```typescript
// next.config.ts
const nextConfig = {
    experimental: {
        optimizeCss: true,
        optimizePackageImports: ['@contentful/f36-components'],
    },
    compiler: {
        removeConsole: process.env.NODE_ENV === 'production',
    },
    images: {
        formats: ['image/webp', 'image/avif'],
        deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
        imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    },
};
```

### CDN Configuration

```typescript
// Configure CDN for static assets
const nextConfig = {
    assetPrefix: process.env.NODE_ENV === 'production' ? 'https://cdn.incentiwise.com' : '',
};
```

## Troubleshooting

### Common Issues

#### 1. Build Failures

```bash
# Clear Next.js cache
rm -rf .next
npm run build

# Check for TypeScript errors
npm run lint

# Verify dependencies
npm ci
```

#### 2. Runtime Errors

```bash
# Check application logs
docker logs incentiwise-web

# Verify environment variables
docker exec incentiwise-web env

# Check health endpoint
curl http://localhost:3000/api/health
```

#### 3. Performance Issues

```bash
# Analyze bundle size
npm run build
npx @next/bundle-analyzer

# Check Core Web Vitals
npm run lighthouse
```

### Debug Commands

```bash
# Development debugging
npm run dev -- --inspect

# Production debugging
NODE_ENV=production node --inspect server.js

# Docker debugging
docker run -it --rm incentiwise-web:latest sh
```

---

This deployment guide provides comprehensive instructions for deploying the Incentiwise application
across different platforms and environments. For specific platform requirements or custom
configurations, refer to the respective platform documentation.
