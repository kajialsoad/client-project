# LupLive - Complete Project Analysis

## তারিখ: ৭ এপ্রিল, ২০২৬

---

## 📱 Project Overview

**LupLive** হলো একটি সম্পূর্ণ **Live Streaming + Social Media + Gaming Platform** যেখানে আছে:

- 🎥 Live Video Streaming (Agora SDK)
- 🎙️ Audio Room (Multi-seat audio chat)
- 🎮 Mini Games (Teen Patti, Roulette, Ferry Wheel)
- 📱 Social Feed (Posts, Reels, Stories)
- 💬 Chat & Messaging
- 🎁 Virtual Gifts & Diamonds
- 👥 Random Video Call Matching
- 🏆 Leaderboards & Levels
- 💰 Monetization (Host earnings, Agency system)

---

## 🏗️ Project Structure

```
LupLive/
├── admin/              # Admin Panel (React + Node.js)
├── agency/             # Agency Dashboard
├── host/               # Host Dashboard
├── ferrywheel/         # Ferry Wheel Game
├── roulettecasino/     # Roulette Casino Game
├── teenpatti/          # Teen Patti Card Game
└── LupLiveas/          # Android Mobile App
```

---

## 1️⃣ Admin Panel (Main Backend + Frontend)

### Location: `admin/`

### Backend: `admin/backend/`
**Tech Stack:**
- Node.js + Express.js
- MongoDB (Mongoose)
- Socket.IO (Real-time communication)
- Firebase Admin SDK (Push notifications)
- JWT Authentication
- Multer (File uploads)

**Port:** 5000

**Key Features:**
- User management (Users, Hosts, Agencies)
- Content moderation (Posts, Videos, Comments)
- Live streaming management
- Gift & Diamond management
- Payment & Recharge management
- Analytics & Reports
- Settings & Configuration
- Audit logging (RBAC)

**Main Modules (36 total):**
1. **Users** - User accounts management
2. **Hosts** - Live streaming hosts
3. **Agency** - Agency management system
4. **Gifts** - Virtual gifts catalog
5. **Gift Categories** - Gift organization
6. **Levels** - User level system
7. **Badges** - Achievement badges
8. **Avatar Frames** - Profile decorations
9. **VIP Plans** - Premium subscriptions
10. **Coin Plans** - Diamond purchase packages
11. **Banners** - App banners/ads
12. **Posts** - Social media posts
13. **Videos/Reels** - Short video content
14. **Comments** - Post/video comments
15. **Reactions** - Likes, hearts, etc.
16. **Followers** - Follow system
17. **Favorites** - Saved content
18. **Hashtags** - Content tagging
19. **Chat** - Direct messaging
20. **Chat Topics** - Chat categories
21. **Notifications** - Push notifications
22. **Live Streaming History** - Stream records
23. **Live Users** - Active streamers
24. **PK Gift History** - PK battle gifts
25. **Complains** - User reports
26. **Block** - Blocked users
27. **Redeem** - Cash withdrawal
28. **Host Settlement** - Host payments
29. **Agency Settlement** - Agency commissions
30. **Coin Seller** - Offline recharge agents
31. **Payment Methods** - Payment gateways
32. **Currency** - Multi-currency support
33. **Location** - Country/region data
34. **Settings** - App configuration
35. **Staff** - Admin staff management
36. **Access Roles** - RBAC permissions

**Database Models:**
- User, Host, Agency
- Gift, GiftCategory, Level, Badge
- Post, Video, Comment, Reaction
- Chat, ChatTopic, Notification
- LiveStreamingHistory, LiveUser
- Purchase, Redeem, Wallet
- Setting, Admin, Staff, AccessRole
- And many more...

### Frontend: `admin/frontend/`
**Tech Stack:**
- React.js
- Redux (State management)
- Material-UI
- Axios (API calls)
- Socket.IO Client

**Features:**
- Dashboard with analytics
- User management interface
- Content moderation tools
- Financial reports
- Settings configuration
- Audit history viewer
- Real-time notifications

**URL:** https://admin.luplive.com

---

## 2️⃣ Agency Dashboard

### Location: `agency/`

**Purpose:** Agency partners can manage their hosts and view earnings

**Backend Port:** 5004

**Features:**
- View assigned hosts
- Track host earnings
- Commission reports
- Settlement history

**URL:** https://agency.luplive.com (needs configuration)

---

## 3️⃣ Host Dashboard

### Location: `host/`

**Purpose:** Hosts can view their earnings and statistics

**Backend Port:** 5005

**Features:**
- Earnings overview
- Live streaming history
- Gift received history
- Withdrawal requests
- Performance analytics

**URL:** https://host.luplive.com (needs configuration)

---

## 4️⃣ Ferry Wheel Game

### Location: `ferrywheel/`

**Type:** Spin-the-wheel gambling game

**Backend Port:** 5003

**Tech Stack:**
- Node.js + Express
- Socket.IO (Real-time game)
- MongoDB

**How it works:**
1. User bets diamonds on wheel segments
2. Wheel spins
3. Winner gets 2.8x multiplier
4. Real-time updates via Socket.IO

**Game Models:**
- `ferryWheelGameHistory` - Game rounds
- `ferryWheelLastHistory` - Recent results
- `ferryroundCounter` - Round counter
- `gameAdminCoin` - House balance

**URL:** https://ferrywheel.luplive.com (needs configuration)

---

## 5️⃣ Roulette Casino Game

### Location: `roulettecasino/`

**Type:** Roulette betting game

**Backend Port:** 5002

**Tech Stack:**
- Node.js + Express
- Socket.IO
- MongoDB

**How it works:**
1. Users place bets on roulette numbers/colors
2. Ball spins
3. Winners get payouts based on bet type
4. Real-time game updates

**Game Models:**
- `rouletteGameHistory` - Game rounds
- `rouletteLastHistory` - Recent results
- `gameAdminCoin` - House balance

**URL:** https://roulettecasino.luplive.com (needs configuration)

---

## 6️⃣ Teen Patti Card Game

### Location: `teenpatti/`

**Type:** Indian poker card game (3-card poker)

**Backend Port:** 5001

**Tech Stack:**
- Node.js + Express
- Socket.IO
- MongoDB

**How it works:**
1. Three card hands dealt (Frame 1, 2, 3)
2. Users bet on which hand will win
3. Cards revealed
4. Lowest value hand wins
5. Winners get 2.8x payout

**Card Combinations (lowest to highest):**
- High Card
- Pair
- Color (Flush)
- Sequence (Straight)
- Pure Sequence (Straight Flush)
- Trio (Three of a kind)

**Game Models:**
- `GameHistorySchema` - Game rounds
- `cardSchema` - Card data
- `winnerBitSchema` - Winning bets
- `gameAdminCoinSchema` - House balance

**URL:** https://teenpatti.luplive.com (needs configuration)

---

## 7️⃣ Android Mobile App

### Location: `LupLiveas/`

**Package:** `com.live.luplive`

**Tech Stack:**
- **Language:** Java + Kotlin
- **Min SDK:** 24 (Android 7.0)
- **Target SDK:** 35 (Android 15)
- **Build Tool:** Gradle 8.13

**Major Libraries:**

#### Live Streaming & Communication:
- **Agora RTC SDK 4.3.2** - Video/Audio streaming
- **Socket.IO 2.0.1** - Real-time communication
- **ExoPlayer 2.15.0** - Video playback

#### UI & Media:
- **Glide 5.0.0** - Image loading
- **Lottie 6.6.6** - Animations
- **CameraX 1.4.2** - Camera functionality
- **GPUImage 2.1.0** - Image filters
- **DeepAR 5.6.4** - AR face filters

#### Firebase:
- Firebase Messaging (Push notifications)
- Firebase Firestore (Real-time database)
- Firebase Crashlytics (Crash reporting)
- Firebase Analytics

#### Payments:
- Google Play Billing 7.1.1
- Stripe Android SDK 20.48.4
- Google Ads 24.1.0

#### Other:
- Retrofit 2.11.0 (API calls)
- Room 2.6.1 (Local database)
- SVGA Player (Animated gifts)
- Fresco 3.6.0 (Image loading)

**Base URL:** `https://admin.luplive.com/`

**Key Features:**

### 🏠 Home Screen:
- Live streaming list
- Trending hosts
- Categories (Video, Audio, PK battles)
- Banner ads

### 📱 Bottom Navigation:
1. **Home** - Live streams
2. **Feed** - Social posts & reels
3. **Live** - Start streaming
4. **Message** - Chat inbox
5. **Random Call** - Video call matching

### 🎥 Live Streaming:
- **Video Live** - Single host streaming
- **Audio Room** - Multi-seat audio chat (8/12/16 seats)
- **PK Battle** - Two hosts compete for gifts
- **Co-host** - Multiple video hosts
- Real-time chat & gifts
- Beauty filters & AR effects
- Background music

### 🎮 Mini Games (In-app):
- Teen Patti
- Roulette Casino
- Ferry Wheel
- Accessed via WebView

### 📸 Social Features:
- **Posts** - Image/text posts
- **Reels** - Short videos (TikTok-style)
- **Stories** - 24-hour content
- Comments, likes, shares
- Hashtags & mentions

### 💬 Messaging:
- Direct chat
- Image/GIF sharing
- Stickers & emojis
- Gift sending in chat

### 🎁 Virtual Economy:
- **Diamonds** - Premium currency
- **Coins** - Earned currency
- Purchase packages
- Send gifts to hosts
- Receive gifts as host
- Withdraw earnings

### 👤 Profile:
- User level & badges
- Avatar frames
- VIP status
- Followers/Following
- Post grid
- Earnings (for hosts)

### 🏆 Leaderboards:
- Top users (gift senders)
- Top hosts (gift receivers)
- Top agencies
- Daily/Weekly/Monthly

### ⚙️ Settings:
- Edit profile
- Privacy settings
- Blocked users
- Language selection
- Notifications
- About & Support
- Logout

---

## 🔄 System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Android Mobile App                       │
│                  (com.live.luplive)                          │
│                                                              │
│  Features: Live Stream, Social Feed, Games, Chat, Gifts     │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   │ HTTPS/WSS
                   │
┌──────────────────▼──────────────────────────────────────────┐
│                   Nginx Reverse Proxy                        │
│                   (72.61.242.35)                             │
│                                                              │
│  - admin.luplive.com → Port 5000                            │
│  - teenpatti.luplive.com → Port 5001                        │
│  - roulettecasino.luplive.com → Port 5002                   │
│  - ferrywheel.luplive.com → Port 5003                       │
│  - agency.luplive.com → Port 5004                           │
│  - host.luplive.com → Port 5005                             │
└──────────────────┬──────────────────────────────────────────┘
                   │
        ┌──────────┴──────────┐
        │                     │
┌───────▼────────┐   ┌────────▼────────┐
│   PM2 Process  │   │    MongoDB      │
│   Manager      │   │   Port 27017    │
│                │   │                 │
│ - admin-backend│   │ Database:       │
│ - teenpatti    │   │   luplive       │
│ - roulette     │   │                 │
│ - ferrywheel   │   │ Collections:    │
│ - agency       │   │ - users         │
│ - host         │   │ - hosts         │
└────────────────┘   │ - gifts         │
                     │ - posts         │
                     │ - livestreams   │
                     │ - games         │
                     │ - etc...        │
                     └─────────────────┘
```

---

## 🔐 Authentication Flow

```
1. User opens app
   ↓
2. Login options:
   - Phone number (OTP)
   - Google Sign-in
   - Guest mode
   ↓
3. Backend validates & creates JWT token
   ↓
4. Token stored in app
   ↓
5. All API calls include JWT in header
   ↓
6. Backend middleware verifies token
```

---

## 💰 Monetization System

### For Users:
1. **Purchase Diamonds:**
   - Google Play In-app purchase
   - Stripe payment
   - Offline recharge (Coin sellers)

2. **Spend Diamonds:**
   - Send gifts to hosts
   - Play mini games
   - Buy VIP membership
   - Unlock premium features

### For Hosts:
1. **Earn Diamonds:**
   - Receive gifts during live streams
   - PK battle winnings
   - Audio room gifts

2. **Convert to Money:**
   - Redeem diamonds for cash
   - Minimum threshold required
   - Payment via bank transfer/PayPal

### For Agencies:
1. **Commission System:**
   - Get % of host earnings
   - Manage multiple hosts
   - Monthly settlements

### Platform Revenue:
- Commission on diamond purchases (30-40%)
- Commission on host withdrawals (10-20%)
- VIP subscriptions
- Advertising
- Game house edge

---

## 🎮 Game Integration

### How Games Work in App:

1. **User clicks game icon** in live stream or menu
2. **WebView opens** with game URL + user ID
   ```
   https://teenpatti.luplive.com/?id=USER_ID
   ```
3. **Game backend:**
   - Fetches user data from admin backend
   - Connects via Socket.IO
   - Deducts diamonds for bets
   - Credits winnings

4. **Real-time updates:**
   - Socket.IO syncs game state
   - User balance updates instantly
   - Game history saved

---

## 🔌 API Endpoints

### Admin Backend (Port 5000):

#### Authentication:
- `POST /login` - Admin login
- `POST /admin/login` - Admin panel login
- `POST /staff/login` - Staff login

#### Users:
- `GET /user` - Get all users
- `GET /user/:id` - Get user by ID
- `POST /user` - Create user
- `PUT /user/:id` - Update user
- `DELETE /user/:id` - Delete user
- `PUT /user/block/:id` - Block user

#### Hosts:
- `GET /host` - Get all hosts
- `POST /hostRequest` - Host application
- `PUT /hostRequest/:id` - Approve/reject

#### Gifts:
- `GET /gift` - Get all gifts
- `POST /gift` - Create gift
- `PUT /gift/:id` - Update gift
- `DELETE /gift/:id` - Delete gift

#### Live Streaming:
- `GET /liveStreamingHistory` - Get streams
- `GET /liveUser` - Get active streams
- `POST /liveUser` - Start stream
- `DELETE /liveUser/:id` - End stream

#### Settings:
- `GET /setting` - Get app settings
- `PUT /setting` - Update settings

#### And 100+ more endpoints...

---

## 📊 Database Schema

### Key Collections:

#### users
```javascript
{
  _id: ObjectId,
  Username: String,
  Email: String,
  PhoneNumber: String,
  ProfileUrl: String,
  Gender: String,
  Country: String,
  Bio: String,
  diamond: Number,        // Premium currency
  rCoin: Number,          // Earned currency
  level: Number,
  isHost: Boolean,
  isVIP: Boolean,
  followers: Number,
  following: Number,
  isBlock: Boolean,
  createdAt: Date
}
```

#### gifts
```javascript
{
  _id: ObjectId,
  name: String,
  image: String,
  coin: Number,           // Cost in diamonds
  category: ObjectId,     // Reference to giftCategory
  platFormType: Number,   // 0=Image, 1=SVGA animation
  isActive: Boolean
}
```

#### liveStreamingHistory
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  startTime: Date,
  endTime: Date,
  duration: Number,       // In seconds
  viewers: Number,
  gifts: Number,          // Total gifts received
  diamond: Number,        // Total diamonds earned
  type: String,           // "video", "audio", "pk"
}
```

#### posts
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  caption: String,
  images: [String],
  hashtags: [String],
  location: String,
  likes: Number,
  comments: Number,
  shares: Number,
  isVideo: Boolean,
  videoUrl: String,
  createdAt: Date
}
```

---

## 🚀 Deployment Status

### ✅ Currently Deployed:
- Admin Backend (Port 5000) - https://admin.luplive.com
- All game backends running (PM2)
- MongoDB configured
- Nginx configured with SSL

### ❌ Needs Configuration:
- Teen Patti domain (teenpatti.luplive.com)
- Roulette domain (roulettecasino.luplive.com)
- Ferry Wheel domain (ferrywheel.luplive.com)
- Agency domain (agency.luplive.com)
- Host domain (host.luplive.com)

### 🔧 Current Issues:
1. **Mobile app loading stuck** - Teen Patti domain not configured
2. **MongoDB password exposed** - Security risk
3. **MongoDB port open** - Security risk
4. **Game domains not accessible** - DNS not configured

---

## 🛠️ Technology Stack Summary

### Backend:
- **Runtime:** Node.js 18.20.2
- **Framework:** Express.js
- **Database:** MongoDB 6.x
- **Real-time:** Socket.IO
- **Authentication:** JWT
- **File Upload:** Multer
- **Push Notifications:** Firebase Admin SDK
- **Process Manager:** PM2
- **Web Server:** Nginx

### Frontend (Admin):
- **Framework:** React.js
- **State Management:** Redux
- **UI Library:** Material-UI
- **HTTP Client:** Axios
- **Build Tool:** Webpack

### Mobile (Android):
- **Languages:** Java + Kotlin
- **Build System:** Gradle
- **Min SDK:** 24 (Android 7.0)
- **Target SDK:** 35 (Android 15)
- **Live Streaming:** Agora RTC SDK
- **Real-time:** Socket.IO
- **Image Loading:** Glide, Fresco
- **Video:** ExoPlayer
- **AR Filters:** DeepAR
- **Payments:** Google Play Billing, Stripe

### Infrastructure:
- **VPS:** Hostinger (72.61.242.35)
- **OS:** Ubuntu
- **SSL:** Let's Encrypt (Certbot)
- **Firewall:** UFW
- **DNS:** Hostinger DNS

---

## 📈 Scalability Considerations

### Current Setup (Single Server):
- All backends on one VPS
- Single MongoDB instance
- No load balancing
- No CDN

### Recommended for Production:
1. **Separate servers:**
   - Admin backend server
   - Game servers cluster
   - Database server (MongoDB replica set)
   - Media server (for uploads)

2. **CDN:**
   - Cloudflare for static assets
   - Video streaming CDN

3. **Load Balancing:**
   - Nginx load balancer
   - Multiple backend instances

4. **Caching:**
   - Redis for sessions
   - Redis for real-time data

5. **Monitoring:**
   - PM2 monitoring
   - MongoDB monitoring
   - Error tracking (Sentry)

---

## 🔒 Security Recommendations

### Critical (Do Now):
1. ✅ Change MongoDB password
2. ✅ Restrict MongoDB port
3. ✅ Change JWT secret
4. ✅ Enable HTTPS for all domains

### Important:
1. Rate limiting on APIs
2. Input validation & sanitization
3. SQL injection prevention
4. XSS protection
5. CSRF tokens
6. Secure file uploads
7. API key rotation

### Best Practices:
1. Regular backups
2. Security audits
3. Dependency updates
4. Log monitoring
5. Intrusion detection

---

## 📝 Next Steps

### To Fix App Loading Issue:
1. Configure DNS for teenpatti.luplive.com
2. Setup Nginx for Teen Patti
3. Get SSL certificate
4. Test mobile app

### To Complete Deployment:
1. Configure all game domains
2. Setup agency & host dashboards
3. Test all features end-to-end
4. Performance optimization
5. Security hardening

### For Production:
1. Setup monitoring
2. Configure backups
3. Load testing
4. Documentation
5. Training for admins

---

## 📞 Support & Maintenance

### Regular Tasks:
- Monitor PM2 processes
- Check MongoDB disk space
- Review error logs
- Update dependencies
- Backup database

### Emergency Contacts:
- VPS: Hostinger support
- Domain: DNS provider
- SSL: Let's Encrypt

---

## 📚 Documentation Files

- `DEPLOYMENT-GUIDE.md` - Deployment instructions
- `DEPLOYMENT-ISSUES-SOLUTIONS.md` - Common issues & fixes
- `SECURITY-RECOMMENDATIONS.md` - Security guidelines
- `SECURITY-BANGLA.md` - Security guide (Bengali)
- `FIX-APP-LOADING.md` - App loading issue fix
- `LOCAL-DEVELOPMENT.md` - Local setup guide

---

**Last Updated:** April 7, 2026
**Version:** 4.0
**Status:** Production (Partial)

