# Mobile App Loading Issue - সমাধান

## সমস্যা

LupLive mobile app (Teen Patti game) loading screen-এ আটকে আছে।

## কারণ

Mobile app দুইটা API endpoint-এ connect করার চেষ্টা করছে:

1. ✅ `https://admin.luplive.com/setting` - এটা কাজ করছে
2. ❌ `https://teenpatti.luplive.com/` - এটা configure করা নেই

App শুরু হওয়ার সময় এই দুইটা connection লাগে:
- Admin backend থেকে game settings load করতে
- Teen Patti backend-এ socket connection করতে

## সমাধান

### Option 1: Teen Patti Domain Configure করুন (Recommended)

এটা proper solution যদি আপনি production-এ deploy করতে চান।

#### Step 1: DNS Configure করুন

Hostinger panel-এ যান এবং DNS record add করুন:
```
Type: A
Name: teenpatti
Value: 72.61.242.35
TTL: 14400
```

#### Step 2: Nginx Configuration

VPS-এ SSH করে:

```bash
sudo nano /etc/nginx/sites-available/default
```

এই configuration add করুন (existing admin config-এর পরে):

```nginx
# Teen Patti Game Backend
server {
    listen 80;
    server_name teenpatti.luplive.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name teenpatti.luplive.com;

    # SSL certificate (will be created in next step)
    ssl_certificate /etc/letsencrypt/live/teenpatti.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/teenpatti.luplive.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Serve frontend
    root /var/www/Lup/teenpatti/backend/public;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    # Proxy API requests to backend
    location /socket.io/ {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /gameHistory/ {
        proxy_pass http://localhost:5001/gameHistory/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    client_max_body_size 100M;
}
```

Test configuration:
```bash
sudo nginx -t
```

#### Step 3: SSL Certificate

```bash
# Install certbot if not installed
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d teenpatti.luplive.com

# Follow the prompts
```

#### Step 4: Restart Nginx

```bash
sudo systemctl restart nginx
sudo systemctl status nginx
```

#### Step 5: Verify Teen Patti Backend Running

```bash
pm2 list | grep teenpatti
```

যদি running না থাকে:
```bash
cd /var/www/Lup/teenpatti/backend
pm2 start index.js --name teenpatti
pm2 save
```

#### Step 6: Test

Browser-এ open করুন:
- https://teenpatti.luplive.com/

এখন mobile app test করুন।

---

### Option 2: Temporary Fix - Localhost Use করুন (Testing Only)

যদি আপনি শুধু local testing করতে চান:

#### Step 1: Frontend Config Update

```bash
cd /var/www/Lup/teenpatti/frontend
nano src/config.js
```

Change করুন:
```javascript
export const baseURL = "http://72.61.242.35:5001/";
export const adminBaseURL = "https://admin.luplive.com/";
export const key = "BS67Rfb0Tf";
```

#### Step 2: Rebuild Frontend

```bash
npm run build
cp -r build/* ../backend/public/
```

#### Step 3: Test

App আবার test করুন।

**⚠️ Warning:** এটা শুধু testing-এর জন্য। Production-এ proper domain use করুন।

---

### Option 3: একই Domain-এ সব Backend (Alternative)

যদি আপনি আলাদা domain configure করতে না চান, সব backend একই domain-এ host করতে পারেন।

#### Step 1: Nginx Configuration Update

`admin.luplive.com` config-এ add করুন:

```nginx
server {
    listen 443 ssl http2;
    server_name admin.luplive.com;

    # ... existing SSL config ...

    # Admin Frontend
    root /var/www/Lup/admin/backend/public;
    index index.html;

    # Admin API
    location /api/ {
        proxy_pass http://localhost:5000/;
        # ... existing proxy config ...
    }

    # Teen Patti Game API
    location /teenpatti/ {
        proxy_pass http://localhost:5001/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # ... rest of config ...
}
```

#### Step 2: Frontend Config Update

```bash
cd /var/www/Lup/teenpatti/frontend
nano src/config.js
```

Change করুন:
```javascript
export const baseURL = "https://admin.luplive.com/teenpatti/";
export const adminBaseURL = "https://admin.luplive.com/api/";
export const key = "BS67Rfb0Tf";
```

#### Step 3: Rebuild & Deploy

```bash
npm run build
cp -r build/* ../backend/public/
sudo nginx -t
sudo systemctl restart nginx
```

---

## Quick Diagnosis Script

সমস্যা কোথায় আছে check করতে:

```bash
cd /var/www/Lup
bash check-app-issue.sh
```

এই script automatically check করবে:
- Admin API working কিনা
- Teen Patti backend running কিনা
- Domain configured কিনা
- Nginx configuration ঠিক আছে কিনা

---

## Recommended Solution

আমি **Option 1** recommend করছি কারণ:

1. ✅ Proper production setup
2. ✅ Each service has its own domain
3. ✅ Easy to manage and scale
4. ✅ Better security with SSL
5. ✅ Professional setup

---

## Other Game Backends

একইভাবে অন্য game backends-এর জন্যও domain configure করতে হবে:

- `roulettecasino.luplive.com` → Port 5002
- `ferrywheel.luplive.com` → Port 5003
- `agency.luplive.com` → Port 5004
- `host.luplive.com` → Port 5005

---

## Troubleshooting

### App এখনও loading-এ আটকে আছে?

1. **Browser Console Check করুন:**
   - Mobile app-এ Chrome DevTools connect করুন
   - Console-এ error messages দেখুন
   - Network tab-এ failed requests দেখুন

2. **Backend Logs Check করুন:**
   ```bash
   pm2 logs teenpatti --lines 50
   pm2 logs admin-backend --lines 50
   ```

3. **Socket Connection Check করুন:**
   ```bash
   # Teen Patti backend logs-এ এই message দেখা উচিত:
   # "Socket connected: <socket_id>"
   ```

4. **API Response Check করুন:**
   ```bash
   # Admin settings API test করুন
   curl https://admin.luplive.com/setting
   
   # Teen Patti backend test করুন
   curl https://teenpatti.luplive.com/
   ```

### DNS Propagation

DNS configure করার পর 5-10 minutes wait করুন। Check করতে:

```bash
nslookup teenpatti.luplive.com
```

Output হওয়া উচিত:
```
Name:   teenpatti.luplive.com
Address: 72.61.242.35
```

---

## Complete Setup Commands (Option 1)

সব একসাথে করতে চাইলে:

```bash
# 1. DNS configure করুন Hostinger panel থেকে (manual step)

# 2. Nginx configuration
sudo nano /etc/nginx/sites-available/default
# (উপরের configuration paste করুন)

# 3. Test Nginx
sudo nginx -t

# 4. Get SSL certificate
sudo certbot --nginx -d teenpatti.luplive.com

# 5. Restart Nginx
sudo systemctl restart nginx

# 6. Check Teen Patti backend
pm2 list | grep teenpatti

# 7. If not running, start it
cd /var/www/Lup/teenpatti/backend
pm2 start index.js --name teenpatti
pm2 save

# 8. Check logs
pm2 logs teenpatti --lines 20

# 9. Test in browser
curl https://teenpatti.luplive.com/

# 10. Test mobile app
```

---

## Summary

Mobile app loading issue fix করতে:

1. **DNS:** `teenpatti.luplive.com` → `72.61.242.35`
2. **Nginx:** Configure reverse proxy for port 5001
3. **SSL:** Get certificate with certbot
4. **Backend:** Ensure Teen Patti backend running on port 5001
5. **Test:** Open app and verify connection

---

**শেষ Update:** ৭ এপ্রিল, ২০২৬
**Status:** Waiting for DNS configuration



---

## 🔄 UPDATE: LOGIN ISSUE IDENTIFIED (Latest)

### Current Status

The app successfully loads past the splash screen, but login fails with **"Unexpected error occurred. Please try again"** on the login screen.

### Root Cause

The `/user/loginSignup` endpoint requires authentication (`checkAccessWithKey()` middleware), but the mobile app calls it **without authentication** during initial login. This creates a chicken-and-egg problem:

- User needs to login to get authentication token
- But the login endpoint itself requires authentication
- Result: Login fails

### What's Working Now

- ✅ App loads and shows splash screen
- ✅ Settings API (`/setting`) returns proper JSON
- ✅ Backend APIs are accessible
- ✅ Nginx routing is correct
- ✅ All backends running on PM2
- ✅ Teen Patti domain configured with SSL

### Current Issue

- ❌ Login screen shows "Unexpected error occurred"
- ❌ `/user/loginSignup` endpoint requires authentication
- ❌ Mobile app cannot login without authentication token
- ❌ Both Quick Login and Google Sign-In fail

### Solution

Remove authentication requirement from `/user/loginSignup` endpoint to allow mobile app to create/login users.

**Detailed fix instructions:**
- English: See `FIX-LOGIN-ISSUE.md`
- বাংলা: See `LOGIN-FIX-BANGLA.md`
- Quick commands: See `apply-login-fix.txt`

### Quick Fix Commands

```bash
# 1. Backup
cp /var/www/Lup/admin/backend/server/user/user.route.js /var/www/Lup/admin/backend/server/user/user.route.js.backup

# 2. Remove authentication
sed -i 's|router.post("/loginSignup", checkAccessWithKey(), UserController.loginSignup);|router.post("/loginSignup", UserController.loginSignup);|g' /var/www/Lup/admin/backend/server/user/user.route.js

# 3. Restart backend
cd /var/www/Lup/admin/backend && pm2 restart admin-backend

# 4. Test
curl -X POST https://admin.luplive.com/user/loginSignup -H "Content-Type: application/json" -d '{"name":"Test","email":"test@test.com","identity":"test123","loginType":2,"age":18,"country":"BD","ip":"1.1.1.1","fcmToken":"token"}'
```

### After Fix

1. Uninstall the app completely
2. Reinstall the app
3. Try Quick Login (should work)
4. Try Google Sign-In (should work)

---
