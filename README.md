# 🤖 AI Chat Assistant

A modern, production-ready AI chat application that supports multiple AI providers including OpenAI, Google AI Studio, and OpenRouter. Built with Next.js 15, TypeScript, and Tailwind CSS.

## ✨ Features

### 🎯 Multi-Provider AI Support
- **🤖 OpenAI** - GPT-4, GPT-3.5 models
- **🔍 Google AI Studio** - Gemini 2.5 models  
- **🌍 OpenRouter** - Global access with 15+ AI models (Free & Premium)
- **🆓 Free Models** - Start chatting immediately with free AI models
- **💎 Premium Models** - Access advanced AI capabilities

### 🎨 Modern UI/UX
- **💬 Beautiful Chat Interface** - Clean, responsive design
- **📱 Mobile-First** - Works perfectly on all devices
- **🌙 Dark Mode** - Easy on the eyes theme switching
- **⚡ Real-time** - WebSocket support for instant responses
- **📚 Chat History** - Save and manage conversations

### 🔒 Security & Privacy
- **🔐 API Key Storage** - Your keys, your control
- **🛡️ Security Headers** - Production-ready security
- **🌍 CORS Protection** - Safe cross-origin requests
- **📝 No Data Tracking** - Your conversations stay private

### 🚀 Production Ready
- **⚡ High Performance** - Optimized for speed
- **🐳 Docker Support** - Container-ready deployment
- **📊 Health Monitoring** - Built-in health checks
- **🔄 CI/CD Pipeline** - Automated deployments

## 🚀 Quick Start

### Development

```bash
# Clone the repository
git clone your-repo-url
cd ai-chat-assistant

# Install dependencies
npm install

# Set up environment variables
cp .env.local.example .env.local
# Edit .env.local with your configuration

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

### Production Deployment

#### Option 1: Docker (Recommended)

```bash
# Build and run with Docker Compose
docker-compose up -d

# Or build and run manually
docker build -t ai-chat-assistant .
docker run -p 3000:3000 ai-chat-assistant
```

#### Option 2: Manual Deployment

```bash
# Install dependencies
npm install

# Build for production
npm run build:production

# Start production server
npm start
```

#### Option 3: Vercel (One-Click)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/winakmalpc-dev/AI-Chat-Assistant-bot.git)

## 🔧 Configuration

### Environment Variables

Create a `.env` file for production:

```bash
# Database
DATABASE_URL="file:./db/app.db"

# Application
NODE_ENV="production"
PORT=3000
HOSTNAME="0.0.0.0"

# Next.js
NEXTAUTH_URL="https://your-domain.com"
NEXTAUTH_SECRET="your-secure-secret"

# CORS (Optional)
CORS_ORIGIN="https://your-domain.com"
```

### AI Provider Setup

#### OpenRouter (Recommended - Global Access)
1. Sign up at [OpenRouter.ai](https://openrouter.ai)
2. Get your API key from the dashboard
3. Select "OpenRouter" in the app
4. Paste your API key and start chatting!

#### OpenAI
1. Create account at [OpenAI](https://openai.com)
2. Get API key from [platform.openai.com](https://platform.openai.com)
3. Select "OpenAI" in the app
4. Configure your API key

#### Google AI Studio
1. Visit [AI Studio](https://makersuite.google.com)
2. Create API key
3. Select "Google AI Studio" in the app
4. Add your API key

## 📚 Available AI Models

### 🆓 Free Models (No Cost)
- **Llama 3.2** (1B, 3B) - Fast and efficient
- **Phi-3** (Mini, Medium) - Microsoft's capable models
- **Mistral** (7B, Nemo) - Great for general conversation
- **Gemma 2** (9B) - Google's open model
- **Llama 3.1** (8B, 70B) - Powerful for complex tasks

### 💎 Premium Models (Requires Credits)
- **GPT-4o** - OpenAI's flagship model
- **Claude 3.5 Sonnet** - Anthropic's most capable
- **Gemini Pro 1.5** - Google's advanced model

## 🏗️ Project Structure

```
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── api/               # API routes
│   │   ├── page.tsx           # Main chat interface
│   │   └── layout.tsx         # Root layout
│   ├── components/            # React components
│   │   └── ui/               # shadcn/ui components
│   ├── hooks/                # Custom hooks
│   ├── lib/                  # Utilities
│   └── prisma/               # Database schema
├── public/                   # Static assets
├── docker-compose.yml        # Docker configuration
├── Dockerfile               # Docker image
└── README.md               # This file
```

## 🚀 Deployment Options

### Vercel (Easiest)
1. Connect your GitHub repository to Vercel
2. Configure environment variables
3. Deploy automatically on every push

### Railway
```bash
npm install -g @railway/cli
railway login
railway up
```

### DigitalOcean App Platform
1. Connect repository
2. Set build command: `npm run build:production`
3. Set run command: `npm start`
4. Configure environment variables

### AWS EC2
```bash
# Clone and build
git clone your-repo
cd ai-chat-assistant
npm install
npm run build:production

# Run with PM2
npm install -g pm2
pm2 start ecosystem.config.js
```

### Docker
```bash
# Build and run
docker-compose up -d

# With nginx reverse proxy
docker-compose --profile production up -d
```

## 🔍 Monitoring & Health Checks

### Health Endpoint
```bash
curl http://localhost:3000/api/health
```

### Monitoring Features
- Built-in health checks
- Performance metrics
- Error tracking
- Uptime monitoring

## 🛡️ Security Features

- **Security Headers** - X-Frame-Options, CSP, etc.
- **Rate Limiting** - Prevent abuse
- **CORS Protection** - Safe cross-origin requests
- **Input Validation** - Type-safe with Zod
- **API Key Protection** - Secure storage

## 📈 Performance Optimizations

- **Bundle Optimization** - Code splitting and tree shaking
- **Image Optimization** - WebP/AVIF support
- **Caching Strategy** - Optimized cache headers
- **Compression** - Gzip/Brotli compression
- **CDN Ready** - Static asset optimization

## 🔧 Development Scripts

```bash
# Development
npm run dev              # Start dev server
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint issues
npm run type-check       # TypeScript check

# Building
npm run build            # Build application
npm run build:production # Build with checks
npm run analyze          # Bundle analysis

# Database
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema to DB
npm run db:migrate       # Run migrations

# Production
npm start                # Start production server
npm run clean            # Clean build files
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- 📖 [Documentation](./DEPLOYMENT.md)
- 🐛 [Issue Tracker](https://github.com/your-repo/issues)
- 💬 [Discussions](https://github.com/your-repo/discussions)

## 🌟 Star History

[![Star History Chart](https://api.star-history.com/svg?repos=your-username/ai-chat-assistant&type=Date)](https://star-history.com/#your-username/ai-chat-assistant&Date)

---

Built with ❤️ using Next.js, TypeScript, and Tailwind CSS. 🚀
