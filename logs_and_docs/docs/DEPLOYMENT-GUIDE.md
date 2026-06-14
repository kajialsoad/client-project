# VPS Deployment Guide (বাংলা)

## আপনাকে যা যা করতে হবে:

### ধাপ ১: VPS এ লগইন করুন

**Windows থেকে:**
```bash
ssh root@72.61.242.35
```
পাসওয়ার্ড দিন (Hostinger থেকে পাওয়া)

---

### ধাপ ২: এই ফাইলগুলো VPS এ আপলোড করুন

**FileZilla ব্যবহার করে:**
1. FileZilla ওপেন করুন
2. Host: `sftp://72.61.242.35`
3. Username: `root`
4. Password: আপনার VPS পাসওয়ার্ড
5. Port: `22`
6. Connect করুন

**এই ফাইলগুলো `/root/` ফোল্ডারে আপলোড করুন:**
- `deploy.sh`
- `setup-project.sh`
- `setup-nginx.sh`
- `nginx-config.conf`

---

### ধাপ ৩: প্রথম স্ক্রিপ্ট রান করুন (Basic Setup)

VPS এ SSH করে এই কমান্ডগুলো রান করুন:

```bash
cd /root
chmod +x deploy.sh
bash deploy.sh
```

এটা ১০-১৫ মিনিট সময় নিবে। শেষ হওয়ার জন্য অপেক্ষা করুন।

---

### ধাপ ৪: আপনার প্রজেক্ট আপলোড করুন

**FileZilla দিয়ে:**
1. আপনার সম্পূর্ণ প্রজেক্ট ফোল্ডার সিলেক্ট করুন
2. VPS এর `/var/www/` ফোল্ডারে ড্র্যাগ করে ছেড়ে দিন
3. আপলোড শেষ হওয়ার জন্য অপেক্ষা করুন (২০-৩০ মিনিট)

**অথবা Git থেকে:**
```bash
cd /var/www
git clone https://github.com/your-username/your-repo.git myproject
```

---

### ধাপ ৫: setup-project.sh ফাইল এডিট করুন

আপনার প্রজেক্ট ফোল্ডারের নাম অনুযায়ী পাথ ঠিক করুন:

```bash
nano /root/setup-project.sh
```

এই লাইনটা খুঁজুন:
```bash
PROJECT_DIR="/var/www/myproject"
```

আপনার প্রজেক্ট ফোল্ডারের নাম দিন। যেমন:
```bash
PROJECT_DIR="/var/www/your-actual-folder-name"
```

সেভ করুন: `Ctrl + X`, তারপর `Y`, তারপর `Enter`

---

### ধাপ ৬: প্রজেক্ট সেটআপ স্ক্রিপ্ট রান করুন

```bash
cd /root
chmod +x setup-project.sh
bash setup-project.sh
```

এটা ৩০-৪৫ মিনিট সময় নিবে (npm install এবং build এর জন্য)।

---

### ধাপ ৭: nginx-config.conf ফাইল এডিট করুন

আপনার প্রজেক্ট পাথ অনুযায়ী ঠিক করুন:

```bash
nano /root/nginx-config.conf
```

সব জায়গায় `/var/www/myproject` কে আপনার প্রজেক্ট পাথ দিয়ে রিপ্লেস করুন।

সেভ করুন: `Ctrl + X`, তারপর `Y`, তারপর `Enter`

---

### ধাপ ৮: Nginx সেটআপ স্ক্রিপ্ট রান করুন

```bash
cd /root
chmod +x setup-nginx.sh
bash setup-nginx.sh
```

---

### ধাপ ৯: টেস্ট করুন!

ব্রাউজারে যান: `http://72.61.242.35`

আপনার অ্যাপ চলা শুরু করবে! 🎉

---

## দরকারি কমান্ড:

```bash
# সব অ্যাপ দেখুন
pm2 list

# লগ দেখুন
pm2 logs

# একটা অ্যাপ রিস্টার্ট করুন
pm2 restart admin-backend

# সব রিস্টার্ট করুন
pm2 restart all

# MongoDB চেক করুন
systemctl status mongod

# Nginx চেক করুন
systemctl status nginx

# Nginx রিস্টার্ট করুন
systemctl restart nginx
```

---

## সমস্যা হলে:

### MongoDB চালু না হলে:
```bash
systemctl start mongod
systemctl status mongod
```

### Nginx চালু না হলে:
```bash
systemctl start nginx
nginx -t
```

### PM2 অ্যাপ চালু না হলে:
```bash
pm2 logs admin-backend
```
লগ দেখে সমস্যা বুঝুন।

### Port already in use error হলে:
```bash
pm2 delete all
pm2 start all
```

---

## সাপোর্ট:

কোনো সমস্যা হলে আমাকে বলুন:
1. কোন স্টেপে সমস্যা হয়েছে
2. কি error message দেখাচ্ছে
3. `pm2 logs` এর আউটপুট

আমি হেল্প করবো! 😊
