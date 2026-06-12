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
import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public abstract class BaseActivity extends AppCompatActivity {

    public static final String TAG = "BaseActivity";

    protected SessionManager sessionManager;
    public static boolean STATUS_VIDEO_CALL = false;
    public static boolean STATUS_LIVE = false;
    protected UserApiCall userApiCall;
    private static final int PERMISSION_REQUEST_CODE = 1001;
    private RequestCallback requestCallback;

    public CustomDialogClass customDialogClass;
    private static final String SAMPLE_CROPPED_IMAGE_NAME = "cropimage";
    public boolean isDemoVersion = false; // True if running in Demo mode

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

    private View globalLuckyBagBannerView;
    private CountDownTimer globalLuckyBagTimer;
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
            if (shouldSuppressGlobalLuckyBagBanner() || args == null || args.length == 0 || args[0] == null) {
                return;
            }
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed()) {
                    return;
                }
                try {
                    showGlobalLuckyBagBanner(new JSONObject(args[0].toString()));
                } catch (Exception e) {
                    Log.e(TAG, "onGlobalBroadcastBanner failed", e);
                }
            });
        }

        @Override
        public void onLuckyBagResult(Object[] args) {
            if (shouldSuppressLuckyBagResult() || args == null || args.length == 0 || args[0] == null) {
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

    private boolean shouldSuppressGlobalLuckyBagBanner() {
        return this instanceof MainActivity
                || this instanceof WatchAudioLiveActivity
                || this instanceof HostLiveAudioActivity;
    }

    private boolean shouldSuppressLuckyBagResult() {
        return this instanceof WatchAudioLiveActivity
                || this instanceof HostLiveAudioActivity;
    }

    private FrameLayout getContentRoot() {
        return (FrameLayout) findViewById(android.R.id.content);
    }

    private void ensureGlobalLuckyBagBannerInflated() {
        if (globalLuckyBagBannerView != null) {
            return;
        }
        FrameLayout content = getContentRoot();
        if (content == null) {
            return;
        }
        globalLuckyBagBannerView = getLayoutInflater().inflate(
                R.layout.layout_global_lucky_bag_banner, content, false);
        FrameLayout.LayoutParams params = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.WRAP_CONTENT);
        params.gravity = Gravity.TOP;
        params.topMargin = (int) (85 * getResources().getDisplayMetrics().density);
        content.addView(globalLuckyBagBannerView, params);
    }

    private void showGlobalLuckyBagBanner(JSONObject raw) {
        ensureGlobalLuckyBagBannerInflated();
        if (globalLuckyBagBannerView == null) {
            return;
        }

        String bannerUrl = raw.optString("bannerUrl", "");
        String creatorAvatar = raw.optString("creatorAvatar", "");
        String liveUserId = raw.optString("liveUserId", "");
        String liveStreamingId = raw.optString("liveStreamingId", "");
        int totalValue = raw.optInt("totalValue", 0);
        int bannerDuration = LuckyBagUiHelper.resolveBannerDuration(raw);

        ImageView bannerImage = globalLuckyBagBannerView.findViewById(R.id.ivGlobalLuckyBagBanner);
        ImageView profileImage = globalLuckyBagBannerView.findViewById(R.id.ivGlobalLuckyBagProfile);
        TextView senderName = globalLuckyBagBannerView.findViewById(R.id.tvGlobalLuckyBagSender);
        TextView coinsText = globalLuckyBagBannerView.findViewById(R.id.tvGlobalLuckyBagCoins);
        TextView countdown = globalLuckyBagBannerView.findViewById(R.id.tvGlobalLuckyBagCountdown);
        TextView goButton = globalLuckyBagBannerView.findViewById(R.id.btnGlobalLuckyBagGo);

        LuckyBagUiHelper.loadBannerBackground(
                this,
                (ViewGroup) globalLuckyBagBannerView,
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
        coinsText.setText(totalValue + " coins Lucky Bag");
        countdown.setText(String.valueOf(bannerDuration));

        LuckyBagUiHelper.playAlertSound(this, raw.optString("audioUrl", ""));

        Runnable dismiss = this::dismissGlobalLuckyBagBanner;
        View.OnClickListener navigateClickListener = v -> LuckyBagUiHelper.navigateToAudioRoom(
                BaseActivity.this,
                sessionManager,
                liveUserId,
                liveStreamingId,
                dismiss);

        globalLuckyBagBannerView.setOnClickListener(navigateClickListener);
        goButton.setOnClickListener(navigateClickListener);

        if (globalLuckyBagTimer != null) {
            globalLuckyBagTimer.cancel();
        }

        globalLuckyBagBannerView.setVisibility(View.VISIBLE);
        Animation slideIn = AnimationUtils.loadAnimation(this, R.anim.anim_slide_right_to_left);
        globalLuckyBagBannerView.startAnimation(slideIn);

        globalLuckyBagTimer = new CountDownTimer(bannerDuration * 1000L, 1000) {
            @Override
            public void onTick(long millisUntilFinished) {
                countdown.setText(String.valueOf(millisUntilFinished / 1000));
            }

            @Override
            public void onFinish() {
                countdown.setText("0");
                dismissGlobalLuckyBagBanner();
            }
        };
        globalLuckyBagTimer.start();
    }

    private void dismissGlobalLuckyBagBanner() {
        if (globalLuckyBagBannerView == null || globalLuckyBagBannerView.getVisibility() != View.VISIBLE) {
            return;
        }
        if (globalLuckyBagTimer != null) {
            globalLuckyBagTimer.cancel();
            globalLuckyBagTimer = null;
        }
        Animation slideOut = AnimationUtils.loadAnimation(this, R.anim.slide_right_to_left);
        globalLuckyBagBannerView.startAnimation(slideOut);
        slideOut.setAnimationListener(new Animation.AnimationListener() {
            @Override public void onAnimationStart(Animation animation) {}
            @Override public void onAnimationRepeat(Animation animation) {}

            @Override
            public void onAnimationEnd(Animation animation) {
                globalLuckyBagBannerView.setVisibility(View.GONE);
            }
        });
    }

    private void handleGlobalLuckyBagResult(JSONObject json) {
        JSONArray winners = json.optJSONArray("winners");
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
            com.live.luplive.modelclass.UserRoot.User user = sessionManager.getUser();
            user.setDiamond(user.getDiamond() + wonCoins);
            sessionManager.saveUser(user);

            FrameLayout content = getContentRoot();
            if (content != null) {
                LuckyBagUiHelper.showCoinRain(this, content);
            }
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                if (!isFinishing() && !isDestroyed()) {
                    new DialogLuckyBagResult(
                            BaseActivity.this,
                            json.optString("luckyBagId"),
                            json.optString("creatorName", ""),
                            wonCoins);
                }
            }, 1500);
            break;
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        dismissGlobalLuckyBagBanner();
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

        if (sessionManager.getBooleanValue(Const.IS_LOGIN)) {
            if (!MySocketManager.getInstance().globalConnected && !MySocketManager.getInstance().globalConnecting) {
                getApp().initGlobalSocket();
            }
            MySocketManager.getInstance().addLiveHandler(baseLiveHandler);
        }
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
        ActivityManager manager = (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
        for (ActivityManager.RunningServiceInfo service : manager.getRunningServices(Integer.MAX_VALUE)) {
            if (FloatingButtonService.class.getName().equals(service.service.getClassName())) {
                return true;
            }
        }
        return false;
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        dismissGlobalLuckyBagBanner();
        MySocketManager.getInstance().removeLiveHandler(baseLiveHandler);
        // Clean up socket listener
        MySocketManager.getInstance().removeCallHandler(callHandler);
    }
}