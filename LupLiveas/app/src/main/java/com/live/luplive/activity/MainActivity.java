package com.live.luplive.activity;

import static com.live.luplive.live.activity.HostPKLiveActivity.isPKRunning;

import android.Manifest;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.ViewTreeObserver;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.TextView;
import android.widget.Toast;
import android.text.TextUtils;

import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;
import androidx.localbroadcastmanager.content.LocalBroadcastManager;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.DataSource;
import com.bumptech.glide.load.engine.DiskCacheStrategy;
import com.bumptech.glide.load.engine.GlideException;
import com.bumptech.glide.request.RequestListener;
import com.bumptech.glide.request.target.Target;
import com.live.luplive.BuildConfig;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.adapter.ScreenSlidePagerAdapter;
import com.live.luplive.ads.MyRewardAds;
import com.live.luplive.databinding.ActivityMainBinding;
import com.live.luplive.guestuser.activity.GuestActivity;
import com.live.luplive.live.activity.GotoLiveActivity;
import com.live.luplive.live.activity.HostPKLiveActivity;
import com.live.luplive.live.activity.WatchAudioLiveActivity;
import com.live.luplive.live.model.GiftCategoryRoot;
import com.live.luplive.live.model.GiftRoot;
import com.live.luplive.live.model.LiveStreamRoot;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.live.model.ThemeRoot;
import com.live.luplive.modelclass.LiveStatusRoot;
import com.live.luplive.modelclass.RestResponse;
import com.live.luplive.notification.FcmTokenSyncHelper;
import com.live.luplive.permission.PermissionManager;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.post.model.PostRoot;
import com.live.luplive.profile.modelclass.SvgaListRoot;
import com.live.luplive.profile.modelclass.VipPlanRoot;
import com.live.luplive.reels.activity.ReelsActivity;
import com.live.luplive.reels.model.ReliteRoot;
import com.live.luplive.reels.utils.MyExoPlayer;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.share.RoomInviteHelper;
import com.live.luplive.socket.MySocketManager;
import com.live.luplive.live.utils.LiveHandler;
import com.live.luplive.utils.NetWorkChangeReceiver;
import com.live.luplive.utils.SvgaCacheManager;
import com.live.luplive.utils.BroadcastBannerSwipeHelper;
import com.live.luplive.utils.LuckyBagUiHelper;
import com.google.gson.Gson;
import com.google.gson.JsonObject;

import org.json.JSONObject;

import java.io.File;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedList;
import java.util.List;
import java.util.Queue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

import io.branch.referral.Branch;
import io.branch.referral.BranchError;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class MainActivity extends BaseActivity implements MyRewardAds.RewardAdListener {

    private static final String TAG = "MainActivity";
    private long lastLiveStatusMs = 0L;
    private long mainOpenStartMs = 0L;
    private ActivityMainBinding binding;
    private NetWorkChangeReceiver netWorkChangeReceiver;
    private BroadcastReceiver uploadProgressReceiver;
    private boolean isUploadingLytShown = false;
    private MyRewardAds myRewardAds;
    private ExecutorService executorService;
    private ScreenSlidePagerAdapter screenSlidePagerAdapter;
    private boolean result = false;
    private boolean deferredStartupScheduled = false;

    public static int position;

    private final LiveHandler liveHandler = new LiveHandler() {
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

        @Override
        public void onWinLuckyGift(Object[] args) {
            // Lucky Gift win banners must only appear inside audio rooms, never on the
            // home/main pages. Small wins are already scoped to their room by the server;
            // big wins are broadcast globally but should still be ignored here so they
            // only surface within the audio room activities.
            if (args == null || args.length == 0 || args[0] == null) return;
            Log.d(TAG, "onWinLuckyGift ignored on main pages (room-only banner)");
        }

        @Override
        public void onBroadcastNotification(Object[] args) {
            if (args == null || args.length == 0 || args[0] == null) return;
            runOnUiThread(() -> {
                if (isFinishing() || isDestroyed()) return;
                try {
                    JSONObject raw = new JSONObject(args[0].toString());
                    JSONObject sendData = raw.optJSONObject("sendData");
                    JSONObject normalized = new JSONObject();
                    normalized.put("message", raw.optString("message", ""));
                    JSONObject data = new JSONObject();
                    data.put("image", sendData != null ? sendData.optString("senderUserImage", "") : "");
                    data.put("bannerImage", sendData != null ? sendData.optString("bannerImage", "") : "");
                    normalized.put("data", data);
                    enqueueLuckyGift(normalized);
                } catch (Exception e) {
                    Log.e(TAG, "onBroadcastNotification parse failed", e);
                }
            });
        }

        @Override
        public void onGlobalBroadcastBanner(Object[] args) {
            // Lucky Bag global broadcasts are now rendered by the unified stacked
            // banner in BaseActivity (max 2 cards, rotating). Same-room users are
            // excluded server-side, so nothing is handled here.
        }

        @Override
        public void onLuckyGift(Object[] args) {}
    };

    private final Queue<JSONObject> luckyGiftQueue = new LinkedList<>();
    private boolean isLuckyAnimating = false;
    private android.os.CountDownTimer bannerCountdownTimer;

    @Override
    protected void onStart() {
        super.onStart();
        MainApplication.isAppOpen = true;
        if (binding.shimmer != null && binding.shimmer.getVisibility() == View.VISIBLE) {
            binding.shimmer.startShimmer();
        }

        // Register receiver for upload progress
        setupProgressReceiver();
        IntentFilter filter = new IntentFilter();
        filter.addAction(Const.UPLOAD_PROGRESS);
        filter.addAction(Const.PROGRESS_DONE);
        filter.addAction(Const.UPLOAD_SUCCESS);
        LocalBroadcastManager.getInstance(this).registerReceiver(uploadProgressReceiver, filter);

        // Init Branch SDK for deep links
        Branch branch = Branch.getInstance();
        branch.initSession(new Branch.BranchReferralInitListener() {
            @Override
            public void onInitFinished(JSONObject referringParams, BranchError error) {
                if (error == null) {
                    Log.i("BRANCH SDK", referringParams.toString());
                } else {
                    Log.i("BRANCH SDK", error.getMessage());
                }
            }
        }, this.getIntent().getData(), this);
    }

    @Override
    public void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        this.setIntent(intent);
        checkAndHandleDeepLink(intent);
    }

    private void checkAndHandleDeepLink(Intent intent) {
        if (intent == null) return;

        String roomId = intent.getStringExtra("DEEP_LINK_ROOM_ID");
        String roomType = intent.getStringExtra("DEEP_LINK_ROOM_TYPE");
        String refCode = intent.getStringExtra("DEEP_LINK_REF_CODE");

        android.net.Uri uri = intent.getData();
        if (uri != null) {
            Log.d(TAG, "MainActivity direct DeepLink URI: " + uri.toString());
            RoomInviteHelper.Parsed parsed = RoomInviteHelper.parseUri(uri);
            if (!TextUtils.isEmpty(parsed.roomId)) roomId = parsed.roomId;
            if (!TextUtils.isEmpty(parsed.roomType)) roomType = parsed.roomType;
            if (!TextUtils.isEmpty(parsed.refCode)) refCode = parsed.refCode;
        }

        if (TextUtils.isEmpty(roomId)) {
            RoomInviteHelper.Parsed pending = RoomInviteHelper.takePending(this);
            if (!TextUtils.isEmpty(pending.roomId)) roomId = pending.roomId;
            if (!TextUtils.isEmpty(pending.roomType) && TextUtils.isEmpty(roomType)) roomType = pending.roomType;
            if (!TextUtils.isEmpty(pending.refCode) && TextUtils.isEmpty(refCode)) refCode = pending.refCode;
        } else {
            RoomInviteHelper.takePending(this);
        }

        intent.removeExtra("DEEP_LINK_ROOM_ID");
        intent.removeExtra("DEEP_LINK_ROOM_TYPE");
        intent.removeExtra("DEEP_LINK_REF_CODE");

        if (!TextUtils.isEmpty(roomId)) {
            final String finalRoomId = roomId;
            final String finalRoomType = !TextUtils.isEmpty(roomType) ? roomType : "voice_room";
            final String finalRefCode = refCode != null ? refCode : "";
            Log.d(TAG, "Triggering deep link join: roomId=" + finalRoomId + ", roomType=" + finalRoomType);
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                joinRoomByDeepLink(finalRoomId, finalRoomType, finalRefCode, 0);
            }, 600L);
        }
    }

    private void joinRoomByDeepLink(String roomId, String roomType, String refCode, int retry) {
        if (isFinishing() || isDestroyed()) return;
        if (retry == 0) {
            Toast.makeText(this, "Joining room...", Toast.LENGTH_SHORT).show();
        }

        RetrofitBuilder.create().resolveRoomInvite(refCode, roomId, "").enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                if (response.isSuccessful() && response.body() != null
                        && response.body().has("status")
                        && response.body().get("status").getAsBoolean()
                        && response.body().has("isLive")
                        && response.body().get("isLive").getAsBoolean()) {
                    openResolvedLiveRoom(response.body());
                    return;
                }
                joinRoomBySocket(roomId, roomType, retry);
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
                joinRoomBySocket(roomId, roomType, retry);
            }
        });
    }

    private void openResolvedLiveRoom(JsonObject body) {
        try {
            boolean isAudio = body.has("isAudio") && body.get("isAudio").getAsBoolean();
            JsonObject liveUserData = body.has("liveUser") && body.get("liveUser").isJsonObject()
                    ? body.getAsJsonObject("liveUser") : null;
            if (isAudio) {
                LiveStreamRoot.LiveUser userDummy = liveUserData != null
                        ? new Gson().fromJson(liveUserData.toString(), LiveStreamRoot.LiveUser.class)
                        : new LiveStreamRoot.LiveUser();
                Intent audioIntent = new Intent(MainActivity.this, WatchAudioLiveActivity.class);
                audioIntent.putExtra(Const.DATA, new Gson().toJson(userDummy));
                startActivity(audioIntent);
            } else {
                PkAudioLiveUserRoot.UsersItem socketUser = liveUserData != null
                        ? new Gson().fromJson(liveUserData.toString(), PkAudioLiveUserRoot.UsersItem.class)
                        : new PkAudioLiveUserRoot.UsersItem();
                Intent videoIntent = new Intent(MainActivity.this, HostPKLiveActivity.class);
                videoIntent.putExtra(Const.IS_HOST, false);
                videoIntent.putExtra(Const.DATA, new Gson().toJson(socketUser));
                startActivity(videoIntent);
            }
        } catch (Exception e) {
            Log.e(TAG, "Error opening resolved live room", e);
        }
    }

    private void joinRoomBySocket(String roomId, String roomType, int retry) {
        try {
            boolean isAudio = "voice_room".equalsIgnoreCase(roomType) || "audio".equalsIgnoreCase(roomType);
            JSONObject json = new JSONObject();
            json.put("liveStreamingId", roomId);
            json.put("type", isAudio ? "audio" : "other");
            if (sessionManager.getUser() != null) {
                json.put("joinUserId", sessionManager.getUser().getId());
            }

            if (MySocketManager.getInstance().getSocket() != null
                    && MySocketManager.getInstance().getSocket().connected()) {
                MySocketManager.getInstance().getSocket().emit("singleLiveUser", json);

                MySocketManager.getInstance().getSocket().once(Const.DUMMY, args -> {
                    runOnUiThread(() -> {
                        if (args != null && args.length > 0 && args[0] != null) {
                            try {
                                if (isAudio) {
                                    LiveStreamRoot.LiveUser userDummy =
                                            new Gson().fromJson(args[0].toString(), LiveStreamRoot.LiveUser.class);
                                    if (userDummy != null) {
                                        Intent audioIntent = new Intent(MainActivity.this, WatchAudioLiveActivity.class);
                                        audioIntent.putExtra(Const.DATA, new Gson().toJson(userDummy));
                                        startActivity(audioIntent);
                                    }
                                } else {
                                    PkAudioLiveUserRoot.UsersItem socketUser =
                                            new Gson().fromJson(args[0].toString(), PkAudioLiveUserRoot.UsersItem.class);
                                    if (socketUser != null) {
                                        Intent videoIntent = new Intent(MainActivity.this, HostPKLiveActivity.class);
                                        videoIntent.putExtra(Const.IS_HOST, false);
                                        videoIntent.putExtra(Const.DATA, new Gson().toJson(socketUser));
                                        startActivity(videoIntent);
                                    }
                                }
                            } catch (Exception e) {
                                Log.e(TAG, "Error joining room from deep link", e);
                            }
                        }
                    });
                });

                MySocketManager.getInstance().getSocket().once(Const.IS_LIVE_USER, args -> {
                    runOnUiThread(() -> {
                        Toast.makeText(MainActivity.this, "This live room has ended", Toast.LENGTH_SHORT).show();
                    });
                });
            } else if (retry < 8) {
                new Handler(Looper.getMainLooper()).postDelayed(
                        () -> joinRoomBySocket(roomId, roomType, retry + 1),
                        800L
                );
            } else {
                Toast.makeText(this, "Unable to join room at this time", Toast.LENGTH_SHORT).show();
            }
        } catch (Exception e) {
            Log.e(TAG, "Error initiating deep link room join", e);
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        mainOpenStartMs = System.currentTimeMillis();
        // #region debug-point D:main-create
        JSONObject mainCreateData = new JSONObject();
        try {
            mainCreateData.put("activity", "MainActivity");
            mainCreateData.put("savedInstanceStateNull", savedInstanceState == null);
        } catch (Exception ignored) {
        }
        reportAudioRoomLagDebug("D", "MainActivity.onCreate",
                "[DEBUG] MainActivity onCreate entered", mainCreateData);
        // #endregion
        binding = DataBindingUtil.setContentView(this, R.layout.activity_main);
        getWindow().setStatusBarColor(Color.parseColor("#2F0A44"));

        // Init socket connection if not connected
        if (!MySocketManager.getInstance().globalConnecting || !MySocketManager.getInstance().globalConnected) {
            getApp().initGlobalSocket();
        }
        Log.e(TAG, "onCreate: globalConnecting" + MySocketManager.getInstance().globalConnecting);
        Log.e(TAG, "onCreate: globalConnected" + MySocketManager.getInstance().globalConnected);
        MySocketManager.getInstance().addLiveHandler(liveHandler);

        // Start shimmer (loading UI)
        binding.mainLayout.setVisibility(View.INVISIBLE);
        binding.shimmer.setVisibility(View.VISIBLE);
        binding.shimmer.startShimmer();

        // #region debug-point D:main-after-core-init
        JSONObject mainCoreInitData = new JSONObject();
        try {
            mainCoreInitData.put("elapsedSinceMainOpenStart", System.currentTimeMillis() - mainOpenStartMs);
            mainCoreInitData.put("globalConnecting", MySocketManager.getInstance().globalConnecting);
            mainCoreInitData.put("globalConnected", MySocketManager.getInstance().globalConnected);
        } catch (Exception ignored) {
        }
        reportAudioRoomLagDebug("D", "MainActivity.onCreate.afterCoreInit",
                "[DEBUG] MainActivity core init completed", mainCoreInitData);
        // #endregion

        initMain();
        // #region debug-point D:main-after-initmain
        JSONObject mainAfterInitData = new JSONObject();
        try {
            mainAfterInitData.put("elapsedSinceMainOpenStart", System.currentTimeMillis() - mainOpenStartMs);
        } catch (Exception ignored) {
        }
        reportAudioRoomLagDebug("D", "MainActivity.onCreate.afterInitMain",
                "[DEBUG] MainActivity initMain completed", mainAfterInitData);
        // #endregion
        LuckyBagUiHelper.refreshBroadcastBanners(sessionManager);
        BroadcastBannerSwipeHelper.attach(binding.lytLuckyGift, this::dismissBroadcastBannerImmediate);

        checkAndHandleDeepLink(getIntent());
    }

    private void enqueueLuckyGift(JSONObject jsonObject) {
        luckyGiftQueue.offer(jsonObject);
        if (!isLuckyAnimating) {
            showNextLuckyGift();
        }
    }

    private void showNextLuckyGift() {
        if (luckyGiftQueue.isEmpty()) {
            isLuckyAnimating = false;
            return;
        }

        isLuckyAnimating = true;
        JSONObject jsonObject = luckyGiftQueue.poll();

        try {
            boolean isLuckyBag = jsonObject.optBoolean("isLuckyBag", false);
            String message = jsonObject.getString("message");
            JSONObject data = jsonObject.getJSONObject("data");
            String imageUrl = data.getString("image");
            String bannerUrl = data.optString("bannerImage", "");
            if (TextUtils.isEmpty(bannerUrl)) {
                bannerUrl = LuckyBagUiHelper.resolveActiveBroadcastGiftBannerUrl(sessionManager);
            }

            LuckyBagUiHelper.loadBannerBackground(
                    MainActivity.this,
                    binding.lytLuckyGift,
                    binding.ivLuckyGiftBanner,
                    bannerUrl,
                    R.drawable.broadcast_notification1);

            if (isLuckyBag) {
                binding.lytNormalLuckyGiftDetails.setVisibility(View.GONE);
                binding.lytLuckyBagBannerDetails.setVisibility(View.VISIBLE);

                com.live.luplive.utils.LuckyBagUiHelper.playAlertSound(
                        MainActivity.this, jsonObject.optString("audioUrl", ""));

                String creatorAvatar = jsonObject.optString("creatorAvatar", "");
                String fullAvatarUrl = creatorAvatar;
                if (!TextUtils.isEmpty(creatorAvatar) && !creatorAvatar.startsWith("http")) {
                    fullAvatarUrl = com.live.luplive.BuildConfig.BASE_URL + creatorAvatar;
                }

                Glide.with(MainActivity.this)
                        .load(fullAvatarUrl)
                        .placeholder(R.drawable.profile_placeholder)
                        .circleCrop()
                        .into(binding.ivLuckyBagBannerProfile);

                binding.tvLuckyBagBannerSenderName.setText(jsonObject.optString("creatorName", ""));
                binding.tvLuckyBagBannerCoins.setText(jsonObject.optInt("totalValue", 0) + " coins Lucky Bag");

                String targetLiveStreamingId = jsonObject.optString("liveStreamingId", "");
                String targetLiveUserId = jsonObject.optString("liveUserId", "");
                View.OnClickListener navigateClickListener = v -> {
                    if (bannerCountdownTimer != null) {
                        bannerCountdownTimer.cancel();
                    }
                    LuckyBagUiHelper.navigateToAudioRoom(
                            MainActivity.this,
                            sessionManager,
                            targetLiveUserId,
                            targetLiveStreamingId,
                            this::dismissBanner);
                };
                binding.lytLuckyGift.setOnClickListener(navigateClickListener);
                binding.btnLuckyBagBannerGo.setOnClickListener(navigateClickListener);

                int bannerDuration = com.live.luplive.utils.LuckyBagUiHelper.resolveBannerDuration(jsonObject);
                binding.tvLuckyBagBannerCountdown.setText(String.valueOf(bannerDuration));

                if (bannerCountdownTimer != null) {
                    bannerCountdownTimer.cancel();
                }

                binding.lytLuckyGift.setVisibility(View.VISIBLE);
                Animation slideIn = AnimationUtils.loadAnimation(MainActivity.this, R.anim.anim_slide_right_to_left);
                binding.lytLuckyGift.startAnimation(slideIn);

                bannerCountdownTimer = new android.os.CountDownTimer(bannerDuration * 1000L, 1000) {
                    @Override
                    public void onTick(long millisUntilFinished) {
                        binding.tvLuckyBagBannerCountdown.setText(String.valueOf(millisUntilFinished / 1000));
                    }

                    @Override
                    public void onFinish() {
                        binding.tvLuckyBagBannerCountdown.setText("0");
                        dismissBanner();
                    }
                }.start();

            } else {
                binding.lytNormalLuckyGiftDetails.setVisibility(View.VISIBLE);
                binding.lytLuckyBagBannerDetails.setVisibility(View.GONE);

                if (!TextUtils.isEmpty(imageUrl)) {
                    Glide.with(MainActivity.this)
                            .load(imageUrl)
                            .placeholder(R.drawable.profile_placeholder)
                            .circleCrop()
                            .into(binding.ivLuckyGiftProfile);
                    binding.ivLuckyGiftProfile.setVisibility(View.VISIBLE);
                } else {
                    binding.ivLuckyGiftProfile.setVisibility(View.GONE);
                }

                binding.tvMessage.setText(message);
                binding.lytLuckyGift.setOnClickListener(null);

                startLuckyGiftAnimation(3);
            }
        } catch (Exception e) {
            Log.e(TAG, "showNextLuckyGift failed", e);
            isLuckyAnimating = false;
        }
    }

    private void startLuckyGiftAnimation(int displayDurationSeconds) {
        binding.lytLuckyGift.setVisibility(View.VISIBLE);

        Animation slideIn = AnimationUtils.loadAnimation(MainActivity.this, R.anim.anim_slide_right_to_left);
        binding.lytLuckyGift.startAnimation(slideIn);

        slideIn.setAnimationListener(new Animation.AnimationListener() {
            @Override
            public void onAnimationStart(Animation animation) {}

            @Override
            public void onAnimationEnd(Animation animation) {
                new Handler(Looper.getMainLooper()).postDelayed(() -> {
                    if (binding.lytLuckyGift.getVisibility() != View.VISIBLE) return;

                    Animation slideOut = AnimationUtils.loadAnimation(MainActivity.this, R.anim.slide_right_to_left);
                    binding.lytLuckyGift.startAnimation(slideOut);

                    slideOut.setAnimationListener(new Animation.AnimationListener() {
                        @Override
                        public void onAnimationStart(Animation animation) {}

                        @Override
                        public void onAnimationEnd(Animation animation) {
                            binding.lytLuckyGift.setVisibility(View.GONE);
                            if (bannerCountdownTimer != null) {
                                bannerCountdownTimer.cancel();
                            }
                            isLuckyAnimating = false;
                            showNextLuckyGift();
                        }

                        @Override
                        public void onAnimationRepeat(Animation animation) {}
                    });
                }, displayDurationSeconds * 1000L);
            }

            @Override
            public void onAnimationRepeat(Animation animation) {}
        });
    }

    private void dismissBroadcastBannerImmediate() {
        runOnUiThread(() -> {
            if (bannerCountdownTimer != null) {
                bannerCountdownTimer.cancel();
                bannerCountdownTimer = null;
            }
            binding.lytLuckyGift.setVisibility(View.GONE);
            isLuckyAnimating = false;
            showNextLuckyGift();
        });
    }

    private void dismissBanner() {
        runOnUiThread(() -> {
            if (binding.lytLuckyGift.getVisibility() == View.VISIBLE) {
                Animation slideOut = AnimationUtils.loadAnimation(MainActivity.this, R.anim.slide_right_to_left);
                binding.lytLuckyGift.startAnimation(slideOut);
                slideOut.setAnimationListener(new Animation.AnimationListener() {
                    @Override
                    public void onAnimationStart(Animation animation) {}

                    @Override
                    public void onAnimationEnd(Animation animation) {
                        binding.lytLuckyGift.setVisibility(View.GONE);
                        if (bannerCountdownTimer != null) {
                            bannerCountdownTimer.cancel();
                        }
                        isLuckyAnimating = false;
                        showNextLuckyGift();
                    }

                    @Override
                    public void onAnimationRepeat(Animation animation) {}
                });
            }
        });
    }

    // -------------------- Gift Handling -----------------------
    public void getGiftCategory() {
        Call<GiftCategoryRoot> call = RetrofitBuilder.create().getGiftCatalog();
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<GiftCategoryRoot> call, Response<GiftCategoryRoot> response) {
                if (response.isSuccessful() && response.body() != null) {
                    GiftCategoryRoot giftCategoryRoot = response.body();
                    List<GiftCategoryRoot.CategoryItem> categoryItems = giftCategoryRoot.getResolvedCategoryItems();

                    if (giftCategoryRoot.isStatus() && categoryItems != null && !categoryItems.isEmpty()) {
                        sessionManager.saveGiftCategories(categoryItems);
                        cacheAndPreloadGiftCatalog(categoryItems);

                        Log.d(TAG, "onResponse: Gift catalog saved successfully. Total categories: " + categoryItems.size());
                        Log.d(TAG, "onResponse: Categories: " + sessionManager.getGiftCategoriesList().toString());
                    } else {
                        Log.w(TAG, "onResponse: No gift catalog found or status is false.");
                    }
                } else {
                    Log.e(TAG, "onResponse: Failed to fetch gift catalog. Code: " + response.code());
                }
            }

            @Override
            public void onFailure(Call<GiftCategoryRoot> call, Throwable t) {
                Log.e(TAG, "onFailure: Error fetching gift catalog", t);
            }
        });
    }

    private void cacheAndPreloadGiftCatalog(List<GiftCategoryRoot.CategoryItem> categories) {
        for (GiftCategoryRoot.CategoryItem category : categories) {
            if (category == null || category.getId() == null) {
                continue;
            }

            List<GiftRoot.GiftItem> gifts = category.getGift();
            if (gifts == null || gifts.isEmpty()) {
                sessionManager.saveGiftsList(category.getId(), new ArrayList<>());
                continue;
            }

            sessionManager.saveGiftsList(category.getId(), gifts);
            preloadGiftImages(gifts);
        }
    }

    private void preloadGiftImages(List<GiftRoot.GiftItem> gifts) {
        ensurePreloadExecutor();
        // Preload SVGA & image gifts into cache
        for (GiftRoot.GiftItem gift : gifts) {
            if (gift.getType() == 2) {
                // SVGA: download the .svga binary into your own cache
                String animationPath = gift.getAnimationMediaPath();
                if (animationPath == null || animationPath.isEmpty()) {
                    continue;
                }
                String svgaUrl = animationPath.startsWith("http://") || animationPath.startsWith("https://")
                        ? animationPath
                        : BuildConfig.BASE_URL + animationPath;
                executorService.execute(() -> {
                    SvgaCacheManager.downloadAndCacheSvga(svgaUrl, MainActivity.this);
                    Log.d(TAG, "SVGA prefetch queued: " + svgaUrl);
                });
            } else {
                // Static image: let Glide warm the disk & memory cache
                String imageUrl = BuildConfig.BASE_URL + gift.getImage();

                if (!isFinishing() && !isDestroyed()) {
                    Glide.with(this)
                            .load(imageUrl)
                            .diskCacheStrategy(DiskCacheStrategy.ALL)
                            .preload();
                }
            }
        }
    }

    public void initMain() {
        startNetworkReceiver();
        setupProgressReceiver();
        handleBranchData();
        setupViewPager();
        setupBottomNavigation();

        applyLiveIconVisibility(sessionManager == null || sessionManager.isGlobalLiveEnabled());
        // binding.ivLive removed
        
        revealMainContentWhenReady(); // Fade in main content after loading
    }

    private void scheduleDeferredStartupWork() {
        if (deferredStartupScheduled) {
            return;
        }
        deferredStartupScheduled = true;
        new Handler(Looper.getMainLooper()).post(() -> {
            if (isFinishing() || isDestroyed()) {
                return;
            }
            if (myRewardAds == null) {
                myRewardAds = new MyRewardAds(this, this);
            }
            FcmTokenSyncHelper.syncCurrentToken(this);
            getAdsKeys();
            getStickers();
            getVipPlan();
            getBackgroundTheme();
            makeOnlineUser();
            checkUserPlan();
            refreshGlobalLiveStatus();

            // Run catalog/frame/entry preload after the shell UI is already visible.
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                if (isFinishing() || isDestroyed()) {
                    return;
                }
                getGiftCategory();
                getFrame();
                getEntry();
            }, 1500);
        });
    }

    private void applyLiveIconVisibility(boolean isLiveEnabled) {
        // Green button removed as per design
    }

    private void refreshGlobalLiveStatus() {
        RetrofitBuilder.create().getLiveStatus().enqueue(new Callback<LiveStatusRoot>() {
            @Override
            public void onResponse(Call<LiveStatusRoot> call, Response<LiveStatusRoot> response) {
                if (!response.isSuccessful() || response.body() == null || !response.body().isStatus()) {
                    return;
                }

                boolean isLiveEnabled = response.body().isLiveEnabled();
                sessionManager.setGlobalLiveEnabled(isLiveEnabled);
                applyLiveIconVisibility(isLiveEnabled);
                PermissionManager.refresh(sessionManager, null);
            }

            @Override
            public void onFailure(Call<LiveStatusRoot> call, Throwable t) {
                Log.d(TAG, "Failed to refresh global live status: " + t.getMessage());
            }
        });
    }

    private void handleBranchData() {
        Intent intent = getIntent();
        String branchData = intent.getStringExtra(Const.DATA);
        String type = intent.getStringExtra(Const.TYPE);
        if (branchData != null && !branchData.isEmpty()) {
            if (type.equals("POST")) {
                PostRoot.PostItem post = new Gson().fromJson(branchData, PostRoot.PostItem.class);
                List<PostRoot.PostItem> list = new ArrayList<>();
                list.add(post);
                startActivity(new Intent(this, FeedListActivity.class)

                        .putExtra(Const.POSITION, 0)
                        .putExtra(Const.DATA, new Gson().toJson(list)));
            } else if (type.equals("RELITE")) {
                ReliteRoot.VideoItem post = new Gson().fromJson(branchData, ReliteRoot.VideoItem.class);
                List<ReliteRoot.VideoItem> list = new ArrayList<>();
                list.add(post);
                startActivity(new Intent(this, ReelsActivity.class).putExtra(Const.POSITION, 0).putExtra(Const.DATA, new Gson().toJson(list)));
            } else if (type.equals("PROFILE")) {
                String userId = branchData;
                startActivity(new Intent(this, GuestActivity.class).putExtra(Const.USERID, userId));

            } else if (type.equals("LIVE")) {
                LiveStreamRoot.LiveUser usersItem = new Gson().fromJson(branchData, LiveStreamRoot.LiveUser.class);      // this is for pk
                Log.d("TAG", "handleBranchData: live  " + usersItem.toString());
                startActivity(new Intent(this, HostPKLiveActivity.class).putExtra(Const.DATA, new Gson().toJson(usersItem)));
            } else if (type.equals("AUDIO_LIVE")) {
                PkAudioLiveUserRoot.UsersItem usersItem = new Gson().fromJson(branchData, PkAudioLiveUserRoot.UsersItem.class);
                startActivity(new Intent(this, WatchAudioLiveActivity.class).putExtra(Const.DATA, new Gson().toJson(usersItem)));
            }
        }
    }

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
                                Log.w(TAG, "onResponse: User status is false.");
                            }
                        } else {
                            Log.e(TAG, "onResponse: Failed to mark user online. Code: " + response.code());
                        }
                    }

                    @Override
                    public void onFailure(Call<RestResponse> call, Throwable t) {
                        Log.e(TAG, "onFailure: Error making user online", t);
                    }
                });
            } catch (Exception e) {
                Log.e(TAG, "Exception while making user online", e);
            }
        }
    }

    private void setupViewPager() {
        // Lock swipe navigation, only nav via bottom menu
        screenSlidePagerAdapter = new ScreenSlidePagerAdapter(this);
        binding.viewpagerMain.setAdapter(screenSlidePagerAdapter);
        binding.viewpagerMain.setUserInputEnabled(false);
        // #region debug-point D:main-viewpager
        JSONObject viewPagerData = new JSONObject();
        try {
            viewPagerData.put("elapsedSinceMainOpenStart", System.currentTimeMillis() - mainOpenStartMs);
        } catch (Exception ignored) {
        }
        reportAudioRoomLagDebug("D", "MainActivity.setupViewPager",
                "[DEBUG] MainActivity viewpager attached", viewPagerData);
        // #endregion
    }

    private void setupBottomNavigation() {
        if (binding.curvedBackground != null) {
            // Tab click listeners
            binding.tabHome.setOnClickListener(v -> selectTab(0));
            binding.tabMeetRoom.setOnClickListener(v -> {
                // Meet Room / Random Call opens new Activity
                Intent intent = new Intent(MainActivity.this, GotoLiveActivity.class);
                startActivity(intent);
            });
            binding.tabPost.setOnClickListener(v -> selectTab(2));
            binding.tabMessage.setOnClickListener(v -> selectTab(3));

            // Select initial tab
            binding.tabHome.post(() -> selectTab(0));
        }
    }

    private void selectTab(int index) {
        position = index;
        setViewPagerItem(index);
        
        // Reset all tabs
        binding.iconHome.setVisibility(View.VISIBLE);
        binding.textHome.setTextColor(Color.parseColor("#8C8C8C"));
        binding.iconMeetRoom.setVisibility(View.VISIBLE);
        binding.textMeetRoom.setTextColor(Color.parseColor("#8C8C8C"));
        binding.iconPost.setVisibility(View.VISIBLE);
        binding.textPost.setTextColor(Color.parseColor("#8C8C8C"));
        binding.iconMessage.setVisibility(View.VISIBLE);
        binding.textMessage.setTextColor(Color.parseColor("#8C8C8C"));
        
        View selectedTab = null;
        int iconRes = R.drawable.homenew;
        
        if (index == 0) {
            selectedTab = binding.tabHome;
            binding.iconHome.setVisibility(View.INVISIBLE);
            binding.textHome.setTextColor(Color.parseColor("#00B3FF"));
            iconRes = R.drawable.homenew;
        } else if (index == 2) {
            selectedTab = binding.tabPost;
            binding.iconPost.setVisibility(View.INVISIBLE);
            binding.textPost.setTextColor(Color.parseColor("#00B3FF"));
            iconRes = R.drawable.postnew;
        } else if (index == 3) {
            selectedTab = binding.tabMessage;
            binding.iconMessage.setVisibility(View.INVISIBLE);
            binding.textMessage.setTextColor(Color.parseColor("#00B3FF"));
            iconRes = R.drawable.meesengnew;
        }

        if (selectedTab != null) {
            binding.floatingIcon.setImageResource(iconRes);
            
            // Calculate center of selected tab
            float targetX = selectedTab.getX() + (selectedTab.getWidth() / 2f);
            
            // Animate curved background
            binding.curvedBackground.animateCurveTo(targetX);
            
            // Animate floating circle horizontally
            float circleTargetX = targetX - (binding.floatingCircle.getWidth() / 2f);
            binding.floatingCircle.animate()
                .x(circleTargetX)
                .setDuration(400)
                .setInterpolator(new android.view.animation.OvershootInterpolator(0.8f))
                .start();
        }
    }

    public void changeFragment(int position, int id) {
        this.position = position;
        selectTab(position);
    }

    private void setViewPagerItem(int position) {
        Log.d(TAG, "Setting ViewPager position to: " + position);
        if (binding.viewpagerMain != null) {
            binding.viewpagerMain.setCurrentItem(position, false);
        }
    }

    private void setupProgressReceiver() {
        uploadProgressReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                String action = intent.getAction();

                if (Const.UPLOAD_PROGRESS.equals(action)) {
                    int progress = intent.getIntExtra("progress", 0);
                    Log.d(TAG, "Upload progress: " + progress + "%");

                    if (!isUploadingLytShown && binding.uploadingImageLyt != null) {
                        isUploadingLytShown = true;
                        binding.uploadingImageLyt.setVisibility(View.VISIBLE);
                        Animation animation = AnimationUtils.loadAnimation(MainActivity.this, R.anim.slide_down);
                        binding.uploadingImageLyt.startAnimation(animation);
                    }

                    if (binding.uploadingProgress != null && binding.progressPercentage != null) {
                        binding.uploadingProgress.setProgress(progress);
                        binding.progressPercentage.setText(progress + "%");
                    }

                } else if (Const.PROGRESS_DONE.equals(action)) {
                    Log.d(TAG, "Upload complete. Hiding progress UI.");
                    if (binding.uploadingImageLyt != null) {
                        isUploadingLytShown = false;
                        Animation animation = AnimationUtils.loadAnimation(MainActivity.this, R.anim.slide_up);
                        binding.uploadingImageLyt.startAnimation(animation);
                        binding.uploadingImageLyt.setVisibility(View.GONE);
                    }
                } else if (Const.UPLOAD_SUCCESS.equals(action)) {
                    Log.d(TAG, "Upload successful. Show success message or update UI here.");
                    Toast.makeText(MainActivity.this, "Upload completed!", Toast.LENGTH_SHORT).show();
                }

            }
        };
    }


    private void startNetworkReceiver() {
        // Show/hide internet status banner
        netWorkChangeReceiver = new NetWorkChangeReceiver(this::updateInternetUI);
        registerReceiver(netWorkChangeReceiver, new IntentFilter(ConnectivityManager.CONNECTIVITY_ACTION));
    }

    private void updateInternetUI(Boolean isOnline) {
        TextView tvInternetStatus = findViewById(R.id.tv_internet_status);
        if (tvInternetStatus != null) {
            if (isOnline) {
                if (tvInternetStatus.getVisibility() == View.VISIBLE) {
                    tvInternetStatus.setText(R.string.back_online);
                    tvInternetStatus.setBackgroundColor(ContextCompat.getColor(this, R.color.green));
                    new Handler().postDelayed(() -> slideToTop(tvInternetStatus), 300);
                }
            } else {
                tvInternetStatus.setText(R.string.no_internet_connection);
                tvInternetStatus.setBackgroundColor(ContextCompat.getColor(this, R.color.red));
                if (tvInternetStatus.getVisibility() == View.GONE) {
                    slideToBottom(tvInternetStatus);
                }
            }
        }
    }

    private void slideToTop(View view) {
        if (view != null) {
            Animation animation = AnimationUtils.loadAnimation(this, R.anim.enter_up);
            view.startAnimation(animation);
            view.setVisibility(View.GONE);
        }
    }

    private void slideToBottom(View view) {
        if (view != null) {
            Animation animation = AnimationUtils.loadAnimation(this, R.anim.enter_down);
            view.startAnimation(animation);
            view.setVisibility(View.VISIBLE);
        }
    }

    private void checkUserPlan() {
        if (sessionManager.getUser() != null) {
            Call<RestResponse> call = RetrofitBuilder.create().checkUserPlan(sessionManager.getUser().getId());
            call.enqueue(new Callback<>() {
                @Override
                public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                    if (response.isSuccessful() && response.body() != null) {
                        RestResponse responseBody = response.body();
                        if (responseBody.isStatus()) {
                            Log.d(TAG, "User plan is valid: " + responseBody.getMessage());
                        } else {
                            Log.w(TAG, "User plan is not valid: " + responseBody.getMessage());
                        }
                    } else {
                        Log.e(TAG, "Failed to fetch user plan. Response code: " + response.code());
                    }
                }

                @Override
                public void onFailure(Call<RestResponse> call, Throwable t) {
                    Log.e(TAG, "Error checking user plan", t);
                }
            });
        }
    }

    @Override
    protected void onResume() {
        super.onResume();

        if (isPKRunning) binding.pkLayout.setVisibility(View.VISIBLE);
        else binding.pkLayout.setVisibility(View.GONE);

        applyLiveIconVisibility(sessionManager == null || sessionManager.isGlobalLiveEnabled());
        // Throttle: only hit /live-status if >60s since last refresh
        long now = System.currentTimeMillis();
        if (now - lastLiveStatusMs > 60_000L) {
            lastLiveStatusMs = now;
            refreshGlobalLiveStatus();
        }

        // Force stop ExoPlayer if not in Relites tab
        if (binding.viewpagerMain.getCurrentItem() != 2) {
            MyExoPlayer.getInstance().stopAndReleasePlayer();
        }
    }

    @Override
    protected void onStop() {
        super.onStop();
        if (uploadProgressReceiver != null) {
            LocalBroadcastManager.getInstance(this).unregisterReceiver(uploadProgressReceiver);
            if (binding.shimmer != null) binding.shimmer.stopShimmer();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (uploadProgressReceiver != null) {
            LocalBroadcastManager.getInstance(this).unregisterReceiver(uploadProgressReceiver);
        }
    }

    @Override
    protected void onDestroy() {
        try {
            unregisterReceiver(netWorkChangeReceiver);
        } catch (Exception e) {
            e.printStackTrace();
        }
        try {
            MySocketManager.getInstance().removeLiveHandler(liveHandler);
        } catch (Exception ignored) {}
        if (executorService != null) {
            executorService.shutdown();
            try {
                if (!executorService.awaitTermination(200, TimeUnit.MILLISECONDS)) {
                    executorService.shutdownNow();
                }
            } catch (InterruptedException interruptedException) {
                executorService.shutdownNow();
                Thread.currentThread().interrupt();
            }
        }
        MainApplication.isAppOpen = false;
        super.onDestroy();
    }

    @Override
    public void onBackPressed() {
        if (binding.viewpagerMain != null && binding.viewpagerMain.getCurrentItem() == 0) {
            new PopupBuilder(this).showExitPopup(super::onBackPressed);
        } else if (binding.viewpagerMain != null) {
            selectTab(0);
        }
    }

    @Override
    public void onAdClosed() {

    }

    @Override
    public void onEarned() {

    }

    public void getVipPlan() {
        Call<VipPlanRoot> call = RetrofitBuilder.create().getVipPlan();
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<VipPlanRoot> call, Response<VipPlanRoot> response) {
                if (response.isSuccessful() && response.body() != null) {
                    VipPlanRoot root = response.body();

                    if (root.isStatus() && !root.getVipPlan().isEmpty()) {
                        sessionManager.saveVipPlan(response.body().getVipPlan());
                    } else {
                        Log.e(TAG, "Unsuccessful response or null body");
                    }
                }
            }

            @Override
            public void onFailure(Call<VipPlanRoot> call, Throwable t) {
                Log.e(TAG, "Failed to fetch VIP Plan", t);
            }
        });

    }

    private void getBackgroundTheme() {
        Call<ThemeRoot> call = RetrofitBuilder.create().getTheme();

        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<ThemeRoot> call, Response<ThemeRoot> response) {
                if (response.isSuccessful() && response.body() != null) {
                    ThemeRoot themeRoot = response.body();
                    List<ThemeRoot.ThemeItem> themeList = themeRoot.getTheme();

                    if (themeList == null || themeList.isEmpty()) {
                        Log.w(TAG, "No themes found in the response.");
                        return;
                    }

                    for (ThemeRoot.ThemeItem item : themeList) {
                        if (item.isDefault()) {
                            String defaultThemePath = item.getTheme();
                            Log.d(TAG, "Default theme saved: " + defaultThemePath);

                            sessionManager.saveStringValue("isDefaultBackground", defaultThemePath);
                            break;
                        }
                    }

                    Log.w(TAG, "No default theme found in the response.");
                } else {
                    Log.e(TAG, "Response error: " + response.code());
                }
            }

            @Override
            public void onFailure(Call<ThemeRoot> call, Throwable t) {
                Log.e(TAG, "API call failed: " + t.getMessage());
            }
        });
    }

    private void revealMainContentWhenReady() {
        final View root = binding.getRoot();
        root.getViewTreeObserver().addOnPreDrawListener(new ViewTreeObserver.OnPreDrawListener() {
            @Override
            public boolean onPreDraw() {
                root.getViewTreeObserver().removeOnPreDrawListener(this);
                // #region debug-point D:main-predraw
                JSONObject preDrawData = new JSONObject();
                try {
                    preDrawData.put("elapsedSinceMainOpenStart", System.currentTimeMillis() - mainOpenStartMs);
                } catch (Exception ignored) {
                }
                reportAudioRoomLagDebug("D", "MainActivity.revealMainContentWhenReady.onPreDraw",
                        "[DEBUG] MainActivity first preDraw reached", preDrawData);
                // #endregion

                binding.mainLayout.setAlpha(0f);
                binding.mainLayout.setVisibility(View.VISIBLE);
                binding.mainLayout.animate().alpha(1f).setDuration(0).withEndAction(() -> {
                    binding.shimmer.animate().alpha(0f).setDuration(0).withEndAction(() -> {
                        binding.shimmer.stopShimmer();
                        binding.shimmer.setVisibility(View.GONE);
                        binding.shimmer.setAlpha(1f);
                        // #region debug-point D:main-ui-visible
                        JSONObject uiVisibleData = new JSONObject();
                        try {
                            uiVisibleData.put("elapsedSinceMainOpenStart", System.currentTimeMillis() - mainOpenStartMs);
                        } catch (Exception ignored) {
                        }
                        reportAudioRoomLagDebug("D", "MainActivity.revealMainContentWhenReady.uiVisible",
                                "[DEBUG] MainActivity UI visible after shimmer", uiVisibleData);
                        // #endregion
                        scheduleDeferredStartupWork();
                        // 👉 UI is fully visible now; show the privacy popup
                        maybeShowPrivacyPopupAfterUi();
                    }).start();
                }).start();

                getWindow().setBackgroundDrawable(null);
                return true;
            }
        });
    }

    private void maybeShowPrivacyPopupAfterUi() {
        if (!sessionManager.getBooleanValue(Const.POLICY_ACCEPTED)) {
            new PopupBuilder(this).PrivacyPopup(new PopupBuilder.OnSubmitClickListener() {
                @Override
                public void onAccept() {
                    sessionManager.saveBooleanValue(Const.POLICY_ACCEPTED, true);
                    maybeRequestPermissionsNow();  // ask only after accept
                }

                @Override
                public void onDeny() {
                    finishAffinity();
                }
            });
        } else {
            // Already accepted in a past run; optionally request any still-missing permissions now
            maybeRequestPermissionsNow();
        }
    }

    private void maybeRequestPermissionsNow() {
        // Request camera & mic (mandatory), notifications (optional for Android 13+)
        List<String> permissions = Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                ? Arrays.asList(Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO, Manifest.permission.POST_NOTIFICATIONS)
                : Arrays.asList(Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO);

        requestPermissionIfNeeded(permissions, (allGranted, grantedList, deniedList) -> {
            // Core requirements:
            boolean cameraOk = grantedList.contains(Manifest.permission.CAMERA)
                    || ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA)
                    == PackageManager.PERMISSION_GRANTED;

            boolean micOk = grantedList.contains(Manifest.permission.RECORD_AUDIO)
                    || ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
                    == PackageManager.PERMISSION_GRANTED;

            // Optional on Android 13+: notifications
            boolean notifDenied = Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                    && deniedList.contains(Manifest.permission.POST_NOTIFICATIONS);

            if (cameraOk && micOk) {
                Log.d(TAG, "checkPermissionAndInitialize: if " + cameraOk);
                Log.d(TAG, "maybeRequestPermissionsNow: " + sessionManager.isNotificationOn());
                // (Optional) gently inform the user they won’t get alerts
                if (notifDenied) {
                    sessionManager.notificationOnOff(false);
                } else {
                    sessionManager.notificationOnOff(true);
                }

            } else {
                Log.d(TAG, "checkPermissionAndInitialize: else ");
                // core call permissions missing → exit or re-prompt
                finishAffinity(); // Exit if core permissions denied
            }
        });
    }

    private void getEntry() {
        if (sessionManager.getUser() != null && sessionManager.getUser().getId() != null) {
            Call<SvgaListRoot> call = RetrofitBuilder.create().getSvgaList(sessionManager.getUser().getId(), "svga", 0, Integer.MAX_VALUE);
            call.enqueue(new Callback<SvgaListRoot>() {
                @Override
                public void onResponse(Call<SvgaListRoot> call, Response<SvgaListRoot> response) {
                    if (response.code() == 200) {
                        if (response.body().isStatus() && response.body().getData() != null) {
                            ensurePreloadExecutor();
                            List<SvgaListRoot.DataItem> gifts = response.body().getData();
                            for (SvgaListRoot.DataItem gift : gifts) {

                                String svgaUrl = BuildConfig.BASE_URL + gift.getImage();
                                executorService.execute(() -> {
                                    // This runs in a background thread
                                    SvgaCacheManager.downloadAndCacheSvga(svgaUrl, MainActivity.this);
                                    // Then post back to main thread if you need to update UI
                                });


                            }
                        }
                    }
                }

                @Override
                public void onFailure(Call<SvgaListRoot> call, Throwable t) {
                    Log.d(TAG, "onFailure: SvgaListRoot =====" + t.getMessage());
                }
            });
        }
    }

    private void getFrame() {
        Call<SvgaListRoot> call = RetrofitBuilder.create().getSvgaList(sessionManager.getUser().getId(), "frame", 0, Integer.MAX_VALUE);
        call.enqueue(new Callback<SvgaListRoot>() {
            @Override
            public void onResponse(Call<SvgaListRoot> call, Response<SvgaListRoot> response) {
                if (response.code() == 200) {
                    if (response.body().isStatus() && response.body().getData() != null) {
                        ensurePreloadExecutor();
                        List<SvgaListRoot.DataItem> gifts = response.body().getData();
                        for (SvgaListRoot.DataItem gift : gifts) {

                            String imageUrl = BuildConfig.BASE_URL + gift.getImage();
                            String extension = gift.getImage().substring(gift.getImage().lastIndexOf('.') + 1).toLowerCase();

                            executorService.execute(() -> {
                                switch (extension) {
                                    case "svga":
                                        SvgaCacheManager.downloadAndCacheSvga(imageUrl, MainActivity.this);
                                        break;
                                    case "png":
                                        preloadImage(imageUrl, MainActivity.this);
                                        break;
                                    case "webp":
                                        preloadImage(imageUrl, MainActivity.this);
                                        break;
                                    case "jpeg":
                                        preloadImage(imageUrl, MainActivity.this);
                                        break;
                                    case "jpg":
                                        preloadImage(imageUrl, MainActivity.this);
                                        break;
                                    default:
                                        Log.w("Preload", "Unsupported image format: " + extension);
                                }
                            });


                        }
                    }
                }
            }

            @Override
            public void onFailure(Call<SvgaListRoot> call, Throwable t) {
                Log.d(TAG, "onFailure: SvgaListRoot =====" + t.getMessage());
            }
        });
    }

    private void ensurePreloadExecutor() {
        if (executorService == null || executorService.isShutdown() || executorService.isTerminated()) {
            executorService = Executors.newFixedThreadPool(2);
        }
    }

    private void preloadImage(String imageUrl, Context context) {
        Glide.with(context)
                .downloadOnly()
                .load(imageUrl)
                .addListener(new RequestListener<File>() {
                    @Override
                    public boolean onLoadFailed(@Nullable GlideException e, Object model, Target<File> target, boolean isFirstResource) {
                        Log.e("Preload", "Image preload failed: " + imageUrl);
                        return false;
                    }

                    @Override
                    public boolean onResourceReady(File resource, Object model, Target<File> target, DataSource dataSource, boolean isFirstResource) {
                        Log.d("Preload", "Image preloaded: " + imageUrl);
                        return false;
                    }
                })
                .preload();

    }
}
