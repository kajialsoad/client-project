# Profile Image Frame Standardization

## Problem
Profile images with decorative frames (badges/goals) were displaying at inconsistent sizes across different pages in the app:
- Audio room host seat: 20px padding (perfect size)
- Profile bottom sheet: 30px padding
- Profile page: 40px padding
- Feed/Reels: 16px padding
- Comments: 3px padding

This created a jarring user experience where the same profile image appeared different sizes on different screens.

## Solution
Standardized all profile image frames to use **20px padding** (matching the audio room host seat size) across the entire application.

### Changes Made

#### 1. UserProfileImageView.java
- Added `STANDARD_FRAME_PADDING = 20` constant
- Created new `setUserImage(String, String)` method that uses standard padding
- Deprecated the old `setUserImage(String, String, int)` method with custom padding
- All new code should use the 2-parameter version for consistency

#### 2. Updated Key Pages
The following files were updated to use standard frame padding:

**Profile & User Display:**
- `UserProfileBottomSheet.java` - Profile popup in live streams
- `ProfileActivity.java` - Main profile page
- `BottomSheetViewersUserProfile.java` - Viewer profile in audio rooms
- `PopupBuilder.java` - Profile popups
- `VipPlanActivity.java` - VIP plan page

**Live Streaming:**
- `WatchAudioLiveActivity.java` - Audio room host display (3 locations)

**Feed & Content:**
- `FeedAdapter.java` - Home feed posts
- `ReelsAdapter.java` - Short video reels

### Benefits
1. **Consistent UX** - Profile images look the same size everywhere
2. **Professional appearance** - No jarring size changes between pages
3. **Easier maintenance** - Single constant controls all frame sizes
4. **Future-proof** - New code automatically uses standard size

### Testing Checklist
- [ ] Audio room host seat (should remain unchanged)
- [ ] Profile popup from live stream
- [ ] My profile page
- [ ] Guest profile page
- [ ] Home feed posts
- [ ] Reels/shorts
- [ ] Profile popup from audio room
- [ ] VIP plan page

### Migration Guide
For any remaining code using the old 3-parameter method:

**Before:**
```java
imageView.setUserImage(profileUrl, frameUrl, 16);
```

**After:**
```java
imageView.setUserImage(profileUrl, frameUrl); // Uses standard 20px padding
```

## Technical Details
The frame padding controls the space between the circular profile image and the decorative frame overlay. A value of 20px provides the optimal balance between:
- Frame visibility
- Profile image clarity
- Consistent sizing across different screen densities

---
**Date:** May 9, 2026
**Status:** ✅ Implemented
