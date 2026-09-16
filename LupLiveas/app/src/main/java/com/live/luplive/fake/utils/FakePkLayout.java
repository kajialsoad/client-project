package com.live.luplive.fake.utils;

import android.animation.ObjectAnimator;
import android.content.Context;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.util.AttributeSet;
import android.view.LayoutInflater;
import android.view.View;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.LinearLayout;

import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.live.luplive.R;
import com.live.luplive.databinding.FakePkVideoLayoutBinding;
import com.google.android.exoplayer2.MediaItem;
import com.google.android.exoplayer2.Player;
import com.google.android.exoplayer2.SimpleExoPlayer;
import com.google.android.exoplayer2.source.MediaSource;
import com.google.android.exoplayer2.source.ProgressiveMediaSource;
import com.google.android.exoplayer2.ui.PlayerView;
import com.google.android.exoplayer2.upstream.DefaultDataSourceFactory;

public class FakePkLayout extends LinearLayout {
    private static final String TAG = "FakePkLayout";
    private static final int TIMER_TICK_PERIOD = 1000;
    private final FakePkVideoLayoutBinding binding;
    private Handler timerHandler;
    private long timerStopTimestamp;
    private SimpleExoPlayer playerLeft;
    private SimpleExoPlayer playerRight;

    public FakePkLayout(Context context) {
        this(context, null);
    }

    public FakePkLayout(Context context, @Nullable AttributeSet attrs) {
        super(context, attrs);
        binding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.fake_pk_video_layout, this, true);
        initializeUI();
    }

    private void initializeUI() {
        Glide.with(getContext()).asGif().load(R.drawable.pking).into(binding.sparkle);
    }

    public void setPKHostName(String name) {
        binding.pkVideoLayoutOtherHostName.setText(name);
    }

    public void setPoints(int leftPoints, int rightPoints) {
        int total = leftPoints + rightPoints;
        int leftWeight = total == 0 ? 1 : leftPoints;
        int rightWeight = total == 0 ? 1 : rightPoints;

        setWeight(binding.pkProgressLeftText, leftWeight);
        setWeight(binding.pkProgressLeftText1, leftWeight);
        setWeight(binding.pkProgressRightText, rightWeight);
        setWeight(binding.pkProgressRightText1, rightWeight);

        binding.localHostRank.setText(String.valueOf(leftPoints));
        binding.remoteHostRank.setText(String.valueOf(rightPoints));

        // Animate sparkle position
        animateSparkleBetween(leftPoints, rightPoints);
    }

    private void setWeight(LinearLayout view, int weight) {
        LayoutParams params = (LayoutParams) view.getLayoutParams();
        params.weight = weight;
        view.setLayoutParams(params);
    }

    public void startCountDownTimer(long durationMillis) {
        stopCountDownTimer(); // reset if previously running

        // Always use the main Looper for UI-related timers
        timerHandler = new Handler(Looper.getMainLooper());

        timerStopTimestamp = System.currentTimeMillis() + durationMillis;

        timerHandler.postDelayed(new Runnable() {
            @Override
            public void run() {
                long remaining = timerStopTimestamp - System.currentTimeMillis();
                if (remaining <= 0) {
                    binding.pkHostRemainingTimeText.setText("00:00");
                } else {
                    binding.pkHostRemainingTimeText.setText(formatTime(remaining));
                    timerHandler.postDelayed(this, TIMER_TICK_PERIOD);
                }
            }
        }, 0);
    }

    public void stopCountDownTimer() {
        if (timerHandler != null) {
            timerHandler.removeCallbacksAndMessages(null);
            timerHandler = null; // ✅ prevent reuse of dead handler
        }
    }


    public void setTime(String convertSecondsToHMmSs) {
        binding.pkHostRemainingTimeText.setText(convertSecondsToHMmSs);
    }

    public void stopPlayer() {
        // LEFT
        if (playerLeft != null) {
            try {
                binding.playerviewLeft.setPlayer(null);   // detach surface
                playerLeft.setPlayWhenReady(false);
                playerLeft.stop();
                playerLeft.release();
            } catch (Exception ignore) {
            }
            playerLeft = null;
        }

        // RIGHT
        if (playerRight != null) {
            try {
                binding.playerviewRight.setPlayer(null);  // detach surface
                playerRight.setPlayWhenReady(false);
                playerRight.stop();
                playerRight.release();
            } catch (Exception ignore) {
            }
            playerRight = null;
        }
    }

    public void releasePlayers() {
        // Same as stopPlayer, kept for API parity
        stopPlayer();
    }


    private String formatTime(long millis) {
        int seconds = (int) (millis / 1000);
        int mins = seconds / 60;
        int secs = seconds % 60;
        return String.format("%02d:%02d", mins, secs);
    }

    public void setPlayerLeft(String videoUrl) {
        if (playerLeft != null) {
            try {
                binding.playerviewLeft.setPlayer(null);
                playerLeft.setPlayWhenReady(false);
                playerLeft.stop();
                playerLeft.release();
            } catch (Exception ignore) {
            }
            playerLeft = null;
        }
        playerLeft = createPlayer(binding.playerviewLeft, videoUrl);
    }

    public void setPlayerRight(String videoUrl) {
        if (playerRight != null) {
            try {
                binding.playerviewRight.setPlayer(null);
                playerRight.setPlayWhenReady(false);
                playerRight.stop();
                playerRight.release();
            } catch (Exception ignore) {
            }
            playerRight = null;
        }
        playerRight = createPlayer(binding.playerviewRight, videoUrl);
    }

    public void setHostNameLeft(@Nullable String name) {
        String displayName = (name != null ? name : "");

        String[] emojis = {"❤️", "😊", "💜", "🤗"};
        String emoji = emojis[new java.util.Random().nextInt(emojis.length)];
        binding.hostNameLeft.setText(displayName + " " + emoji);

    }

    public void setHostImageLeft(@Nullable String hostImageLeft) {
        Glide.with(getContext()).load(hostImageLeft).placeholder(R.drawable.profile_placeholder).error(R.drawable.img10).circleCrop().into(binding.lytHostImageLeft);
        Glide.with(getContext()).load(hostImageLeft).placeholder(R.drawable.profile_placeholder).error(R.drawable.img10).circleCrop().into(binding.leftHost);
    }

    public void setHostNameRight(@Nullable String name) {
        String displayName = (name != null ? name : "");

        String[] emojis = {"💖", "😃", "💛", "🥰"};
        String emoji = emojis[new java.util.Random().nextInt(emojis.length)];
        binding.hostNameRight.setText(displayName + " " + emoji);
    }

    public void setHostImageRight(@Nullable String hostImageRight) {
        Glide.with(getContext()).load(hostImageRight).placeholder(R.drawable.profile_placeholder).error(R.drawable.img10).circleCrop().into(binding.lytHostImageRight);
        Glide.with(getContext()).load(hostImageRight).placeholder(R.drawable.profile_placeholder).error(R.drawable.img10).circleCrop().into(binding.rightHost);
    }

    private SimpleExoPlayer createPlayer(PlayerView playerView, String url) {
        SimpleExoPlayer player = new SimpleExoPlayer.Builder(getContext()).build();
        playerView.setPlayer(player);

        MediaSource source = new ProgressiveMediaSource.Factory(
                new DefaultDataSourceFactory(getContext(), "exoplayer")
        ).createMediaSource(MediaItem.fromUri(Uri.parse(url)));

        player.setPlayWhenReady(true);
        player.setRepeatMode(Player.REPEAT_MODE_ALL);
        player.prepare(source, false, false);

        player.addListener(new Player.Listener() {
            @Override
            public void onPlayerStateChanged(boolean playWhenReady, int state) {
                if (state == Player.STATE_IDLE) {
//                    Toast.makeText(getContext(), R.string.something_went_wrong_text, Toast.LENGTH_SHORT).show();
                    try {
                        playerView.setPlayer(null); // <-- detach surface before release
                        player.setPlayWhenReady(false);
                        player.stop();
                        player.release();
                    } catch (Exception ignore) {
                    }
                }
            }
        });

        return player;
    }


    public void setWinner(int winner) {
        if (winner == 1) {
            binding.imgResult1.setImageDrawable(ContextCompat.getDrawable(getContext(), R.drawable.winner));
        } else if (winner == 2) {
            binding.imgResult2.setImageDrawable(ContextCompat.getDrawable(getContext(), R.drawable.winner));
        } else {
         /*   binding.imgResult1.setImageDrawable(ContextCompat.getDrawable(getContext(), R.drawable.handshake));
            binding.imgResult2.setImageDrawable(ContextCompat.getDrawable(getContext(), R.drawable.handshake));*/

            binding.imgResult.setVisibility(View.VISIBLE);
        }
    }

    public void playEntranceAnimation() {
        Animation rightIn = AnimationUtils.loadAnimation(getContext(), R.anim.anim_slide_right_to_left);
        Animation leftIn = AnimationUtils.loadAnimation(getContext(), R.anim.anim_slide_left_to_right);
        Animation zoom = AnimationUtils.loadAnimation(getContext(), R.anim.zoom_out_zomm_in);

        binding.lytPkRight.startAnimation(rightIn);
        binding.lytPkLeft.startAnimation(leftIn);
        binding.vsImg.startAnimation(zoom);

        rightIn.setAnimationListener(new Animation.AnimationListener() {
            @Override
            public void onAnimationStart(Animation animation) {

            }

            @Override
            public void onAnimationEnd(Animation animation) {
                Animation animRtoLFast = AnimationUtils.loadAnimation(getContext().getApplicationContext(), R.anim.anim_slide_right_to_left_fast);
                binding.lytPkRight.startAnimation(animRtoLFast);
                animRtoLFast.setAnimationListener(new Animation.AnimationListener() {
                    @Override
                    public void onAnimationStart(Animation animation) {

                    }

                    @Override
                    public void onAnimationEnd(Animation animation) {
                        binding.lytPkRight.setVisibility(GONE);
                    }

                    @Override
                    public void onAnimationRepeat(Animation animation) {

                    }
                });

            }

            @Override
            public void onAnimationRepeat(Animation animation) {

            }
        });

        leftIn.setAnimationListener(new Animation.AnimationListener() {
            @Override
            public void onAnimationStart(Animation animation) {

            }

            @Override
            public void onAnimationEnd(Animation animation) {
                Animation animLtoRFast = AnimationUtils.loadAnimation(getContext().getApplicationContext(), R.anim.anim_slide_left_to_right_fast);
                binding.lytPkLeft.startAnimation(animLtoRFast);
                animLtoRFast.setAnimationListener(new Animation.AnimationListener() {
                    @Override
                    public void onAnimationStart(Animation animation) {

                    }

                    @Override
                    public void onAnimationEnd(Animation animation) {
                        binding.lytPkLeft.setVisibility(GONE);
                    }

                    @Override
                    public void onAnimationRepeat(Animation animation) {

                    }
                });
            }

            @Override
            public void onAnimationRepeat(Animation animation) {

            }
        });

        zoom.setAnimationListener(new SimpleAnimationListener() {
            @Override
            public void onAnimationEnd(Animation animation) {
                binding.vsImg.setVisibility(GONE);
            }
        });
    }

    private abstract class SimpleAnimationListener implements Animation.AnimationListener {
        @Override
        public void onAnimationStart(Animation animation) {
        }

        @Override
        public void onAnimationRepeat(Animation animation) {
        }
    }

    public void animateSparkleBetween(int leftPoints, int rightPoints) {
        final View sparkle = binding.sparkle;
        final View parent = (View) sparkle.getParent();

        sparkle.post(() -> {
            float total = Math.max(1, leftPoints + rightPoints); // avoid divide-by-zero
            float leftRatio = leftPoints / total;

            // center X inside parent where the split occurs
            float parentWidth = parent.getWidth();
            float targetCenterX = parentWidth * leftRatio;

            // current sparkle center X
            float currentCenterX = sparkle.getX() + sparkle.getWidth() / 2f;
            float dx = targetCenterX - currentCenterX;

            ObjectAnimator moveAnim = ObjectAnimator.ofFloat(
                    sparkle,
                    "translationX",
                    sparkle.getTranslationX(),
                    sparkle.getTranslationX() + dx
            );
            moveAnim.setDuration(600);
            moveAnim.setInterpolator(new android.view.animation.AccelerateDecelerateInterpolator());
            moveAnim.start();
        });
    }

}