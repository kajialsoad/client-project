# 🔒 Quick Security Guide - LupLive VPS

## ⚡ One Command Fix (সবচেয়ে সহজ)

```bash
cd /var/www/Lup && sudo bash security-fix.sh
```

এই একটা command সব security issues fix করবে!

---

## 🔴 Critical Issues (এখনই ঠিক করুন)

### Issue 1: MongoDB Password Exposed
**Current:** `dbadmin123` (publicly exposed)
**Risk:** Anyone can access your database
**Fix:**
```bash
# Quick fix
cd /var/www/Lup && sudo bash security-fix.sh

# Or manual
mongosh -u admin -p dbadmin123 --authenticationDatabase admin
use admin
db.changeUserPassword("admin", "NewStrongPassword123!")
exit

# Update .env
nano /var/www/Lup/admin/backend/.env
# Change: MONGODB_URI=mongodb://admin:NewStrongPassword123!@...

# Restart
pm2 restart admin-backend
```

### Issue 2: MongoDB Port Open to All
**Current:** Port 27017 accessible from anywhere
**Risk:** Brute force attacks possible
**Fix:**
```bash
# Restrict to your IP only
sudo ufw delete allow 27017
sudo ufw allow from YOUR_IP to any port 27017
sudo ufw reload
```

---

## 🟡 Important (এই সপ্তাহে করুন)

### Issue 3: Weak JWT Secret
**Current:** `BS67Rfb0Tf` (default weak value)
**Fix:**
```bash
# Generate new secret
openssl rand -base64 32

# Update .env
nano /var/www/Lup/admin/backend/.env
# Update: JWT_SECRET=<generated_value>
# Update: SECRET_KEY=<generated_value>

# Restart
pm2 restart admin-backend
```

### Issue 4: VPS Root Password
**Action:** Change Hostinger VPS password
```bash
passwd root
```

---

## 📋 Security Checklist

### Immediate (আজই):
- [ ] MongoDB password change করেছেন?
- [ ] Backend .env update করেছেন?
- [ ] MongoDB port restrict করেছেন?
- [ ] Backend restart করেছেন?
- [ ] Local .env update করেছেন?

### This Week (এই সপ্তাহে):
- [ ] VPS root password change করেছেন?
- [ ] JWT secret change করেছেন?
- [ ] Firewall rules review করেছেন?
- [ ] System updates করেছেন?

### Monthly (মাসে একবার):
- [ ] npm audit করেছেন?
- [ ] MongoDB backup নিয়েছেন?
- [ ] Logs review করেছেন?
- [ ] SSL certificate check করেছেন?

---

## 🚀 Quick Commands

### Check Status
```bash
# All services
pm2 list

# Backend logs
pm2 logs admin-backend --lines 20

# MongoDB status
sudo systemctl status mongod

# Nginx status
sudo systemctl status nginx

# Firewall rules
sudo ufw status numbered
```

### Restart Services
```bash
# Backend
pm2 restart admin-backend

# MongoDB
sudo systemctl restart mongod

# Nginx
sudo systemctl restart nginx

# All PM2 processes
pm2 restart all
```

### Update & Deploy
```bash
# Quick deploy (frontend + backend)
bash /var/www/Lup/quick-deploy.sh

# System updates
sudo apt update && sudo apt upgrade -y

# npm updates
cd /var/www/Lup/admin/backend
npm update
npm audit fix
```

---

## 📞 Emergency Contacts

**VPS Info:**
- IP: `72.61.242.35`
- Domain: `https://admin.luplive.com`
- Location: `/var/www/Lup/`

**Hostinger Support:**
- Login: https://www.hostinger.com/
- Support: Dashboard → Support

---

## 📚 Full Documentation

- **Security (Bangla):** `SECURITY-BANGLA.md`
- **Security (English):** `SECURITY-RECOMMENDATIONS.md`
- **Deployment Issues:** `DEPLOYMENT-ISSUES-SOLUTIONS.md`
- **Local Development:** `admin/backend/LOCAL-DEVELOPMENT.md`

---

## ⚠️ Important Notes

### After MongoDB Password Change:
1. ✅ Update VPS `.env` file
2. ✅ Update local `.env` file
3. ✅ Restart backend: `pm2 restart admin-backend`
4. ✅ Save password securely

### After MongoDB Port Restrict:
1. ✅ Only allowed IPs can connect
2. ✅ To add new IP: `sudo ufw allow from NEW_IP to any port 27017`
3. ✅ Check rules: `sudo ufw status`

### After JWT Secret Change:
1. ✅ All users will be logged out
2. ✅ Everyone needs to login again
3. ✅ This is normal behavior

---

## 🎯 Priority

1. **🔴 Critical:** MongoDB password + port (Do NOW)
2. **🟡 Important:** VPS password + JWT secret (This week)
3. **🟢 Optional:** SSH keys + monitoring (When time permits)

---

**Last Updated:** April 7, 2026
**Status:** 🔴 Action Required

