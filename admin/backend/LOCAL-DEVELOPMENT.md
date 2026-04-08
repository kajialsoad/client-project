# Local Development Setup

## Prerequisites

1. **MongoDB** - Install locally
   - Windows: Download from https://www.mongodb.com/try/download/community
   - Mac: `brew install mongodb-community`
   - Linux: `sudo apt install mongodb`

2. **Node.js** - Version 18+ required

## Setup Steps

### 1. Install Dependencies
```bash
cd admin/backend
npm install
```

### 2. Create .env File
```bash
# Copy the example file
cp .env.example .env
```

### 3. Configure .env for Local Development
Edit `.env` file:
```env
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/luplive
PORT=5000
BASE_URL=http://localhost:5000/
```

### 4. Start Local MongoDB
```bash
# Windows (if installed as service)
net start MongoDB

# Mac/Linux
mongod

# Or if installed via brew (Mac)
brew services start mongodb-community
```

### 5. Start Backend Server
```bash
npm start
```

Server will start on: `http://localhost:5000`

## Frontend Setup

### 1. Install Dependencies
```bash
cd admin/frontend
npm install
```

### 2. Start Development Server
```bash
npm start
```

Frontend will open on: `http://localhost:3000`

## Important Notes

### Environment Detection
The frontend automatically detects the environment:
- **Local:** Uses `http://localhost:5000/`
- **Production:** Uses `https://admin.luplive.com/api/`

No manual configuration needed!

### MongoDB Connection
- **Local:** `mongodb://localhost:27017/luplive`
- **Production:** `mongodb://admin:dbadmin123@72.61.242.35:27017/luplive?authSource=admin`

### Firebase Configuration
If you get Firebase errors locally, you can:
1. Use production MongoDB (VPS connection string)
2. Or disable Firebase temporarily for local testing

## Troubleshooting

### MongoDB Connection Error
```
Failed to initialize settings: MongooseError: Operation `settings.findOne()` buffering timed out
```

**Solution:**
- Make sure MongoDB is running locally
- Check connection string in `.env`
- Or use production MongoDB connection

### Firebase Error
```
FirebaseAppError: Service account must be an object
```

**Solution:**
- This happens because local DB doesn't have settings with Firebase credentials
- Use production MongoDB connection string in `.env`
- Or import settings from production

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:5000 | xargs kill -9
```

## Quick Commands

```bash
# Start backend
cd admin/backend && npm start

# Start frontend
cd admin/frontend && npm start

# Start MongoDB (Windows)
net start MongoDB

# Start MongoDB (Mac)
brew services start mongodb-community

# Check MongoDB status
mongosh
```

## Production Deployment

For production deployment, see: `DEPLOYMENT-ISSUES-SOLUTIONS.md`

Quick deploy command:
```bash
bash /var/www/Lup/quick-deploy.sh
```
