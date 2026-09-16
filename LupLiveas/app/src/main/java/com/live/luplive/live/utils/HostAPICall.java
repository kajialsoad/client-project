package com.live.luplive.live.utils;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;

import androidx.annotation.NonNull;

import com.live.luplive.SessionManager;
import com.live.luplive.modelclass.RestResponse;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.lang.ref.WeakReference;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

/**
 * Periodically calls host API for user.
 * Handles nulls and avoids leaks.
 */
public final class HostAPICall {

    private static final String TAG = "HostAPICall";
    private static final long API_INTERVAL_MS = 60 * 1000L; // 1 minute

    private final Handler apiHandler;
    private final WeakReference<Context> contextRef;
    private final String type;
    private final SessionManager sessionManager;
    private Runnable apiRunnable;

    public HostAPICall(@NonNull Context context, @NonNull String type) {
        // Use application context to prevent Activity leaks
        this.contextRef = new WeakReference<>(context.getApplicationContext());
        this.type = type;
        this.sessionManager = new SessionManager(context.getApplicationContext());
        this.apiHandler = new Handler(Looper.getMainLooper());
    }

    /**
     * Starts periodic API calls every 60 seconds.
     */
    public void startApiCallLoop() {
        stopApiCallLoop(); // Ensure previous is stopped
        apiRunnable = new Runnable() {
            @Override
            public void run() {
                try {
                    callApi();
                } catch (Exception e) {
                    Log.e(TAG, "Exception in callApi: " + e.getMessage(), e);
                }
                apiHandler.postDelayed(this, API_INTERVAL_MS);
            }
        };
        apiHandler.postDelayed(apiRunnable, API_INTERVAL_MS);
    }

    /**
     * Calls the host API with proper null checks.
     */
    public void callApi() {
        String date = getIndianDate();
        Log.d(TAG, "callApi: date = " + date);

        if (sessionManager.getUser() != null) {
            Call<okhttp3.ResponseBody> call = RetrofitBuilder.create().getHostApi(sessionManager.getUser().getId(), type, date);
            call.enqueue(new Callback<okhttp3.ResponseBody>() {
                @Override
                public void onResponse(@NonNull Call<okhttp3.ResponseBody> call, @NonNull Response<okhttp3.ResponseBody> response) {
                    if (response.isSuccessful()) {
                        Log.d(TAG, "API call successful: " + response.code());
                    } else {
                        Log.w(TAG, "API call unsuccessful, code: " + response.code());
                    }
                }
                @Override
                public void onFailure(@NonNull Call<okhttp3.ResponseBody> call, @NonNull Throwable t) {
                    Log.e(TAG, "API call failed: ", t);
                }
            });
        } else {
            Log.w(TAG, "callApi: user is null, skipping API call");
        }
    }

    /**
     * Gets today's date in India timezone, crash free.
     */
    @NonNull
    private String getIndianDate() {
        try {
            SimpleDateFormat dateFormat = new SimpleDateFormat("M/d/yyyy", Locale.ENGLISH);
            dateFormat.setTimeZone(TimeZone.getTimeZone("Asia/Kolkata"));
            return dateFormat.format(new Date());
        } catch (Exception e) {
            Log.e(TAG, "Failed to get Indian date: ", e);
            return "";
        }
    }

    /**
     * Stops the periodic API call loop.
     */
    public void stopApiCallLoop() {
        if (apiHandler != null && apiRunnable != null) {
            Log.d(TAG, "stopApiCallLoop: removing callbacks");
            apiHandler.removeCallbacks(apiRunnable);
        }
    }
}

