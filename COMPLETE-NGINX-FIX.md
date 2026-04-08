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
5. `/banner` → Backend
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
31. `/liveUser/*` → Backend
32. `/history/*` → Backend (wallet history)
33. `/currency/*` → Backend
34. `/dashboard/*` → Backend
35. `/chatTopic/*` → Backend
36. `/svga/*` → Backend
37. `/getStreamingSummary/*` → Backend
38. `/reaction/*` → Backend
39. `/giftCategory/*` → Backend
40. `/fakeComment/*` → Backend
41. `/location/*` → Backend
42. `/hashtag/*` → Backend
43. `/paymentMethod/*` → Backend
44. `/gameAdminCoin/*` → Backend
45. `/pkGiftHistory/*` → Backend
46. `/coinSeller/*` → Backend
47. `/coinSellerHistory/*` → Backend
48. `/hostRequest/*` → Backend
49. `/commission/*` → Backend
50. `/hostSettlement/*` → Backend
51. `/agencySettlement/*` → Backend
52. `/agencyRedeem/*` → Backend
53. `/accessRole/*` → Backend
54. `/staff/*` → Backend
55. `/auditHistory/*` → Backend
56. `/admin/*` → Backend
57. `/tag/*` → Backend
58. `/validateLogin` → Backend
59. `/checkUserLiveOrNot` → Backend
60. `/getFakeLiveList` → Backend
61. `/storage/*` → Static files
62. `/` → Frontend (catch-all, MUST be last)

## Apply Commands

See `apply-complete-nginx-fix.sh`
