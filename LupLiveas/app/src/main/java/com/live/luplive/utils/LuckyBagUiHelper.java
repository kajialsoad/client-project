package com.live.luplive.utils;

import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.ObjectAnimator;
import android.content.Context;
import android.content.Intent;
import android.media.MediaPlayer;
import android.media.Ringtone;
import android.media.RingtoneManager;
import android.net.Uri;
import android.text.TextUtils;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.AccelerateInterpolator;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.engine.DiskCacheStrategy;
import com.google.gson.Gson;
import com.live.luplive.BuildConfig;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.live.activity.HostLiveAudioActivity;
import com.live.luplive.live.activity.WatchAudioLiveActivity;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.live.utils.FloatingButtonService;
import com.live.luplive.modelclass.BroadcastBannerRoot;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.socket.MySocketManager;

import io.agora.rtc2.RtcEngine;
import com.opensource.svgaplayer.SVGADrawable;
import com.opensource.svgaplayer.SVGAImageView;
import com.opensource.svgaplayer.SVGAParser;
import com.opensource.svgaplayer.SVGAVideoEntity;

import org.json.JSONObject;

import io.socket.client.Socket;

import java.net.MalformedURLException;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public final class LuckyBagUiHelper {

    private static final String TAG = "LuckyBagUiHelper";
    private static MediaPlayer alertPlayer;

    private LuckyBagUiHelper() {}

    public static void playAlertSound(Context context, String audioUrl) {
        releaseAlertPlayer();
        try {
            if (!TextUtils.isEmpty(audioUrl)) {
                String url = resolveAbsoluteUrl(audioUrl);
                alertPlayer = new MediaPlayer();
                alertPlayer.setDataSource(url);
                alertPlayer.setOnPreparedListener(MediaPlayer::start);
                alertPlayer.setOnErrorListener((mp, what, extra) -> {
                    playDefaultNotification(context);
                    return true;
                });
                alertPlayer.prepareAsync();
                return;
            }
        } catch (Exception e) {
            Log.e(TAG, "Custom alert sound failed", e);
        }
        playDefaultNotification(context);
    }

    private static void playDefaultNotification(Context context) {
        try {
            Uri notification = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            Ringtone ringtone = RingtoneManager.getRingtone(context.getApplicationContext(), notification);
            if (ringtone != null) {
                ringtone.play();
            }
        } catch (Exception e) {
            Log.e(TAG, "Default notification sound failed", e);
        }
    }

    public static void releaseAlertPlayer() {
        if (alertPlayer != null) {
            try {
                if (alertPlayer.isPlaying()) {
                    alertPlayer.stop();
                }
                alertPlayer.release();
            } catch (Exception ignored) {}
            alertPlayer = null;
        }
    }

    public static void showCoinRain(Context context, ViewGroup rootView) {
        if (context == null || rootView == null) return;
        int screenWidth = context.getResources().getDisplayMetrics().widthPixels;
        int screenHeight = context.getResources().getDisplayMetrics().heightPixels;
        float density = context.getResources().getDisplayMetrics().density;
        Random random = new Random();
        for (int i = 0; i < 40; i++) {
            ImageView coin = new ImageView(context);
            coin.setImageResource(R.drawable.diamond);
            int sizeDp = 18 + random.nextInt(22);
            int sizePx = (int) (sizeDp * density);
            coin.setLayoutParams(new ViewGroup.LayoutParams(sizePx, sizePx));
            coin.setX(random.nextInt(Math.max(1, screenWidth - sizePx)));
            coin.setY(-sizePx - random.nextInt(400));
            rootView.addView(coin);
            float targetY = screenHeight + sizePx;
            float targetX = coin.getX() + (random.nextInt(240) - 120);
            float targetRotation = random.nextInt(1080) - 540;
            coin.animate()
                    .translationY(targetY)
                    .translationX(targetX)
                    .rotation(targetRotation)
                    .setDuration(1400 + random.nextInt(1600))
                    .setInterpolator(new AccelerateInterpolator())
                    .setListener(new AnimatorListenerAdapter() {
                        @Override
                        public void onAnimationEnd(Animator animation) {
                            rootView.removeView(coin);
                        }
                    })
                    .start();
        }
    }

    public static void startSparkle(View target) {
        if (target == null) return;
        ObjectAnimator pulse = ObjectAnimator.ofFloat(target, View.ALPHA, 1f, 0.45f, 1f);
        pulse.setDuration(900);
        pulse.setRepeatCount(ObjectAnimator.INFINITE);
        pulse.start();
        ObjectAnimator scaleX = ObjectAnimator.ofFloat(target, View.SCALE_X, 1f, 1.12f, 1f);
        ObjectAnimator scaleY = ObjectAnimator.ofFloat(target, View.SCALE_Y, 1f, 1.12f, 1f);
        scaleX.setDuration(900);
        scaleY.setDuration(900);
        scaleX.setRepeatCount(ObjectAnimator.INFINITE);
        scaleY.setRepeatCount(ObjectAnimator.INFINITE);
        scaleX.start();
        scaleY.start();
    }

    public static int resolveBannerDuration(org.json.JSONObject jsonObject) {
        int bannerDuration = jsonObject.optInt("bannerDuration", 0);
        if (bannerDuration <= 0) {
            bannerDuration = 3;
        }
        return Math.min(bannerDuration, 10);
    }

    public static final int LUCKY_BAG_CLAIM_GRACE_SECONDS = 6;

    public static int resolveRemainingSeconds(org.json.JSONObject jsonObject) {
        if (jsonObject == null) {
            return 0;
        }
        int remaining = jsonObject.optInt("remainingSeconds", -1);
        if (remaining >= 0) {
            return remaining;
        }
        return jsonObject.optInt("duration", 0);
    }

    public static String resolveAbsoluteUrl(String url) {
        if (TextUtils.isEmpty(url)) {
            return "";
        }
        String trimmed = url.trim();
        if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
            return trimmed;
        }
        return BuildConfig.BASE_URL + trimmed.replaceFirst("^/+", "");
    }

    /** User-entered blessing text from Lucky Bag create form. */
    public static String resolveBlessingMessage(JSONObject raw) {
        if (raw == null) {
            return "";
        }
        String blessing = raw.optString("blessingMessage", "").trim();
        if (TextUtils.isEmpty(blessing)) {
            blessing = raw.optString("bagMessage", "").trim();
        }
        return blessing;
    }

    /** Latest active gift broadcast banner from cached admin config (newest first). */
    public static String resolveActiveBroadcastGiftBannerUrl(SessionManager sessionManager) {
        if (sessionManager == null) {
            return "";
        }
        List<BroadcastBannerRoot.BroadcastBannerItem> banners = sessionManager.getBroadcastBannerList();
        if (banners == null) {
            return "";
        }
        for (BroadcastBannerRoot.BroadcastBannerItem banner : banners) {
            if (banner == null || !banner.isIsActive() || TextUtils.isEmpty(banner.getImageUrl())) {
                continue;
            }
            return resolveAbsoluteUrl(banner.getImageUrl());
        }
        return "";
    }

    /** Refresh gift/game broadcast banners so admin panel updates appear without reinstall. */
    public static void refreshBroadcastBanners(SessionManager sessionManager) {
        if (sessionManager == null) {
            return;
        }
        fetchBroadcastBannersByType(sessionManager, 1, true);
        fetchBroadcastBannersByType(sessionManager, 2, false);
    }

    private static void fetchBroadcastBannersByType(SessionManager sessionManager, int bannerType, boolean isGiftBanner) {
        RetrofitBuilder.create().getBroadcastBanners(bannerType).enqueue(new Callback<BroadcastBannerRoot>() {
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
                }
            }

            @Override
            public void onFailure(Call<BroadcastBannerRoot> call, Throwable t) {
                Log.e(TAG, "Broadcast banner refresh failed: type=" + bannerType, t);
            }
        });
    }

    public static boolean isSvgaUrl(String url) {
        if (TextUtils.isEmpty(url)) {
            return false;
        }
        return url.toLowerCase().split("\\?")[0].endsWith(".svga");
    }

    public static void loadBannerBackground(Context context, ViewGroup container, ImageView imageView, String bannerUrl, int fallbackRes) {
        if (context == null || container == null || imageView == null) {
            return;
        }
        String absoluteUrl = resolveAbsoluteUrl(bannerUrl);
        View existingSvga = container.findViewWithTag("lucky_bag_banner_svga");
        if (isSvgaUrl(absoluteUrl)) {
            imageView.setVisibility(View.GONE);
            SVGAImageView svgaView;
            if (existingSvga instanceof SVGAImageView) {
                svgaView = (SVGAImageView) existingSvga;
            } else {
                svgaView = new SVGAImageView(context);
                svgaView.setTag("lucky_bag_banner_svga");
                svgaView.setLayoutParams(new ViewGroup.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT));
                container.addView(svgaView, 0);
            }
            svgaView.setScaleType(ImageView.ScaleType.FIT_XY);
            svgaView.setVisibility(View.VISIBLE);
            loadSvgaBanner(context, svgaView, absoluteUrl);
            return;
        }
        if (existingSvga != null) {
            existingSvga.setVisibility(View.GONE);
        }
        imageView.setVisibility(View.VISIBLE);
        if (!TextUtils.isEmpty(absoluteUrl)) {
            // Admin banners change frequently; skip disk cache so updated images
            // from the panel show immediately after refresh.
            Glide.with(context)
                    .load(absoluteUrl)
                    .diskCacheStrategy(DiskCacheStrategy.NONE)
                    .placeholder(fallbackRes)
                    .error(fallbackRes)
                    .into(imageView);
        } else {
            Glide.with(context)
                    .load(fallbackRes)
                    .into(imageView);
        }
    }

    private static void loadSvgaBanner(Context context, SVGAImageView imageView, String absoluteUrl) {
        SVGAParser.ParseCompletion completion = new SVGAParser.ParseCompletion() {
            @Override
            public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                imageView.post(() -> {
                    imageView.clear();
                    SVGADrawable drawable = new SVGADrawable(svgaVideoEntity);
                    imageView.setImageDrawable(drawable);
                    imageView.startAnimation();
                });
            }

            @Override
            public void onError() {
                decodeSvgaBannerFromUrl(context, imageView, absoluteUrl);
            }
        };

        Runnable decodeCached = () -> imageView.post(() ->
                SvgaCacheManager.decodeSvgaFromCache(context, absoluteUrl, completion));

        if (SvgaCacheManager.isCached(absoluteUrl, context)) {
            decodeCached.run();
            return;
        }

        SvgaCacheManager.ensureCached(
                absoluteUrl,
                context,
                decodeCached,
                () -> imageView.post(() -> decodeSvgaBannerFromUrl(context, imageView, absoluteUrl)));
    }

    private static void decodeSvgaBannerFromUrl(Context context, SVGAImageView imageView, String absoluteUrl) {
        try {
            SVGAParser parser = new SVGAParser(context);
            parser.decodeFromURL(new URL(absoluteUrl), new SVGAParser.ParseCompletion() {
                @Override
                public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                    imageView.post(() -> {
                        imageView.clear();
                        SVGADrawable drawable = new SVGADrawable(svgaVideoEntity);
                        imageView.setImageDrawable(drawable);
                        imageView.startAnimation();
                    });
                    SvgaCacheManager.downloadAndCacheSvga(absoluteUrl, context);
                }

                @Override
                public void onError() {
                    imageView.post(() -> imageView.setVisibility(View.GONE));
                }
            }, null);
        } catch (MalformedURLException e) {
            Log.e(TAG, "decodeSvgaBannerFromUrl failed", e);
            imageView.post(() -> imageView.setVisibility(View.GONE));
        }
    }

    public static String resolveCurrentLiveStreamingId(AppCompatActivity activity, SessionManager sessionManager) {
        if (activity instanceof WatchAudioLiveActivity) {
            String id = ((WatchAudioLiveActivity) activity).getActiveLiveStreamingId();
            if (!TextUtils.isEmpty(id)) {
                return id;
            }
        }
        if (activity instanceof HostLiveAudioActivity) {
            String id = ((HostLiveAudioActivity) activity).getActiveLiveStreamingId();
            if (!TextUtils.isEmpty(id)) {
                return id;
            }
        }
        PkAudioLiveUserRoot.UsersItem backgroundRoom = resolveBackgroundRoom(sessionManager);
        boolean isHostKeep = sessionManager != null && sessionManager.getBooleanValue("isHostKeep");
        boolean isUserKeep = sessionManager != null && sessionManager.getBooleanValue("isUserKeep");
        boolean inRoom = backgroundRoom != null
                && sessionManager != null
                && (isHostKeep || isUserKeep || !sessionManager.getIsAudioRoomExit());
        if (inRoom && backgroundRoom != null && !TextUtils.isEmpty(backgroundRoom.getLiveStreamingId())) {
            return backgroundRoom.getLiveStreamingId();
        }
        return "";
    }

    public static boolean shouldSuppressGlobalBannerForRoom(AppCompatActivity activity,
                                                            SessionManager sessionManager,
                                                            JSONObject raw) {
        if (raw == null) {
            return false;
        }
        String targetLiveStreamingId = raw.optString("liveStreamingId", "");
        if (TextUtils.isEmpty(targetLiveStreamingId)) {
            return false;
        }
        String currentLiveStreamingId = resolveCurrentLiveStreamingId(activity, sessionManager);
        return !TextUtils.isEmpty(currentLiveStreamingId)
                && targetLiveStreamingId.equals(currentLiveStreamingId);
    }

    public static void navigateToAudioRoom(AppCompatActivity activity, SessionManager sessionManager,
                                           String liveUserId, String liveStreamingId, Runnable onBeforeNavigate) {
        if (activity == null || sessionManager == null || sessionManager.getUser() == null) {
            return;
        }
        if (TextUtils.isEmpty(liveStreamingId)) {
            Toast.makeText(activity, R.string.something_went_wrong_text, Toast.LENGTH_SHORT).show();
            return;
        }

        Log.d(TAG, "navigateToAudioRoom liveStreamingId=" + liveStreamingId
                + " activity=" + activity.getClass().getSimpleName());

        if (matchesTargetLiveRoom(activity, liveStreamingId)) {
            if (onBeforeNavigate != null) {
                onBeforeNavigate.run();
            }
            return;
        }

        // Foreground host in their own live room: confirm, keep host live minimized,
        // then join the Lucky Bag room as a watcher.
        if (activity instanceof HostLiveAudioActivity) {
            confirmLeaveForegroundHostRoom((HostLiveAudioActivity) activity, sessionManager,
                    liveUserId, liveStreamingId, onBeforeNavigate);
            return;
        }

        // Foreground watcher already inside a room: confirm, tear down RTC/session,
        // then join the target room and finish so SINGLE_TOP does not reuse stale state.
        if (activity instanceof WatchAudioLiveActivity) {
            confirmLeaveForegroundWatchRoom(activity, sessionManager, liveUserId, liveStreamingId, onBeforeNavigate);
            return;
        }

        PkAudioLiveUserRoot.UsersItem backgroundRoom = resolveBackgroundRoom(sessionManager);
        boolean isHostKeep = sessionManager.getBooleanValue("isHostKeep");
        boolean isUserKeep = sessionManager.getBooleanValue("isUserKeep");
        boolean inBackgroundRoom = backgroundRoom != null
                && (isHostKeep || isUserKeep || !sessionManager.getIsAudioRoomExit());

        if (inBackgroundRoom) {
            if (isHostKeep && matchesTargetRoom(backgroundRoom, liveStreamingId, liveUserId)) {
                resumeBackgroundRoom(activity, HostLiveAudioActivity.class, backgroundRoom, "Public", onBeforeNavigate);
                return;
            }
            if (!isHostKeep && matchesTargetRoom(backgroundRoom, liveStreamingId, liveUserId)) {
                resumeBackgroundRoom(activity, WatchAudioLiveActivity.class, backgroundRoom, null, onBeforeNavigate);
                return;
            }
            // User is in a different minimized/kept room: confirm before leaving it.
            confirmLeaveAndNavigate(activity, sessionManager, liveUserId, liveStreamingId, onBeforeNavigate, isHostKeep);
            return;
        }

        joinTargetRoom(activity, sessionManager, liveUserId, liveStreamingId, onBeforeNavigate);
    }

    private static void confirmLeaveForegroundHostRoom(HostLiveAudioActivity activity, SessionManager sessionManager,
                                                     String liveUserId, String liveStreamingId,
                                                     Runnable onBeforeNavigate) {
        new PopupBuilder(activity).deletePopup(
                activity.getString(R.string.confirm_exit_room),
                activity.getString(R.string.lucky_bag_leave_room_confirm),
                activity.getString(R.string.exit_text),
                activity.getString(R.string.cancel),
                new PopupBuilder.OnMultiButtonPopupLister() {
                    @Override
                    public void onClickContinue() {
                        activity.exitHostRoomForNavigation();
                        joinTargetRoom(activity, sessionManager, liveUserId, liveStreamingId, () -> {
                            if (onBeforeNavigate != null) {
                                onBeforeNavigate.run();
                            }
                            activity.finish();
                        });
                    }

                    @Override
                    public void onClickCancel() {
                        // Stay in the current room.
                    }
                });
    }

    private static void confirmLeaveForegroundWatchRoom(AppCompatActivity activity, SessionManager sessionManager,
                                                        String liveUserId, String liveStreamingId,
                                                        Runnable onBeforeNavigate) {
        new PopupBuilder(activity).deletePopup(
                activity.getString(R.string.confirm_exit_room),
                activity.getString(R.string.lucky_bag_leave_room_confirm),
                activity.getString(R.string.exit_text),
                activity.getString(R.string.cancel),
                new PopupBuilder.OnMultiButtonPopupLister() {
                    @Override
                    public void onClickContinue() {
                        leaveKeptBackgroundRoom(activity, sessionManager, false);
                        joinTargetRoom(activity, sessionManager, liveUserId, liveStreamingId, () -> {
                            if (onBeforeNavigate != null) {
                                onBeforeNavigate.run();
                            }
                            activity.finish();
                        });
                    }

                    @Override
                    public void onClickCancel() {
                        // Stay in the current room.
                    }
                });
    }

    private static void confirmLeaveAndNavigate(AppCompatActivity activity, SessionManager sessionManager,
                                                String liveUserId, String liveStreamingId,
                                                Runnable onBeforeNavigate, boolean isHostKeep) {
        new PopupBuilder(activity).deletePopup(
                activity.getString(R.string.confirm_exit_room),
                activity.getString(R.string.lucky_bag_leave_room_confirm),
                activity.getString(R.string.exit_text),
                activity.getString(R.string.cancel),
                new PopupBuilder.OnMultiButtonPopupLister() {
                    @Override
                    public void onClickContinue() {
                        leaveKeptBackgroundRoom(activity, sessionManager, isHostKeep);
                        joinTargetRoom(activity, sessionManager, liveUserId, liveStreamingId, onBeforeNavigate);
                    }

                    @Override
                    public void onClickCancel() {
                        // Stay in the current room.
                    }
                });
    }

    /**
     * Tears down a minimized/kept audio room (host or watcher) so the user can
     * join a different room. Leaves the RTC channel, stops the floating window
     * service and clears the kept-room session state.
     */
    private static void leaveKeptBackgroundRoom(AppCompatActivity activity, SessionManager sessionManager,
                                                boolean isHostKeep) {
        try {
            if (activity.getApplication() instanceof MainApplication) {
                RtcEngine engine = ((MainApplication) activity.getApplication()).rtcEngine();
                if (engine != null) {
                    engine.leaveChannel();
                }
            }
        } catch (Exception e) {
            Log.e(TAG, "leaveKeptBackgroundRoom: leaveChannel failed", e);
        }
        try {
            activity.stopService(new Intent(activity, FloatingButtonService.class));
        } catch (Exception ignored) {
        }
        sessionManager.saveBooleanValue("isHostKeep", false);
        sessionManager.saveBooleanValue("isUserKeep", false);
        sessionManager.setIsAudioRoomExit(true);
        sessionManager.setIsAudioRoomBackground(false);
        sessionManager.setIsUserBackgroundLive(false);
        sessionManager.saveLiveUserForBackground(null);
        sessionManager.saveUserAudioBgModel(null);
        BaseActivity.STATUS_LIVE = false;
    }

    private static void joinTargetRoom(AppCompatActivity activity, SessionManager sessionManager,
                                       String liveUserId, String liveStreamingId, Runnable onBeforeNavigate) {
        Socket socket = MySocketManager.getInstance().getSocket();
        boolean socketReady = socket != null
                && (socket.connected() || MySocketManager.getInstance().globalConnected);
        if (!socketReady) {
            Log.w(TAG, "joinTargetRoom: socket not ready connected="
                    + (socket != null && socket.connected())
                    + " globalConnected=" + MySocketManager.getInstance().globalConnected);
            Toast.makeText(activity, R.string.something_went_wrong_text, Toast.LENGTH_SHORT).show();
            return;
        }
        try {
            JSONObject json = new JSONObject();
            json.put("userId", liveUserId != null ? liveUserId : "");
            json.put("joinUserId", sessionManager.getUser().getId());
            json.put("liveStreamingId", liveStreamingId);
            json.put("type", "audio");

            socket.once(Const.DUMMY, args -> activity.runOnUiThread(() -> {
                if (activity.isFinishing() || activity.isDestroyed()) {
                    return;
                }
                if (args == null || args.length == 0 || args[0] == null) {
                    Toast.makeText(activity, R.string.something_went_wrong_text, Toast.LENGTH_SHORT).show();
                    return;
                }
                PkAudioLiveUserRoot.UsersItem socketUser =
                        new Gson().fromJson(args[0].toString(), PkAudioLiveUserRoot.UsersItem.class);
                if (socketUser == null || TextUtils.isEmpty(socketUser.getToken())) {
                    Toast.makeText(activity, R.string.something_went_wrong_text, Toast.LENGTH_SHORT).show();
                    return;
                }
                if (TextUtils.isEmpty(socketUser.getLiveStreamingId())) {
                    socketUser.setLiveStreamingId(liveStreamingId);
                }
                if (socketUser.getSeat() == null) {
                    socketUser.setSeat(new ArrayList<>());
                }
                socketUser.setAudio(true);
                resumeBackgroundRoom(activity, WatchAudioLiveActivity.class, socketUser, null, onBeforeNavigate);
            }));

            socket.once(Const.IS_LIVE_USER, args -> activity.runOnUiThread(() ->
                    Toast.makeText(activity, activity.getString(R.string.s_live_has_ended), Toast.LENGTH_SHORT).show()));

            socket.emit("singleLiveUser", json);
        } catch (Exception e) {
            Log.e(TAG, "navigateToAudioRoom failed", e);
        }
    }

    private static PkAudioLiveUserRoot.UsersItem resolveBackgroundRoom(SessionManager sessionManager) {
        PkAudioLiveUserRoot.UsersItem backgroundRoom = sessionManager.getLiveUserForBackground();
        if (backgroundRoom == null && sessionManager.getBooleanValue("isUserKeep")) {
            backgroundRoom = sessionManager.getUserAudioBgModel();
        }
        return backgroundRoom;
    }

    private static void resumeBackgroundRoom(AppCompatActivity activity, Class<?> targetActivity,
                                               PkAudioLiveUserRoot.UsersItem room, String privacy,
                                               Runnable onBeforeNavigate) {
        if (onBeforeNavigate != null) {
            onBeforeNavigate.run();
        }
        Intent intent = new Intent(activity, targetActivity)
                .putExtra(Const.DATA, new Gson().toJson(room))
                .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (!TextUtils.isEmpty(privacy)) {
            intent.putExtra(Const.PRIVACY, privacy);
        }
        activity.startActivity(intent);
    }

    private static boolean matchesTargetLiveRoom(AppCompatActivity activity, String liveStreamingId) {
        if (TextUtils.isEmpty(liveStreamingId)) {
            return false;
        }
        if (activity instanceof WatchAudioLiveActivity) {
            return liveStreamingId.equals(((WatchAudioLiveActivity) activity).getActiveLiveStreamingId());
        }
        if (activity instanceof HostLiveAudioActivity) {
            return liveStreamingId.equals(((HostLiveAudioActivity) activity).getActiveLiveStreamingId());
        }
        return false;
    }

    private static boolean matchesTargetRoom(PkAudioLiveUserRoot.UsersItem backgroundRoom,
                                             String liveStreamingId, String liveUserId) {
        if (backgroundRoom == null) {
            return false;
        }
        if (!TextUtils.isEmpty(liveStreamingId)
                && liveStreamingId.equals(backgroundRoom.getLiveStreamingId())) {
            return true;
        }
        return !TextUtils.isEmpty(liveUserId)
                && liveUserId.equals(backgroundRoom.getLiveUserId());
    }
}
