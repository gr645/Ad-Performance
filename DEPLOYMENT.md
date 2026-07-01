# Deployment Guide

Ad Performance Intelligence v2 is ready to deploy on any modern hosting platform. Choose the one that best fits your needs.

---

## Option 1: Vercel (Recommended)

Vercel is the creator of Next.js and offers zero-config deployment.

### Steps

1. **Connect GitHub Repository**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Ad Performance Intelligence v2"
   git push origin main
   ```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Select your GitHub repository
   - Vercel auto-detects Next.js
   - Click "Deploy"

3. **Done!** 
   Your dashboard is live at `https://<your-project>.vercel.app`

### Benefits
- ✅ Automatic deployments on git push
- ✅ Free tier with generous limits
- ✅ Built-in analytics and monitoring
- ✅ Fastest performance for Next.js apps

---

## Option 2: Netlify

Netlify works great for Next.js with the Edge Functions addon.

### Steps

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Deploy on Netlify**
   - Go to [netlify.com](https://netlify.com)
   - Click "New site from Git"
   - Connect your GitHub repository
   - Build settings (auto-detected):
     - Build command: `npm run build`
     - Publish directory: `.next`
   - Click "Deploy"

3. **Configure Edge Functions** (optional, for better performance)
   - In Netlify dashboard, go to Settings → Edge Functions
   - Enable edge functions for API routes

### Benefits
- ✅ Free tier with 300 build minutes/month
- ✅ Git-based deployments
- ✅ Great CMS integrations

---

## Option 3: Cloudflare Pages

Deploy globally with Cloudflare's edge network.

### Steps

1. **Prepare for static export** (optional, for pure static deployment)
   ```bash
   npm run build
   ```

2. **Deploy on Cloudflare Pages**
   - Go to [dash.cloudflare.com](https://dash.cloudflare.com)
   - Go to Pages → Create a project
   - Connect your GitHub repository
   - Build settings:
     - Build command: `npm run build`
     - Build output directory: `.next/static`
   - Click "Save and Deploy"

3. **Configure for Server-Side Rendering** (recommended)
   - Install Wrangler: `npm install -g wrangler`
   - Create `wrangler.toml`:
     ```toml
     name = "ad-performance-intelligence"
     main = "server.js"
     ```
   - Deploy: `wrangler publish`

### Benefits
- ✅ Global CDN with 275+ data centers
- ✅ Free tier with unlimited deployments
- ✅ Excellent performance worldwide
- ✅ DDoS protection included

---

## Option 4: Self-Hosted (Node.js)

Deploy on any VPS or cloud server with Node.js.

### Requirements
- Node.js 16+ 
- npm or pnpm
- Port 3000 (or configure via `PORT` env var)

### Steps

1. **SSH into your server**
   ```bash
   ssh user@your-server.com
   ```

2. **Clone and install**
   ```bash
   git clone <your-repo-url>
   cd ad-performance-intelligence
   npm install
   npm run build
   ```

3. **Run the app**
   ```bash
   npm run start
   ```

4. **Use PM2 for persistence** (recommended)
   ```bash
   npm install -g pm2
   pm2 start "npm run start" --name "ad-intelligence"
   pm2 save
   ```

5. **Configure Nginx reverse proxy** (optional, for production)
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

### Popular Hosting Options
- **DigitalOcean App Platform** - Easy one-click deployment
- **AWS EC2** - Full control, pay-as-you-go
- **Linode** - Simple and affordable VPS
- **Heroku** - Classic Node.js hosting (paid)

---

## Option 5: Docker Containerization

Package the app for any container platform.

### Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install

COPY . .
RUN npm run build

ENV PORT=3000
EXPOSE 3000

CMD ["npm", "run", "start"]
```

### Build and Run
```bash
docker build -t ad-intelligence .
docker run -p 3000:3000 ad-intelligence
```

### Deploy to Kubernetes
```bash
kubectl create deployment ad-intelligence --image=your-registry/ad-intelligence:latest
kubectl expose deployment ad-intelligence --type=LoadBalancer --port=80 --target-port=3000
```

---

## Environment Variables (Optional)

For advanced deployments, you can configure:

```bash
# Server
PORT=3000                    # Default: 3000
NODE_ENV=production          # Default: development

# Analytics (optional)
NEXT_PUBLIC_GA_ID=...       # Google Analytics
NEXT_PUBLIC_SENTRY_DSN=...  # Error tracking
```

**Note:** The dashboard doesn't require any env vars to run—it connects directly to the public API.

---

## Domain Setup

### Custom Domain on Vercel
1. Go to Settings → Domains
2. Add your domain
3. Follow CNAME instructions
4. Point DNS to Vercel nameservers

### Custom Domain on Netlify
1. Go to Site settings → Domain management
2. Add custom domain
3. Update DNS records

### Custom Domain on Cloudflare Pages
1. Add domain to Cloudflare
2. Go to Pages → Custom domain
3. Assign domain to your project

### Custom Domain on Self-Hosted
1. Point DNS A record to your server IP
2. Set up SSL with Let's Encrypt:
   ```bash
   sudo apt-get install certbot
   sudo certbot certonly --standalone -d yourdomain.com
   ```

---

## Monitoring & Logs

### Vercel
- Logs available in Vercel dashboard → Deployments → Logs
- Real-time error tracking built-in

### Netlify
- Logs in Netlify UI → Deploys → Deploy log
- Slack notifications available

### Self-Hosted
- Check PM2 logs:
  ```bash
  pm2 logs ad-intelligence
  ```
- Check system logs:
  ```bash
  sudo journalctl -u ad-intelligence -f
  ```

---

## Troubleshooting

### "Cannot find module" errors
```bash
npm install
npm run build
```

### Port already in use
```bash
# Find process using port 3000
lsof -i :3000
# Kill it
kill -9 <PID>

# Or use different port
PORT=3001 npm run start
```

### API connection issues
- Dashboard uses: `https://mosaicfellowship.in/api/data/content/ads`
- Verify network access to this URL
- Check browser console for CORS errors

### Build failures
```bash
# Clear cache and rebuild
rm -rf .next node_modules
npm install
npm run build
```

---

## Performance Optimization

### Build time
- Vercel: ~30-60 seconds
- Netlify: ~1-2 minutes
- Self-hosted: ~2-5 minutes (depends on hardware)

### Runtime performance
- Cold start: ~200-500ms (first request)
- Warm: ~50-100ms (subsequent requests)
- Dashboard load: ~1-2 seconds (API dependent)

### Caching
- Static assets: Browser cache + CDN
- API responses: Cached client-side for 60 seconds
- Historical data: Generated locally on load

---

## Security

### Recommendations
1. **Enable HTTPS** - All platforms do this by default
2. **Add authentication** (optional):
   - Implement auth middleware in `middleware.ts`
   - Use libraries like NextAuth.js or Auth0
3. **Rate limiting** (for self-hosted):
   - Use nginx rate limiting or PM2 plugins
4. **Environment variables**:
   - Use `.env.local` for secrets (never commit)
   - Use platform secrets for production

### CORS
The dashboard makes cross-origin requests to the Mosaic Fellowship API. No additional CORS configuration needed—the API is public.

---

## Scaling

### For 10k+ daily users
- Use Vercel auto-scaling or Cloudflare's CDN
- Enable ISR (Incremental Static Regeneration) if adding static pages
- Consider Redis for session caching

### For large datasets
- Current setup handles 100-500 ads comfortably
- For 1000+ ads, consider:
  - Server-side pagination
  - Database caching layer
  - Incremental data loading

---

## Support & Rollback

### Vercel
- Automatic rollback: Redeploy previous commit
- Rollback UI: Dashboard → Deployments → Click previous version

### Netlify
- Rollback: Deploy menu → Deploy to production (select previous)

### Self-Hosted
```bash
git revert <commit-hash>
npm run build
npm run start
```

---

## Conclusion

Your Ad Performance Intelligence dashboard is production-ready. Choose the deployment option that best fits your infrastructure, budget, and team expertise.

**Recommended:** Vercel for fastest setup and best performance.

Happy deploying! 🚀
