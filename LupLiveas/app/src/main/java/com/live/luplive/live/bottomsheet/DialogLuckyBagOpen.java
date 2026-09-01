package com.live.luplive.live.bottomsheet;

import android.app.Dialog;
import android.content.Context;
import android.os.CountDownTimer;
import android.text.TextUtils;
import android.view.LayoutInflater;
import android.view.View;
import android.view.Window;
import android.widget.Toast;
import androidx.databinding.DataBindingUtil;
import com.bumptech.glide.Glide;
import com.google.gson.JsonObject;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.DialogLuckyBagOpenBinding;
import com.live.luplive.live.activity.HostLiveAudioActivity;
import com.live.luplive.live.activity.WatchAudioLiveActivity;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.utils.LuckyBagUiHelper;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class DialogLuckyBagOpen {

    public interface OnClaimSuccessListener {
        void onClaimSuccess();
    }

    public interface OnDismissListener {
        void onDismiss();
    }

    private final Dialog dialog;
    private final Context context;
    private final SessionManager sessionManager;
    private final String luckyBagId;
    private final String creatorName;
    private final String creatorAvatar;
    private final OnDismissListener onDismissListener;
    private final OnClaimSuccessListener onClaimSuccessListener;

    private CountDownTimer countDownTimer;
    private CountDownTimer graceCountDownTimer;
    private int remainingSeconds;
    private int graceRemainingSeconds;
    private boolean claiming;

    public DialogLuckyBagOpen(Context context, String luckyBagId, String creatorId, String creatorName,
                              String creatorAvatar, int duration, String liveStreamingId) {
        this(context, luckyBagId, creatorId, creatorName, creatorAvatar, duration, liveStreamingId, null);
    }

    public DialogLuckyBagOpen(Context context, String luckyBagId, String creatorId, String creatorName,
                              String creatorAvatar, int duration, String liveStreamingId,
                              OnClaimSuccessListener onClaimSuccessListener) {
        this(context, luckyBagId, creatorId, creatorName, creatorAvatar, duration, liveStreamingId,
                onClaimSuccessListener, null);
    }

    public DialogLuckyBagOpen(Context context, String luckyBagId, String creatorId, String creatorName,
                              String creatorAvatar, int duration, String liveStreamingId,
                              OnClaimSuccessListener onClaimSuccessListener, OnDismissListener onDismissListener) {
        this(context, luckyBagId, creatorId, creatorName, creatorAvatar, duration,
                LuckyBagUiHelper.LUCKY_BAG_CLAIM_GRACE_SECONDS, liveStreamingId,
                onClaimSuccessListener, onDismissListener);
    }

    public DialogLuckyBagOpen(Context context, String luckyBagId, String creatorId, String creatorName,
                              String creatorAvatar, int duration, int graceSeconds, String liveStreamingId,
                              OnClaimSuccessListener onClaimSuccessListener, OnDismissListener onDismissListener) {
        this.context = context;
        this.luckyBagId = luckyBagId;
        this.creatorName = creatorName;
        this.creatorAvatar = creatorAvatar;
        this.remainingSeconds = Math.max(0, duration);
        this.graceRemainingSeconds = graceSeconds > 0
                ? graceSeconds
                : LuckyBagUiHelper.LUCKY_BAG_CLAIM_GRACE_SECONDS;
        this.onClaimSuccessListener = onClaimSuccessListener;
        this.onDismissListener = onDismissListener;
        this.sessionManager = new SessionManager(context);

        dialog = new Dialog(context, R.style.customStyle);
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE);
        dialog.setCancelable(false);

        if (dialog.getWindow() != null) {
            dialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        DialogLuckyBagOpenBinding binding = DataBindingUtil.inflate(
                LayoutInflater.from(context), R.layout.dialog_lucky_bag_open, null, false);
        dialog.setContentView(binding.getRoot());

        setupUI(binding);
        startCountdown(binding);
        dialog.setOnDismissListener(d -> {
            if (onDismissListener != null) {
                onDismissListener.onDismiss();
            }
        });
        dialog.show();
    }

    public boolean isShowing() {
        return dialog != null && dialog.isShowing();
    }

    private void setupUI(DialogLuckyBagOpenBinding binding) {
        binding.tvCreatorName.setText(creatorName);

        if (!TextUtils.isEmpty(creatorAvatar)) {
            String imgUrl = creatorAvatar;
            if (!imgUrl.startsWith("http://") && !imgUrl.startsWith("https://")) {
                imgUrl = BuildConfig.BASE_URL + imgUrl;
            }
            Glide.with(context)
                    .load(imgUrl)
                    .placeholder(R.drawable.profile_placeholder)
                    .error(R.drawable.profile_placeholder)
                    .into(binding.ivCreatorAvatar);
        } else {
            Glide.with(context)
                    .load(R.drawable.profile_placeholder)
                    .into(binding.ivCreatorAvatar);
        }

        View.OnClickListener openAreaClickListener = v -> onOpenAreaClicked(binding);
        binding.btnOpen.setOnClickListener(openAreaClickListener);
        binding.lytCountdown.setOnClickListener(openAreaClickListener);
        binding.btnClose.setOnClickListener(v -> dismiss());

        refreshOpenState(binding);
    }

    private void refreshOpenState(DialogLuckyBagOpenBinding binding) {
        if (remainingSeconds > 0) {
            binding.lytCountdown.setVisibility(View.VISIBLE);
            binding.btnOpen.setVisibility(View.GONE);
            binding.tvCountdownText.setText(remainingSeconds + "s");
            binding.tvExpiryTimer.setText("Available after " + remainingSeconds + "s");
            return;
        }

        binding.lytCountdown.setVisibility(View.GONE);
        binding.btnOpen.setVisibility(View.VISIBLE);
        if (graceRemainingSeconds > 0) {
            binding.tvExpiryTimer.setText("The Lucky Bags will expire in " + graceRemainingSeconds + "s");
        } else {
            binding.tvExpiryTimer.setText("Lucky Bag is ready to open!");
        }
    }

    private void onOpenAreaClicked(DialogLuckyBagOpenBinding binding) {
        if (remainingSeconds > 0) {
            Toast.makeText(context,
                    "Still " + remainingSeconds + "s remaining. Please wait.",
                    Toast.LENGTH_SHORT).show();
            binding.tvExpiryTimer.setText("Available after " + remainingSeconds + "s");
            return;
        }
        if (claiming || graceRemainingSeconds <= 0) {
            return;
        }
        claimLuckyBag(binding);
    }

    private void startCountdown(DialogLuckyBagOpenBinding binding) {
        if (remainingSeconds <= 0) {
            showReadyToOpen(binding);
            return;
        }

        countDownTimer = new CountDownTimer(remainingSeconds * 1000L, 1000) {
            @Override
            public void onTick(long millisUntilFinished) {
                remainingSeconds = (int) (millisUntilFinished / 1000);
                refreshOpenState(binding);
            }

            @Override
            public void onFinish() {
                remainingSeconds = 0;
                showReadyToOpen(binding);
            }
        }.start();
    }

    private void showReadyToOpen(DialogLuckyBagOpenBinding binding) {
        refreshOpenState(binding);
        startGraceTimer(binding);
    }

    private void startGraceTimer(DialogLuckyBagOpenBinding binding) {
        if (graceCountDownTimer != null) {
            graceCountDownTimer.cancel();
        }
        if (graceRemainingSeconds <= 0) {
            graceRemainingSeconds = LuckyBagUiHelper.LUCKY_BAG_CLAIM_GRACE_SECONDS;
        }

        graceCountDownTimer = new CountDownTimer(graceRemainingSeconds * 1000L, 1000) {
            @Override
            public void onTick(long millisUntilFinished) {
                graceRemainingSeconds = (int) (millisUntilFinished / 1000);
                binding.tvExpiryTimer.setText("The Lucky Bags will expire in " + graceRemainingSeconds + "s");
            }

            @Override
            public void onFinish() {
                graceRemainingSeconds = 0;
                binding.btnOpen.setEnabled(false);
                binding.tvExpiryTimer.setText("Lucky Bag expired");
            }
        }.start();
    }

    private void claimLuckyBag(DialogLuckyBagOpenBinding binding) {
        claiming = true;
        binding.btnOpen.setEnabled(false);

        JsonObject body = new JsonObject();
        body.addProperty("userId", sessionManager.getUser().getId());
        body.addProperty("luckyBagId", luckyBagId);

        RetrofitBuilder.create()
                .claimLuckyBag(body)
                .enqueue(new Callback<JsonObject>() {
                    @Override
                    public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                        claiming = false;
                        if (response.isSuccessful() && response.body() != null) {
                            JsonObject res = response.body();
                            if (res.has("status") && res.get("status").getAsBoolean()) {
                                int coins = res.has("coins") ? res.get("coins").getAsInt() : 0;
                                String bagMessage = res.has("bagMessage") ? res.get("bagMessage").getAsString() : "";
                                notifyClaimSuccess();
                                dismiss();
                                showClaimResult(coins, bagMessage);
                                return;
                            }
                            if (res.has("duplicate") && res.get("duplicate").getAsBoolean()) {
                                notifyClaimSuccess();
                                dismiss();
                                return;
                            }
                            if (res.has("countdown") && res.get("countdown").getAsBoolean()) {
                                remainingSeconds = res.has("remainingSeconds")
                                        ? res.get("remainingSeconds").getAsInt()
                                        : remainingSeconds;
                                refreshOpenState(binding);
                                Toast.makeText(context,
                                        "Still " + remainingSeconds + "s remaining. Please wait.",
                                        Toast.LENGTH_SHORT).show();
                                binding.btnOpen.setEnabled(true);
                                return;
                            }
                            String msg = res.has("message")
                                    ? res.get("message").getAsString()
                                    : "Failed to claim Lucky Bag";
                            Toast.makeText(context, msg, Toast.LENGTH_LONG).show();
                            binding.btnOpen.setEnabled(graceRemainingSeconds > 0);
                            return;
                        }
                        Toast.makeText(context,
                                "Failed to claim Lucky Bag: HTTP " + response.code(),
                                Toast.LENGTH_LONG).show();
                        binding.btnOpen.setEnabled(graceRemainingSeconds > 0);
                    }

                    @Override
                    public void onFailure(Call<JsonObject> call, Throwable t) {
                        claiming = false;
                        Toast.makeText(context,
                                "Network connection failed. Cannot claim Lucky Bag.",
                                Toast.LENGTH_LONG).show();
                        binding.btnOpen.setEnabled(graceRemainingSeconds > 0);
                    }
                });
    }

    private void notifyClaimSuccess() {
        if (onClaimSuccessListener != null) {
            onClaimSuccessListener.onClaimSuccess();
        }
    }

    private void showClaimResult(int coins, String bagMessage) {
        if (coins <= 0) {
            Toast.makeText(context, "Participation successful!", Toast.LENGTH_SHORT).show();
            return;
        }
        BaseActivity.consumeLuckyBagResultOnce(luckyBagId);
        if (context instanceof HostLiveAudioActivity) {
            HostLiveAudioActivity activity = (HostLiveAudioActivity) context;
            activity.markLuckyBagResultShown(luckyBagId);
            activity.creditWalletForLuckyBagOnce(luckyBagId, coins);
        } else if (context instanceof WatchAudioLiveActivity) {
            WatchAudioLiveActivity activity = (WatchAudioLiveActivity) context;
            activity.markLuckyBagResultShown(luckyBagId);
            activity.creditWalletForLuckyBagOnce(luckyBagId, coins);
        }
        new DialogLuckyBagResult(context, luckyBagId, creatorName, coins, bagMessage);
    }

    public void dismiss() {
        if (countDownTimer != null) {
            countDownTimer.cancel();
            countDownTimer = null;
        }
        if (graceCountDownTimer != null) {
            graceCountDownTimer.cancel();
            graceCountDownTimer = null;
        }
        if (dialog != null && dialog.isShowing()) {
            dialog.dismiss();
        }
    }
}
