package com.live.luplive.activity;

import android.app.ActivityManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Log;
import android.os.CountDownTimer;
import android.os.Handler;
import android.os.Looper;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;

import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.SessionManager;
import com.live.luplive.agora.rtc.EventHandler;
import com.live.luplive.chat.activity.CallIncomeActivity;
import com.live.luplive.dialog.CustomDialogClass;
import com.live.luplive.live.model.StickerRoot;
import com.live.luplive.live.activity.HostLiveAudioActivity;
import com.live.luplive.live.activity.WatchAudioLiveActivity;
import com.live.luplive.live.bottomsheet.DialogLuckyBagResult;
import com.live.luplive.live.utils.FloatingButtonService;
import com.live.luplive.live.utils.LiveHandler;
import com.live.luplive.utils.BroadcastBannerSwipeHelper;
import com.live.luplive.utils.LuckyBagUiHelper;
import com.live.luplive.modelclass.RestResponse;
import com.live.luplive.profile.modelclass.AdsRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.retrofit.UserApiCall;
import com.live.luplive.socket.CallHandler;
import com.live.luplive.socket.MySocketManager;
import com.google.gson.JsonObject;
import com.yalantis.ucrop.UCrop;

import com.bumptech.glide.Glide;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public abstract class BaseActivity extends AppCompatActivity {

    public static final String TAG = "BaseActivity";
    protected static final String LUCKY_BAG_DEBUG_URL = "http://127.0.0.1:7777/event";
    protected static final String LUCKY_BAG_DEBUG_SESSION_ID = "luckybag-claim-popup";
    protected static final String LUCKY_BAG_DEBUG_RUN_ID = "post-fix";
    protected static final String AUDIO_ROOM_LAG_DEBUG_URL = "http://127.0.0.1:7777/event";
    protected static final String AUDIO_ROOM_LAG_DEBUG_SESSION_ID = "audio-room-lag";
    protected static final String AUDIO_ROOM_LAG_DEBUG_RUN_ID = "post-fix";

    protected SessionManager sessionManager;
    public static boolean STATUS_VIDEO_CALL = false;
    public static boolean STATUS_LIVE = false;
    protected UserApiCall userApiCall;
    private static final int PERMISSION_REQUEST_CODE = 1001;
    private RequestCallback requestCallback;

    public CustomDialogClass customDialogClass;
    private static final String SAMPLE_CROPPED_IMAGE_NAME = "cropimage";
    public boolean isDemoVersion = false; // True if running in Demo mode
    private boolean isBaseLiveHandlerRegistered = false;

    /**
     * Handles socket events for calls (incoming call, confirm, cancel, etc.)
     */
    CallHandler callHandler = new CallHandler() {
        @Override
        public void onCallRequest(Object[] args1) {
            // Triggered when a call request is received via socket
            if (args1 != null) {
                Log.d(TAG, "EVENT_CALL_REQUEST  : " + args1.toString());
                try {

                    JSONObject jsonObject = new JSONObject(args1[0].toString());
                    String userId1 = jsonObject.getString(Const.USERID1);

                    // Check if this user is the target
                    if (userId1.equals(sessionManager.getUser().getId())) {
                        Log.d(TAG, "getGlobalSocket: is In CALl   " + BaseActivity.STATUS_VIDEO_CALL);
                        if (!BaseActivity.STATUS_VIDEO_CALL && !BaseActivity.STATUS_LIVE) {
                            // Not busy → open incoming call screen
                            BaseActivity.STATUS_VIDEO_CALL = true;
                            Log.d(TAG, "getGlobalSocket:call Object " + jsonObject);
                            startActivity(new Intent(BaseActivity.this, CallIncomeActivity.class).putExtra(Const.DATA, jsonObject.toString()));
                        } else {
                            // Already in a call/live
                            Log.d(TAG, "onCallRequest: User on another call");
                        }
                    }
                } catch (JSONException e) {
                    Log.d(TAG, "getGlobalSocket: err " + e.toString());
                    e.printStackTrace();
                }
            }
        }

        @Override
        public void onCallConfirm(Object[] args) {

        }

        @Override
        public void onCallAnswer(Object[] args) {

        }

        @Override
        public void onCallReceive(Object[] args) {

        }

        @Override
        public void onCallCancel(Object[] args) {

        }

        @Override
        public void chatOrCallGiftSent(Object[] args) {

        }
    };

    private LinearLayout globalLuckyBagContainer;
    private static final int MAX_GLOBAL_LUCKY_BAG_BANNERS = 2;
    private static final String GLOBAL_LUCKY_BAG_CONTAINER_TAG = "global_lucky_bag_container";
    private static final Set<String> consumedGlobalLuckyBagResultIds = new HashSet<>();
    private final java.util.Queue<JSONObject> globalLuckyBagQueue = new java.util.LinkedList<>();
    private final List<LuckyBagBannerSlot> globalLuckyBagSlots = new ArrayList<>();
    private final Set<String> activeGlobalLuckyBagIds = new HashSet<>();

    private static final class LuckyBagBannerSlot {
        final View view;
        final String luckyBagId;
        CountDownTimer timer;
        LuckyBagBannerSlot(View view, String luckyBagId) {
            this.view = view;
            this.luckyBagId = luckyBagId;
        }
    }

    private final LiveHandler baseLiveHandler = new LiveHandler() {
        @Override public void onGift(Object[] args) {}
        @Override public void onComment(Object[] args) {}
        @Override public void onView(Object[] args) {}
        @Override public void onBlock(Object[] args) {}
        @Override public void onAnimationFilter(Object[] args) {}
        @Override public void onSimpleFilter(Object[] args) {}
        @Override public void onGif(Object[] args) {}
        @Override public void onLiveEndByEnd(Object[] args) {}
        @Override public void onPkRequest(Object[] args) {}
        @Override public void onPkRequestAnswer(Object[] args) {}
        @Override public void onPkEnd(Object[] args) {}
        @Override public void onHostLiveEnd(Object[] args) {}
        @Override public void onSingleLiveUser(Object[] args) {}
        @Override public void onGetUser(Object[] args) {}
        @Override public void onUserCoinUpdate(Object[] args) {}
        @Override public void onBlockuseralert(Object[] args) {}
        @Override public void onBanned(Object[] args) {}
        @Override public void onBannedUserlist(Object[] args) {}
        @Override public void onTotalRoomcoins(Object[] args) {}
        @Override public void onHostDetailsForAudience(Object[] args) {}
        @Override public void onWinLuckyGift(Object[] args) {}
        @Override public void onLuckyGift(Object[] args) {}

        @Override
        public void onGlobalBroadcastBanner(Object[] args) {
            if (args == null || args.length == 0 || args[0] == null) {
                return;
            }
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed()) {
                    return;
                }
                try {
                    JSONObject raw = new JSONObject(args[0].toString());
                    if (shouldSuppressGlobalLuckyBagBanner(raw)) {
                        Log.d(TAG, "onGlobalBroadcastBanner suppressed same-room bag="
                                + raw.optString("luckyBagId", ""));
                        return;
                    }
                    enqueueGlobalLuckyBagBanner(raw);
                } catch (Exception e) {
                    Log.e(TAG, "onGlobalBroadcastBanner failed", e);
                }
            });
        }

        @Override
        public void onLuckyBagResult(Object[] args) {
            boolean shouldSuppress = shouldSuppressLuckyBagResult();
            // #region debug-point A:base-result-entry
            JSONObject debugData = new JSONObject();
            try {
                debugData.put("activity", BaseActivity.this.getClass().getSimpleName());
                debugData.put("shouldSuppress", shouldSuppress);
                debugData.put("argsCount", args != null ? args.length : 0);
                debugData.put("isFinishing", isFinishing());
                debugData.put("isDestroyed", isDestroyed());
                if (args != null && args.length > 0 && args[0] != null) {
                    JSONObject payload = new JSONObject(args[0].toString());
                    debugData.put("luckyBagId", payload.optString("luckyBagId", ""));
                }
            } catch (Exception ignored) {
            }
            reportLuckyBagDebug("A", "BaseActivity.onLuckyBagResult",
                    "[DEBUG] Base lucky bag result received", debugData);
            // #endregion
            if (shouldSuppress || args == null || args.length == 0 || args[0] == null) {
                return;
            }
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed()) {
                    return;
                }
                try {
                    handleGlobalLuckyBagResult(new JSONObject(args[0].toString()));
                } catch (Exception e) {
                    Log.e(TAG, "onLuckyBagResult failed", e);
                }
            });
        }
    };

    private boolean shouldSuppressGlobalLuckyBagBanner(JSONObject raw) {
        return LuckyBagUiHelper.shouldSuppressGlobalBannerForRoom(this, sessionManager, raw);
    }

    private boolean shouldSuppressLuckyBagResult() {
        return this instanceof WatchAudioLiveActivity
                || this instanceof HostLiveAudioActivity;
    }

    private FrameLayout getContentRoot() {
        return (FrameLayout) findViewById(android.R.id.content);
    }

    private void ensureGlobalLuckyBagContainer() {
        if (globalLuckyBagContainer != null) {
            return;
        }
        FrameLayout content = getContentRoot();
        if (content == null) {
            return;
        }
        View existing = content.findViewWithTag(GLOBAL_LUCKY_BAG_CONTAINER_TAG);
        if (existing instanceof LinearLayout) {
            globalLuckyBagContainer = (LinearLayout) existing;
            return;
        }
        globalLuckyBagContainer = new LinearLayout(this);
        globalLuckyBagContainer.setTag(GLOBAL_LUCKY_BAG_CONTAINER_TAG);
        globalLuckyBagContainer.setOrientation(LinearLayout.VERTICAL);
        FrameLayout.LayoutParams params = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT);
        params.gravity = Gravity.TOP;
        params.topMargin = (int) (85 * getResources().getDisplayMetrics().density);
        content.addView(globalLuckyBagContainer, params);
    }

    private void enqueueGlobalLuckyBagBanner(JSONObject raw) {
        if (raw == null) {
            return;
        }
        String luckyBagId = raw.optString("luckyBagId", "");
        if (!TextUtils.isEmpty(luckyBagId)) {
            if (activeGlobalLuckyBagIds.contains(luckyBagId)) {
                Log.d(TAG, "enqueueGlobalLuckyBagBanner skipped duplicate bagId=" + luckyBagId);
                return;
            }
            activeGlobalLuckyBagIds.add(luckyBagId);
        }
        globalLuckyBagQueue.offer(raw);
        fillGlobalLuckyBagSlots();
    }

    private void fillGlobalLuckyBagSlots() {
        ensureGlobalLuckyBagContainer();
        if (globalLuckyBagContainer == null) {
            return;
        }
        while (globalLuckyBagSlots.size() < MAX_GLOBAL_LUCKY_BAG_BANNERS && !globalLuckyBagQueue.isEmpty()) {
            JSONObject raw = globalLuckyBagQueue.poll();
            if (raw != null) {
                showGlobalLuckyBagCard(raw);
            }
        }
    }

    private void showGlobalLuckyBagCard(JSONObject raw) {
        if (globalLuckyBagContainer == null) {
            return;
        }

        String bannerUrl = raw.optString("bannerUrl", "");
        String creatorAvatar = raw.optString("creatorAvatar", "");
        String liveUserId = raw.optString("liveUserId", "");
        String liveStreamingId = raw.optString("liveStreamingId", "");
        int totalValue = raw.optInt("totalValue", 0);
        int bannerDuration = LuckyBagUiHelper.resolveBannerDuration(raw);

        View card = getLayoutInflater().inflate(
                R.layout.layout_global_lucky_bag_banner, globalLuckyBagContainer, false);
        float density = getResources().getDisplayMetrics().density;
        // The banner layout's children use match_parent height, so the card needs an
        // explicit height; WRAP_CONTENT collapses it to ~0 (banner looks tiny/missing).
        LinearLayout.LayoutParams cardParams = new LinearLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                (int) (120 * density));
        cardParams.bottomMargin = (int) (6 * density);
        card.setLayoutParams(cardParams);

        ImageView bannerImage = card.findViewById(R.id.ivGlobalLuckyBagBanner);
        ImageView profileImage = card.findViewById(R.id.ivGlobalLuckyBagProfile);
        TextView senderName = card.findViewById(R.id.tvGlobalLuckyBagSender);
        TextView coinsText = card.findViewById(R.id.tvGlobalLuckyBagCoins);
        TextView countdown = card.findViewById(R.id.tvGlobalLuckyBagCountdown);
        TextView goButton = card.findViewById(R.id.btnGlobalLuckyBagGo);

        LuckyBagUiHelper.loadBannerBackground(
                this,
                (ViewGroup) card,
                bannerImage,
                bannerUrl,
                R.drawable.broadcast_notification1);

        String fullAvatarUrl = LuckyBagUiHelper.resolveAbsoluteUrl(creatorAvatar);
        Glide.with(this)
                .load(fullAvatarUrl)
                .placeholder(R.drawable.profile_placeholder)
                .circleCrop()
                .into(profileImage);

        senderName.setText(raw.optString("creatorName", ""));
        String blessingMessage = LuckyBagUiHelper.resolveBlessingMessage(raw);
        if (TextUtils.isEmpty(blessingMessage)) {
            blessingMessage = "Good luck and best wishes!";
        }
        coinsText.setText(blessingMessage);
        countdown.setText(String.valueOf(bannerDuration));

        LuckyBagBannerSlot slot = new LuckyBagBannerSlot(card, raw.optString("luckyBagId", ""));

        Runnable dismiss = () -> removeGlobalLuckyBagSlot(slot);
        Runnable navigate = () -> LuckyBagUiHelper.navigateToAudioRoom(
                BaseActivity.this,
                sessionManager,
                liveUserId,
                liveStreamingId,
                this::dismissGlobalLuckyBagBanner);

        card.setOnClickListener(v -> navigate.run());
        goButton.setClickable(true);
        goButton.setFocusable(true);
        goButton.setOnClickListener(v -> navigate.run());

        globalLuckyBagSlots.add(slot);
        globalLuckyBagContainer.addView(card);
        card.setVisibility(View.VISIBLE);
        Animation slideIn = AnimationUtils.loadAnimation(this, R.anim.anim_slide_right_to_left);
        card.startAnimation(slideIn);

        LuckyBagUiHelper.playAlertSound(this, raw.optString("audioUrl", ""));

        slot.timer = new CountDownTimer(bannerDuration * 1000L, 1000) {
            @Override
            public void onTick(long millisUntilFinished) {
                countdown.setText(String.valueOf(millisUntilFinished / 1000));
            }

            @Override
            public void onFinish() {
                countdown.setText("0");
                removeGlobalLuckyBagSlot(slot);
            }
        };
        slot.timer.start();

        BroadcastBannerSwipeHelper.attach(card, () -> removeGlobalLuckyBagSlotImmediate(slot));
    }

    private void releaseGlobalLuckyBagSlot(LuckyBagBannerSlot slot) {
        if (slot == null) {
            return;
        }
        if (slot.timer != null) {
            slot.timer.cancel();
            slot.timer = null;
        }
        if (!TextUtils.isEmpty(slot.luckyBagId)) {
            activeGlobalLuckyBagIds.remove(slot.luckyBagId);
        }
    }

    private void removeGlobalLuckyBagSlotImmediate(LuckyBagBannerSlot slot) {
        if (slot == null || !globalLuckyBagSlots.contains(slot)) {
            return;
        }
        releaseGlobalLuckyBagSlot(slot);
        if (globalLuckyBagContainer != null) {
            globalLuckyBagContainer.removeView(slot.view);
        }
        globalLuckyBagSlots.remove(slot);
        fillGlobalLuckyBagSlots();
    }

    private void removeGlobalLuckyBagSlot(LuckyBagBannerSlot slot) {
        if (slot == null || !globalLuckyBagSlots.contains(slot)) {
            return;
        }
        releaseGlobalLuckyBagSlot(slot);
        Animation slideOut = AnimationUtils.loadAnimation(this, R.anim.slide_right_to_left);
        slot.view.startAnimation(slideOut);
        slideOut.setAnimationListener(new Animation.AnimationListener() {
            @Override public void onAnimationStart(Animation animation) {}
            @Override public void onAnimationRepeat(Animation animation) {}

            @Override
            public void onAnimationEnd(Animation animation) {
                if (globalLuckyBagContainer != null) {
                    globalLuckyBagContainer.removeView(slot.view);
                }
                globalLuckyBagSlots.remove(slot);
                fillGlobalLuckyBagSlots();
            }
        });
    }

    private void dismissGlobalLuckyBagBanner() {
        globalLuckyBagQueue.clear();
        for (LuckyBagBannerSlot slot : new ArrayList<>(globalLuckyBagSlots)) {
            releaseGlobalLuckyBagSlot(slot);
            if (slot.view.getAnimation() != null) {
                slot.view.clearAnimation();
            }
            if (globalLuckyBagContainer != null) {
                globalLuckyBagContainer.removeView(slot.view);
            }
        }
        globalLuckyBagSlots.clear();
        activeGlobalLuckyBagIds.clear();
    }

    private void teardownGlobalLuckyBagContainer() {
        dismissGlobalLuckyBagBanner();
        if (globalLuckyBagContainer != null && globalLuckyBagContainer.getParent() instanceof ViewGroup) {
            ((ViewGroup) globalLuckyBagContainer.getParent()).removeView(globalLuckyBagContainer);
        }
        globalLuckyBagContainer = null;
    }

    private void handleGlobalLuckyBagResult(JSONObject json) {
        JSONArray winners = json.optJSONArray("winners");
        // #region debug-point B:base-result-handle
        JSONObject debugData = new JSONObject();
        try {
            debugData.put("activity", BaseActivity.this.getClass().getSimpleName());
            debugData.put("luckyBagId", json.optString("luckyBagId", ""));
            debugData.put("winnerCount", winners != null ? winners.length() : 0);
            debugData.put("currentUserId", sessionManager != null && sessionManager.getUser() != null
                    ? sessionManager.getUser().getId() : "");
        } catch (Exception ignored) {
        }
        reportLuckyBagDebug("B", "BaseActivity.handleGlobalLuckyBagResult",
                "[DEBUG] Base handling lucky bag result", debugData);
        // #endregion
        if (winners == null || sessionManager.getUser() == null) {
            return;
        }
        String currentUserId = sessionManager.getUser().getId();
        String currentUid = sessionManager.getUser().getUniqueId() != null
                ? sessionManager.getUser().getUniqueId() : "";
        for (int i = 0; i < winners.length(); i++) {
            JSONObject winner = winners.optJSONObject(i);
            if (winner == null) {
                continue;
            }
            String winnerUserId = winner.optString("userId");
            String winnerUid = winner.optString("uid");
            if (!currentUserId.equals(winnerUserId)
                    && (TextUtils.isEmpty(currentUid) || !currentUid.equals(winnerUid))) {
                continue;
            }
            int wonCoins = winner.optInt("coins", 0);
            String luckyBagId = json.optString("luckyBagId", "");
            if (TextUtils.isEmpty(luckyBagId) || !consumeLuckyBagResultOnce(luckyBagId)) {
                // #region debug-point B:base-result-skip
                JSONObject skipData = new JSONObject();
                try {
                    skipData.put("activity", BaseActivity.this.getClass().getSimpleName());
                    skipData.put("luckyBagId", luckyBagId);
                    skipData.put("reason", TextUtils.isEmpty(luckyBagId) ? "empty_id" : "already_consumed");
                } catch (Exception ignored) {
                }
                reportLuckyBagDebug("B", "BaseActivity.handleGlobalLuckyBagResult.skip",
                        "[DEBUG] Base skipped duplicate lucky bag result", skipData);
                // #endregion
                return;
            }
            com.live.luplive.modelclass.UserRoot.User user = sessionManager.getUser();
            user.setDiamond(user.getDiamond() + wonCoins);
            sessionManager.saveUser(user);
            // #region debug-point B:base-result-match
            JSONObject matchedData = new JSONObject();
            try {
                matchedData.put("activity", BaseActivity.this.getClass().getSimpleName());
                matchedData.put("luckyBagId", json.optString("luckyBagId", ""));
                matchedData.put("winnerUserId", winnerUserId);
                matchedData.put("winnerUid", winnerUid);
                matchedData.put("wonCoins", wonCoins);
            } catch (Exception ignored) {
            }
            reportLuckyBagDebug("B", "BaseActivity.handleGlobalLuckyBagResult.match",
                    "[DEBUG] Base matched lucky bag winner", matchedData);
            // #endregion

            FrameLayout content = getContentRoot();
            if (content != null) {
                LuckyBagUiHelper.showCoinRain(this, content);
            }
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                if (!isFinishing() && !isDestroyed()) {
                    // #region debug-point B:base-result-show
                    JSONObject showData = new JSONObject();
                    try {
                        showData.put("activity", BaseActivity.this.getClass().getSimpleName());
                        showData.put("luckyBagId", luckyBagId);
                        showData.put("wonCoins", wonCoins);
                    } catch (Exception ignored) {
                    }
                    reportLuckyBagDebug("B", "BaseActivity.handleGlobalLuckyBagResult.show",
                            "[DEBUG] Base showing lucky bag result dialog", showData);
                    // #endregion
                    new DialogLuckyBagResult(
                            BaseActivity.this,
                            luckyBagId,
                            json.optString("creatorName", ""),
                            wonCoins,
                            json.optString("bagMessage", ""));
                }
            }, 1500);
            break;
        }
    }

    public static synchronized boolean consumeLuckyBagResultOnce(String luckyBagId) {
        if (TextUtils.isEmpty(luckyBagId) || consumedGlobalLuckyBagResultIds.contains(luckyBagId)) {
            return false;
        }
        consumedGlobalLuckyBagResultIds.add(luckyBagId);
        return true;
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (sessionManager != null && sessionManager.getBooleanValue(Const.IS_LOGIN)) {
            LuckyBagUiHelper.refreshBroadcastBanners(sessionManager);
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        dismissGlobalLuckyBagBanner();
    }

    @Override
    protected void onStart() {
        super.onStart();
        ensureBaseLiveHandlerRegistration();
    }

    @Override
    protected void onStop() {
        unregisterBaseLiveHandlerIfNeeded();
        super.onStop();
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Setup status bar color & transparency
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            Window window = getWindow();
            window.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);
            window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
            window.setStatusBarColor(Color.parseColor("#310A44"));

            // Optional: for dark status bar icons
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                // Dark icons on light status bar
                View decor = window.getDecorView();
                decor.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR); // For dark icons
            }
        }

        makeStatusBarTransparent();
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        setContentView(R.layout.activity_base);

        sessionManager = new SessionManager(this);
        userApiCall = new UserApiCall(this);

        // Reusable custom dialog
        customDialogClass = new CustomDialogClass(this, R.style.customStyle);
        customDialogClass.setCancelable(false);
        customDialogClass.setCanceledOnTouchOutside(false);

        // Register socket listener for calls
        MySocketManager.getInstance().addCallHandler(callHandler);
        ensureBaseLiveHandlerRegistration();
    }

    public MainApplication getApp() {
        return ((MainApplication) getApplication());
    }

    /**
     * Request runtime permissions in one call
     */
    public void requestPermissionIfNeeded(List<String> permissions, RequestCallback callback) {
        if (permissions == null || permissions.isEmpty() || callback == null) {
            Log.w("PermissionRequest", "Permissions list or callback is null/empty.");
            return;
        }

        this.requestCallback = callback;

        List<String> permissionsToRequest = new ArrayList<>();
        // Collect denied permissions
        for (String permission : permissions) {
            if (ContextCompat.checkSelfPermission(this, permission) != PackageManager.PERMISSION_GRANTED) {
                permissionsToRequest.add(permission);
            }
        }

        // Already granted
        if (permissionsToRequest.isEmpty()) {
            callback.onResult(true, permissions, new ArrayList<>());
        } else {
            requestPermissions(permissionsToRequest.toArray(new String[0]), PERMISSION_REQUEST_CODE);
        }
    }

    /**
     * Handle permission results
     */
    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);

        if (requestCode == PERMISSION_REQUEST_CODE && requestCallback != null) {
            List<String> grantedList = new ArrayList<>();
            List<String> deniedList = new ArrayList<>();

            for (int i = 0; i < permissions.length; i++) {
                if (grantResults[i] == PackageManager.PERMISSION_GRANTED) {
                    grantedList.add(permissions[i]);
                } else {
                    deniedList.add(permissions[i]);
                }
            }

            boolean allGranted = deniedList.isEmpty();
            requestCallback.onResult(allGranted, grantedList, deniedList);
            requestCallback = null;
        }
    }

    public static boolean isRTL(Context context) {

        Configuration config = context.getResources().getConfiguration();
        if (config.getLayoutDirection() == View.LAYOUT_DIRECTION_RTL) {
            return true;
        } else {
            return false;
        }
    }

    /**
     * Make status bar fully transparent
     */
    protected void makeStatusBarTransparent() {
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.LOLLIPOP) {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            );
            getWindow().setStatusBarColor(android.graphics.Color.TRANSPARENT);
        }
    }

    /**
     * Apply activity transition animations
     */
    public void doTransition(int type) {
        if (type == Const.BOTTOM_TO_UP) {

            overridePendingTransition(R.anim.enter_from_bottom, R.anim.exit_none);
        } else if (type == Const.UP_TO_BOTTOM) {
            overridePendingTransition(R.anim.exit_none, R.anim.enter_from_up);

        }

    }

    /**
     * Mark user as online via API
     */
    public void makeOnlineUser() {
        if (sessionManager.getBooleanValue(Const.IS_LOGIN)) {
            try {
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("userId", sessionManager.getUser().getId());
                Call<RestResponse> call = RetrofitBuilder.create().makeOnlineUser(jsonObject);
                call.enqueue(new Callback<>() {
                    @Override
                    public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            RestResponse responseBody = response.body();
                            if (responseBody.isStatus()) {
                                Log.d(TAG, "onResponse: User is now online.");
                            } else {
                                Log.w(TAG, "onResponse: Status is false. User could not be marked online.");
                            }
                        } else {
                            Log.e(TAG, "onResponse: Failed to make user online. Response code: " + response.code());
                        }
                    }

                    @Override
                    public void onFailure(Call<RestResponse> call, Throwable t) {
                        Log.e(TAG, "onFailure: Error making user online", t);
                    }
                });
            } catch (Exception e) {
                Log.e(TAG, "Exception while setting user online", e);
            }
        }
    }

    /**
     * Fetch sticker pack from API and save globally
     */
    public void getStickers() {
        Call<StickerRoot> call = RetrofitBuilder.create().getStickers();
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<StickerRoot> call, Response<StickerRoot> response) {
                if (response.code() == 200 && response.body().isStatus()) {
                    if (!response.body().getSticker().isEmpty()) {
                        RayziUtils.setStickers(response.body().getSticker());
                    }
                }
            }

            @Override
            public void onFailure(Call<StickerRoot> call, Throwable t) {
                Log.d(TAG, "onFailure: " + t.getMessage());
            }
        });
    }


    protected MainApplication application() {
        return (MainApplication) getApplication();
    }

    private void ensureBaseLiveHandlerRegistration() {
        if (!sessionManager.getBooleanValue(Const.IS_LOGIN)) {
            return;
        }
        if (!MySocketManager.getInstance().globalConnected && !MySocketManager.getInstance().globalConnecting) {
            getApp().initGlobalSocket();
        }
        registerBaseLiveHandlerIfNeeded();
    }

    protected void registerBaseLiveHandlerIfNeeded() {
        if (isBaseLiveHandlerRegistered) {
            return;
        }
        MySocketManager.getInstance().addLiveHandler(baseLiveHandler);
        isBaseLiveHandlerRegistered = true;
    }

    protected void unregisterBaseLiveHandlerIfNeeded() {
        if (!isBaseLiveHandlerRegistered) {
            return;
        }
        MySocketManager.getInstance().removeLiveHandler(baseLiveHandler);
        isBaseLiveHandlerRegistered = false;
    }

    // Helper: register/unregister Agora RTC event handlers
    protected void registerRtcEventHandler(EventHandler handler) {
        application().registerEventHandler(handler);
    }
    protected void removeRtcEventHandler(EventHandler handler) {
        application().removeEventHandler(handler);
    }

    /**
     * Callback for permission results
     */
    public interface RequestCallback {
        void onResult(boolean allGranted, @NonNull List<String> grantedList, @NonNull List<String> deniedList);
    }

    /**
     * Fetch ads keys from API and save in session
     */
    public void getAdsKeys() {
        Call<AdsRoot> call = RetrofitBuilder.create().getAds();
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<AdsRoot> call, Response<AdsRoot> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    AdsRoot adsRoot = response.body();
                    if (adsRoot.getAdvertisement() != null) {
                        sessionManager.saveAds(adsRoot.getAdvertisement());
                    } else {
                        Log.w(TAG, "Advertisement is null in the response");
                    }
                } else {
                    Log.w(TAG, "Unsuccessful response or null body: " + (response.body() != null ? response.body().getMessage() : "No message"));
                }
            }

            @Override
            public void onFailure(Call<AdsRoot> call, Throwable t) {
                Log.e(TAG, "Error fetching ads: " + t.getMessage(), t);
            }
        });
    }

    /**
     * Start UCrop image cropper with predefined options
     */
    public void startCropActivity(@androidx.annotation.NonNull Uri uri) {
        UCrop uCrop = UCrop.of(uri, Uri.fromFile(new File(getCacheDir(), SAMPLE_CROPPED_IMAGE_NAME + System.currentTimeMillis() + ".png"))).useSourceImageAspectRatio();
        UCrop.Options options = new UCrop.Options();
        options.setActiveControlsWidgetColor(ContextCompat.getColor(this, R.color.pink));
        options.setToolbarWidgetColor(ContextCompat.getColor(this, R.color.pink));
        options.setToolbarColor(ContextCompat.getColor(this, R.color.lightBlack));
        options.setCropFrameColor(ContextCompat.getColor(this, R.color.colorBlack));
        options.setDimmedLayerColor(ContextCompat.getColor(this, R.color.colorBlack));
        options.setCompressionFormat(Bitmap.CompressFormat.PNG);
        uCrop.withOptions(options);
        uCrop.start(this);
    }

    /**
     * Convert URI → real file path
     */
    public String getRealPathFromURI(Uri contentURI) {
        String result;
        Cursor cursor = getContentResolver().query(contentURI, null, null, null, null);
        if (cursor == null) { // Source is Dropbox or other similar local file path
            result = contentURI.getPath();
        } else {
            cursor.moveToFirst();
            int idx = cursor.getColumnIndex(MediaStore.Images.ImageColumns.DATA);
            result = cursor.getString(idx);
            cursor.close();
        }
        return result;
    }

    public void onClickBack(View view) {
        onBackPressed();
    }

    /**
     * Check if FloatingButtonService is currently running
     */
    public boolean isMyServiceRunning() {
        return isMyServiceRunning(this);
    }

    public static boolean isMyServiceRunning(Context context) {
        if (context == null) return false;
        ActivityManager manager = (ActivityManager) context.getSystemService(Context.ACTIVITY_SERVICE);
        if (manager == null) return false;
        for (ActivityManager.RunningServiceInfo service : manager.getRunningServices(Integer.MAX_VALUE)) {
            if (FloatingButtonService.class.getName().equals(service.service.getClassName())) {
                return true;
            }
        }
        return false;
    }

    protected void reportLuckyBagDebug(String hypothesisId, String location, String msg, JSONObject data) {
        JSONObject payload = new JSONObject();
        try {
            payload.put("sessionId", LUCKY_BAG_DEBUG_SESSION_ID);
            payload.put("runId", LUCKY_BAG_DEBUG_RUN_ID);
            payload.put("hypothesisId", hypothesisId);
            payload.put("location", location);
            payload.put("msg", msg);
            payload.put("ts", System.currentTimeMillis());
            payload.put("data", data != null ? data : new JSONObject());
        } catch (JSONException e) {
            Log.e(TAG, "reportLuckyBagDebug payload failed", e);
            return;
        }

        new Thread(() -> {
            HttpURLConnection connection = null;
            try {
                connection = (HttpURLConnection) new URL(LUCKY_BAG_DEBUG_URL).openConnection();
                connection.setRequestMethod("POST");
                connection.setDoOutput(true);
                connection.setConnectTimeout(1500);
                connection.setReadTimeout(1500);
                connection.setRequestProperty("Content-Type", "application/json; charset=UTF-8");
                try (OutputStream outputStream = connection.getOutputStream()) {
                    outputStream.write(payload.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8));
                    outputStream.flush();
                }
                connection.getResponseCode();
            } catch (Exception e) {
                Log.d(TAG, "reportLuckyBagDebug failed: " + e.getMessage());
            } finally {
                if (connection != null) {
                    connection.disconnect();
                }
            }
        }, "luckybag-debug").start();
    }

    protected void reportAudioRoomLagDebug(String hypothesisId, String location, String msg, JSONObject data) {
        JSONObject payload = new JSONObject();
        try {
            payload.put("sessionId", AUDIO_ROOM_LAG_DEBUG_SESSION_ID);
            payload.put("runId", AUDIO_ROOM_LAG_DEBUG_RUN_ID);
            payload.put("hypothesisId", hypothesisId);
            payload.put("location", location);
            payload.put("msg", msg);
            payload.put("ts", System.currentTimeMillis());
            payload.put("data", data != null ? data : new JSONObject());
        } catch (JSONException e) {
            Log.e(TAG, "reportAudioRoomLagDebug payload failed", e);
            return;
        }

        new Thread(() -> {
            HttpURLConnection connection = null;
            try {
                connection = (HttpURLConnection) new URL(AUDIO_ROOM_LAG_DEBUG_URL).openConnection();
                connection.setRequestMethod("POST");
                connection.setDoOutput(true);
                connection.setConnectTimeout(1500);
                connection.setReadTimeout(1500);
                connection.setRequestProperty("Content-Type", "application/json; charset=UTF-8");
                try (OutputStream outputStream = connection.getOutputStream()) {
                    outputStream.write(payload.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8));
                    outputStream.flush();
                }
                connection.getResponseCode();
            } catch (Exception e) {
                Log.d(TAG, "reportAudioRoomLagDebug failed: " + e.getMessage());
            } finally {
                if (connection != null) {
                    connection.disconnect();
                }
            }
        }, "audio-room-lag-debug").start();
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        teardownGlobalLuckyBagContainer();
        unregisterBaseLiveHandlerIfNeeded();
        // Clean up socket listener
        MySocketManager.getInstance().removeCallHandler(callHandler);
    }
}
