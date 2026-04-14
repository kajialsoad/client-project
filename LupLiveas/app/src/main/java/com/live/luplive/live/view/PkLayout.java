package com.live.luplive.live.view;

import android.animation.ObjectAnimator;
import android.annotation.SuppressLint;
import android.content.Context;
import android.content.res.Resources;
import android.os.CountDownTimer;
import android.os.Handler;
import android.util.AttributeSet;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewTreeObserver;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.RelativeLayout;

import androidx.annotation.Nullable;
import androidx.appcompat.widget.AppCompatImageView;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.live.luplive.R;
import com.live.luplive.databinding.LayoutPkVideoBinding;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.live.utils.PKConstant;

public class PkLayout extends LinearLayout {

    private static final int TIMER_TICK_PERIOD = 1000;
    private static final String TAG = "PkLayout";

    private int mResultIconWidth = 0;
    private AppCompatImageView mPkResultImage = null;

    private long mTimerStopTimestamp = 0;
    private Handler mTimerHandler = null;
    private final CountDownRunnable mCountDownRunnable = new CountDownRunnable();

    private LayoutPkVideoBinding binding = null;

    public PkLayout(Context context) {
        super(context);
        init(context);
    }

    public PkLayout(Context context, @Nullable AttributeSet attrs) {
        super(context, attrs);
        init(context);
    }

    private void init(Context context) {
        try {
            Resources resources = getResources();
            mResultIconWidth = resources.getDimensionPixelSize(R.dimen.live_pk_result_icon_size);
            binding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.layout_pk_video, this, false);

            if (binding != null) {
                Glide.with(getContext()).asGif().load(R.drawable.pking).into(binding.sparkle);
                Glide.with(context).load(R.drawable.girl).circleCrop().into(binding.leftHost);
                Glide.with(context).load(R.drawable.girl).circleCrop().into(binding.rightHost);
                addView(binding.getRoot());
            }
        } catch (Exception e) {
            Log.e(TAG, "Initialization error: ", e);
        }
    }

    public void setHost(boolean isHost) {
        if (binding != null && binding.userLayBorder != null) {
            binding.userLayBorder.setVisibility(isHost ? View.GONE : View.VISIBLE);
        }
    }

    public void setUserLayVisible() {
        if (binding != null && binding.userLayBorder != null) {
            binding.userLayBorder.setVisibility(View.VISIBLE);
        }
    }

    public void setLeftUserImage(String image) {
        if (binding != null && binding.leftHost != null) {
            Glide.with(getContext().getApplicationContext()).load(image).circleCrop().into(binding.leftHost);
        }
    }

    public void setRightUserImage(String image) {
        if (binding != null && binding.rightHost != null) {
            Glide.with(getContext().getApplicationContext()).load(image).circleCrop().into(binding.rightHost);
        }
    }

    public void setOnClickGotoPeerChannelListener(OnClickListener listener) {
        if (binding != null && binding.pkVideoLayoutEnterOtherRoomBtn != null) {
            binding.pkVideoLayoutEnterOtherRoomBtn.setOnClickListener(listener);
        }
    }

    public void setPoints(int localPoint, int remotePoint) {
        if (localPoint < 0 || remotePoint < 0 || binding == null) return;

        int localWeight = localPoint == 0 ? (remotePoint == 0 ? 1 : 10) : (remotePoint == 0 ? 90 : localPoint);
        int remoteWeight = remotePoint == 0 ? (localPoint == 0 ? 1 : 10) : (localPoint == 0 ? 90 : remotePoint);

        setWeight(binding.pkProgressLeftText, localWeight);
        setWeight(binding.pkProgressRightText, remoteWeight);

        if (binding.localHostRank != null)
            binding.localHostRank.setText(String.valueOf(localPoint));
        if (binding.remoteHostRank != null)
            binding.remoteHostRank.setText(String.valueOf(remotePoint));

        animateSparkleBetween(localPoint, remotePoint);
    }

    public void normalizePoints() {
        if (binding == null) return;
        setWeight(binding.pkProgressLeftText, 1);
        setWeight(binding.pkProgressRightText, 1);
        if (binding.localHostRank != null) binding.localHostRank.setText("0");
        if (binding.remoteHostRank != null) binding.remoteHostRank.setText("0");
    }

    public void setWeight(LinearLayout linearLayout, int weight) {
        if (linearLayout == null) return;
        LayoutParams params = (LayoutParams) linearLayout.getLayoutParams();
        params.weight = weight;
        linearLayout.setLayoutParams(params);
    }

    public RelativeLayout getLeftVideoLayout() {
        return binding != null ? binding.pkHostVideoLayoutLeftContainer : null;
    }

    public FrameLayout getRightVideoLayout() {
        return binding != null ? binding.pkHostVideoLayoutRight : null;
    }

    public void setPKHostName(String name) {
        if (binding != null && binding.pkVideoLayoutOtherHostName != null) {
            binding.pkVideoLayoutOtherHostName.setText(name);
        }
    }

    public void startCountDownTimer(long remaining) {
        if (binding == null || binding.pkHostRemainingTimeText == null) return;
        mTimerStopTimestamp = System.currentTimeMillis() + remaining;
        if (mTimerHandler != null) mTimerHandler.removeCallbacksAndMessages(null);
        mTimerHandler = new Handler(getContext().getMainLooper());
        mTimerHandler.post(() -> binding.pkHostRemainingTimeText.setText(timestampToCountdown(remaining)));
        mTimerHandler.postDelayed(this::stopCountDownTimer, remaining);
        mTimerHandler.postDelayed(mCountDownRunnable, TIMER_TICK_PERIOD);
    }

    public void stopCountDownTimer() {
        if (mTimerHandler != null) {
            mTimerHandler.removeCallbacksAndMessages(null);
        }
    }

    private String timestampToCountdown(long remaining) {
        if (remaining <= 0) return "00:00";
        long seconds = remaining / 1000;
        long minute = seconds / 60;
        int remainSecond = (int) seconds % 60;
        String minuteString = minute < 10 ? "0" + minute : String.valueOf(minute);
        String secondString = remainSecond < 10 ? "0" + remainSecond : String.valueOf(remainSecond);
        return minuteString + ":" + secondString;
    }

    public void setResult(int result) {
        if (binding == null) return;
        Context ctx = getContext();
        mPkResultImage = new AppCompatImageView(ctx);
        RelativeLayout.LayoutParams params = new RelativeLayout.LayoutParams(mResultIconWidth, mResultIconWidth);
        params.addRule(RelativeLayout.CENTER_IN_PARENT, RelativeLayout.TRUE);

        if (result == PKConstant.PK_RESULT_LOSE || result == PKConstant.PK_RESULT_WIN) {
            mPkResultImage.setImageResource(R.drawable.winner);
            RelativeLayout container = (result == PKConstant.PK_RESULT_LOSE)
                    ? binding.pkHostVideoLayoutRightContainer : binding.pkHostVideoLayoutLeftContainer;
            if (container != null) container.addView(mPkResultImage, params);
        } else if (result == PKConstant.PK_RESULT_DRAW) {
            mPkResultImage.setImageResource(R.drawable.handshake);
            if (binding.pkHostVideoLayoutContainer != null) {
                binding.pkHostVideoLayoutContainer.addView(mPkResultImage, params);
            }
        }
    }

    public void removeResult() {
        if (mPkResultImage == null) return;
        ViewGroup parent = (ViewGroup) mPkResultImage.getParent();
        if (parent != null) parent.removeView(mPkResultImage);
        mPkResultImage = null;
    }

    public void playAnim() {
        if (binding == null) return;
        try {
            binding.pkAnim.setProgress(0);
            binding.pkAnim.playAnimation();

            Context context = getContext().getApplicationContext();

            Animation animRtoL = AnimationUtils.loadAnimation(context, R.anim.anim_slide_right_to_left);
            binding.lytPkRight.startAnimation(animRtoL);
            animRtoL.setAnimationListener(new Animation.AnimationListener() {
                @Override
                public void onAnimationStart(Animation animation) {
                }

                @Override
                public void onAnimationEnd(Animation animation) {
                    Animation animRtoLFast = AnimationUtils.loadAnimation(context, R.anim.anim_slide_right_to_left_fast);
                    binding.lytPkRight.startAnimation(animRtoLFast);
                    animRtoLFast.setAnimationListener(new Animation.AnimationListener() {
                        @Override
                        public void onAnimationStart(Animation animation) {
                        }

                        @Override
                        public void onAnimationEnd(Animation animation) {
                            binding.lytPkRight.setVisibility(GONE);
                            binding.pkAnim.setVisibility(GONE);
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

            Animation animLtoR = AnimationUtils.loadAnimation(context, R.anim.anim_slide_left_to_right);
            binding.lytPkLeft.startAnimation(animLtoR);
            animLtoR.setAnimationListener(new Animation.AnimationListener() {
                @Override
                public void onAnimationStart(Animation animation) {
                }

                @Override
                public void onAnimationEnd(Animation animation) {
                    Animation animLtoRFast = AnimationUtils.loadAnimation(context, R.anim.anim_slide_left_to_right_fast);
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
        } catch (Exception e) {
            Log.e(TAG, "Animation error: ", e);
        }
    }

    @SuppressLint("SetTextI18n")
    public void setUpHostsDetails(boolean isHost, PkAudioLiveUserRoot.UsersItem.PkConfig pkConfig) {
        if (binding == null || pkConfig == null) return;
        try {
            binding.setIsHost(isHost);
            binding.hostNameLeft.setText(pkConfig.getHost1Details().getName());
            binding.userNameLeft.setText(pkConfig.getHost1Details().getName());
            binding.uniqueIdLeft.setText("ID: " + pkConfig.getHost1Details().getUniqueId());
            binding.lytHostImageLeft.setUserImage(pkConfig.getHost1Details().getImage(), pkConfig.getHost1Details().getAvatarFrameImage(), 5);

            binding.hostNameRight.setText(pkConfig.getHost2Details().getName());
            binding.userNameRight.setText(pkConfig.getHost2Details().getName());
            binding.uniqueIdRight.setText("ID: " + pkConfig.getHost2Details().getUniqueId());
            binding.lytHostImageRight.setUserImage(pkConfig.getHost2Details().getImage(), pkConfig.getHost2Details().getAvatarFrameImage(), 5);
        } catch (Exception e) {
            Log.e(TAG, "setUpHostsDetails error: ", e);
        }
    }

    public void setTime(String convertSecondsToHMmSs) {
        if (binding != null && binding.pkHostRemainingTimeText != null) {
            binding.pkHostRemainingTimeText.setText(convertSecondsToHMmSs);
        }
    }

    public void setWinner(int winner) {
        if (binding == null) return;
        binding.imgResult1.setVisibility(VISIBLE);
        binding.imgResult2.setVisibility(VISIBLE);

        if (winner == 1) {
            binding.imgResult1.setImageDrawable(ContextCompat.getDrawable(getContext(), R.drawable.winner));
        } else if (winner == 2) {
            binding.imgResult2.setImageDrawable(ContextCompat.getDrawable(getContext(), R.drawable.winner));
        } else {
            binding.imgResult1.setImageDrawable(ContextCompat.getDrawable(getContext(), R.drawable.handshake));
            binding.imgResult2.setImageDrawable(ContextCompat.getDrawable(getContext(), R.drawable.handshake));
        }

        new Handler().postDelayed(() -> {
            if (binding != null) {
                binding.imgResult1.setVisibility(GONE);
                binding.imgResult2.setVisibility(GONE);
            }
        }, 3000);
    }

    public void onClickStartPk(OnClickListener listener) {
        if (binding != null && binding.startPK != null) {
            binding.startPK.setOnClickListener(listener);
        }
    }

    public void setOnClickSwitchPKRoom(OnClickListener listener) {
        if (binding != null && binding.switchPkRoom != null) {
            binding.switchPkRoom.setOnClickListener(listener);
        }
    }

    public void setPKbuttonVisible() {
        if (binding != null && binding.startPK != null) {
            binding.startPK.setVisibility(VISIBLE);
        }
    }

    public void setPKbuttonGone() {
        if (binding != null && binding.startPK != null) {
            binding.startPK.setVisibility(GONE);
        }
    }

    public void setTimeText(String text) {
        if (binding != null && binding.pkHostRemainingTimeText != null) {
            binding.pkHostRemainingTimeText.setText(text);
        }
    }

    public void startTimer() {
        if (binding == null) return;
        binding.startPK.setVisibility(GONE);
        binding.timerText.setVisibility(VISIBLE);

        new CountDownTimer(3000, 1000) {
            public void onTick(long millisUntilFinished) {
                if (binding != null) {
                    binding.timerText.setVisibility(VISIBLE);
                    Animation animImg = AnimationUtils.loadAnimation(getContext().getApplicationContext(), R.anim.zoom_out_zomm_in);
                    binding.timerText.startAnimation(animImg);
                    binding.timerText.setText(String.valueOf(millisUntilFinished / 1000));
                }
            }

            public void onFinish() {
                if (binding != null) {
                    binding.timerText.setText(R.string.go);
                    new Handler().postDelayed(() -> {
                        if (binding != null) binding.timerText.setVisibility(GONE);
                    }, 1000);
                }
            }
        }.start();
    }

    private class CountDownRunnable implements Runnable {
        @Override
        public void run() {
            if (binding == null || binding.pkHostRemainingTimeText == null || mTimerHandler == null)
                return;
            long current = System.currentTimeMillis();
            binding.pkHostRemainingTimeText.setText(timestampToCountdown(mTimerStopTimestamp - current));
            mTimerHandler.postDelayed(mCountDownRunnable, TIMER_TICK_PERIOD);
        }
    }

    public void animateSparkleBetween(int leftPoints, int rightPoints) {
        if (binding == null) return;

        final View sparkle = binding.sparkle;
        final View parent  = (View) sparkle.getParent();
        final View leftBar = binding.pkProgressLeftText;
        final View rightBar = binding.pkProgressRightText;

        parent.post(() -> {
            if (parent.getWidth() == 0 || sparkle.getWidth() == 0 ||
                    leftBar.getWidth() == 0 || rightBar.getWidth() == 0) return;

            // Edges of each bar in the parent's coordinate space
            float leftEdgeOfGap  = leftBar.getRight()  - parent.getLeft();
            float rightEdgeOfGap = rightBar.getLeft()  - parent.getLeft();

            // Midpoint BETWEEN the two bars
            float targetCenterX = (leftEdgeOfGap + rightEdgeOfGap) / 2f;

            // Clamp so sparkle stays fully visible inside the parent
            int parentW   = parent.getWidth();
            int minCenter = parent.getPaddingLeft() + sparkle.getWidth() / 2;
            int maxCenter = parentW - parent.getPaddingRight() - sparkle.getWidth() / 2;
            targetCenterX = Math.max(minCenter, Math.min(maxCenter, targetCenterX));

            // Current center in parent coords
            float currentCenterX = sparkle.getX() + sparkle.getWidth() / 2f;
            float dx = targetCenterX - currentCenterX;

            ObjectAnimator anim = ObjectAnimator.ofFloat(
                    sparkle,
                    View.TRANSLATION_X,
                    sparkle.getTranslationX(),
                    sparkle.getTranslationX() + dx
            );
            anim.setDuration(500);
            anim.setInterpolator(new android.view.animation.AccelerateDecelerateInterpolator());
            anim.start();
        });
    }


    @Override protected void onAttachedToWindow() {
        super.onAttachedToWindow();
        getViewTreeObserver().addOnGlobalLayoutListener(new ViewTreeObserver.OnGlobalLayoutListener() {
            @Override public void onGlobalLayout() {
                getViewTreeObserver().removeOnGlobalLayoutListener(this);
                // Use current numbers (or 0/0) just to place the sparkle at the split
                animateSparkleBetween(
                        safeParse(binding.localHostRank.getText()),
                        safeParse(binding.remoteHostRank.getText())
                );
            }
        });
    }

    private int safeParse(CharSequence s) {
        try { return Integer.parseInt(String.valueOf(s)); } catch (Exception e) { return 0; }
    }
}