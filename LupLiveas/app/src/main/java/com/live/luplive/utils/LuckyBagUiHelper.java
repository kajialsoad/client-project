package com.live.luplive.utils;

import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.ObjectAnimator;
import android.content.Context;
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

import com.live.luplive.BuildConfig;
import com.live.luplive.R;

import java.util.Random;

public final class LuckyBagUiHelper {

    private static final String TAG = "LuckyBagUiHelper";
    private static MediaPlayer alertPlayer;

    private LuckyBagUiHelper() {}

    public static void playAlertSound(Context context, String audioUrl) {
        releaseAlertPlayer();
        try {
            if (!TextUtils.isEmpty(audioUrl)) {
                String url = audioUrl.startsWith("http") ? audioUrl : BuildConfig.BASE_URL + audioUrl;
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
            bannerDuration = 20;
        }
        return Math.min(bannerDuration, 120);
    }
}
