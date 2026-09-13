package com.live.luplive.permission;

import android.content.Context;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.google.gson.JsonObject;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.profile.modelclass.SettingRoot;
import com.live.luplive.retrofit.RetrofitBuilder;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public final class PermissionManager {

    private PermissionManager() {
    }

    public static boolean canGoLive(SessionManager sessionManager) {
        UserRoot.User user = sessionManager != null ? sessionManager.getUser() : null;
        if (user == null || user.isIsBlock()) {
            return false;
        }
        if (sessionManager != null && !sessionManager.isGlobalLiveEnabled()) {
            return false;
        }
        if (!user.getCanGoLive()) {
            return false;
        }
        if (!user.isHost() && !user.getEnableToLive()) {
            return false;
        }
        if (user.getLevel() != null
                && user.getLevel().getAccessibleFunction() != null
                && !user.getLevel().getAccessibleFunction().isLiveStreaming()) {
            return false;
        }
        return true;
    }

    public static boolean canSendGift(SessionManager sessionManager) {
        UserRoot.User user = sessionManager != null ? sessionManager.getUser() : null;
        if (user == null || user.isIsBlock()) {
            return false;
        }
        if (sessionManager != null && sessionManager.getSetting() != null
                && !sessionManager.getSetting().isGiftEnabled()) {
            return false;
        }
        return user.getCanSendGift();
    }

    public static String goLiveDeniedMessage(Context context, SessionManager sessionManager) {
        if (context == null) return "";
        UserRoot.User user = sessionManager != null ? sessionManager.getUser() : null;
        if (user != null && user.isIsBlock()) {
            return context.getString(R.string.permission_account_blocked);
        }
        if (sessionManager != null && !sessionManager.isGlobalLiveEnabled()) {
            return context.getString(R.string.permission_live_disabled);
        }
        if (user != null && !user.isHost() && !user.getEnableToLive()) {
            return context.getString(R.string.you_are_block_from_admin_to_go_live);
        }
        if (user != null
                && user.getLevel() != null
                && user.getLevel().getAccessibleFunction() != null
                && !user.getLevel().getAccessibleFunction().isLiveStreaming()) {
            return context.getString(R.string.you_are_not_able_to_live_at_your_level);
        }
        return context.getString(R.string.permission_live_disabled);
    }

    public static String giftDeniedMessage(Context context) {
        return context != null
                ? context.getString(R.string.permission_gift_disabled)
                : "";
    }

    public static void refresh(@Nullable SessionManager sessionManager, @Nullable Runnable done) {
        UserRoot.User user = sessionManager != null ? sessionManager.getUser() : null;
        if (user == null || user.getId() == null || user.getId().isEmpty()) {
            if (done != null) {
                done.run();
            }
            return;
        }

        RetrofitBuilder.create().getPermissionStatus(user.getId()).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                if (response.isSuccessful() && response.body() != null) {
                    applyStatus(sessionManager, response.body());
                }
                if (done != null) {
                    done.run();
                }
            }

            @Override
            public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                if (done != null) {
                    done.run();
                }
            }
        });
    }

    private static void applyStatus(@Nullable SessionManager sessionManager, @Nullable JsonObject body) {
        if (sessionManager == null || body == null
                || !body.has("data")
                || body.get("data").isJsonNull()
                || !body.get("data").isJsonObject()) {
            return;
        }

        JsonObject data = body.getAsJsonObject("data");
        UserRoot.User user = sessionManager.getUser();
        if (user == null) {
            return;
        }

        if (hasBoolean(data, "userCanGoLive")) {
            user.setCanGoLive(data.get("userCanGoLive").getAsBoolean());
        }
        if (hasBoolean(data, "userCanSendGift")) {
            user.setCanSendGift(data.get("userCanSendGift").getAsBoolean());
        }
        if (hasBoolean(data, "enableToLive")) {
            user.setEnableToLive(data.get("enableToLive").getAsBoolean());
        }
        if (hasBoolean(data, "isHost")) {
            user.setHost(data.get("isHost").getAsBoolean());
        }
        if (hasBoolean(data, "isBlock")) {
            user.setIsBlock(data.get("isBlock").getAsBoolean());
        }
        sessionManager.saveUser(user);

        if (hasBoolean(data, "liveEnabled")) {
            sessionManager.setGlobalLiveEnabled(data.get("liveEnabled").getAsBoolean());
        }

        SettingRoot.Setting setting = sessionManager.getSetting();
        if (setting != null) {
            if (hasBoolean(data, "giftEnabled")) {
                setting.setGiftEnabled(data.get("giftEnabled").getAsBoolean());
            }
            if (hasBoolean(data, "liveEnabled")) {
                setting.setLiveEnabled(data.get("liveEnabled").getAsBoolean());
            }
            sessionManager.saveSetting(setting);
        }
    }

    private static boolean hasBoolean(JsonObject object, String key) {
        return object != null
                && object.has(key)
                && !object.get(key).isJsonNull()
                && object.get(key).isJsonPrimitive();
    }
}
