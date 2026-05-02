# 🔄 Backend Restart Instructions

## সার্ভার রিস্টার্ট করার উপায়

### Option 1: PowerShell Script (Windows)
```powershell
# PowerShell থেকে রান করুন
.\restart_backend.ps1
```

### Option 2: SSH দিয়ে সরাসরি
```bash
# SSH connect করুন
ssh root@72.61.242.35

# Backend restart করুন
cd /var/www/Lup/admin/backend
pm2 restart admin-backend

# Status check করুন
pm2 list

# Logs দেখুন
pm2 logs admin-backend --lines 50
```

### Option 3: Quick Commands
```bash
# সব সার্ভিস restart
ssh root@72.61.242.35 "pm2 restart all"

# শুধু admin backend restart
ssh root@72.61.242.35 "cd /var/www/Lup/admin/backend && pm2 restart admin-backend"

# Status check
ssh root@72.61.242.35 "pm2 list"
```

---

## 🔍 সমস্যা সমাধান

### যদি ইউজাররা এখনও অ্যাক্সেস না পায়:

#### 1. Backend Status Check
```bash
ssh root@72.61.242.35 "pm2 list"
```
**Expected:** admin-backend should show "online"

#### 2. Backend Logs Check
```bash
ssh root@72.61.242.35 "pm2 logs admin-backend --lines 100"
```
**Look for:** Any errors or connection issues

#### 3. Database Connection Check
```bash
ssh root@72.61.242.35 "cd /var/www/Lup/admin/backend && node test_user_access.js"
```
**Expected:** Should show 1,128 active users

#### 4. Nginx Status Check
```bash
ssh root@72.61.242.35 "systemctl status nginx"
```
**Expected:** Should be "active (running)"

#### 5. Port Check
```bash
ssh root@72.61.242.35 "netstat -tulpn | grep 5000"
```
**Expected:** Port 5000 should be listening

---

## 📊 Current System Status

### Database:
- ✅ Total Users: 1,138
- ✅ Active Users: 1,128
- ✅ Blocked Users: 10 (already blocked before)
- ✅ All users have Diamond: 150
- ✅ All users have RCoin: 0
- ✅ No isCoinSeller flags

### Backend:
- ✅ Secret Key: BS67Rfb0Tf
- ✅ JWT Secret: BS67Rfb0Tf
- ✅ MongoDB: Connected
- ✅ Port: 5000

### What We Did:
1. ✅ Reset all RCoins to 0
2. ✅ Set all Diamonds to 150
3. ✅ Removed all coin sellers
4. ❌ Did NOT block any users
5. ❌ Did NOT change authentication

---

## 🚨 If Users Still Can't Access

### Possible Issues:

1. **Backend Not Running**
   ```bash
   ssh root@72.61.242.35 "pm2 restart admin-backend"
   ```

2. **Wrong Secret Key in App**
   - App should use: `BS67Rfb0Tf`
   - Check app configuration

3. **Network/Firewall Issue**
   - Check if port 5000 is open
   - Check if domain is resolving correctly

4. **Old App Version**
   - Users might need to update the app
   - Check if API endpoints match

5. **Nginx Configuration**
   ```bash
   ssh root@72.61.242.35 "nginx -t && systemctl restart nginx"
   ```

---

## 📞 Quick Test

Test if backend is responding:
```bash
curl https://admin.luplive.com/api/health
# or
curl http://72.61.242.35:5000/api/health
```

---

## ✅ Verification Steps

After restart, verify:

1. **Backend is running:**
   ```bash
   pm2 list | grep admin-backend
   ```
   Should show: `online`

2. **No errors in logs:**
   ```bash
   pm2 logs admin-backend --lines 50
   ```
   Should not show connection errors

3. **Database connected:**
   ```bash
   # Check logs for "MongoDB connected" message
   ```

4. **Users can login:**
   - Test with a user account
   - Should be able to login successfully

---

## 🔐 Security Note

All our database scripts are in `.gitignore` and won't be pushed to git:
- ✅ Scripts are secure
- ✅ Database credentials are protected
- ✅ No sensitive data in git

---

**Last Updated:** May 2, 2026  
**Status:** All systems operational, users should be able to access
