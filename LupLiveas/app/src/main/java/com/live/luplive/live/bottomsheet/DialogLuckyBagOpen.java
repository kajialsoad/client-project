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
import com.live.luplive.databinding.DialogLuckyBagOpenBinding;
import com.live.luplive.retrofit.RetrofitBuilder;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class DialogLuckyBagOpen {

    private final Dialog dialog;
    private final Context context;
    private final SessionManager sessionManager;
    
    private final String luckyBagId;
    private final String creatorId;
    private final String creatorName;
    private final String creatorAvatar;
    private final String liveStreamingId;
    
    private CountDownTimer countDownTimer;
    private int remainingSeconds;

    public DialogLuckyBagOpen(Context context, String luckyBagId, String creatorId, String creatorName, String creatorAvatar, int duration, String liveStreamingId) {
        this.context = context;
        this.luckyBagId = luckyBagId;
        this.creatorId = creatorId;
        this.creatorName = creatorName;
        this.creatorAvatar = creatorAvatar;
        this.remainingSeconds = duration;
        this.liveStreamingId = liveStreamingId;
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
        startTimer(binding);
        dialog.show();
    }

    private void setupUI(DialogLuckyBagOpenBinding binding) {
        binding.tvCreatorName.setText(creatorName);

        // Load profile picture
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

        // Open click listener
        binding.btnOpen.setOnClickListener(v -> {
            claimLuckyBag(binding);
        });

        // Close click listener
        binding.btnClose.setOnClickListener(v -> {
            dismiss();
        });

        // Toggle visibility based on remaining duration
        if (remainingSeconds > 0) {
            binding.btnOpen.setVisibility(View.GONE);
            binding.lytCountdown.setVisibility(View.VISIBLE);
            binding.tvCountdownText.setText(remainingSeconds + "s");
        } else {
            binding.btnOpen.setVisibility(View.VISIBLE);
            binding.lytCountdown.setVisibility(View.GONE);
            binding.tvExpiryTimer.setText("Lucky Bag is ready to open!");
        }
    }

    private void startTimer(DialogLuckyBagOpenBinding binding) {
        if (remainingSeconds <= 0) {
            return;
        }

        countDownTimer = new CountDownTimer(remainingSeconds * 1000L, 1000) {
            @Override
            public void onTick(long millisUntilFinished) {
                remainingSeconds = (int) (millisUntilFinished / 1000);
                binding.tvExpiryTimer.setText("The Lucky Bags will expire in " + remainingSeconds + "s");
                binding.tvCountdownText.setText(remainingSeconds + "s");
            }

            @Override
            public void onFinish() {
                remainingSeconds = 0;
                binding.tvExpiryTimer.setText("Lucky Bag is ready to open!");
                binding.btnOpen.setVisibility(View.VISIBLE);
                binding.lytCountdown.setVisibility(View.GONE);
            }
        }.start();
    }

    private void claimLuckyBag(DialogLuckyBagOpenBinding binding) {
        binding.btnOpen.setEnabled(false);

        JsonObject body = new JsonObject();
        body.addProperty("userId", sessionManager.getUser().getId());
        body.addProperty("luckyBagId", luckyBagId);

        RetrofitBuilder.create()
                .claimLuckyBag(body)
                .enqueue(new Callback<JsonObject>() {
                    @Override
                    public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            JsonObject res = response.body();
                            if (res.has("status") && res.get("status").getAsBoolean()) {
                                int wonCoins = res.has("coins") ? res.get("coins").getAsInt() : 0;
                                
                                // Update local user diamond balance
                                com.live.luplive.modelclass.UserRoot.User user = sessionManager.getUser();
                                user.setDiamond(user.getDiamond() + wonCoins);
                                sessionManager.saveUser(user);

                                showClaimResult(wonCoins);
                                return;
                            } else {
                                String msg = res.has("message") ? res.get("message").getAsString() : "Failed to claim Lucky Bag";
                                Toast.makeText(context, msg, Toast.LENGTH_LONG).show();
                                dismiss();
                                return;
                            }
                        }
                        Toast.makeText(context, "Failed to claim Lucky Bag: HTTP " + response.code(), Toast.LENGTH_LONG).show();
                        dismiss();
                    }

                    @Override
                    public void onFailure(Call<JsonObject> call, Throwable t) {
                        Toast.makeText(context, "Network connection failed. Cannot claim Lucky Bag.", Toast.LENGTH_LONG).show();
                        binding.btnOpen.setEnabled(true);
                    }
                });
    }

    private void showClaimResult(int coins) {
        dismiss();
        new DialogLuckyBagResult(context, luckyBagId, creatorName, coins);
    }

    public void dismiss() {
        if (countDownTimer != null) {
            countDownTimer.cancel();
        }
        if (dialog != null && dialog.isShowing()) {
            dialog.dismiss();
        }
    }
}
