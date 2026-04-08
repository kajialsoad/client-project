# Deployment সমস্যা এবং সমাধান (Issues & Solutions)

## তারিখ: ৭ এপ্রিল, ২০২৬

---

## সমস্যা ১: Localhost থেকে Production Domain-এ Migration

### সমস্যার বিবরণ:
- Frontend code-এ সব জায়গায় `localhost:5000` hardcoded ছিল
- Production-এ deploy করার পর `https://admin.luplive.com` কাজ করছিল না
- Browser console-এ `ERR_CONNECTION_TIMED_OUT` error দেখাচ্ছিল

### প্রভাবিত Files:
1. `admin/frontend/src/util/Config.js`
2. `admin/frontend/src/pages/LoginPage.js`
3. `admin/frontend/src/pages/Admin.js`
4. `admin/frontend/src/pages/Staff.js`
5. `admin/frontend/src/pages/AuditHistory.js`
6. `admin/frontend/src/pages/AccessRoles.js`

### সমাধান:
Environment detection logic যোগ করা হয়েছে যা automatically detect করে:
- Development mode: `localhost:5000` use করবে
- Production mode: `https://admin.luplive.com/api/` use করবে

```javascript
// Environment detection code
const isDevelopment = process.env.NODE_ENV === 'development' || window.location.hostname === 'localhost';
const baseURL = isDevelopment 
  ? "http://localhost:5000/" 
  : "https://admin.luplive.com/api/";
```

### ফলাফল:
✅ Local development-এ `npm start` করলে `localhost:5000` কাজ করবে
✅ Production-এ deploy করলে `https://admin.luplive.com` কাজ করবে
✅ কোন manual configuration change করতে হবে না

---

## সমস্যা ২: Nginx HTTPS Configuration Missing

### সমস্যার বিবরণ:
- Nginx শুধু port 80 (HTTP) listen করছিল
- SSL certificate ছিল কিন্তু configure করা ছিল না
- `https://admin.luplive.com` access করলে connection timeout হচ্ছিল

### Backend Status:
- Backend সঠিকভাবে port 5000-এ running ছিল
- MongoDB connection সফল ছিল
- PM2-তে admin-backend online ছিল

### সমাধান:
Nginx configuration update করা হয়েছে:

```nginx
# HTTP to HTTPS redirect
server {
    listen 80;
    server_name admin.luplive.com 72.61.242.35;
    return 301 https://$server_name$request_uri;
}

# HTTPS configuration
server {
    listen 443 ssl http2;
    server_name admin.luplive.com;

    ssl_certificate /etc/letsencrypt/live/admin.luplive.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/admin.luplive.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    root /var/www/Lup/admin/backend/public;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location /api/ {
        proxy_pass http://localhost:5000/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    client_max_body_size 100M;
}
```

### Configuration Apply করার Commands:
```bash
# Nginx configuration test
nginx -t

# Nginx restart
systemctl restart nginx

# Status check
systemctl status nginx
```

### ফলাফল:
✅ HTTPS properly configured
✅ HTTP automatically redirect to HTTPS
✅ SSL certificate working
✅ API calls `/api/` route দিয়ে backend-এ যাচ্ছে

---

## সমস্যা ৩: Frontend Build Files Not Updated

### সমস্যার বিবরণ:
- Code update করার পর browser-এ old code দেখাচ্ছিল
- Browser cache-এ old build files ছিল
- VPS-এ build files update হয়নি

### সমাধান Steps:

#### VPS-এ:
```bash
cd /var/www/Lup
git pull origin master
cd admin/frontend
npm run build
cp -r build/* ../backend/public/
pm2 restart admin-backend
```

#### Browser-এ:
- Hard refresh: `Ctrl + Shift + R` (Windows/Linux) বা `Cmd + Shift + R` (Mac)
- অথবা Incognito/Private mode use করুন
- অথবা Browser cache clear করুন

### Quick Deployment Script তৈরি:
`quick-deploy.sh` file তৈরি করা হয়েছে যা এক command-এ সব করবে:

```bash
bash /var/www/Lup/quick-deploy.sh
```

এই script automatically:
1. GitHub থেকে latest code pull করবে
2. Frontend build করবে
3. Build files copy করবে
4. Backend restart করবে

---

## সমস্যা ৪: Mongoose Duplicate Index Warnings

### Warning Messages:
```
[MONGOOSE] Warning: Duplicate schema index on {"name":1} found
[MONGOOSE] Warning: Duplicate schema index on {"uniqueId":1} found
```

### কারণ:
- Schema definition-এ `index: true` এবং `schema.index()` দুইটাই use করা হয়েছে
- এটা functionality-তে কোন সমস্যা করছে না, শুধু warning

### সমাধান (Optional):
Model files-এ duplicate index definition remove করতে হবে। এটা urgent না, পরে করা যাবে।

---

## Production Deployment Checklist

### প্রথমবার Deploy করার সময়:

1. **VPS Setup:**
   ```bash
   # Node.js, MongoDB, PM2, Nginx install করুন
   bash deploy.sh
   ```

2. **Project Setup:**
   ```bash
   cd /var/www
   git clone https://github.com/kajialsoad/LUP-MAIN-UPDATE-.git Lup
   cd Lup
   bash setup-project.sh
   ```

3. **Nginx Configuration:**
   ```bash
   # SSL certificate check করুন
   ls -la /etc/letsencrypt/live/admin.luplive.com/
   
   # Nginx configure করুন (উপরের configuration use করুন)
   nano /etc/nginx/sites-available/default
   
   # Test এবং restart
   nginx -t
   systemctl restart nginx
   ```

4. **Frontend Build:**
   ```bash
   cd /var/www/Lup/admin/frontend
   npm install
   npm run build
   cp -r build/* ../backend/public/
   ```

5. **Backend Start:**
   ```bash
   cd /var/www/Lup/admin/backend
   npm install
   pm2 start index.js --name admin-backend
   pm2 save
   ```

### পরবর্তী Updates:

শুধু এই command run করুন:
```bash
bash /var/www/Lup/quick-deploy.sh
```

---

## Important URLs

- **Production Admin Panel:** https://admin.luplive.com
- **VPS IP:** 72.61.242.35
- **Backend Port:** 5000
- **MongoDB Port:** 27017

---

## PM2 Commands

```bash
# সব process দেখুন
pm2 list

# Logs দেখুন
pm2 logs admin-backend

# Restart করুন
pm2 restart admin-backend

# Stop করুন
pm2 stop admin-backend

# Start করুন
pm2 start admin-backend
```

---

## Troubleshooting

### যদি login না হয়:
1. Backend running আছে কিনা check করুন: `pm2 list`
2. Backend logs দেখুন: `pm2 logs admin-backend --lines 50`
3. Nginx running আছে কিনা: `systemctl status nginx`
4. Port 5000 listen করছে কিনা: `netstat -tulpn | grep 5000`

### যদি old code দেখায়:
1. VPS-এ build করুন: `bash /var/www/Lup/quick-deploy.sh`
2. Browser cache clear করুন বা Incognito mode use করুন

### যদি API call fail করে:
1. Browser console check করুন
2. Network tab-এ request URL দেখুন
3. Backend logs check করুন: `pm2 logs admin-backend`

---

## সফলভাবে সমাধান হয়েছে ✅

- ✅ Local development এবং production উভয়ই কাজ করছে
- ✅ HTTPS properly configured
- ✅ Automatic environment detection
- ✅ Quick deployment script ready
- ✅ Documentation complete

---

---

## সমস্যা ৫: Security Issues - MongoDB Password Exposed

### সমস্যার বিবরণ:
- MongoDB password (`dbadmin123`) publicly exposed হয়ে গেছে
- MongoDB port 27017 সব IP থেকে accessible
- JWT secret key weak default value use করছে
- Security risk আছে

### সমাধান:

#### Quick Security Fix (Automated):
```bash
# VPS-এ এই command run করুন
cd /var/www/Lup
sudo bash security-fix.sh
```

এই script automatically:
1. MongoDB password change করবে (strong random password generate করবে)
2. Backend .env file update করবে
3. MongoDB port security configure করবে
4. JWT secret change করবে
5. Backend restart করবে

#### Manual Security Fix:

**1. MongoDB Password Change:**
```bash
# MongoDB shell-এ login করুন
mongosh -u admin -p dbadmin123 --authenticationDatabase admin

# Password change করুন
use admin
db.changeUserPassword("admin", "YOUR_NEW_STRONG_PASSWORD")
exit

# Backend .env update করুন
cd /var/www/Lup/admin/backend
nano .env
# MONGODB_URI update করুন নতুন password দিয়ে

# Backend restart করুন
pm2 restart admin-backend
```

**2. MongoDB Port Security:**
```bash
# Option 1: Specific IP-তে restrict করুন
sudo ufw delete allow 27017
sudo ufw allow from YOUR_LOCAL_IP to any port 27017
sudo ufw reload

# Option 2: Localhost only (যদি remote access না লাগে)
sudo nano /etc/mongod.conf
# bindIp: 127.0.0.1 করুন
sudo systemctl restart mongod
```

**3. JWT Secret Change:**
```bash
# Strong random key generate করুন
openssl rand -base64 32

# .env file update করুন
nano /var/www/Lup/admin/backend/.env
# JWT_SECRET এবং SECRET_KEY update করুন

# Backend restart করুন
pm2 restart admin-backend
```

### Important Notes:
- ⚠️ MongoDB password change করার পর local development .env file-ও update করতে হবে
- ⚠️ JWT secret change করলে সব user logout হয়ে যাবে
- ⚠️ MongoDB port restrict করলে সেই IP থেকেই remote access করতে পারবেন

### Detailed Documentation:
সম্পূর্ণ security recommendations দেখুন: `SECURITY-RECOMMENDATIONS.md`

---

**শেষ Update:** ৭ এপ্রিল, ২০২৬
**Status:** Production Live 🎉
**Security:** ⚠️ Action Required - See SECURITY-RECOMMENDATIONS.md
