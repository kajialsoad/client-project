package com.live.luplive.live.utils;


import android.annotation.SuppressLint;
import android.app.ActivityManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.PixelFormat;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.util.Log;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.view.animation.Animation;
import android.view.animation.LinearInterpolator;
import android.view.animation.RotateAnimation;
import android.widget.ImageView;

import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;

import com.bumptech.glide.Glide;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.live.activity.HostLiveAudioActivity;
import com.live.luplive.live.activity.WatchAudioLiveActivity;
import com.live.luplive.retrofit.Const;
import com.live.luplive.socket.MySocketManager;
import com.google.gson.Gson;
import com.google.gson.JsonObject;

import org.json.JSONException;
import org.json.JSONObject;

import io.agora.rtc2.Constants;


public class FloatingButtonService extends Service {

    private static final String TAG = "FloatingButtonService";
    private static final String CHANNEL_ID = "audio_room_mic";
    private static final int FOREGROUND_NOTIFICATION_ID = 5311;

    private ViewGroup floatView;
    private ImageView maximizeBtn;
    private ImageView ivUserImage;
    private WindowManager windowManager;
    private WindowManager.LayoutParams floatWindowLayoutParam;

    private SessionManager sessionManager;
    private HostAPICall hostAPICall;
    private Handler handler;

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        // Not a bound service
        return null;
    }

    @SuppressLint("ClickableViewAccessibility")
    @Override
    public void onCreate() {
        super.onCreate();

        // Promote to a microphone foreground service IMMEDIATELY. Without this, Android 11+
        // blocks microphone capture once the app leaves the foreground, so a user who keeps the
        // audio room in the background and opens another app is silently muted (others stop
        // hearing them). Must run before anything that could fail/return.
        startMicrophoneForeground();

        handler = new Handler(getMainLooper());

        sessionManager = new SessionManager(this);
        hostAPICall = new HostAPICall(this, "audio");

        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        if (windowManager == null) {
            Log.e(TAG, "WindowManager is null, cannot create floating button");
            stopSelf();
            return;
        }

        LayoutInflater inflater = LayoutInflater.from(this);
        floatView = (ViewGroup) inflater.inflate(R.layout.floating_button_layout, null);

        int layoutType = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
                : WindowManager.LayoutParams.TYPE_PHONE;

        floatWindowLayoutParam = new WindowManager.LayoutParams(
                WindowManager.LayoutParams.WRAP_CONTENT,
                WindowManager.LayoutParams.WRAP_CONTENT,
                layoutType,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
                PixelFormat.TRANSLUCENT
        );

        floatWindowLayoutParam.gravity = Gravity.TOP | Gravity.START;
        floatWindowLayoutParam.x = 0;
        floatWindowLayoutParam.y = 0;

        try {
            windowManager.addView(floatView, floatWindowLayoutParam);
        } catch (Exception e) {
            Log.e(TAG, "Failed to add floating view to window manager", e);
            stopSelf();
            return;
        }

        maximizeBtn = floatView.findViewById(R.id.ivClose);
        ivUserImage = floatView.findViewById(R.id.ivUserImage);

        maximizeBtn.setOnClickListener(v -> handleMaximizeButtonClick());

        ivUserImage.setOnTouchListener(new FloatingTouchListener());
        ivUserImage.setOnClickListener(v -> handleUserImageClick());
    }

    private void startMicrophoneForeground() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
                if (nm != null && nm.getNotificationChannel(CHANNEL_ID) == null) {
                    NotificationChannel channel = new NotificationChannel(
                            CHANNEL_ID,
                            "Audio Room",
                            NotificationManager.IMPORTANCE_LOW);
                    channel.setDescription("Keeps the audio room microphone connected in the background");
                    channel.setShowBadge(false);
                    nm.createNotificationChannel(channel);
                }
            }

            Notification notification = new NotificationCompat.Builder(this, CHANNEL_ID)
                    .setContentTitle("Audio room active")
                    .setContentText("Your microphone stays connected in the background")
                    .setSmallIcon(R.mipmap.ic_launcher)
                    .setOngoing(true)
                    .setPriority(NotificationCompat.PRIORITY_LOW)
                    .build();

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                startForeground(FOREGROUND_NOTIFICATION_ID, notification,
                        ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE);
            } else {
                startForeground(FOREGROUND_NOTIFICATION_ID, notification);
            }
        } catch (Exception e) {
            Log.e(TAG, "Failed to start microphone foreground service", e);
        }
    }

    private void handleMaximizeButtonClick() {
        try {
            if (sessionManager == null) return;

            if (sessionManager.getIsAudioRoomBackground()) {
                // Closing the floating bubble only hides the UI. The room stays active.
                removeFloatingView();
                if (isMyServiceRunning()) {
                    stopService(new Intent(this, FloatingButtonService.class));
                }
                return;
            }

            stopSelf();
            ((MainApplication) getApplication()).rtcEngine().leaveChannel();

            if (sessionManager.getIsUserBackgroundLive()) {
                sessionManager.setIsUserBackgroundLive(false);

                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("userId", sessionManager.getUser().getId());
                jsonObject.addProperty("liveUserMongoId", sessionManager.getUserAudioBgModel().getId());
                jsonObject.addProperty("liveStreamingId", sessionManager.getUserAudioBgModel().getLiveStreamingId());

                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, jsonObject);

                sessionManager.saveBooleanValue("isUserKeep", false);

                ((MainApplication) getApplication()).rtcEngine().leaveChannel();

                JSONObject jsonObject1 = new JSONObject();
                try {
                    jsonObject1.put("liveStreamingId", sessionManager.getUserAudioBgModel().getLiveStreamingId());
                    jsonObject1.put("liveUserMongoId", sessionManager.getUserAudioBgModel().getId());
                    jsonObject1.put("userId", sessionManager.getUser().getId());
                    jsonObject1.put("isVIP", sessionManager.getUser().isIsVIP());
                    jsonObject1.put("image", sessionManager.getUser().getImage());
                    jsonObject1.put("name", sessionManager.getUser().getName());
                    jsonObject1.put("gender", sessionManager.getUser().getGender());
                    jsonObject1.put("country", sessionManager.getUser().getCountry());
                    jsonObject1.put("userName", sessionManager.getUser().getName());
                    jsonObject1.put("avatarFrame", sessionManager.getUser().getAvatarFrameImage());
                    jsonObject1.put("entrySvga", sessionManager.getUser().getSvgaImage());
                } catch (JSONException e) {
                    Log.e(TAG, "JSONException in maximizeBtn click user background live block", e);
                }
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_VIEW, jsonObject1);
            }

            removeFloatingView();

            // ✅ FIX: Host Quiet করলে video icon hide করবে না
            // শুধু regular user exit করলে hide করবে
            // sessionManager.setIsAudioRoomExit(true); // ❌ এটা comment out

            if (isMyServiceRunning()) {
                stopService(new Intent(this, FloatingButtonService.class));
            }
        } catch (Exception e) {
            Log.e(TAG, "Error handling maximize button click", e);
        }
    }

    private void handleUserImageClick() {
        if (sessionManager == null) {
            Log.w(TAG, "SessionManager is null, ignoring user image click");
            return;
        }

        Intent intent;
        if (sessionManager.getIsUserBackgroundLive()) {
            intent = new Intent(this, WatchAudioLiveActivity.class)
                    .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    .putExtra(Const.DATA, new Gson().toJson(sessionManager.getUserAudioBgModel()));
        } else {
            intent = new Intent(this, HostLiveAudioActivity.class)
                    .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                    .putExtra(Const.DATA, new Gson().toJson(sessionManager.getLiveUserForBackground()))
                    .putExtra(Const.PRIVACY, "Public");
        }
        try {
            startActivity(intent);
        } catch (Exception e) {
            Log.e(TAG, "Failed to start activity from floating button click", e);
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (sessionManager == null) {
            sessionManager = new SessionManager(this);
        }
        if (hostAPICall == null) {
            hostAPICall = new HostAPICall(this, "audio");
        }

        if (sessionManager.getUser() == null) {
            Log.w(TAG, "User is null in sessionManager");
            stopSelf();
            return START_NOT_STICKY;
        }

        if (sessionManager.getUser().isHost() && sessionManager.getIsAudioRoomBackground()) {
            hostAPICall.startApiCallLoop();
        }

        if (intent != null) {
            String userImageUrl = intent.getStringExtra("image");
            if (userImageUrl != null && ivUserImage != null) {
                try {
                    Glide.with(this)
                            .load(userImageUrl)
                            .circleCrop()
                            .into(ivUserImage);
                } catch (Exception e) {
                    Log.e(TAG, "Glide load failed in onStartCommand", e);
                }

                startRotateAnimation(ivUserImage);
            }
        }

        return START_STICKY;
    }

    private void startRotateAnimation(ImageView imageView) {
        RotateAnimation rotate = new RotateAnimation(
                0, 180,
                Animation.RELATIVE_TO_SELF, 0.5f,
                Animation.RELATIVE_TO_SELF, 0.5f);
        rotate.setDuration(5000);
        rotate.setInterpolator(new LinearInterpolator());
        rotate.setRepeatMode(Animation.RESTART);
        rotate.setRepeatCount(Animation.INFINITE);
        imageView.startAnimation(rotate);
    }

    private void removeFloatingView() {
        if (windowManager != null && floatView != null && floatView.isAttachedToWindow()) {
            try {
                windowManager.removeView(floatView);
            } catch (IllegalArgumentException e) {
                Log.w(TAG, "Floating view already removed", e);
            }
        }
    }

    @Override
    public void onDestroy() {
        super.onDestroy();

        removeFloatingView();

        if (sessionManager != null && sessionManager.getUser() != null &&
                sessionManager.getUser().isHost() && sessionManager.getIsAudioRoomBackground()) {
            hostAPICall.stopApiCallLoop();
        }
    }

    public boolean isMyServiceRunning() {
        ActivityManager manager = (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
        if (manager == null) return false;

        for (ActivityManager.RunningServiceInfo service : manager.getRunningServices(Integer.MAX_VALUE)) {
            if (FloatingButtonService.class.getName().equals(service.service.getClassName())) {
                return true;
            }
        }
        return false;
    }

    private class FloatingTouchListener implements View.OnTouchListener {

        private WindowManager.LayoutParams updatedParameters = floatWindowLayoutParam;
        private int initialX, initialY;
        private float initialTouchX, initialTouchY;
        private long touchStartTime;
        private boolean isClick;

        @Override
        public boolean onTouch(View v, MotionEvent event) {
            switch (event.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    initialX = updatedParameters.x;
                    initialY = updatedParameters.y;
                    initialTouchX = event.getRawX();
                    initialTouchY = event.getRawY();
                    touchStartTime = System.currentTimeMillis();
                    isClick = true;
                    return true;

                case MotionEvent.ACTION_MOVE:
                    float diffX = event.getRawX() - initialTouchX;
                    float diffY = event.getRawY() - initialTouchY;
                    
                    if (Math.abs(diffX) > 20 || Math.abs(diffY) > 20) {
                        isClick = false;
                    }
                    
                    int targetX = (int) (initialX + diffX);
                    int targetY = (int) (initialY + diffY);
                    
                    if (targetX != updatedParameters.x || targetY != updatedParameters.y) {
                        updatedParameters.x = targetX;
                        updatedParameters.y = targetY;
                        if (windowManager != null && floatView != null) {
                            try {
                                windowManager.updateViewLayout(floatView, updatedParameters);
                            } catch (Exception e) {
                                Log.e(TAG, "Failed to update floating view layout", e);
                            }
                        }
                    }
                    return true;

                case MotionEvent.ACTION_UP:
                    long touchDuration = System.currentTimeMillis() - touchStartTime;
                    if (isClick && touchDuration < 600) {
                        v.performClick();
                    }
                    return true;

                default:
                    return false;
            }
        }
    }
}

