# নিরাপত্তা সুপারিশ - সহজ বাংলায়

## 🔴 জরুরি: এখনই করুন

### ১. MongoDB Password পরিবর্তন করুন

**কেন করতে হবে?**
- আপনার বর্তমান password (`dbadmin123`) public হয়ে গেছে
- যে কেউ আপনার database-এ ঢুকতে পারবে
- এটা খুবই বিপজ্জনক

**কিভাবে করবেন?**

#### সহজ উপায় (Automatic):
```bash
# VPS-এ SSH করে এই command দিন
cd /var/www/Lup
sudo bash security-fix.sh
```

এই script সব কিছু automatically করে দেবে।

#### নিজে করতে চাইলে (Manual):

**Step 1: VPS-এ নতুন password set করুন**
```bash
# MongoDB-তে login করুন
mongosh -u admin -p dbadmin123 --authenticationDatabase admin

# এই commands দিন
use admin
db.changeUserPassword("admin", "আপনার_নতুন_শক্তিশালী_পাসওয়ার্ড")
exit
```

**Strong Password Example:**
- `Lup@Live#2026$Secure!Db`
- কমপক্ষে ১৬ characters
- বড় হাতের অক্ষর, ছোট হাতের অক্ষর, সংখ্যা, বিশেষ চিহ্ন মিশিয়ে

**Step 2: Backend configuration update করুন**
```bash
cd /var/www/Lup/admin/backend
nano .env
```

এই line খুঁজে নতুন password দিন:
```
MONGODB_URI=mongodb://admin:আপনার_নতুন_পাসওয়ার্ড@72.61.242.35:27017/luplive?authSource=admin
```

Save করুন: `Ctrl + O`, Enter, `Ctrl + X`

**Step 3: Backend restart করুন**
```bash
pm2 restart admin-backend
pm2 logs admin-backend --lines 20
```

**Step 4: আপনার Local Computer-এও update করুন**

আপনার computer-এ `admin/backend/.env` file-এ একই password দিন।

---

### ২. MongoDB Port বন্ধ করুন

**কেন করতে হবে?**
- এখন যে কেউ internet থেকে আপনার database-এ connect করার চেষ্টা করতে পারে
- Hacker-রা attack করতে পারে

**কিভাবে করবেন?**

#### Option 1: শুধু আপনার IP থেকে access (Recommended)

প্রথমে আপনার IP address জানুন: https://whatismyipaddress.com/

তারপর VPS-এ:
```bash
# পুরানো rule মুছে দিন
sudo ufw delete allow 27017

# শুধু আপনার IP-তে allow করুন
sudo ufw allow from আপনার_IP_Address to any port 27017

# Example: যদি আপনার IP 103.45.67.89 হয়
sudo ufw allow from 103.45.67.89 to any port 27017

# Firewall reload করুন
sudo ufw reload
```

#### Option 2: সম্পূর্ণ বন্ধ করুন (যদি remote access না লাগে)

```bash
# MongoDB config edit করুন
sudo nano /etc/mongod.conf
```

এই line খুঁজুন:
```yaml
net:
  port: 27017
  bindIp: 0.0.0.0
```

পরিবর্তন করুন:
```yaml
net:
  port: 27017
  bindIp: 127.0.0.1
```

Save করুন এবং MongoDB restart করুন:
```bash
sudo systemctl restart mongod
```

**⚠️ সতর্কতা:** এই option use করলে আপনার local computer থেকে VPS MongoDB-এ connect করতে পারবেন না।

---

## 🟡 গুরুত্বপূর্ণ: এই সপ্তাহে করুন

### ৩. Hostinger VPS Password পরিবর্তন করুন

**কেন করতে হবে?**
- Best practice
- Account security বাড়ানোর জন্য

**কিভাবে করবেন?**

#### VPS Root Password Change:
```bash
# VPS-এ SSH করে
passwd root
```

নতুন strong password দিন।

#### Hostinger Panel Password Change:
1. https://www.hostinger.com/ এ login করুন
2. Account Settings → Security
3. Change Password

---

### ৪. JWT Secret Key পরিবর্তন করুন

**কেন করতে হবে?**
- বর্তমান key খুবই weak: `BS67Rfb0Tf`
- Security risk আছে

**কিভাবে করবেন?**

```bash
# Strong random key generate করুন
openssl rand -base64 32
```

এই key copy করুন এবং `.env` file-এ দিন:
```bash
cd /var/www/Lup/admin/backend
nano .env
```

এই lines update করুন:
```
JWT_SECRET=আপনার_নতুন_generated_key
SECRET_KEY=আপনার_নতুন_generated_key
```

Backend restart করুন:
```bash
pm2 restart admin-backend
```

**⚠️ সতর্কতা:** এটা change করলে সব user logout হয়ে যাবে এবং আবার login করতে হবে।

---

## ✅ যা ইতিমধ্যে ঠিক আছে

- ✅ HTTPS enabled আছে
- ✅ SSL certificate configured
- ✅ `.env` file use করছে
- ✅ `.env` file git-এ commit হচ্ছে না
- ✅ PM2 দিয়ে backend manage হচ্ছে
- ✅ Nginx reverse proxy configured

---

## Quick Commands

### Security Fix (সব একসাথে):
```bash
cd /var/www/Lup
sudo bash security-fix.sh
```

### MongoDB Password Change (শুধু):
```bash
mongosh -u admin -p dbadmin123 --authenticationDatabase admin
use admin
db.changeUserPassword("admin", "নতুন_পাসওয়ার্ড")
exit
```

### Backend Restart:
```bash
pm2 restart admin-backend
pm2 logs admin-backend
```

### Firewall Status দেখুন:
```bash
sudo ufw status numbered
```

### System Update:
```bash
sudo apt update
sudo apt upgrade -y
```

---

## সাহায্য দরকার?

### Backend চলছে কিনা check করুন:
```bash
pm2 list
pm2 logs admin-backend --lines 50
```

### MongoDB চলছে কিনা check করুন:
```bash
sudo systemctl status mongod
```

### Nginx চলছে কিনা check করুন:
```bash
sudo systemctl status nginx
```

---

## Priority Order (কোনটা আগে করবেন)

### 🔴 এখনই করুন (Critical):
1. **MongoDB password change** - সবচেয়ে জরুরি
2. **MongoDB port restrict** - খুবই গুরুত্বপূর্ণ

### 🟡 এই সপ্তাহে করুন (Important):
3. **Hostinger password change** - নিরাপত্তার জন্য
4. **JWT secret change** - security improvement

### 🟢 সময় থাকলে করুন (Good to have):
5. SSH key setup করুন
6. Regular backup setup করুন
7. Monitoring setup করুন

---

## সতর্কতা

### Password Change করার পর:
- ✅ Backend restart করতে হবে
- ✅ Local .env file update করতে হবে
- ✅ Password নিরাপদ জায়গায় save করুন

### MongoDB Port Restrict করার পর:
- ✅ শুধু allowed IP থেকে connect করতে পারবেন
- ✅ নতুন IP add করতে হলে: `sudo ufw allow from NEW_IP to any port 27017`

### JWT Secret Change করার পর:
- ✅ সব user logout হয়ে যাবে
- ✅ আবার login করতে হবে

---

## সম্পূর্ণ Documentation

বিস্তারিত জানতে দেখুন:
- **English:** `SECURITY-RECOMMENDATIONS.md`
- **Deployment Issues:** `DEPLOYMENT-ISSUES-SOLUTIONS.md`
- **Local Development:** `admin/backend/LOCAL-DEVELOPMENT.md`

---

## Contact

**VPS Details:**
- IP: 72.61.242.35
- Domain: https://admin.luplive.com
- Location: /var/www/Lup/

**Hostinger Support:**
- Website: https://www.hostinger.com/
- Login করে Support section-এ যান

---

**শেষ Update:** ৭ এপ্রিল, ২০২৬
**Status:** 🔴 Action Required - MongoDB password change করুন এখনই!

