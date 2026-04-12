# Audio Room Music Feature Implementation

## Overview
এই feature-এ Audio Room-এ music player functionality যোগ করা হয়েছে যেখানে শুধুমাত্র Room Creator music add/remove করতে পারবে।

## Files Created/Modified

### 1. Layout Files
- ✅ `activity_watch_audio_live.xml` - Music button যোগ করা হয়েছে
- ✅ `dialog_music_player.xml` - Music player dialog layout
- ✅ `item_music.xml` - Music list item layout

### 2. Drawable Resources
- ✅ `ic_music.xml` - Music icon
- ✅ `ic_add.xml` - Add button icon
- ✅ `ic_remove.xml` - Remove button icon

### 3. Java Classes
- ✅ `MusicModel.java` - Music data model
- ✅ `MusicAdapter.java` - RecyclerView adapter for music list

## Implementation Steps

### Step 1: Check if User is Room Creator
```java
// In WatchAudioLiveActivity.java onCreate() method
boolean isRoomCreator = host.getLiveUserId().equals(sessionManager.getUser().getId());
if (isRoomCreator) {
    binding.btnMusic.setVisibility(View.VISIBLE);
} else {
    binding.btnMusic.setVisibility(View.GONE);
}
```

### Step 2: Add Music Button Click Listener
```java
// In initLister() method
binding.btnMusic.setOnClickListener(v -> {
    showMusicPlayerDialog();
});
```

### Step 3: Create Music Player Dialog
```java
private void showMusicPlayerDialog() {
    Dialog dialog = new Dialog(this);
    dialog.setContentView(R.layout.dialog_music_player);
    dialog.getWindow().setLayout(ViewGroup.LayoutParams.MATCH_PARENT, 
                                  ViewGroup.LayoutParams.WRAP_CONTENT);
    dialog.getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
    
    RecyclerView rvMusicList = dialog.findViewById(R.id.rvMusicList);
    SearchView searchView = dialog.findViewById(R.id.searchView);
    TextView btnAddMusic = dialog.findViewById(R.id.btnAddMusic);
    
    // Setup adapter
    MusicAdapter adapter = new MusicAdapter((music, position) -> {
        // Toggle add/remove
        music.setAdded(!music.isAdded());
        adapter.notifyItemChanged(position);
        
        // Emit socket event to add/remove music
        emitMusicUpdate(music);
    });
    
    rvMusicList.setAdapter(adapter);
    
    // Load device music files
    loadDeviceMusic(adapter);
    
    // Search functionality
    searchView.setOnQueryTextListener(new SearchView.OnQueryTextListener() {
        @Override
        public boolean onQueryTextSubmit(String query) {
            return false;
        }
        
        @Override
        public boolean onQueryTextChange(String newText) {
            adapter.filter(newText);
            return true;
        }
    });
    
    // Add music from device
    btnAddMusic.setOnClickListener(v -> {
        // Open file picker to select audio file
        openAudioFilePicker();
    });
    
    dialog.show();
}
```

### Step 4: Load Device Music Files
```java
private void loadDeviceMusic(MusicAdapter adapter) {
    // Check permission
    if (ContextCompat.checkSelfPermission(this, 
            Manifest.permission.READ_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
        ActivityCompat.requestPermissions(this, 
            new String[]{Manifest.permission.READ_EXTERNAL_STORAGE}, 
            REQUEST_CODE_READ_STORAGE);
        return;
    }
    
    List<MusicModel> musicList = new ArrayList<>();
    
    Uri uri = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI;
    String[] projection = {
        MediaStore.Audio.Media._ID,
        MediaStore.Audio.Media.DISPLAY_NAME,
        MediaStore.Audio.Media.DATA,
        MediaStore.Audio.Media.DURATION
    };
    
    Cursor cursor = getContentResolver().query(uri, projection, null, null, null);
    
    if (cursor != null) {
        while (cursor.moveToNext()) {
            String id = cursor.getString(0);
            String name = cursor.getString(1);
            String path = cursor.getString(2);
            long durationMs = cursor.getLong(3);
            
            // Convert duration to mm:ss format
            String duration = String.format("%d:%02d", 
                TimeUnit.MILLISECONDS.toMinutes(durationMs),
                TimeUnit.MILLISECONDS.toSeconds(durationMs) % 60);
            
            musicList.add(new MusicModel(id, name, path, duration));
        }
        cursor.close();
    }
    
    adapter.setMusicList(musicList);
}
```

### Step 5: Socket Events for Music Sync
```java
// Emit when music is added/removed
private void emitMusicUpdate(MusicModel music) {
    try {
        JSONObject jsonObject = new JSONObject();
        jsonObject.put("liveStreamingId", host.getLiveStreamingId());
        jsonObject.put("musicId", music.getId());
        jsonObject.put("musicName", music.getName());
        jsonObject.put("musicPath", music.getPath());
        jsonObject.put("action", music.isAdded() ? "add" : "remove");
        
        MySocketManager.getInstance().getSocket().emit("roomMusicUpdate", jsonObject);
    } catch (JSONException e) {
        e.printStackTrace();
    }
}

// Listen for music updates from other users
socket.on("roomMusicUpdate", args -> {
    runOnUiThread(() -> {
        try {
            JSONObject data = (JSONObject) args[0];
            String action = data.getString("action");
            String musicName = data.getString("musicName");
            
            if (action.equals("add")) {
                // Play music or add to playlist
                Toast.makeText(this, "Music added: " + musicName, Toast.LENGTH_SHORT).show();
            } else {
                // Stop music or remove from playlist
                Toast.makeText(this, "Music removed: " + musicName, Toast.LENGTH_SHORT).show();
            }
        } catch (JSONException e) {
            e.printStackTrace();
        }
    });
});
```

## Permissions Required
Add to AndroidManifest.xml:
```xml
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.READ_MEDIA_AUDIO" />
```

## Backend API (Optional)
যদি music list server-এ save করতে চান:

### Save Room Music
```
POST /liveUser/addMusic
{
    "liveStreamingId": "string",
    "musicId": "string",
    "musicName": "string",
    "musicPath": "string"
}
```

### Get Room Music List
```
GET /liveUser/getMusicList?liveStreamingId=xxx
```

### Remove Music
```
DELETE /liveUser/removeMusic
{
    "liveStreamingId": "string",
    "musicId": "string"
}
```

## Testing Checklist
- [ ] Music button শুধু room creator দেখতে পারছে
- [ ] Music button click করলে dialog খুলছে
- [ ] Device থেকে audio files load হচ্ছে
- [ ] Search functionality কাজ করছে
- [ ] Add button click করলে music add হচ্ছে
- [ ] Remove button click করলে music remove হচ্ছে
- [ ] Socket event emit হচ্ছে
- [ ] অন্য users music update receive করছে

## Next Steps
1. WatchAudioLiveActivity.java-এ complete code implement করুন
2. Permission handling যোগ করুন
3. Music player functionality যোগ করুন (play/pause/stop)
4. Backend API implement করুন (optional)
5. Testing করুন

## Notes
- Music files শুধু local device থেকে load হবে
- Room creator ছাড়া অন্য কেউ music add/remove করতে পারবে না
- Music playback সবাই শুনতে পারবে
- Socket events দিয়ে real-time sync হবে
