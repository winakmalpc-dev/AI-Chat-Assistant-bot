# 🚀 Deployment Guide

This guide will help you deploy your AI Chat Assistant to production.

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Domain name (optional)
- SSL certificate (optional, for HTTPS)

## 🏗️ Build Process

### 1. Environment Setup

Copy the environment template and configure for production:

```bash
# Production environment
cp .env.example .env

# Local development
cp .env.local.example .env.local
```

Configure your production environment variables:

```bash
# .env
NODE_ENV="production"
PORT=3000
HOSTNAME="0.0.0.0"
DATABASE_URL="file:./db/app.db"
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="your-secure-secret-here"
CORS_ORIGIN="https://your-domain.com"
```

### 2. Build the Application

```bash
# Install dependencies
npm install

# Generate Prisma client
npm run db:generate

# Build for production
npm run build:production
```

### 3. Database Setup

```bash
# Push database schema
npm run db:push

# (Optional) Seed database with initial data
npm run db:seed
```

## 🐳 Docker Deployment (Recommended)

### Build and Run with Docker

```bash
# Build the Docker image
docker build -t ai-chat-assistant .

# Run with Docker Compose
docker-compose up -d

# Or run standalone
docker run -p 3000:3000 \
  -e NODE_ENV=production \
  -e NEXTAUTH_SECRET="your-secret" \
  -e NEXTAUTH_URL="https://your-domain.com" \
  ai-chat-assistant
```

### Production Docker Compose

```bash
# Run with nginx reverse proxy
docker-compose --profile production up -d
```

## 🌐 Deployment Options

### 1. Vercel (Recommended for Next.js)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Configure environment variables in Vercel dashboard:
- `NODE_ENV=production`
- `NEXTAUTH_URL=https://your-domain.vercel.app`
- `NEXTAUTH_SECRET=your-secret`
- `DATABASE_URL` (if using external database)

### 2. Railway

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

### 3. DigitalOcean App Platform

1. Connect your GitHub repository
2. Set build command: `npm run build:production`
3. Set run command: `npm run start`
4. Configure environment variables
5. Deploy

### 4. AWS EC2

```bash
# SSH into your EC2 instance
ssh -i your-key.pem ec2-user@your-ec2-ip

# Clone repository
git clone your-repo-url
cd ai-chat-assistant

# Setup
npm install
npm run build:production

# Run with PM2
npm install -g pm2
pm2 start ecosystem.config.js
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NODE_ENV` | Environment mode | Yes |
| `PORT` | Server port | Yes |
| `HOSTNAME` | Server hostname | Yes |
| `DATABASE_URL` | Database connection | Yes |
| `NEXTAUTH_URL` | NextAuth URL | Yes |
| `NEXTAUTH_SECRET` | NextAuth secret | Yes |
| `CORS_ORIGIN` | Allowed CORS origins | No |

### Security Headers

The application includes security headers:
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

## 🔍 Health Checks

### Health Endpoint

```bash
curl http://localhost:3000/api/health
```

Response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600,
  "environment": "production"
}
```

### Monitoring

- Application logs: `server.log`
- Error tracking: Configure Sentry (optional)
- Performance monitoring: Built-in Next.js analytics

## 🔄 CI/CD Pipeline

### GitHub Actions Example

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build:production
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

## 🚨 Troubleshooting

### Common Issues

1. **Build fails with TypeScript errors**
   ```bash
   npm run type-check
   # Fix TypeScript errors before building
   ```

2. **Database connection errors**
   ```bash
   # Check database URL
   echo $DATABASE_URL
   # Ensure database file exists
   ls -la db/
   ```

3. **Port already in use**
   ```bash
   # Kill process on port 3000
   lsof -ti:3000 | xargs kill -9
   ```

4. **Memory issues**
   ```bash
   # Increase Node.js memory limit
   export NODE_OPTIONS="--max-old-space-size=4096"
   ```

### Performance Optimization

1. **Enable compression**
2. **Use CDN for static assets**
3. **Implement caching**
4. **Monitor memory usage**
5. **Optimize database queries**

## 📊 Scaling

### Horizontal Scaling

- Use load balancer
- Deploy multiple instances
- Share database (PostgreSQL recommended)
- Use Redis for session storage

### Vertical Scaling

- Increase CPU/RAM
- Use SSD storage
- Optimize database indexes

## 🔐 Security Best Practices

1. **Environment Variables**: Never commit secrets to Git
2. **HTTPS**: Always use SSL in production
3. **CORS**: Restrict to your domain
4. **Rate Limiting**: Implement API rate limits
5. **Regular Updates**: Keep dependencies updated
6. **Backup**: Regular database backups

## 📞 Support

For deployment issues:
1. Check logs: `tail -f server.log`
2. Verify environment variables
3. Test locally first
4. Check network connectivity
5. Review security configurations

---

**Happy Deploying! 🎉**