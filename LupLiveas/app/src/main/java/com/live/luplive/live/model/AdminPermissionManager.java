package com.live.luplive.live.model;

import android.content.Context;
import android.content.SharedPreferences;
import android.util.Log;

import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;

import org.json.JSONArray;
import org.json.JSONObject;

import java.lang.reflect.Type;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.Map;
import java.util.Set;

/**
 * Centralized manager for Audio Room Admin Permissions.
 * 
 * Roles:
 *   Host  = Full Access (all permissions)
 *   Admin = Only permissions granted by Host
 *   Member = No admin access
 *
 * Permissions are stored per-room (liveStreamingId) and per-user (userId).
 * All permission checks go through this class.
 */
public class AdminPermissionManager {

    private static final String TAG = "AdminPermissionManager";
    private static final String PREFS_NAME = "admin_permissions";
    
    // ─── Permission Keys ───
    public static final String PERM_USER_MUTE = "user_mute_unmute";
    public static final String PERM_GIVE_MIC = "give_mic";
    public static final String PERM_LOCK_MIC = "lock_mic";
    public static final String PERM_SEAT_SHARE = "seat_share";
    public static final String PERM_SEAT_CONTROL = "seat_control";
    public static final String PERM_ROOM_MUTE = "room_mute_unmute";
    public static final String PERM_BLOCK_LIST = "block_list_access";
    public static final String PERM_CHANGE_BG = "change_background";
    public static final String PERM_ROOM_NAME = "room_name_change";
    public static final String PERM_ROOM_PHOTO = "room_photo_change";
    public static final String PERM_SEAT_MODE = "seat_mode_change";
    public static final String PERM_ROOM_CLOSE = "room_close";
    public static final String PERM_MUSIC = "music_control";
    public static final String PERM_USER_KICK = "user_kick_out";
    public static final String PERM_ROOM_SETTINGS = "room_settings_access";
    
    /** All available permission keys in display order */
    public static final String[] ALL_PERMISSIONS = {
            PERM_USER_MUTE,
            PERM_GIVE_MIC,
            PERM_LOCK_MIC,
            PERM_SEAT_SHARE,
            PERM_SEAT_CONTROL,
            PERM_ROOM_MUTE,
            PERM_BLOCK_LIST,
            PERM_CHANGE_BG,
            PERM_ROOM_NAME,
            PERM_ROOM_PHOTO,
            PERM_SEAT_MODE,
            PERM_ROOM_CLOSE,
            PERM_MUSIC,
            PERM_USER_KICK,
            PERM_ROOM_SETTINGS
    };

    /** Human-readable labels for each permission */
    public static String getPermissionLabel(String permKey) {
        switch (permKey) {
            case PERM_USER_MUTE:     return "User Mute / Unmute";
            case PERM_GIVE_MIC:      return "Give Mic";
            case PERM_LOCK_MIC:      return "Lock Mic";
            case PERM_SEAT_SHARE:    return "Seat Share";
            case PERM_SEAT_CONTROL:  return "Seat Control";
            case PERM_ROOM_MUTE:     return "Room Mute / Unmute";
            case PERM_BLOCK_LIST:    return "Block List Access";
            case PERM_CHANGE_BG:     return "Change Background";
            case PERM_ROOM_NAME:     return "Room Name Change";
            case PERM_ROOM_PHOTO:    return "Room Photo Change";
            case PERM_SEAT_MODE:     return "Seat Mode Change";
            case PERM_ROOM_CLOSE:    return "Delete Room";
            case PERM_MUSIC:         return "Music Control";
            case PERM_USER_KICK:     return "Kick Out User";
            case PERM_ROOM_SETTINGS: return "Other Room Settings";
            default:                 return permKey;
        }
    }

    // ─── In-memory store: roomId → { userId → Set<permissionKey> } ───
    private final Map<String, Map<String, Set<String>>> roomAdmins = new HashMap<>();
    private final SharedPreferences prefs;
    private final Gson gson = new Gson();

    // Listener for admin changes
    public interface OnAdminChangeListener {
        void onAdminAdded(String userId, Set<String> permissions);
        void onAdminRemoved(String userId);
        void onAdminPermissionsUpdated(String userId, Set<String> permissions);
    }

    private OnAdminChangeListener adminChangeListener;

    public void setOnAdminChangeListener(OnAdminChangeListener listener) {
        this.adminChangeListener = listener;
    }

    public AdminPermissionManager(Context context) {
        prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
    }

    // ─── Core Methods ───

    public static boolean idsMatch(String left, String right) {
        return left != null && right != null && !left.isEmpty() && !right.isEmpty()
                && left.equalsIgnoreCase(right);
    }

    public static JSONObject parseSocketJson(Object raw) {
        if (raw == null) {
            return null;
        }
        if (raw instanceof JSONObject) {
            return (JSONObject) raw;
        }
        try {
            return new JSONObject(String.valueOf(raw));
        } catch (Exception e) {
            Log.e(TAG, "parseSocketJson failed", e);
            return null;
        }
    }

    public static String extractJsonUserId(JSONObject object, String key) {
        if (object == null || key == null) {
            return "";
        }
        Object raw = object.opt(key);
        if (raw instanceof JSONObject) {
            JSONObject nested = (JSONObject) raw;
            String id = nested.optString("_id");
            if (id == null || id.isEmpty()) {
                id = nested.optString("userId");
            }
            if (id == null || id.isEmpty()) {
                id = nested.optString("$oid");
            }
            return id == null ? "" : id;
        }
        String asString = object.optString(key);
        return asString == null ? "" : asString;
    }

    public void applyFromRoomState(String roomId, JSONArray adminPermissionsArray) {
        if (roomId == null || roomId.isEmpty() || adminPermissionsArray == null) {
            return;
        }
        Set<String> activeAdminIds = new HashSet<>();
        for (int i = 0; i < adminPermissionsArray.length(); i++) {
            JSONObject adminObject = adminPermissionsArray.optJSONObject(i);
            if (adminObject == null) {
                continue;
            }
            String adminUserId = extractJsonUserId(adminObject, "userId");
            if (adminUserId.isEmpty()) {
                continue;
            }
            JSONArray permissionsArray = adminObject.optJSONArray("permissions");
            Set<String> permissions = new HashSet<>();
            if (permissionsArray != null) {
                for (int j = 0; j < permissionsArray.length(); j++) {
                    String permission = permissionsArray.optString(j);
                    if (permission != null && !permission.isEmpty()) {
                        permissions.add(permission);
                    }
                }
            }
            activeAdminIds.add(adminUserId);
            setAdmin(roomId, adminUserId, permissions);
        }
        for (String existingAdminId : getAdminUserIds(roomId)) {
            boolean stillActive = false;
            for (String activeAdminId : activeAdminIds) {
                if (idsMatch(existingAdminId, activeAdminId)) {
                    stillActive = true;
                    break;
                }
            }
            if (!stillActive) {
                removeAdmin(roomId, existingAdminId);
            }
        }
    }

    /**
     * Set a user as admin with specific permissions for a room.
     * If the user is already an admin, their permissions will be replaced.
     */
    public void setAdmin(String roomId, String userId, Set<String> permissions) {
        if (userId == null || userId.isEmpty()) {
            return;
        }
        Map<String, Set<String>> admins = getOrCreateRoomMap(roomId);
        boolean isNew = findUserPerms(admins, userId) == null;
        Iterator<String> iterator = admins.keySet().iterator();
        while (iterator.hasNext()) {
            String key = iterator.next();
            if (idsMatch(key, userId) && !key.equals(userId)) {
                iterator.remove();
            }
        }
        admins.put(userId, new HashSet<>(permissions == null ? new HashSet<>() : permissions));
        persist(roomId);
        
        Log.d(TAG, "setAdmin: userId=" + userId + ", roomId=" + roomId + ", permissions=" + permissions);
        
        if (adminChangeListener != null) {
            if (isNew) {
                adminChangeListener.onAdminAdded(userId, permissions);
            } else {
                adminChangeListener.onAdminPermissionsUpdated(userId, permissions);
            }
        }
    }

    /**
     * Remove a user's admin status from a room.
     */
    public void removeAdmin(String roomId, String userId) {
        Map<String, Set<String>> admins = getOrCreateRoomMap(roomId);
        boolean removed = false;
        Iterator<String> iterator = admins.keySet().iterator();
        while (iterator.hasNext()) {
            String key = iterator.next();
            if (idsMatch(key, userId)) {
                iterator.remove();
                removed = true;
            }
        }
        if (!removed) {
            return;
        }
        persist(roomId);
        
        Log.d(TAG, "removeAdmin: userId=" + userId + ", roomId=" + roomId);
        
        if (adminChangeListener != null) {
            adminChangeListener.onAdminRemoved(userId);
        }
    }

    /**
     * Check if a user is an admin in a specific room.
     */
    public boolean isAdmin(String roomId, String userId) {
        return findUserPerms(getOrCreateRoomMap(roomId), userId) != null;
    }

    public boolean isAdmin(String roomId, String firstUserId, String secondUserId) {
        return isAdmin(roomId, firstUserId) || isAdmin(roomId, secondUserId);
    }

    /**
     * Check if an admin has a specific permission.
     */
    public boolean hasPermission(String roomId, String userId, String permissionKey) {
        Set<String> perms = findUserPerms(getOrCreateRoomMap(roomId), userId);
        return perms != null && perms.contains(permissionKey);
    }

    public boolean hasPermission(String roomId, String firstUserId, String secondUserId, String permissionKey) {
        return hasPermission(roomId, firstUserId, permissionKey)
                || hasPermission(roomId, secondUserId, permissionKey);
    }

    /**
     * Get all permissions for an admin in a room.
     * Returns empty set if user is not an admin.
     */
    public Set<String> getPermissions(String roomId, String userId) {
        Set<String> perms = findUserPerms(getOrCreateRoomMap(roomId), userId);
        return perms != null ? new HashSet<>(perms) : new HashSet<>();
    }

    private Set<String> findUserPerms(Map<String, Set<String>> admins, String userId) {
        if (admins == null || userId == null || userId.isEmpty()) {
            return null;
        }
        Set<String> direct = admins.get(userId);
        if (direct != null) {
            return direct;
        }
        for (Map.Entry<String, Set<String>> entry : admins.entrySet()) {
            if (idsMatch(entry.getKey(), userId)) {
                return entry.getValue();
            }
        }
        return null;
    }

    /**
     * Get all admin user IDs for a room.
     */
    public Set<String> getAdminUserIds(String roomId) {
        Map<String, Set<String>> admins = getOrCreateRoomMap(roomId);
        return new HashSet<>(admins.keySet());
    }

    /**
     * Clear all admins for a room (e.g., when room is closed).
     */
    public void clearRoom(String roomId) {
        roomAdmins.remove(roomId);
        prefs.edit().remove("room_" + roomId).apply();
    }
    
    /**
     * Update permissions for an existing admin.
     * This is an alias for setAdmin() for backward compatibility.
     */
    public void updatePermissions(String roomId, String userId, java.util.List<String> permissions) {
        Set<String> permSet = permissions == null ? new HashSet<>() : new HashSet<>(permissions);
        setAdmin(roomId, userId, permSet);
    }
    
    /**
     * Remove admin role (alias for removeAdmin for backward compatibility).
     */
    public void removeAdminRole(String roomId, String userId) {
        removeAdmin(roomId, userId);
    }

    // ─── Persistence ───

    private Map<String, Set<String>> getOrCreateRoomMap(String roomId) {
        if (!roomAdmins.containsKey(roomId)) {
            // Try to load from SharedPreferences
            String json = prefs.getString("room_" + roomId, null);
            if (json != null) {
                try {
                    Type type = new TypeToken<Map<String, Set<String>>>() {}.getType();
                    Map<String, Set<String>> loaded = gson.fromJson(json, type);
                    if (loaded != null) {
                        roomAdmins.put(roomId, loaded);
                        return loaded;
                    }
                } catch (Exception e) {
                    Log.e(TAG, "Error loading admin data: " + e.getMessage());
                }
            }
            roomAdmins.put(roomId, new HashMap<>());
        }
        return roomAdmins.get(roomId);
    }

    private void persist(String roomId) {
        Map<String, Set<String>> admins = roomAdmins.get(roomId);
        if (admins != null) {
            String json = gson.toJson(admins);
            prefs.edit().putString("room_" + roomId, json).apply();
        }
    }
}
