# Audio Room Host Seat Click Behavior Changes

## Summary
Updated the audio room seat click behavior for hosts to prevent them from seeing the "Sit here" option when clicking on empty seats, while still allowing them to manage seats (give mic, lock, mute) and remove users from occupied seats.

## Changes Made

### 1. HostLiveAudioActivity.java
**File**: `LupLiveas/app/src/main/java/com/live/luplive/live/activity/HostLiveAudioActivity.java`

**Modified Method**: `doWork(PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, int i)`

**Changes**:
- Added comments to clarify the logic flow
- When host clicks on an **empty seat**, the `BottomSheetHostMic` is now called with `isHost=true` parameter
- This prevents the "Sit here" option from being displayed to the host
- Host can still:
  - Give mic to viewers
  - Lock/unlock the seat
  - Mute/unmute the seat (when occupied)

**Behavior**:
- **Host clicks their own seat**: Shows "Remove" popup to leave the seat
- **Host clicks occupied seat**: Shows user profile with "Remove" option
- **Host clicks empty seat**: Shows options (Give Mic, Lock, Mute) but NOT "Sit here"

### 2. BottomSheetHostMic.java
**File**: `LupLiveas/app/src/main/java/com/live/luplive/live/bottomsheet/BottomSheetHostMic.java`

**Changes**:
- Added new constructor parameter: `boolean isHost`
- Added overloaded constructor for backward compatibility (defaults to `isHost=false`)
- When `isHost=true`, the "Sit here" (takeMic) option is hidden using `setVisibility(View.GONE)`

**New Constructor Signature**:
```java
public BottomSheetHostMic(Context context, 
                         PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, 
                         boolean isHost, 
                         OnClickListener onClickListener)
```

**Backward Compatible Constructor**:
```java
public BottomSheetHostMic(Context context, 
                         PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, 
                         OnClickListener onClickListener)
```

## User Experience

### Before Changes:
- Host clicks empty seat → Sees "Sit here", "Give the mic", "Lock", "Mute", "Cancel"
- This was confusing as hosts shouldn't need to "sit" on empty seats

### After Changes:
- Host clicks empty seat → Sees only "Give the mic", "Lock", "Mute", "Cancel"
- Host clicks occupied seat → Can remove the user
- Host clicks their own seat → Can remove themselves (change seat)

## Testing Recommendations

1. **Test as Host**:
   - Click on empty seats → Verify "Sit here" option is NOT shown
   - Click on occupied seats → Verify "Remove" option works
   - Click on your own seat → Verify you can remove yourself
   - Test "Give mic", "Lock", and "Mute" options on empty seats

2. **Test as Viewer**:
   - Click on empty seats → Should directly sit (no change in viewer behavior)
   - Click on occupied seats → Should show "seat reserved" message

3. **Test Seat Management**:
   - Host gives mic to viewer → Verify viewer appears on seat
   - Host locks seat → Verify viewers cannot sit
   - Host removes user from seat → Verify user appears floating (as per requirement)

## Related Files
- `LupLiveas/app/src/main/java/com/live/luplive/live/activity/HostLiveAudioActivity.java`
- `LupLiveas/app/src/main/java/com/live/luplive/live/bottomsheet/BottomSheetHostMic.java`
- `LupLiveas/app/src/main/res/layout/bottom_sheet_host_mic.xml`

## Notes
- Viewer behavior remains unchanged
- The "Sit here" option visibility is controlled by the `isHost` parameter
- Backward compatibility is maintained through constructor overloading
