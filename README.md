# AI Writing Detector - Backend Proxy Server

This is a secure proxy server that handles API requests between the Chrome extension and the Anthropic Claude API. It keeps your API key secure on the server side, preventing exposure in client-side code.

## Why Use a Backend Proxy?

### Security Benefits
- ✅ **API Key Protection**: Your Anthropic API key stays on the server, never exposed in extension code
- ✅ **Rate Limiting**: Implement server-side rate limiting to prevent abuse
- ✅ **Usage Monitoring**: Track and log API usage for analytics and cost control
- ✅ **Access Control**: Add authentication/authorization if needed

### vs. Other Approaches
| Approach | Security | User Experience | Complexity |
|----------|----------|-----------------|------------|
| **Backend Proxy** ✅ | High - Key stays on server | Best - No setup needed | Medium |
| Hardcoded in Extension | Low - Key is exposed | Good - Simple | Low |
| User-Provided Keys | High - Users own keys | Poor - Setup required | Low |

---

## Quick Start

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the `server/` directory:

```bash
cp .env.example .env
```

Edit `.env` and add your Anthropic API key:

```env
ANTHROPIC_API_KEY=sk-ant-api03-your-actual-key-here
PORT=3000
ALLOWED_ORIGINS=*
```

**Important**: Never commit `.env` to version control! It's already in `.gitignore`.

### 3. Start the Server

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

### 4. Verify It's Running

Visit [http://localhost:3000/health](http://localhost:3000/health)

You should see:
```json
{
  "status": "ok",
  "timestamp": "2026-01-03T18:00:00.000Z",
  "apiKeyConfigured": true
}
```

---

## API Endpoints

### `GET /health`
Health check endpoint to verify server status.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-01-03T18:00:00.000Z",
  "apiKeyConfigured": true
}
```

### `POST /api/analyze`
Main endpoint that proxies requests to Anthropic's Claude API.

**Request Body:**
```json
{
  "model": "claude-sonnet-4-20250514",
  "max_tokens": 1000,
  "messages": [
    {
      "role": "user",
      "content": "Your prompt here"
    }
  ],
  "tools": [
    {
      "type": "web_search_20250305",
      "name": "web_search"
    }
  ]
}
```

**Response:**
Returns the raw Anthropic API response.

**Error Response:**
```json
{
  "error": "Error message",
  "status": 500
}
```

### `GET /api/stats`
Placeholder endpoint for usage statistics (implement as needed).

---

## Deployment

### Option 1: Deploy to Heroku

1. **Install Heroku CLI:**
   ```bash
   npm install -g heroku
   ```

2. **Login to Heroku:**
   ```bash
   heroku login
   ```

3. **Create a new Heroku app:**
   ```bash
   cd server
   heroku create your-app-name
   ```

4. **Set environment variables:**
   ```bash
   heroku config:set ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
   heroku config:set ALLOWED_ORIGINS=chrome-extension://your-extension-id
   ```

5. **Deploy:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git push heroku main
   ```

6. **Update extension:**
   In [background.js](../background.js#L5), change:
   ```javascript
   const BACKEND_URL = 'https://your-app-name.herokuapp.com';
   ```

### Option 2: Deploy to Railway

1. **Sign up at [Railway.app](https://railway.app)**

2. **Create new project** → **Deploy from GitHub repo**

3. **Set environment variables** in Railway dashboard:
   - `ANTHROPIC_API_KEY`: Your API key
   - `ALLOWED_ORIGINS`: Your extension ID(s)

4. **Railway auto-deploys** on git push

5. **Update extension** with Railway URL

### Option 3: Deploy to Render

1. **Sign up at [Render.com](https://render.com)**

2. **New Web Service** → Connect your repository

3. **Configure:**
   - Build Command: `cd server && npm install`
   - Start Command: `cd server && npm start`

4. **Add environment variables** in Render dashboard

5. **Update extension** with Render URL

### Option 4: Deploy to VPS (DigitalOcean, Linode, etc.)

1. **SSH into your server:**
   ```bash
   ssh user@your-server-ip
   ```

2. **Install Node.js:**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

3. **Clone your repository:**
   ```bash
   git clone your-repo-url
   cd ai-detection-extension/server
   ```

4. **Install dependencies:**
   ```bash
   npm install
   ```

5. **Create .env file:**
   ```bash
   nano .env
   # Add your environment variables
   ```

6. **Install PM2 (process manager):**
   ```bash
   sudo npm install -g pm2
   ```

7. **Start the server:**
   ```bash
   pm2 start server.js --name ai-detector
   pm2 startup
   pm2 save
   ```

8. **Setup Nginx reverse proxy (optional but recommended):**
   ```bash
   sudo apt install nginx
   sudo nano /etc/nginx/sites-available/ai-detector
   ```

   Add configuration:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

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

   Enable and restart:
   ```bash
   sudo ln -s /etc/nginx/sites-available/ai-detector /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

9. **Setup SSL with Let's Encrypt:**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

---

## Security Considerations

### CORS Configuration

In production, **DO NOT use `ALLOWED_ORIGINS=*`**. Instead, specify your extension ID:

```env
ALLOWED_ORIGINS=chrome-extension://abcdefghijklmnopqrstuvwxyz123456
```

For multiple extensions:
```env
ALLOWED_ORIGINS=chrome-extension://id1,chrome-extension://id2
```

### Rate Limiting (Recommended)

Install express-rate-limit:
```bash
npm install express-rate-limit
```

Add to [server.js](server.js):
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP'
});

app.use('/api/', limiter);
```

### API Key Rotation

Periodically rotate your Anthropic API key:
1. Generate new key in [Anthropic Console](https://console.anthropic.com/settings/keys)
2. Update `.env` file (or environment variable in deployment platform)
3. Restart server
4. Delete old key in Anthropic Console

### Logging & Monitoring

Consider adding:
- **Request logging**: Log all API requests with timestamps
- **Error tracking**: Use services like Sentry
- **Uptime monitoring**: Use UptimeRobot or similar
- **Cost tracking**: Monitor Anthropic API usage

---

## Troubleshooting

### Server won't start

**Error:** `ANTHROPIC_API_KEY is not set`
- **Fix:** Check your `.env` file exists and contains `ANTHROPIC_API_KEY=...`

**Error:** `Port 3000 already in use`
- **Fix:** Change `PORT` in `.env` or kill the process using port 3000
  ```bash
  lsof -ti:3000 | xargs kill -9
  ```

### Extension can't connect to server

**Error:** `Failed to fetch` or `CORS error`
- **Fix:** Check `ALLOWED_ORIGINS` in `.env` includes your extension ID
- **Fix:** Verify server is running (`/health` endpoint responds)
- **Fix:** Check `manifest.json` includes server URL in `host_permissions`

**Error:** `Backend request failed: 500`
- **Fix:** Check server logs for errors
- **Fix:** Verify Anthropic API key is valid

### API requests failing

**Error:** `API key not configured on server`
- **Fix:** Set `ANTHROPIC_API_KEY` in `.env`

**Error:** `401 Unauthorized` from Anthropic
- **Fix:** Verify API key is correct and active
- **Fix:** Check account has credits in Anthropic Console

---

## Development Tips

### Testing Locally

1. Start the server: `npm run dev`
2. Load unpacked extension in Chrome
3. Test on a Google Docs page
4. Check server logs in terminal

### Debug Mode

Add verbose logging by setting:
```env
DEBUG=true
```

Then add in [server.js](server.js):
```javascript
if (process.env.DEBUG === 'true') {
  console.log('Request body:', req.body);
  console.log('Response:', data);
}
```

### Hot Reloading

Using `nodemon` (included in devDependencies):
```bash
npm run dev
```

Server will auto-restart on file changes.

---

## Cost Estimation

### Anthropic API Pricing (as of Jan 2026)
- **Input tokens:** ~$3 per million tokens
- **Output tokens:** ~$15 per million tokens

### Typical Request Costs
- **Short analysis (500 words)**: ~$0.02
- **Long analysis (2000 words)**: ~$0.08
- **With web search**: Add ~$0.01-0.03

### Monthly Cost Examples
| Users | Requests/mo | Estimated Cost |
|-------|-------------|----------------|
| 10 | 1,000 | $20-40 |
| 50 | 5,000 | $100-200 |
| 100 | 10,000 | $200-400 |

**Tip:** Implement rate limiting and caching to reduce costs.

---

## License

MIT License - See [LICENSE](../LICENSE) file

---

## Support

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review server logs
3. Check Anthropic API status
4. Open an issue on GitHub

**Last Updated:** January 3, 2026
