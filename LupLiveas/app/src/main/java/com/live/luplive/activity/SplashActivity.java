package com.live.luplive.activity;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.graphics.drawable.Drawable;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.View;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.bumptech.glide.GlideBuilder;
import com.bumptech.glide.load.DataSource;
import com.bumptech.glide.load.engine.DiskCacheStrategy;
import com.bumptech.glide.load.engine.GlideException;
import com.bumptech.glide.load.engine.cache.InternalCacheDiskCacheFactory;
import com.bumptech.glide.load.engine.cache.LruResourceCache;
import com.bumptech.glide.request.RequestListener;
import com.bumptech.glide.request.target.Target;
import com.live.luplive.BuildConfig;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.ActivitySplashBinding;
import com.live.luplive.live.model.BannerRoot;
import com.live.luplive.live.model.LiveStreamRoot;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.modelclass.BroadcastBannerRoot;
import com.live.luplive.modelclass.IpAddressRoot_e;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.profile.modelclass.SettingRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.retrofit.UserApiCall;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.auth.api.signin.GoogleSignIn;
import com.google.android.gms.auth.api.signin.GoogleSignInClient;
import com.google.android.gms.auth.api.signin.GoogleSignInOptions;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.gson.Gson;

import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

import io.branch.referral.Branch;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class SplashActivity extends BaseActivity {

    private static final long MIN_SPLASH_DISPLAY_MS = 1800L;
    private static final long SPLASH_COUNTDOWN_MS = 5000L;

    ActivitySplashBinding binding;

    private static final String TAG = "SplashActivity";
    SessionManager sessionManager;
    private String branchData = "";
    private String type = "";
    private String deepLinkRoomId = "";
    private String deepLinkRoomType = "";
    private String deepLinkRefCode = "";
    private boolean hasNavigated = false;

    private long startTimeMillis;

    private boolean isCountDownFinished = false;
    private boolean isSettingsLoaded = false;
    private android.os.CountDownTimer countDownTimer;
    private boolean isSkipRequested = false;

    private boolean isUserLoaded = false;
    private UserRoot.User loadedUser = null;
    private String userLoadErrorMessage = null;

    private void parseDeepLink(Intent intent) {
        if (intent == null) return;
        android.net.Uri uri = intent.getData();
        if (uri != null) {
            Log.d(TAG, "DeepLink URI received in Splash: " + uri.toString());
            try {
                // 1. Query parameters
                String rId = uri.getQueryParameter("roomId");
                if (rId == null || rId.isEmpty()) rId = uri.getQueryParameter("room");
                if (rId == null || rId.isEmpty()) rId = uri.getQueryParameter("contentId");

                String rType = uri.getQueryParameter("type");
                String rCode = uri.getQueryParameter("code");
                if (rCode == null || rCode.isEmpty()) rCode = uri.getQueryParameter("ref");

                // 2. Path segments
                List<String> pathSegments = uri.getPathSegments();
                if (pathSegments != null && !pathSegments.isEmpty()) {
                    for (int i = 0; i < pathSegments.size(); i++) {
                        String seg = pathSegments.get(i);
                        if ("room".equalsIgnoreCase(seg) && i + 1 < pathSegments.size()) {
                            if (rId == null || rId.isEmpty()) rId = pathSegments.get(i + 1);
                        } else if (seg.startsWith("RAF") || (seg.matches("\\d{4,}") && !seg.equals(rId))) {
                            if (rCode == null || rCode.isEmpty()) rCode = seg;
                        } else if (seg.length() == 24 && (rId == null || rId.isEmpty())) {
                            rId = seg;
                        }
                    }
                }

                if (rId != null && !rId.isEmpty()) deepLinkRoomId = rId;
                if (rType != null && !rType.isEmpty()) deepLinkRoomType = rType;
                if (rCode != null && !rCode.isEmpty()) deepLinkRefCode = rCode;

                Log.d(TAG, "Parsed DeepLink: roomId=" + deepLinkRoomId + ", roomType=" + deepLinkRoomType + ", refCode=" + deepLinkRefCode);
            } catch (Exception e) {
                Log.e(TAG, "Error parsing deep link uri", e);
            }
        }
    }

    @Override
    public void onStart() {
        super.onStart();
        Branch branch = Branch.getInstance();

        // Branch init
        branch.initSession((referringParams, error) -> {
            if (error == null) {
                Log.i("BRANCH SDK1", referringParams.toString());
                try {
                    boolean isLinkClicked = referringParams.getBoolean("+clicked_branch_link");
                    Log.d(TAG, "onStart:is link clicked   " + isLinkClicked);

                    if (isLinkClicked) {
                        branchData = referringParams.getString(Const.DATA);
                        type = referringParams.getString(Const.TYPE);
                    }

                } catch (JSONException e) {
                    e.printStackTrace();
                }

            } else {
                Log.i("BRANCH SDK2", error.getMessage());
            }
        }, this.getIntent().getData(), this);
    }

    @Override
    public void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        this.setIntent(intent);
        parseDeepLink(intent);
    }

    @SuppressLint("SetTextI18n")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        parseDeepLink(getIntent());
        // #region debug-point A:splash-create
        JSONObject splashCreateData = new JSONObject();
        try {
            splashCreateData.put("activity", "SplashActivity");
            splashCreateData.put("savedInstanceStateNull", savedInstanceState == null);
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("A", "SplashActivity.onCreate",
                "[DEBUG] Splash onCreate entered", splashCreateData);
        // #endregion
        binding = DataBindingUtil.setContentView(this, R.layout.activity_splash);

        // Randomly select one of the 6 promotional banners
        int[] banners = {
                R.drawable.weekly_star_banner,
                R.drawable.weekly_star_banner_2,
                R.drawable.weekly_star_banner_3,
                R.drawable.weekly_star_banner_4,
                R.drawable.weekly_star_banner_5,
                R.drawable.weekly_star_banner_6
        };
        int randomBanner = banners[new java.util.Random().nextInt(banners.length)];
        binding.ivBanner.setImageResource(randomBanner);

        ((TextView) findViewById(R.id.tvVersion)).setText("version " + BuildConfig.VERSION_CODE);

        // Glide.init() removed — Glide auto-initializes on first use; calling it here
        // every cold start delayed the splash by ~150-300ms on low-end devices.

        Animation zoomAnimation = AnimationUtils.loadAnimation(this, R.anim.zoom_in_out);
        binding.ivLogo.startAnimation(zoomAnimation);
    }

    @Override
    protected void onResume() {
        super.onResume();

        startTimeMillis = System.currentTimeMillis();
        // #region debug-point A:splash-resume
        JSONObject splashResumeData = new JSONObject();
        try {
            splashResumeData.put("activity", "SplashActivity");
            splashResumeData.put("startTimeMillis", startTimeMillis);
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("A", "SplashActivity.onResume",
                "[DEBUG] Splash onResume started", splashResumeData);
        // #endregion

        sessionManager = new SessionManager(this);
        startCountDown();

        SettingRoot.Setting cached = sessionManager.getSetting();
        if (cached != null && cached.isIsAppActive()) {
            Const.setCurrency(cached.getCurrency().getSymbol());
            isSettingsLoaded = true;
            checkAndNavigate();
        }

        // Parallel prefetching user status concurrently with deferred splash warmups
        isUserLoaded = false;
        loadedUser = null;
        userLoadErrorMessage = null;

        if (sessionManager.getBooleanValue(Const.IS_LOGIN)) {
            fetchUserStatus();
        } else {
            isUserLoaded = true;
        }

        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            if (isFinishing() || isDestroyed()) {
                return;
            }

            checkNetwork(false);
            getBanner();
            getBroadcastBanners();
            getFakeLiveList();
            getIp();

            if (!isSettingsLoaded) {
                getSetting();
            } else {
                ((MainApplication) getApplication()).initAgora(SplashActivity.this);
                preloadGameImages();
            }
        }, 250L);
    }

    private void fetchUserStatus() {
        UserApiCall userApiCall = new UserApiCall(this);
        userApiCall.getUser(new UserApiCall.OnUserApiListener() {
            @Override
            public void onUserGot(UserRoot.User user) {
                loadedUser = user;
                if (sessionManager != null) {
                    sessionManager.saveUser(user);
                    if (!com.live.luplive.activity.BaseActivity.isMyServiceRunning(SplashActivity.this)) {
                        sessionManager.saveBooleanValue("isUserKeep", false);
                        sessionManager.saveBooleanValue("isHostKeep", false);
                    }
                }
                isUserLoaded = true;
                checkAndNavigate();
            }

            @Override
            public void onUserStatusFailed(String message) {
                userLoadErrorMessage = message;
                isUserLoaded = true;
                checkAndNavigate();
            }
        });
    }

    private void startCountDown() {
        // #region debug-point A:splash-countdown-start
        JSONObject countdownStartData = new JSONObject();
        try {
            countdownStartData.put("countdownMs", SPLASH_COUNTDOWN_MS);
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("A", "SplashActivity.startCountDown",
                "[DEBUG] Splash countdown started", countdownStartData);
        // #endregion
        binding.tvSkip.setVisibility(View.VISIBLE);
        binding.tvSkip.setEnabled(true);
        binding.tvSkip.setClickable(true);
        binding.tvSkip.bringToFront();
        binding.tvSkip.setText("Skip 5s");
        new Handler(Looper.getMainLooper()).postDelayed(this::checkAndNavigate, MIN_SPLASH_DISPLAY_MS);
        binding.tvSkip.setOnClickListener(v -> {
            if (countDownTimer != null) {
                countDownTimer.cancel();
            }
            isSkipRequested = true;
            isCountDownFinished = true;
            binding.tvSkip.setEnabled(false);
            binding.tvSkip.setClickable(false);
            binding.tvSkip.setText("Skipping...");
            checkAndNavigate();
        });

        countDownTimer = new android.os.CountDownTimer(SPLASH_COUNTDOWN_MS, 1000) {
            @Override
            public void onTick(long millisUntilFinished) {
                int secondsRemaining = (int) Math.ceil(millisUntilFinished / 1000.0);
                binding.tvSkip.setText("Skip " + secondsRemaining + "s");
            }

            @Override
            public void onFinish() {
                binding.tvSkip.setText("Skip 0s");
                isCountDownFinished = true;
                // #region debug-point A:splash-countdown-finish
                JSONObject countdownFinishData = new JSONObject();
                try {
                    countdownFinishData.put("elapsedSinceResume", System.currentTimeMillis() - startTimeMillis);
                } catch (JSONException ignored) {
                }
                reportAudioRoomLagDebug("A", "SplashActivity.startCountDown.onFinish",
                        "[DEBUG] Splash countdown finished", countdownFinishData);
                // #endregion
                checkAndNavigate();
            }
        }.start();
    }

    private void checkAndNavigate() {
        // #region debug-point A:splash-check-navigate
        JSONObject navigationGateData = new JSONObject();
        long elapsedSinceResume = startTimeMillis > 0 ? System.currentTimeMillis() - startTimeMillis : -1;
        boolean minSplashElapsed = elapsedSinceResume >= MIN_SPLASH_DISPLAY_MS;
        boolean shouldBypassMinSplash = isSkipRequested || isCountDownFinished;
        try {
            navigationGateData.put("isCountDownFinished", isCountDownFinished);
            navigationGateData.put("isSkipRequested", isSkipRequested);
            navigationGateData.put("isSettingsLoaded", isSettingsLoaded);
            navigationGateData.put("isUserLoaded", isUserLoaded);
            navigationGateData.put("hasCachedSetting", sessionManager != null && sessionManager.getSetting() != null);
            navigationGateData.put("hasCachedUser", sessionManager != null && sessionManager.getUser() != null);
            navigationGateData.put("elapsedSinceResume", elapsedSinceResume);
            navigationGateData.put("minSplashElapsed", minSplashElapsed);
            navigationGateData.put("shouldBypassMinSplash", shouldBypassMinSplash);
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("A", "SplashActivity.checkAndNavigate",
                "[DEBUG] Splash navigation gate checked", navigationGateData);
        // #endregion
        boolean settingsAvailable = isSettingsLoaded || (sessionManager.getSetting() != null) || !sessionManager.getBooleanValue(Const.IS_LOGIN);
        boolean userAvailable = !sessionManager.getBooleanValue(Const.IS_LOGIN) || isUserLoaded || (sessionManager.getUser() != null);

        if ((shouldBypassMinSplash || minSplashElapsed) && settingsAvailable && userAvailable) {
            gotoMainPage();
        }
    }

    private void preloadGameImages() {
        if (sessionManager != null && sessionManager.getSetting() != null && sessionManager.getSetting().getGame() != null) {
            List<String> gameImageUrls = new ArrayList<>();

            // Iterate over the game list and preload each image URL
            for (int i = 0; i < sessionManager.getSetting().getGame().size(); i++) {
                String gameImageUrl = sessionManager.getSetting().getGame().get(i).getImage();
                if (gameImageUrl != null && !gameImageUrl.isEmpty()) {
                    gameImageUrls.add(gameImageUrl);
                }
            }

            // Preload images using Glide with logging
            for (String imageUrl : gameImageUrls) {
                Glide.with(this)
                        .load(imageUrl)
                        .diskCacheStrategy(DiskCacheStrategy.ALL)  // Optionally use a disk cache strategy
                        .addListener(new RequestListener<Drawable>() {
                            @Override
                            public boolean onLoadFailed(@Nullable GlideException e, Object model, Target<Drawable> target, boolean isFirstResource) {
                                // Log if preload failed
                                Log.e("GlidePreload", "Failed to preload image: " + imageUrl);
                                return false;  // Return false to allow Glide's default error handling
                            }

                            @Override
                            public boolean onResourceReady(Drawable resource, Object model, Target<Drawable> target, DataSource dataSource, boolean isFirstResource) {
                                // Log when preload is successful
                                Log.d("GlidePreload", "Successfully preloaded image: " + imageUrl);
                                return false;  // Return false to allow Glide's default resource handling
                            }
                        })
                        .preload();
            }
        }
    }

    private void checkNetwork(boolean forceIpCall) {
        ConnectivityManager connectivityManager = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        NetworkInfo mobile = connectivityManager.getNetworkInfo(ConnectivityManager.TYPE_MOBILE);
        NetworkInfo wifi = connectivityManager.getNetworkInfo(ConnectivityManager.TYPE_WIFI);

        boolean isConnected = mobile != null && mobile.isConnectedOrConnecting();
        boolean isConnected2 = wifi != null && wifi.isConnectedOrConnecting();

        showHideInternet(isConnected || isConnected2, forceIpCall);
    }

    private void showHideInternet(Boolean isOnline, boolean forceIpCall) {
        final TextView tvInternetStatus = findViewById(R.id.tv_internet_status);

        if (isOnline) {
            if (forceIpCall) getIp();
            if (tvInternetStatus != null && tvInternetStatus.getVisibility() == View.VISIBLE
                    && tvInternetStatus.getText().toString().equalsIgnoreCase(getString(R.string.no_internet_connection))) {
                tvInternetStatus.setBackgroundColor(ContextCompat.getColor(this, R.color.green));
                tvInternetStatus.setText(R.string.back_online);
                new Handler().postDelayed(() -> {
                    Animation animation = AnimationUtils.loadAnimation(this, R.anim.enter_up);
                    animation.setAnimationListener(new Animation.AnimationListener() {
                        @Override
                        public void onAnimationStart(Animation animation) {
                        }

                        @Override
                        public void onAnimationEnd(Animation animation) {
                            tvInternetStatus.setVisibility(View.GONE);
                        }

                        @Override
                        public void onAnimationRepeat(Animation animation) {
                        }
                    });
                    tvInternetStatus.startAnimation(animation);
                }, 200);
            }
        } else {
            if (tvInternetStatus != null) {
                tvInternetStatus.setBackgroundColor(ContextCompat.getColor(this, R.color.red));
                tvInternetStatus.setText(R.string.no_internet_connection);
                if (tvInternetStatus.getVisibility() == View.GONE) {
                    Animation animation = AnimationUtils.loadAnimation(this, R.anim.enter_down);
                    animation.setAnimationListener(new Animation.AnimationListener() {
                        @Override
                        public void onAnimationStart(Animation animation) {
                        }

                        @Override
                        public void onAnimationEnd(Animation animation) {
                            tvInternetStatus.setVisibility(View.VISIBLE);
                        }

                        @Override
                        public void onAnimationRepeat(Animation animation) {
                        }
                    });
                    tvInternetStatus.startAnimation(animation);
                }
            }
        }
    }


    private void gotoMainPage() {
        if (hasNavigated) return;
        hasNavigated = true;
        if (countDownTimer != null) {
            countDownTimer.cancel();
            countDownTimer = null;
        }

        long elapsed = System.currentTimeMillis() - startTimeMillis;
        // #region debug-point A:splash-goto-main
        JSONObject gotoMainData = new JSONObject();
        try {
            gotoMainData.put("elapsedSinceResume", elapsed);
            gotoMainData.put("isLogin", sessionManager.getBooleanValue(Const.IS_LOGIN));
            gotoMainData.put("hasLoadedUser", loadedUser != null);
            gotoMainData.put("hasCachedUser", sessionManager.getUser() != null);
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("A", "SplashActivity.gotoMainPage",
                "[DEBUG] Splash navigating away", gotoMainData);
        // #endregion
        Log.d(TAG, "Time elapsed before navigating to main page: " + elapsed + " ms");

        if (sessionManager.getBooleanValue(Const.IS_LOGIN)) {
            if (userLoadErrorMessage != null) {
                long failedTime = System.currentTimeMillis();
                Log.d(TAG, "Time elapsed until user status failed: " + (failedTime - startTimeMillis) + " ms");

                if (userLoadErrorMessage.contains("User does not Exist")) {
                    Toast.makeText(SplashActivity.this, userLoadErrorMessage, Toast.LENGTH_SHORT).show();
                    Intent intent = new Intent(SplashActivity.this, LoginActivity.class);
                    intent.addFlags(Intent.FLAG_ACTIVITY_NO_ANIMATION);
                    startActivity(intent);
                    overridePendingTransition(0, 0);
                    finish();
                } else if (userLoadErrorMessage.toLowerCase().contains("block")) {
                    // Only show blocked UI when backend explicitly says the account is blocked.
                    new PopupBuilder(SplashActivity.this).showSimplePopup(getString(R.string.you_are_blocked_by_admin_text), getString(R.string.cancel), () -> finishAffinity());
                } else {
                    // Network / API / other profile errors must NOT look like an admin block.
                    Toast.makeText(SplashActivity.this,
                            userLoadErrorMessage.isEmpty()
                                    ? getString(R.string.unexpected_error_occurred_please_try_again)
                                    : userLoadErrorMessage,
                            Toast.LENGTH_LONG).show();
                    Intent intent = new Intent(SplashActivity.this, LoginActivity.class);
                    intent.addFlags(Intent.FLAG_ACTIVITY_NO_ANIMATION);
                    startActivity(intent);
                    overridePendingTransition(0, 0);
                    finish();
                }
            } else if (loadedUser != null) {
                long userReceivedTime = System.currentTimeMillis();
                Log.d(TAG, "Time elapsed until user data received: " + (userReceivedTime - startTimeMillis) + " ms");

                if (loadedUser.isIsBlock()) {
                    new PopupBuilder(SplashActivity.this).showSimplePopup(getString(R.string.you_are_blocked_by_admin_text), getString(R.string.dismiss), () -> finishAffinity());
                } else {
                    checkUser(loadedUser);
                }
            } else if (sessionManager.getUser() != null) {
                // If loadedUser is not fetched yet, fallback to cached user status
                UserRoot.User cachedUser = sessionManager.getUser();
                if (cachedUser.isIsBlock()) {
                    new PopupBuilder(SplashActivity.this).showSimplePopup(getString(R.string.you_are_blocked_by_admin_text), getString(R.string.dismiss), () -> finishAffinity());
                } else {
                    checkUser(cachedUser);
                }
            } else {
                // Fallback if somehow both are null and no cached user exists
                Intent intent = new Intent(SplashActivity.this, LoginActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_NO_ANIMATION);
                startActivity(intent);
                overridePendingTransition(0, 0);
                finish();
            }
        } else {
            Intent intent = new Intent(SplashActivity.this, LoginActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_NO_ANIMATION);
            startActivity(intent);
            overridePendingTransition(0, 0);
            finish();
        }
    }

    private void checkUser(UserRoot.User user) {
        long navigationStart = System.currentTimeMillis();

        Log.d(TAG, "checkUser: local Id " + sessionManager.getUser().getIdentity());
        Log.d(TAG, "checkUser: remote Id " + user.getIdentity());
        if (user.getIdentity().equals(sessionManager.getUser().getIdentity())) {
            sessionManager.saveUser(user);
            checkHostLiveOrNot();

            Log.d(TAG, "Navigating to MainActivity after " + (navigationStart - startTimeMillis) + " ms from splash start");
            Intent intent = new Intent(SplashActivity.this, MainActivity.class)
                    .putExtra(Const.DATA, branchData)
                    .putExtra(Const.TYPE, type)
                    .putExtra("DEEP_LINK_ROOM_ID", deepLinkRoomId)
                    .putExtra("DEEP_LINK_ROOM_TYPE", deepLinkRoomType)
                    .putExtra("DEEP_LINK_REF_CODE", deepLinkRefCode);
            intent.addFlags(Intent.FLAG_ACTIVITY_NO_ANIMATION);
            startActivity(intent);
            overridePendingTransition(0, 0);

        } else {
            Log.d(TAG, "User logged in on other device, navigating to LoginActivity after " + (navigationStart - startTimeMillis) + " ms");

            new PopupBuilder(this).showSimplePopup(getString(R.string.you_are_logged_in_other_devices), getString(R.string.dismiss), () -> {
                GoogleSignInOptions gso = new GoogleSignInOptions.
                        Builder(GoogleSignInOptions.DEFAULT_SIGN_IN).
                        build();

                GoogleSignInClient googleSignInClient = GoogleSignIn.getClient(this, gso);
                googleSignInClient.signOut();

                Toast.makeText(this, getString(R.string.log_out), Toast.LENGTH_SHORT).show();

                sessionManager.saveUser(null);
                sessionManager.saveBooleanValue(Const.IS_LOGIN, false);
                Intent intent = new Intent(SplashActivity.this, LoginActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_NO_ANIMATION);
                startActivity(intent);
                overridePendingTransition(0, 0);
                finish();

            });
        }

    }

    public void getBanner() {

        Call<BannerRoot> call = RetrofitBuilder.create().getBanner("hello");
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<BannerRoot> call, Response<BannerRoot> response) {
                if (response.isSuccessful() && response.body() != null) {
                    BannerRoot bannerRoot = response.body();
                    if (bannerRoot.isStatus() && bannerRoot.getBanner() != null && !bannerRoot.getBanner().isEmpty()) {
                        sessionManager.saveBannerList(bannerRoot.getBanner());
                    } else {
                        Log.d(TAG, "No banners found or invalid response.");
                    }
                } else {
                    Log.d(TAG, "Error: " + response.code() + " - " + response.message());
                }
            }

            @Override
            public void onFailure(Call<BannerRoot> call, Throwable t) {
                Log.e(TAG, "Request failed", t);
            }
        });

    }

    public void getBroadcastBanners() {
        getBroadcastBannersByType(1, true);
        getBroadcastBannersByType(2, false);
    }

    private void getBroadcastBannersByType(int bannerType, boolean isGiftBanner) {
        Call<BroadcastBannerRoot> call = RetrofitBuilder.create().getBroadcastBanners(bannerType);
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<BroadcastBannerRoot> call, Response<BroadcastBannerRoot> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    List<BroadcastBannerRoot.BroadcastBannerItem> banners = response.body().getData() != null
                            ? response.body().getData()
                            : new ArrayList<>();
                    if (isGiftBanner) {
                        sessionManager.saveBroadcastBannerList(banners);
                    } else {
                        sessionManager.saveGameBroadcastBannerList(banners);
                    }
                } else {
                    Log.d(TAG, "Broadcast banner fetch failed: type=" + bannerType);
                }
            }

            @Override
            public void onFailure(Call<BroadcastBannerRoot> call, Throwable t) {
                Log.e(TAG, "Broadcast banner request failed: type=" + bannerType, t);
            }
        });
    }

    private void getFakeLiveList() {
        Call<PkAudioLiveUserRoot> call = RetrofitBuilder.create().getFakeLiveList(0, Const.LIMIT30);
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<PkAudioLiveUserRoot> call, @NonNull Response<PkAudioLiveUserRoot> response) {
                if (response.isSuccessful() && response.body() != null) {
                    if (response.body().isStatus()) {
                        if (response.body().getUsers() != null && !response.body().getUsers().isEmpty()) {
                            sessionManager.saveFakeLiveList(response.body().getUsers());
                        } else {
                            sessionManager.saveFakeLiveList(new ArrayList<>());
                        }
                    }else {
                        Log.d(TAG, "Response status not successful.");
                    }
                }else {
                    Log.e(TAG, "Error: " + response.code() + " - " + response.message());
                }
            }

            @Override
            public void onFailure(Call<PkAudioLiveUserRoot> call, Throwable t) {
                Log.e(TAG, "Request failed", t);
            }
        });
    }

    private void getIp() {
        Call<IpAddressRoot_e> call = RetrofitBuilder.getIp().getIp();
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<IpAddressRoot_e> call, Response<IpAddressRoot_e> response) {
                if (response.code() == 200 && response.body() != null) {
                    IpAddressRoot_e ipData = response.body();

                    if (ipData.getCountry() != null) {
                        Log.d(TAG, "IP Info retrieved: " + ipData.getQuery());

                        sessionManager.saveStringValue(Const.COUNTRY, response.body().getCountry());
                        sessionManager.saveStringValue(Const.CURRENT_CITY, response.body().getCity());

                        if (ipData.getQuery() != null) {
                            sessionManager.saveStringValue(Const.IPADDRESS, response.body().getQuery());
                        }
                    } else {
                        Log.w(TAG, "IP response does not contain country info.");
                    }
                } else {
                    Log.e(TAG, "Failed response: Code=" + response.code() + ", Message=" + response.message());
                }

            }

            @Override
            public void onFailure(Call<IpAddressRoot_e> call, Throwable t) {
                Log.e(TAG, "IP API call failed: " + t.getMessage(), t);

            }
        });
    }


    private void getSetting() {
        Log.d(TAG, "getSetting: Starting API call to fetch settings");

        Call<SettingRoot> call = RetrofitBuilder.create().getSettings();
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<SettingRoot> call, Response<SettingRoot> response) {
                if (response.isSuccessful() && response.body() != null) {
                    SettingRoot settingRoot = response.body();


                    if (settingRoot.isStatus() && settingRoot.getSetting() != null) {
                        sessionManager.saveSetting(settingRoot.getSetting());
                        ((MainApplication) getApplication()).initAgora(SplashActivity.this);
                        Const.setCurrency(sessionManager.getSetting().getCurrency().getSymbol());

                        if (sessionManager.getSetting().isIsAppActive()) {
                            isSettingsLoaded = true;
                            checkAndNavigate();
                        } else {
                            new PopupBuilder(SplashActivity.this)
                                    .showSimplePopup(
                                            getString(R.string.we_are_under_maintenance_text),
                                            getString(R.string.dismiss), () -> finishAffinity());
                        }
                    } else {
                        Log.w(TAG, "Settings status false or missing settings data.");
                        isSettingsLoaded = true;
                        checkAndNavigate();
                    }
                } else {
                    Log.e(TAG, "getSettings failed: HTTP " + response.code() + " - " + response.message());
                    isSettingsLoaded = true;
                    checkAndNavigate();
                }
            }

            @Override
            public void onFailure(Call<SettingRoot> call, Throwable t) {
                Log.e(TAG, "getSettings onFailure: " + t.getMessage(), t);
                isSettingsLoaded = true;
                checkAndNavigate();
            }
        });

    }

    private void checkHostLiveOrNot() {
        if (sessionManager.getUser() != null) {
            Call<LiveStreamRoot> call = RetrofitBuilder.create().checkUserLiveOrNot(sessionManager.getUser().getId());
            call.enqueue(new Callback<>() {
                @Override
                public void onResponse(Call<LiveStreamRoot> call, Response<LiveStreamRoot> response) {
                    if (response.isSuccessful() && response.body() != null) {
                        if (response.body().isStatus()) {
                            sessionManager.setIsAudioRoomBackground(true);
                            String data = new Gson().toJson(response.body().getLiveUser());
                            Log.d(TAG, "onResponse: ========" + data);
                            sessionManager.saveLiveUserForBackground(new Gson().fromJson(data, PkAudioLiveUserRoot.UsersItem.class));
                        } else {
                            sessionManager.setIsAudioRoomBackground(false);
                        }
                    }else {
                        Log.e(TAG, "Error: " + response.code() + " - " + response.message());
                    }
                }

                @Override
                public void onFailure(Call<LiveStreamRoot> call, Throwable t) {
                    Log.e(TAG, "Request failed", t);
                }

            });
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (countDownTimer != null) {
            countDownTimer.cancel();
        }
        if (binding.ivLogo != null) {
            binding.ivLogo.clearAnimation();
        }
    }

}
