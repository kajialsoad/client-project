package com.live.luplive.notification;

import android.content.Context;
import android.util.Log;

import com.live.luplive.SessionManager;
import com.live.luplive.modelclass.RestResponse;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.gson.JsonObject;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public final class FcmTokenSyncHelper {

    private static final String TAG = "FcmTokenSyncHelper";
    private static final String LAST_SYNCED_FCM_TOKEN = "lastSyncedFcmToken";

    private FcmTokenSyncHelper() {
    }

    public static void syncCurrentToken(Context context) {
        if (context == null) return;

        Context appContext = context.getApplicationContext();
        SessionManager sessionManager = new SessionManager(appContext);
        UserRoot.User user = sessionManager.getUser();
        if (user == null || user.getId() == null || user.getId().trim().isEmpty()) {
            return;
        }

        FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task -> {
            if (!task.isSuccessful() || task.getResult() == null) {
                Log.w(TAG, "Failed to fetch FCM token for sync", task.getException());
                return;
            }

            String token = task.getResult().trim();
            if (token.isEmpty()) {
                return;
            }

            String lastSyncedToken = sessionManager.getStringValue(LAST_SYNCED_FCM_TOKEN);
            if (token.equals(lastSyncedToken)) {
                return;
            }

            JsonObject jsonObject = new JsonObject();
            jsonObject.addProperty("userId", user.getId());
            jsonObject.addProperty("fcmToken", token);

            RetrofitBuilder.create().updateFcmToken(jsonObject).enqueue(new Callback<RestResponse>() {
                @Override
                public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                    if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                        sessionManager.saveStringValue(LAST_SYNCED_FCM_TOKEN, token);
                        Log.d(TAG, "FCM token synced successfully");
                    } else {
                        Log.w(TAG, "FCM token sync failed: " + response.code());
                    }
                }

                @Override
                public void onFailure(Call<RestResponse> call, Throwable t) {
                    Log.e(TAG, "FCM token sync error", t);
                }
            });
        });
    }
}
