# Security Recommendations - Hostinger VPS

## তারিখ: ৭ এপ্রিল, ২০২৬

---

## 🔴 জরুরি Security Issues (Immediate Action Required)

### ১. MongoDB Password Change করুন

**বর্তমান সমস্যা:**
- MongoDB password (`dbadmin123`) publicly exposed হয়ে গেছে
- এই conversation-এ password visible আছে
- GitHub repository-তে password commit হয়ে যেতে পারে

**সমাধান Steps:**

#### Step 1: VPS-এ MongoDB Password Change করুন
```bash
# MongoDB shell-এ login করুন
mongosh -u admin -p dbadmin123 --authenticationDatabase admin

# Password change করুন
use admin
db.changeUserPassword("admin", "YOUR_NEW_STRONG_PASSWORD")

# Exit করুন
exit
```

#### Step 2: Backend Configuration Update করুন
```bash
# VPS-এ .env file edit করুন
cd /var/www/Lup/admin/backend
nano .env
```

`.env` file-এ নতুন password দিন:
```env
MONGODB_URI=mongodb://admin:YOUR_NEW_STRONG_PASSWORD@72.61.242.35:27017/luplive?authSource=admin
```

#### Step 3: Backend Restart করুন
```bash
pm2 restart admin-backend
pm2 logs admin-backend --lines 20
```

#### Step 4: Local Development .env Update করুন
আপনার local machine-এ `admin/backend/.env` file update করুন নতুন password দিয়ে।

**Strong Password Guidelines:**
- কমপক্ষে ১৬ characters
- Uppercase, lowercase, numbers, special characters mix করুন
- Example: `Lup@Live#2026$Secure!Db`

---

### ২. MongoDB Port Security (Port 27017)

**বর্তমান সমস্যা:**
- MongoDB port 27017 সব IP থেকে accessible (`bindIp: 0.0.0.0`)
- যে কেউ internet থেকে আপনার database-এ connect করার চেষ্টা করতে পারে
- Brute force attack-এর risk আছে

**সমাধান Option 1: Specific IP-তে Restrict করুন (Recommended)**

```bash
# শুধুমাত্র আপনার local IP থেকে access allow করুন
sudo ufw delete allow 27017
sudo ufw allow from YOUR_LOCAL_IP to any port 27017

# Example: যদি আপনার IP 103.45.67.89 হয়
sudo ufw allow from 103.45.67.89 to any port 27017

# Firewall reload করুন
sudo ufw reload
sudo ufw status
```

**সমাধান Option 2: MongoDB শুধু localhost-এ bind করুন**

যদি আপনার local development-এ VPS MongoDB লাগবে না:

```bash
# MongoDB config edit করুন
sudo nano /etc/mongod.conf
```

Change করুন:
```yaml
net:
  port: 27017
  bindIp: 127.0.0.1  # শুধু localhost থেকে access
```

```bash
# MongoDB restart করুন
sudo systemctl restart mongod
```

**⚠️ Note:** এই option use করলে local development-এ VPS MongoDB use করতে পারবেন না।

---

### ৩. Hostinger VPS Root Password

**বর্তমান Status:**
- আপনি root user হিসেবে login করছেন
- Root password secure আছে কিনা verify করুন

**Recommendation:**

#### Option 1: Root Password Change করুন
```bash
# VPS-এ login করে
passwd root
```

নতুন strong password দিন।

#### Option 2: SSH Key-Based Authentication Setup করুন (Best Practice)

**Local Machine-এ (Windows):**
```powershell
# PowerShell-এ SSH key generate করুন
ssh-keygen -t ed25519 -C "your_email@example.com"

# Public key copy করুন
type $env:USERPROFILE\.ssh\id_ed25519.pub
```

**VPS-এ:**
```bash
# .ssh directory তৈরি করুন (যদি না থাকে)
mkdir -p ~/.ssh
chmod 700 ~/.ssh

# authorized_keys file-এ public key add করুন
nano ~/.ssh/authorized_keys
# আপনার public key paste করুন

# Permission set করুন
chmod 600 ~/.ssh/authorized_keys
```

**SSH Config Update করুন (Optional but Recommended):**
```bash
sudo nano /etc/ssh/sshd_config
```

এই settings enable করুন:
```
PasswordAuthentication no
PubkeyAuthentication yes
PermitRootLogin prohibit-password
```

```bash
# SSH service restart করুন
sudo systemctl restart sshd
```

---

## 🟡 Important Security Improvements

### ৪. Environment Variables Security

**বর্তমান Status:**
- `.env` file-এ sensitive data আছে
- `.env` file `.gitignore`-এ add করা আছে ✅

**Verify করুন:**
```bash
# Local machine-এ
cd admin/backend
cat .gitignore | grep .env
```

Output হওয়া উচিত: `.env`

**যদি `.env` file accidentally commit হয়ে যায়:**
```bash
# Git history থেকে remove করুন
git rm --cached admin/backend/.env
git commit -m "Remove .env from git history"
git push origin master
```

---

### ৫. JWT Secret Key Change করুন

**বর্তমান সমস্যা:**
- JWT secret key default value use করছে: `BS67Rfb0Tf`
- এটা weak এবং predictable

**সমাধান:**

Strong random key generate করুন:
```bash
# Linux/Mac
openssl rand -base64 32

# Windows PowerShell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

`.env` file update করুন:
```env
JWT_SECRET=YOUR_GENERATED_STRONG_KEY
SECRET_KEY=YOUR_GENERATED_STRONG_KEY
```

Backend restart করুন:
```bash
pm2 restart admin-backend
```

**⚠️ Warning:** JWT secret change করলে সব existing user logout হয়ে যাবে এবং আবার login করতে হবে।

---

### ৬. Nginx Security Headers

**Recommendation:** Security headers add করুন

`/etc/nginx/sites-available/default` file-এ add করুন:

```nginx
server {
    listen 443 ssl http2;
    server_name admin.luplive.com;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

    # ... rest of configuration
}
```

```bash
nginx -t
systemctl restart nginx
```

---

### ৭. Firewall Configuration Review

**Current Open Ports Check করুন:**
```bash
sudo ufw status numbered
```

**Recommended Ports:**
- 22 (SSH) - ✅ Required
- 80 (HTTP) - ✅ Required (redirects to HTTPS)
- 443 (HTTPS) - ✅ Required
- 27017 (MongoDB) - ⚠️ Restrict to specific IPs only

**Close Unnecessary Ports:**
```bash
# যদি কোন unnecessary port open থাকে
sudo ufw delete allow PORT_NUMBER
```

---

### ৮. Regular Updates

**System Updates:**
```bash
# Regular updates করুন
sudo apt update
sudo apt upgrade -y

# Security updates
sudo apt install unattended-upgrades
sudo dpkg-reconfigure --priority=low unattended-upgrades
```

**Node.js & npm Updates:**
```bash
# npm update করুন
npm install -g npm@latest

# Project dependencies update করুন
cd /var/www/Lup/admin/backend
npm update
npm audit fix
```

---

## 🟢 Best Practices (Already Implemented)

✅ **HTTPS Enabled** - SSL certificate configured
✅ **Environment Variables** - `.env` file use করছে
✅ **Git Ignore** - `.env` file git-এ commit হচ্ছে না
✅ **PM2 Process Manager** - Backend process management
✅ **Nginx Reverse Proxy** - Direct backend access blocked
✅ **MongoDB Authentication** - Username/password enabled

---

## Security Checklist

### Immediate Actions (করুন এখনই):
- [ ] MongoDB password change করুন
- [ ] Backend `.env` file update করুন নতুন password দিয়ে
- [ ] MongoDB port 27017 specific IP-তে restrict করুন
- [ ] JWT secret key change করুন

### Important Actions (এই সপ্তাহে করুন):
- [ ] Hostinger root password change করুন
- [ ] SSH key-based authentication setup করুন
- [ ] Nginx security headers add করুন
- [ ] Firewall rules review করুন

### Regular Maintenance (মাসে একবার):
- [ ] System updates করুন
- [ ] npm audit করুন এবং vulnerabilities fix করুন
- [ ] PM2 logs review করুন
- [ ] MongoDB backup নিন

---

## MongoDB Backup (Bonus)

**Regular Backup Setup:**

```bash
# Backup script তৈরি করুন
nano /root/backup-mongodb.sh
```

Script content:
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/root/mongodb-backups"
mkdir -p $BACKUP_DIR

mongodump --uri="mongodb://admin:YOUR_PASSWORD@localhost:27017/luplive?authSource=admin" --out="$BACKUP_DIR/backup_$DATE"

# Keep only last 7 days backups
find $BACKUP_DIR -type d -mtime +7 -exec rm -rf {} +

echo "Backup completed: $DATE"
```

```bash
# Executable করুন
chmod +x /root/backup-mongodb.sh

# Cron job setup করুন (daily 2 AM)
crontab -e
```

Add this line:
```
0 2 * * * /root/backup-mongodb.sh >> /var/log/mongodb-backup.log 2>&1
```

---

## Emergency Contacts

**Hostinger Support:**
- Website: https://www.hostinger.com/
- Support: Login to Hostinger panel → Support

**VPS Details:**
- IP: 72.61.242.35
- Domain: admin.luplive.com
- Location: /var/www/Lup/

---

## Summary

### 🔴 Critical (Do Now):
1. **MongoDB password change করুন** - Publicly exposed হয়ে গেছে
2. **MongoDB port restrict করুন** - Security risk

### 🟡 Important (Do This Week):
1. **Hostinger password change করুন** - Best practice
2. **JWT secret change করুন** - Weak default value
3. **SSH key setup করুন** - More secure than password

### 🟢 Good to Have:
1. Security headers add করুন
2. Regular backups setup করুন
3. Monitoring setup করুন

---

**শেষ Update:** ৭ এপ্রিল, ২০২৬
**Priority:** 🔴 High - Immediate action required for MongoDB security

