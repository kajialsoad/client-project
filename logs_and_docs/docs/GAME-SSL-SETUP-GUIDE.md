# 🔒 Game Servers SSL Setup Guide

## ❌ সমস্যা (Problem)

Game URLs **HTTP** তে আছে কিন্তু **SSL certificate নেই**, তাই:
- Browser "Your connection is not private" error দেখায়
- Mobile app এ game load হয় না (blank screen)
- Mixed content warning আসে

### Current Status:
- ✅ Admin: `https://admin.luplive.com` (SSL আছে)
- ❌ TeenPatti: `http://teenpatti.luplive.com` (SSL নেই)
- ❌ Roulette: `http://roulette.luplive.com` (SSL নেই)
- ❌ FerryWheel: `http://ferrywheel.luplive.com` (SSL নেই)

---

## ✅ সমাধান (Solution)

### **Step 1: DNS Records Setup করুন**

প্রথমে নিশ্চিত করুন যে DNS records সঠিকভাবে setup করা আছে:

```
Type: A Record
Name: teenpatti.luplive.com
Value: 72.61.242.35

Type: A Record
Name: roulette.luplive.com
Value: 72.61.242.35

Type: A Record
Name: ferrywheel.luplive.com
Value: 72.61.242.35
```

**Check DNS:**
```bash
nslookup teenpatti.luplive.com
nslookup roulette.luplive.com
nslookup ferrywheel.luplive.com
```

---

### **Step 2: Nginx Configuration Setup**

Run this script to create nginx configs:

```bash
node deploy/setup_game_ssl.js
```

**এই script করবে:**
1. ✅ TeenPatti, Roulette, FerryWheel এর জন্য nginx config তৈরি করবে
2. ✅ HTTP to HTTPS redirect setup করবে
3. ✅ Socket.IO proxy configuration করবে
4. ✅ Sites enable করবে

---

### **Step 3: SSL Certificates Obtain করুন**

#### **Option A: Individual Certificates**

```bash
# SSH to server
ssh root@72.61.242.35

# Get certificate for TeenPatti
certbot --nginx -d teenpatti.luplive.com

# Get certificate for Roulette
certbot --nginx -d roulette.luplive.com

# Get certificate for FerryWheel
certbot --nginx -d ferrywheel.luplive.com
```

#### **Option B: All at Once (Recommended)**

```bash
ssh root@72.61.242.35

certbot --nginx -d teenpatti.luplive.com -d roulette.luplive.com -d ferrywheel.luplive.com
```

**Certbot will ask:**
```
Enter email address: your-email@example.com
Agree to terms: Y
Share email: N (optional)
```

---

### **Step 4: Update Game URLs in Database**

Run this script to update HTTP → HTTPS:

```bash
node deploy/update_game_urls_to_https.js
```

**এই script করবে:**
1. ✅ Database থেকে game URLs fetch করবে
2. ✅ HTTP URLs কে HTTPS তে convert করবে
3. ✅ Database update করবে
4. ✅ Admin backend restart করবে

---

### **Step 5: Verify Setup**

#### **Check Nginx:**
```bash
ssh root@72.61.242.35
nginx -t
systemctl status nginx
```

#### **Check SSL Certificates:**
```bash
certbot certificates
```

**Expected Output:**
```
Certificate Name: teenpatti.luplive.com
  Domains: teenpatti.luplive.com
  Expiry Date: 2026-07-15
  Certificate Path: /etc/letsencrypt/live/teenpatti.luplive.com/fullchain.pem
  Private Key Path: /etc/letsencrypt/live/teenpatti.luplive.com/privkey.pem
```

#### **Test URLs in Browser:**
```
https://teenpatti.luplive.com
https://roulette.luplive.com
https://ferrywheel.luplive.com
```

Should show:
- ✅ Green padlock icon
- ✅ Game interface loads
- ✅ No SSL errors

---

## 📋 Nginx Configuration Details

### **TeenPatti Config** (`/etc/nginx/sites-available/teenpatti`)

```nginx
server {
    listen 80;
    server_name teenpatti.luplive.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name teenpatti.luplive.com;

    ssl_certificate /etc/letsencrypt/live/teenpatti.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/teenpatti.luplive.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    root /var/www/Lup/teenpatti/backend/public;
    index index.html;

    location /socket.io/ {
        proxy_pass http://127.0.0.1:5003/socket.io/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### **Roulette Config** (`/etc/nginx/sites-available/roulette`)

```nginx
server {
    listen 80;
    server_name roulette.luplive.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name roulette.luplive.com;

    ssl_certificate /etc/letsencrypt/live/roulette.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/roulette.luplive.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    root /var/www/Lup/roulettecasino/backend/public;
    index index.html;

    location /socket.io/ {
        proxy_pass http://127.0.0.1:5002/socket.io/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### **FerryWheel Config** (`/etc/nginx/sites-available/ferrywheel`)

```nginx
server {
    listen 80;
    server_name ferrywheel.luplive.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name ferrywheel.luplive.com;

    ssl_certificate /etc/letsencrypt/live/ferrywheel.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/ferrywheel.luplive.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    root /var/www/Lup/ferrywheel/backend/public;
    index index.html;

    location /socket.io/ {
        proxy_pass http://127.0.0.1:5001/socket.io/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---

## 🔄 SSL Auto-Renewal

Certbot automatically sets up auto-renewal. Verify:

```bash
systemctl status certbot.timer
```

**Manual renewal test:**
```bash
certbot renew --dry-run
```

---

## 🧪 Testing After Setup

### **1. Test SSL Certificates:**
```bash
# TeenPatti
curl -I https://teenpatti.luplive.com

# Roulette
curl -I https://roulette.luplive.com

# FerryWheel
curl -I https://ferrywheel.luplive.com
```

**Expected:** `HTTP/2 200` or `HTTP/2 301`

### **2. Test in Mobile App:**
1. Build & install updated app
2. Open audio room
3. Click game icon
4. Select game
5. ✅ Game should load without SSL error

### **3. Check Database:**
```bash
ssh root@72.61.242.35
mongo luplive --eval "db.settings.find({}, {game: 1}).pretty()"
```

**Expected:**
```json
{
  "game": [
    {
      "name": "Teen Patti",
      "link": "https://teenpatti.luplive.com",
      "isActive": true
    },
    {
      "name": "Roulette",
      "link": "https://roulette.luplive.com",
      "isActive": true
    },
    {
      "name": "Ferry Wheel",
      "link": "https://ferrywheel.luplive.com",
      "isActive": true
    }
  ]
}
```

---

## 🚨 Troubleshooting

### **Issue 1: DNS not resolving**

```bash
# Check DNS
nslookup teenpatti.luplive.com

# If not resolving, wait 5-10 minutes for DNS propagation
```

### **Issue 2: Certbot fails**

```bash
# Check if port 80 is open
netstat -tuln | grep :80

# Check nginx is running
systemctl status nginx

# Check nginx config
nginx -t
```

### **Issue 3: SSL certificate not found**

```bash
# List certificates
certbot certificates

# If missing, obtain again
certbot --nginx -d teenpatti.luplive.com
```

### **Issue 4: Game still shows HTTP**

```bash
# Check database
mongo luplive --eval "db.settings.find({}, {game: 1}).pretty()"

# If still HTTP, run update script again
node deploy/update_game_urls_to_https.js

# Restart admin backend
ssh root@72.61.242.35
pm2 restart admin-backend
```

### **Issue 5: Mixed content warning**

Make sure all resources (images, scripts) are loaded via HTTPS:
```javascript
// In game frontend code
// ❌ Bad
const imageUrl = "http://admin.luplive.com/storage/image.png";

// ✅ Good
const imageUrl = "https://admin.luplive.com/storage/image.png";
```

---

## 📝 Complete Setup Commands

```bash
# 1. Setup Nginx configs
node deploy/setup_game_ssl.js

# 2. SSH to server
ssh root@72.61.242.35

# 3. Get SSL certificates
certbot --nginx -d teenpatti.luplive.com -d roulette.luplive.com -d ferrywheel.luplive.com

# 4. Exit SSH
exit

# 5. Update database URLs
node deploy/update_game_urls_to_https.js

# 6. Test in browser
# Open: https://teenpatti.luplive.com
# Open: https://roulette.luplive.com
# Open: https://ferrywheel.luplive.com

# 7. Build & test mobile app
```

---

## ✅ Success Checklist

- [ ] DNS records pointing to server
- [ ] Nginx configs created
- [ ] SSL certificates obtained
- [ ] Game URLs updated to HTTPS in database
- [ ] Admin backend restarted
- [ ] Games load in browser with green padlock
- [ ] Games load in mobile app without error
- [ ] Socket.IO connections working
- [ ] Balance updates working

---

## 📞 Support

যদি কোনো problem হয়:

1. **Check nginx error log:**
   ```bash
   tail -f /var/log/nginx/error.log
   ```

2. **Check certbot log:**
   ```bash
   tail -f /var/log/letsencrypt/letsencrypt.log
   ```

3. **Check game server logs:**
   ```bash
   pm2 logs teenpatti
   pm2 logs roulette
   pm2 logs ferrywheel
   ```

---

## 🎯 Summary

### Before:
- ❌ `http://teenpatti.luplive.com` → SSL error
- ❌ `http://roulette.luplive.com` → SSL error
- ❌ `http://ferrywheel.luplive.com` → SSL error

### After:
- ✅ `https://teenpatti.luplive.com` → Secure
- ✅ `https://roulette.luplive.com` → Secure
- ✅ `https://ferrywheel.luplive.com` → Secure

**Games will load properly in mobile app!** 🎮🔒
