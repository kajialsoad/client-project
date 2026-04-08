# Complete Nginx Configuration Fix

## Problem Identified

Mobile app uses base URL: `https://admin.luplive.com/`
App calls APIs WITHOUT `/api/` prefix:
- `/user/loginSignup` ✅ (working)
- `/setting` ✅ (working)
- `/banner` ❌ (not working)
- `/live/*` ❌ (not working)
- All other endpoints ❌ (not working)

## Solution

Create a comprehensive Nginx configuration that routes ALL backend API endpoints properly while keeping the admin frontend accessible.

## Implementation

The configuration will:
1. Route specific backend endpoints to port 5000
2. Keep `/api/*` for backward compatibility
3. Serve frontend for admin panel routes
4. Put `location /` at the very end as catch-all

## Routes Priority (top to bottom):

1. `/socket.io/` → Backend (WebSocket)
2. `/api/*` → Backend (with prefix removal)
3. `/setting` → Backend (public)
4. `/user/*` → Backend (public for loginSignup)
5. `/banner/*` → Backend
6. `/live/*` → Backend
7. `/gift/*` → Backend
8. `/post/*` → Backend
9. `/video/*` → Backend
10. `/comment/*` → Backend
11. `/follower/*` → Backend
12. `/favorite/*` → Backend
13. `/block/*` → Backend
14. `/chat/*` → Backend
15. `/complain/*` → Backend
16. `/notification/*` → Backend
17. `/redeem/*` → Backend
18. `/purchase/*` → Backend
19. `/wallet/*` → Backend
20. `/coinPlan/*` → Backend
21. `/vipPlan/*` → Backend
22. `/level/*` → Backend
23. `/badge/*` → Backend
24. `/sticker/*` → Backend
25. `/song/*` → Backend
26. `/theme/*` → Backend
27. `/advertisement/*` → Backend
28. `/report/*` → Backend
29. `/host/*` → Backend
30. `/agency/*` → Backend
31. `/validateLogin` → Backend
32. `/checkUserLiveOrNot` → Backend
33. `/getFakeLiveList` → Backend
34. `/` → Frontend (catch-all, MUST be last)

## Apply Commands

See `apply-complete-nginx-fix.sh`
