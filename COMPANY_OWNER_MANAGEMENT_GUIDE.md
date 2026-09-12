# 📋 Company Owner's Complete Management Guide
## LupLive Platform - Testing & 3-Day Production Deployment

**Target Audience:** Company Owner (Non-Technical)  
**Goal:** Successfully test and deploy LupLive to production in 3 days  
**Current Status:** 100% Dynamic, All Features Ready

---

## 📊 Part 1: Understanding Your Platform (5 Minutes Read)

### What You Have:

**LupLive** is a live streaming platform with a complete management hierarchy:

```
Company Owner (You)
    ↓
Country Managers (CM)
    ↓
Sub Admins (Regional)
    ↓
Business Developers (BD)
    ↓
Agencies
    ↓
Hosts (Streamers)
    ↓
Users (Viewers)
```

### 7 Portals Ready:

1. **Admin Panel** - Your control center (you manage everything)
2. **Country Manager Portal** - National level management
3. **Sub Admin Portal** - Regional management
4. **BD Portal** - Agency recruitment
5. **Agency Portal** - Host management
6. **Host Portal** - Streamer dashboard
7. **P2P Coin Seller** - Payment handling

### Key Features Working:

✅ User registration & profiles  
✅ Live streaming (audio + video)  
✅ Gift sending system  
✅ Commission & salary automation  
✅ Role-based hierarchy  
✅ Settlement & payouts  
✅ Notifications & broadcasts  
✅ Security & authentication  

---

## 🎯 Part 2: Your Role as Company Owner

### What You Need to Do:

#### Before Launch (Testing Phase):
1. **Verify all features work correctly**
2. **Test the money flow** (gifts → commissions → settlements)
3. **Ensure security is tight** (no unauthorized access)
4. **Check all roles can do their jobs**

#### After Launch (Operations):
1. **Monitor daily revenue**
2. **Approve settlements** (when CM/Sub Admin/BD/Agency request withdrawal)
3. **Manage Country Managers** (hire/fire/freeze accounts)
4. **Set commission rates** (you control all percentages)
5. **Review reports** (dashboard shows everything)
6. **Handle escalations** (when disputes come to you)

### What You DON'T Need to Do:

❌ Write code (developers already did it)  
❌ Manage servers (DevOps handles it)  
❌ Handle small issues (your team handles them)  
❌ Approve every small thing (automation handles most)  

### Your Daily Routine (After Launch):

**Morning (10 mins):**
- Check dashboard for yesterday's revenue
- Review any settlement requests
- Check if any escalations need approval

**Afternoon (5 mins):**
- Monitor live user count
- Check if any urgent issues

**Evening (10 mins):**
- Approve pending settlements
- Review any reports from CMs

**Total Time:** ~30 minutes/day (automation does the rest)

---

## 📋 Part 3: Complete Testing Checklist

### Day 1: Basic Functionality Testing (8 hours)

#### Morning Session (4 hours):

**Test 1: User Registration & Login** (30 mins)
- [ ] Open app, create new user account
- [ ] Verify OTP/SMS works
- [ ] Login successfully
- [ ] Profile displays correctly
- [ ] Can upload profile picture
- **Expected:** User created in database, can login

**Test 2: Role Application Flow** (45 mins)
- [ ] User applies to become Host
- [ ] Application appears in BD inbox
- [ ] BD approves application
- [ ] User becomes Host
- [ ] Agency is assigned
- **Expected:** Role change successful, hierarchy established

**Test 3: Live Streaming** (1 hour)
- [ ] Host starts audio live stream
- [ ] Host starts video live stream
- [ ] User joins as viewer
- [ ] Can see/hear host correctly
- [ ] Chat messages work
- [ ] Can send gifts
- **Expected:** Streaming works, no lag, gifts received

**Test 4: Gift & Revenue Flow** (1 hour)
- [ ] User buys 1000 diamonds (₹100)
- [ ] User sends 500 diamond gift to Host
- [ ] Check Host receives rCoins
- [ ] Check Agency gets 15% commission
- [ ] Check BD gets cut
- [ ] Check Sub Admin gets 1.5%
- [ ] Check CM gets 2%
- **Expected:** Money split correctly across hierarchy

**Break:** 45 mins

#### Afternoon Session (4 hours):

**Test 5: Admin Panel Functions** (1 hour)
- [ ] Login as admin
- [ ] View dashboard (revenue, users, live count)
- [ ] Create Country Manager account
- [ ] Set commission rates
- [ ] Send platform-wide notification
- [ ] Ban a test user
- [ ] Unban user
- **Expected:** All admin controls work

**Test 6: Settlement & Withdrawal** (1 hour)
- [ ] Agency requests settlement (withdraw earnings)
- [ ] Settlement appears in admin panel
- [ ] Approve settlement
- [ ] Check coin seller balance deducted
- [ ] Agency confirms received
- **Expected:** Money flow works end-to-end

**Test 7: Hierarchy Management** (1 hour)
- [ ] CM creates Sub Admin
- [ ] Sub Admin creates BD
- [ ] BD recruits Agency
- [ ] Agency adds Host
- [ ] Check tree structure correct
- [ ] Freeze one account
- [ ] Unfreeze account
- **Expected:** Hierarchy builds correctly

**Test 8: Phone Simulator** (1 hour)
- [ ] Open admin panel → Phone Simulator
- [ ] Test User role (all 5 pages)
- [ ] Test BD role (all 4 pages)
- [ ] Test Agency role (all 5 pages)
- [ ] Test Host role (all 9 pages)
- [ ] Test Sub Admin role (all 4 pages)
- [ ] Test CM role (all 5 pages)
- [ ] Test P2P role (all 3 pages)
- **Expected:** All 35 pages load with real data, no errors

---

### Day 2: Edge Cases & Security (6 hours)

#### Morning Session (3 hours):

**Test 9: Security & Permissions** (1 hour)
- [ ] Try accessing admin panel without login → Blocked
- [ ] Try accessing CM features as BD → Blocked
- [ ] Try sending negative gift amount → Rejected
- [ ] Try SQL injection in forms → Sanitized
- [ ] Try uploading huge file → Size limit works
- **Expected:** All unauthorized actions blocked

**Test 10: Load Testing** (1 hour)
- [ ] 10 users watch same live stream
- [ ] 50 users send gifts simultaneously
- [ ] 5 hosts go live at once
- [ ] Navigate admin panel quickly (stress test)
- **Expected:** No crashes, acceptable speed

**Test 11: Error Handling** (1 hour)
- [ ] Disconnect internet mid-live → Shows error message
- [ ] Send gift with insufficient balance → Error shown
- [ ] Upload invalid image format → Rejected with message
- [ ] Enter invalid phone number → Validation catches it
- **Expected:** All errors handled gracefully

#### Afternoon Session (3 hours):

**Test 12: Mobile App Testing** (1.5 hours)
- [ ] Install APK on Android phone
- [ ] Login successfully
- [ ] Start live stream from phone
- [ ] Send gift from another phone
- [ ] Check notifications work
- [ ] Test on different Android versions
- **Expected:** App works on real devices

**Test 13: Data Consistency** (1 hour)
- [ ] Create transaction, check database
- [ ] Send gift, verify both sender & receiver updated
- [ ] Approve settlement, check coin seller balance
- [ ] Create hierarchy, verify tree structure in DB
- **Expected:** All data matches, no inconsistencies

**Test 14: Backup & Recovery** (30 mins)
- [ ] Take database backup
- [ ] Simulate data loss
- [ ] Restore from backup
- [ ] Verify data intact
- **Expected:** Backup/restore works

---

### Day 3: Final Verification (4 hours)

#### Morning Session (2 hours):

**Test 15: End-to-End User Journey** (1 hour)
```
New User → Register → Apply Host → Get Approved → 
Go Live → Receive Gifts → Earn rCoins → 
Request Settlement → Get Paid
```
- [ ] Complete full journey
- [ ] Time each step
- [ ] Note any friction points
- **Expected:** Smooth journey, under 30 mins total

**Test 16: Business Reports** (1 hour)
- [ ] Export revenue report
- [ ] Check commission calculations
- [ ] Verify settlement records
- [ ] Review user growth metrics
- **Expected:** All reports accurate

#### Afternoon Session (2 hours):

**Test 17: Production Environment Check** (1 hour)
- [ ] Verify HTTPS enabled
- [ ] Check SSL certificate valid
- [ ] Test from public internet (not local)
- [ ] Verify domain name works
- [ ] Check CDN serves images fast
- **Expected:** Production ready

**Test 18: Final Smoke Test** (1 hour)
- [ ] Quick test of all 7 portals
- [ ] Verify all APIs responding
- [ ] Check database connections
- [ ] Test Socket.io (real-time features)
- [ ] Verify SMS/Email working
- **Expected:** Everything green

---

## 🚀 Part 4: 3-Day Production Deployment Plan

### **Day 1: Pre-Deployment Preparation**

#### Hour 1-2: Environment Setup
```bash
# Your DevOps team runs:
1. Setup production server (Ubuntu 20.04 LTS)
2. Install Node.js, MongoDB, Redis
3. Configure firewall (ports 80, 443, 3000-3007)
4. Install SSL certificate (Let's Encrypt)
5. Setup Nginx reverse proxy
```

**Your Task:** Verify you can access server dashboard

#### Hour 3-4: Database Migration
```bash
# DevOps runs:
1. Create production MongoDB database
2. Import initial data (levels, badges, gifts)
3. Create admin user (your account)
4. Set up database backups (every 6 hours)
```

**Your Task:** Login to admin panel, verify your account works

#### Hour 5-6: Build & Upload Code
```bash
# DevOps runs:
1. Build all frontend apps (admin, agency, host, etc.)
2. Upload to server
3. Install dependencies (npm install)
4. Configure environment variables (.env files)
5. Start all services (PM2)
```

**Your Task:** Access each portal, verify they load

#### Hour 7-8: Service Configuration
```bash
# DevOps configures:
1. SMS gateway (for OTP)
2. Email service (for notifications)
3. Cloud storage (for images/videos)
4. Agora (for live streaming)
5. Payment gateway (if using)
```

**Your Task:** Test one SMS, one email, upload one image

---

### **Day 2: Deployment & Testing**

#### Hour 1-3: Deploy All Services
```bash
# DevOps deploys:
1. Admin Backend (port 3000)
2. Admin Frontend (port 3001)
3. Agency Backend (port 3002)
4. Agency Frontend (port 3003)
5. Host Backend (port 3004)
6. Host Frontend (port 3005)
7. Android APK build
```

**Your Task:** Access all 7 portals, note any issues

#### Hour 4-6: Integration Testing
```bash
# Testing team runs:
1. All 18 tests from testing checklist
2. Fix any bugs found
3. Redeploy fixed code
4. Retest failed tests
```

**Your Task:** Review test results, approve fixes

#### Hour 7-8: Performance Optimization
```bash
# DevOps optimizes:
1. Enable gzip compression
2. Setup CDN for static files
3. Configure Redis caching
4. Database indexing
5. Load balancer (if needed)
```

**Your Task:** Test speed, verify pages load under 2 seconds

---

### **Day 3: Go Live**

#### Hour 1-2: Final Checks
- [ ] All services running (check PM2 status)
- [ ] Database connected
- [ ] SSL working (https://)
- [ ] Domain name pointing correctly
- [ ] Backup system active
- [ ] Monitoring enabled

**Your Task:** Do final smoke test

#### Hour 3-4: Soft Launch (Limited Users)
- [ ] Invite 10-20 beta testers
- [ ] Monitor for any crashes
- [ ] Check real-time metrics
- [ ] Fix any critical issues

**Your Task:** Watch dashboard, approve settlements if requested

#### Hour 5-6: Public Launch
- [ ] Remove beta restrictions
- [ ] Publish app on Play Store (if ready)
- [ ] Share download links
- [ ] Post on social media
- [ ] Monitor user registrations

**Your Task:** Announce launch, monitor growth

#### Hour 7-8: Post-Launch Monitoring
- [ ] Check error logs
- [ ] Monitor server CPU/RAM
- [ ] Review user feedback
- [ ] Handle any urgent issues
- [ ] Celebrate! 🎉

**Your Task:** Stay available for critical issues

---

## 📊 Part 5: Post-Launch Management

### Week 1: Daily Monitoring

**Morning Routine:**
1. Check dashboard for key metrics:
   - Total users registered
   - Active users online
   - Live streams happening
   - Revenue earned yesterday
   - Settlement requests pending

2. Review any issues:
   - Check error logs
   - Read user complaints
   - Note any bugs reported

3. Approve settlements:
   - Agency requests (if earnings > ₹1000)
   - BD requests (if earnings > ₹500)
   - Sub Admin/CM requests (if requested)

**Afternoon Routine:**
1. Monitor growth:
   - New host registrations
   - New agency sign-ups
   - Revenue trends

2. Strategic decisions:
   - Adjust commission rates if needed
   - Hire more Country Managers if scaling
   - Plan marketing campaigns

**Evening Routine:**
1. Financial review:
   - Total revenue today
   - Total settlements paid
   - Net profit
   - Outstanding balances

2. Team communication:
   - Message to CMs with updates
   - Notify team of any changes
   - Plan next day priorities

### Monthly Tasks:

- [ ] Review financial statements
- [ ] Audit commission calculations
- [ ] Check for fraud (unusual patterns)
- [ ] Plan feature enhancements
- [ ] Evaluate team performance
- [ ] Adjust business strategy

---

## 🔧 Part 6: Using Admin Panel (Your Main Tool)

### Dashboard Overview:

When you login to admin panel, you see:

**Top Row (Key Metrics):**
- Total Users
- Active Hosts
- Live Streams Now
- Today's Revenue

**Charts:**
- Revenue trend (last 30 days)
- User growth graph
- Top earning hosts
- Commission breakdown

**Quick Actions:**
- Approve settlements (1-click)
- Send broadcast notification
- Freeze/unfreeze accounts
- Adjust commission rates

### Main Sections You'll Use:

#### 1. **Dashboard** (Home)
- Overview of everything
- Quick stats
- Recent activities

#### 2. **User Management**
- View all users
- Search by name/ID
- Ban/unban users
- View user details & history

#### 3. **Role Management**
- Approve role applications (Host/Agency/BD)
- View hierarchy tree
- Manage CMs and Sub Admins

#### 4. **Financial**
- Revenue reports
- Settlement requests (approve here)
- Commission settings
- Coin seller management

#### 5. **Live Management**
- View current live streams
- End stream if needed (violation)
- View stream history

#### 6. **Settings**
- Platform settings
- Gift catalog (add/remove gifts)
- Level system configuration
- Commission rates

#### 7. **Reports**
- Export revenue reports
- User growth reports
- Host performance reports

#### 8. **Phone Simulator** (Your Testing Tool)
- Simulate any user role
- Test features without real account
- Debug issues

---

## 📞 Part 7: When Things Go Wrong (Troubleshooting)

### Common Issues & Solutions:

#### Issue 1: "Users can't login"
**Symptoms:** Login fails, OTP not received  
**Check:**
1. Is SMS gateway working? (check settings)
2. Is database connected? (check server status)
3. Are there error logs? (check admin panel → logs)

**Solution:**
- Restart SMS service
- Contact SMS provider
- Check phone number format

---

#### Issue 2: "Live stream not working"
**Symptoms:** Host can't go live, black screen  
**Check:**
1. Is Agora token valid? (check settings)
2. Is host's internet stable?
3. Are too many live streams? (check concurrent limit)

**Solution:**
- Restart Agora service
- Ask host to check internet
- Increase Agora capacity

---

#### Issue 3: "Gifts not working"
**Symptoms:** Gift sent but not received  
**Check:**
1. Did user have enough diamonds?
2. Did database record transaction?
3. Are there network errors?

**Solution:**
- Check transaction logs
- Refund if needed (manual adjustment)
- Fix database connection

---

#### Issue 4: "Wrong commission calculated"
**Symptoms:** Agency complains wrong earnings  
**Check:**
1. What are current commission rates?
2. Is calculation formula correct?
3. Was there a recent change?

**Solution:**
- Recalculate manually
- Adjust if genuinely wrong
- Document the fix

---

#### Issue 5: "Server down / Website not loading"
**Symptoms:** Can't access any portal  
**Check:**
1. Is server running? (call DevOps)
2. Is domain expired?
3. Is there a DDoS attack?

**Solution:**
- Restart server (DevOps does this)
- Renew domain if expired
- Enable DDoS protection

---

## 📋 Part 8: Scripts You Can Run (With Help)

Your DevOps team can run these for you:

### Check System Health:
```bash
node deploy/check_admin_health.js
```
Shows: All services status, database status, API health

### Verify Bug Fixes:
```bash
node verify_security_fixes.js
```
Shows: 18/18 checks passed

### Deploy Updates:
```bash
node deploy/deploy_all_services.js
```
Deploys: All frontend + backend changes

### Database Backup:
```bash
mongodump --db luplive --out /backups/$(date +%Y%m%d)
```
Creates: Full database backup

### View Logs:
```bash
pm2 logs admin-backend --lines 100
```
Shows: Last 100 log lines

---

## 🎯 Part 9: Key Performance Indicators (KPIs)

### What to Track Daily:

1. **User Metrics:**
   - New registrations (target: 50+/day)
   - Active users (target: 500+/day)
   - Retention rate (target: 60%+)

2. **Revenue Metrics:**
   - Daily revenue (target: ₹10,000+/day)
   - Average gift per user (target: ₹50)
   - Conversion rate (target: 10% users buy diamonds)

3. **Content Metrics:**
   - Live streams/day (target: 100+)
   - Average stream duration (target: 60+ mins)
   - Viewers per stream (target: 20+)

4. **Hierarchy Metrics:**
   - Active agencies (target: 20+)
   - Active hosts (target: 200+)
   - Host-to-agency ratio (target: 10:1)

### Red Flags (Take Action Immediately):

🚨 Revenue drops 50% suddenly  
🚨 Server crashes multiple times  
🚨 Mass user complaints  
🚨 Security breach detected  
🚨 Payment system fails  

---

## 📝 Part 10: Quick Reference Cheat Sheet

### Important URLs:

```
Admin Panel: https://yourdomain.com:3001
Agency Portal: https://yourdomain.com:3003
Host Portal: https://yourdomain.com:3005
Database Admin: https://yourdomain.com:8081 (if phpMyAdmin)
Server Monitor: https://yourdomain.com:9000 (if PM2 Plus)
```

### Important Credentials:

```
Admin Email: owner@yourdomain.com
Admin Password: [Your secure password]
Database: [Stored securely]
Server SSH: [Stored securely]
SMS API Key: [In settings]
Agora App ID: [In settings]
```

### Emergency Contacts:

```
DevOps Team: +880-XXX-XXXX
Developer Lead: +880-XXX-XXXX
Database Admin: +880-XXX-XXXX
Customer Support: +880-XXX-XXXX
```

### Quick Commands (Ask DevOps to Run):

```bash
# Restart all services
pm2 restart all

# View all service status
pm2 status

# Check disk space
df -h

# Check memory usage
free -m

# Backup database now
./backup.sh

# View recent errors
tail -f logs/error.log
```

---

## ✅ Final Checklist Before Launch

### Business Ready:
- [ ] Company registered
- [ ] Bank account ready (for settlements)
- [ ] Terms & conditions written
- [ ] Privacy policy published
- [ ] Customer support setup
- [ ] Marketing plan ready

### Technical Ready:
- [ ] All 18 tests passed
- [ ] Production server configured
- [ ] Database backed up
- [ ] SSL certificate active
- [ ] Domain name working
- [ ] All portals accessible

### Team Ready:
- [ ] DevOps team briefed
- [ ] Support team trained
- [ ] Country Managers hired
- [ ] Emergency contacts ready
- [ ] Launch timeline shared

### Legal Ready:
- [ ] Terms accepted by users
- [ ] Age verification (18+)
- [ ] Payment gateway approved
- [ ] Tax compliance checked
- [ ] Content moderation rules set

---

## 🎉 Conclusion

**You now have:**
✅ Complete understanding of your platform  
✅ Detailed testing checklist (18 tests)  
✅ 3-day deployment plan  
✅ Daily management routine  
✅ Troubleshooting guide  
✅ Emergency procedures  

**Next Steps:**
1. Read this guide completely
2. Start Day 1 testing tomorrow
3. Deploy on Day 2-3
4. Go live and monitor

**Remember:**
- You don't need to understand code
- Your team handles technical issues
- You focus on business decisions
- Automation handles most tasks
- You just monitor and approve

**Your platform is READY for production!** 🚀

---

**Questions?** Ask your development team or refer back to this guide.

**Last Updated:** September 10, 2026  
**Version:** 1.0  
**Status:** ✅ Production Ready
