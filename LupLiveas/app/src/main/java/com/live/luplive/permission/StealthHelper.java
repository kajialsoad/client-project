package com.live.luplive.permission;

import com.google.gson.Gson;
import com.live.luplive.modelclass.UserRoot;

import org.json.JSONException;
import org.json.JSONObject;

public final class StealthHelper {

    public static final String DISPLAY_NAME = "Mysterious VIP";

    private StealthHelper() {
    }

    public static boolean isActive(UserRoot.User user) {
        return user != null && user.isIsVIP() && user.isStealth();
    }

    public static String displayName(UserRoot.User user, boolean isRoomHost) {
        if (!isRoomHost && isActive(user)) {
            return DISPLAY_NAME;
        }
        return user != null && user.getName() != null ? user.getName() : "";
    }

    public static UserRoot.User publicJoinUser(UserRoot.User user, boolean isRoomHost) {
        if (user == null || isRoomHost || !isActive(user)) {
            return user;
        }
        UserRoot.User copy = new Gson().fromJson(new Gson().toJson(user), UserRoot.User.class);
        copy.setName(DISPLAY_NAME);
        copy.setImage("");
        return copy;
    }

    public static void applyToJoinPayload(JSONObject json, UserRoot.User user, boolean isRoomHost) throws JSONException {
        if (json == null || user == null) {
            return;
        }
        if (!isRoomHost && isActive(user)) {
            json.put("name", DISPLAY_NAME);
            json.put("userName", DISPLAY_NAME);
            json.put("image", "");
            json.put("avatarFrame", "");
            json.put("entrySvga", "");
            json.put("isStealth", true);
            return;
        }
        if (!json.has("name")) {
            json.put("name", user.getName() != null ? user.getName() : "");
        }
        if (!json.has("userName")) {
            json.put("userName", user.getName() != null ? user.getName() : "");
        }
        json.put("isStealth", false);
    }
}
