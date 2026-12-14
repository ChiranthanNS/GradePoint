# GradePoint - Cloudflare Pages Deployment Guide

This guide explains how to deploy GradePoint to Cloudflare Pages with custom domain support.

## Prerequisites

1. **Cloudflare Account**: Sign up at [cloudflare.com](https://cloudflare.com)
2. **Custom Domain**: Domain must be managed through Cloudflare DNS
3. **GitHub Repository**: Project must be pushed to GitHub

## Build Configuration

The project uses OpenNext Cloudflare adapter to convert Next.js into a Cloudflare Worker.

### Key Files

- `wrangler.jsonc` - Cloudflare Worker configuration
- `open-next.config.ts` - OpenNext adapter configuration (auto-generated)
- `package.json` - Build scripts

### Build Scripts

```bash
# Build for Cloudflare deployment
npm run build:cloudflare

# Build and deploy to Cloudflare
npm run deploy
```

## Deployment Options

### Option 1: Cloudflare Pages Dashboard (Recommended for Custom Domain)

1. **Connect Repository**:
   - Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
   - Navigate to **Workers & Pages** > **Create application** > **Pages** > **Connect to Git**
   - Authorize Cloudflare to access your GitHub account
   - Select your repository

2. **Configure Build Settings**:
   ```
   Build command: npm run build:cloudflare
   Build output directory: .open-next
   Root directory: (leave empty or specify if monorepo)
   ```

3. **Environment Variables** (if needed):
   - Add any required environment variables in the **Environment variables** section

4. **Deploy**:
   - Click **Save and Deploy**
   - Wait for the build to complete (3-5 minutes)

5. **Custom Domain Setup**:
   - After deployment, go to **Custom domains** tab
   - Click **Set up a custom domain**
   - Enter your domain (e.g., `gradepoint.yourdomain.com` or `yourdomain.com`)
   - Cloudflare will automatically configure DNS records
   - SSL certificate is automatically provisioned

### Option 2: Wrangler CLI (For Testing/Quick Deploy)

1. **Login to Cloudflare**:
   ```bash
   npx wrangler login
   ```

2. **Deploy**:
   ```bash
   npm run deploy
   ```

3. **Custom Domain** (via CLI):
   ```bash
   # Add custom domain
   npx wrangler pages domains add gradepoint.yourdomain.com
   ```

## Configuration Details

### wrangler.jsonc

```json
{
  "name": "gradepoint",
  "compatibility_date": "2024-12-14",
  "main": ".open-next/worker.js",
  "observability": {
    "enabled": true,
    "logs": {
      "enabled": true,
      "invocation_logs": true
    }
  }
}
```

### Build Output

The OpenNext adapter generates:
- `.open-next/worker.js` - Cloudflare Worker entry point
- `.open-next/assets/` - Static assets
- `.open-next/cache/` - Next.js cache
- `.open-next/server-functions/` - Server-side functions

## Custom Domain Setup (Detailed)

### For Domains Already on Cloudflare

1. Go to **Workers & Pages** > Your project > **Custom domains**
2. Click **Set up a custom domain**
3. Enter your domain/subdomain
4. Cloudflare automatically creates necessary DNS records
5. SSL certificate is auto-provisioned (usually within 1-5 minutes)

### For External Domains (Not on Cloudflare DNS)

You have two options:

**Option A: Transfer DNS to Cloudflare (Recommended)**
1. Add your domain to Cloudflare
2. Update nameservers at your domain registrar
3. Follow "For Domains Already on Cloudflare" steps above

**Option B: Use CNAME (Subdomain Only)**
1. At your domain registrar, create a CNAME record:
   ```
   Host: gradepoint (or your subdomain)
   Value: <your-project>.pages.dev
   ```
2. In Cloudflare Pages, add the custom domain
3. Wait for DNS propagation (can take up to 48 hours)

## GitHub Actions (Optional - Automated Deployment)

Create `.github/workflows/deploy-cloudflare.yml`:

```yaml
name: Deploy to Cloudflare Pages

on:
  push:
    branches:
      - main

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build with OpenNext
        run: npm run build:cloudflare
      
      - name: Deploy to Cloudflare Pages
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          command: pages deploy .open-next --project-name=gradepoint
```

**Setup Secrets**:
1. Create Cloudflare API Token at: https://dash.cloudflare.com/profile/api-tokens
2. Add `CLOUDFLARE_API_TOKEN` to GitHub repository secrets

## Post-Deployment Verification

1. **Test Routes**:
   - Homepage: `https://yourdomain.com`
   - SGPA Calculator: `https://yourdomain.com/sgpa`
   - CGPA Calculator: `https://yourdomain.com/cgpa`

2. **Check Logs** (if issues):
   ```bash
   npx wrangler tail
   ```

3. **Performance**:
   - Test on [PageSpeed Insights](https://pagespeed.web.dev/)
   - Cloudflare automatically handles caching and CDN distribution

## Features Enabled

✅ **Full Next.js Support**: App Router, Server Components, API Routes, Middleware
✅ **Custom Domain**: Your own domain (not .pages.dev)
✅ **Free SSL Certificate**: Automatic HTTPS
✅ **Global CDN**: Fast loading worldwide
✅ **Observability**: Request logs and analytics
✅ **Zero Configuration**: Cloudflare handles infrastructure

## Troubleshooting

### Build Fails

**Issue**: "Missing entry-point file"
- **Solution**: Ensure `npm run build:cloudflare` completes successfully
- Check that `.open-next/worker.js` exists

**Issue**: Build timeout
- **Solution**: Increase build timeout in Cloudflare Pages settings (up to 30 minutes)

### Custom Domain Issues

**Issue**: Domain not propagating
- **Solution**: Check DNS records at https://dnschecker.org
- Ensure CNAME points to correct Cloudflare Pages URL
- Wait up to 48 hours for DNS propagation

**Issue**: SSL certificate pending
- **Solution**: Certificates usually provision within 5 minutes
- Ensure domain is correctly pointed to Cloudflare
- Check Cloudflare SSL/TLS settings (should be "Full" or "Full (strict)")

### Runtime Errors

**Issue**: 500 errors on certain routes
- **Solution**: Check Wrangler logs: `npx wrangler tail`
- Verify middleware compatibility
- Check for Node.js-specific APIs not supported in Cloudflare Workers

## Monitoring & Analytics

1. **Cloudflare Dashboard**:
   - Workers & Pages > Your project > Analytics
   - View requests, bandwidth, errors

2. **Real-time Logs**:
   ```bash
   npx wrangler tail --project-name=gradepoint
   ```

3. **Custom Metrics**:
   - Configure in Observability settings
   - Set up alerts for errors

## Updating the Deployment

### Via Git Push (Recommended)
1. Make changes to your code
2. Commit and push to GitHub
3. Cloudflare Pages automatically rebuilds and deploys

### Via CLI
```bash
# Build and deploy
npm run deploy

# Or manually
npm run build:cloudflare
npx wrangler pages deploy .open-next --project-name=gradepoint
```

## Cost

Cloudflare Pages Free Plan includes:
- Unlimited requests
- Unlimited bandwidth
- 500 builds per month
- 1 concurrent build
- Custom domains
- SSL certificates

Perfect for GradePoint's academic calculator use case!

## Support

- **OpenNext Docs**: https://opennext.js.org/cloudflare
- **Cloudflare Pages Docs**: https://developers.cloudflare.com/pages/
- **Wrangler Docs**: https://developers.cloudflare.com/workers/wrangler/

---

**Built with ❤️ for VVCE Students**
