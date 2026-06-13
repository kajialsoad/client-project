package com.live.luplive.live.bottomsheet;

import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.TextView;
import android.widget.Toast;
import androidx.databinding.DataBindingUtil;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.gson.JsonObject;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.BottomSheetLuckyBagCreateBinding;
import com.live.luplive.live.activity.HostLiveAudioActivity;
import com.live.luplive.live.activity.WatchAudioLiveActivity;
import com.live.luplive.profile.fragment.MyWalletActivity;
import com.live.luplive.retrofit.RetrofitBuilder;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BottomSheetLuckyBagCreate {

    private final BottomSheetDialog bottomSheetDialog;
    private final Context context;
    private final SessionManager sessionManager;
    private final String liveStreamingId;
    private final String liveUserMongoId;
    private BottomSheetLuckyBagCreateBinding createBinding;

    private int selectedCoins = 10000;
    private int selectedUsers = 10;
    private int selectedUserIndex = 0;
    private String distributionType = "Equal";

    private TextView[] coinViews;
    private TextView[] userViews;

    private int[] coinSlabs = {10000, 300000, 600000, 1500000, 3000000};
    private int[] userSlabs = {10, 20, 30, 50, 70};
    private int[] durationSlabs = {180, 120, 60, 45, 30};

    public BottomSheetLuckyBagCreate(Context context, String liveStreamingId, String liveUserMongoId) {
        this.context = context;
        this.liveStreamingId = liveStreamingId;
        this.liveUserMongoId = liveUserMongoId;
        this.sessionManager = new SessionManager(context);

        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);

        createBinding = DataBindingUtil.inflate(
                LayoutInflater.from(context), R.layout.bottom_sheet_lucky_bag_create, null, false);
        bottomSheetDialog.setContentView(createBinding.getRoot());

        coinViews = new TextView[]{
                createBinding.coinSlab1, createBinding.coinSlab2, createBinding.coinSlab3, createBinding.coinSlab4, createBinding.coinSlab5
        };

        userViews = new TextView[]{
                createBinding.userSlab1, createBinding.userSlab2, createBinding.userSlab3, createBinding.userSlab4, createBinding.userSlab5
        };

        setupUI(createBinding);
        fetchSettings();
        bottomSheetDialog.show();
    }

    private void setupUI(BottomSheetLuckyBagCreateBinding binding) {
        // Load User balance
        double balance = sessionManager.getUser().getDiamond();
        binding.tvMyCoins.setText(String.valueOf((int) balance));

        // Setup Slabs Click Listeners
        for (int i = 0; i < coinViews.length; i++) {
            final int index = i;
            coinViews[i].setOnClickListener(v -> selectCoinSlab(index));
        }

        for (int i = 0; i < userViews.length; i++) {
            final int index = i;
            userViews[i].setOnClickListener(v -> selectUserSlab(index));
        }

        // Set default selections
        selectCoinSlab(0);
        selectUserSlab(0);

        binding.rgDistribution.setOnCheckedChangeListener((group, checkedId) -> {
            distributionType = checkedId == binding.rbRandom.getId() ? "Random" : "Equal";
        });

        // Recharge click
        binding.btnRecharge.setOnClickListener(v -> {
            context.startActivity(new Intent(context, MyWalletActivity.class));
            bottomSheetDialog.dismiss();
        });

        // Send Button click
        binding.btnSendLuckyBag.setOnClickListener(v -> {
            double currentBalance = sessionManager.getUser().getDiamond();
            if (currentBalance < selectedCoins) {
                Toast.makeText(context, "You do not have enough diamonds!", Toast.LENGTH_SHORT).show();
                return;
            }

            new androidx.appcompat.app.AlertDialog.Builder(context, R.style.customStyle)
                    .setTitle("Send Lucky Bag")
                    .setMessage("Are you sure you want to send this Lucky Bag? " + selectedCoins + " coins will be deducted from your balance.")
                    .setPositiveButton("Send", (dialog, which) -> sendCreateRequest(binding))
                    .setNegativeButton("Cancel", null)
                    .show();
        });

        // Info click
        binding.btnInfo.setOnClickListener(v -> {
            Toast.makeText(context, "Select coins and winners to send a Lucky Bag to the room.", Toast.LENGTH_SHORT).show();
        });
        
        binding.btnRecord.setOnClickListener(v -> {
            bottomSheetDialog.dismiss();
            new BottomSheetLuckyBagHistory(context);
        });
    }

    private void selectCoinSlab(int index) {
        selectedCoins = coinSlabs[index];
        for (int i = 0; i < coinViews.length; i++) {
            if (i == index) {
                coinViews[i].setBackgroundResource(R.drawable.bg_5dp);
                coinViews[i].setBackgroundTintList(android.content.res.ColorStateList.valueOf(Color.parseColor("#FFFF5A3F")));
                coinViews[i].setTextColor(Color.WHITE);
            } else {
                coinViews[i].setBackgroundResource(R.drawable.bg_5dp);
                coinViews[i].setBackgroundTintList(android.content.res.ColorStateList.valueOf(Color.parseColor("#FFFFDF99")));
                coinViews[i].setTextColor(Color.parseColor("#FF5E3F24"));
            }
        }
    }

    private void selectUserSlab(int index) {
        selectedUserIndex = index;
        selectedUsers = userSlabs[index];
        for (int i = 0; i < userViews.length; i++) {
            if (i == index) {
                userViews[i].setBackgroundResource(R.drawable.bg_5dp);
                userViews[i].setBackgroundTintList(android.content.res.ColorStateList.valueOf(Color.parseColor("#FFFF5A3F")));
                userViews[i].setTextColor(Color.WHITE);
            } else {
                userViews[i].setBackgroundResource(R.drawable.bg_5dp);
                userViews[i].setBackgroundTintList(android.content.res.ColorStateList.valueOf(Color.parseColor("#FFFFDF99")));
                userViews[i].setTextColor(Color.parseColor("#FF5E3F24"));
            }
        }
    }

    private void sendCreateRequest(BottomSheetLuckyBagCreateBinding binding) {
        JsonObject body = new JsonObject();
        body.addProperty("userId", sessionManager.getUser().getId());
        body.addProperty("liveStreamingId", liveStreamingId);
        body.addProperty("totalValue", selectedCoins);
        body.addProperty("recipientsCount", selectedUsers);

        int duration = 30;
        if (selectedUserIndex >= 0 && selectedUserIndex < durationSlabs.length) {
            duration = durationSlabs[selectedUserIndex];
        }
        body.addProperty("duration", duration);
        body.addProperty("distributionType", distributionType);
        String message = binding.etBlessingMessage.getText() != null
                ? binding.etBlessingMessage.getText().toString().trim() : "";
        if (!android.text.TextUtils.isEmpty(message)) {
            body.addProperty("message", message);
        }

        RetrofitBuilder.create()
                .createLuckyBag(body)
                .enqueue(new Callback<JsonObject>() {
                    @Override
                    public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            JsonObject res = response.body();
                            if (res.has("status") && res.get("status").getAsBoolean()) {
                                com.live.luplive.modelclass.UserRoot.User user = sessionManager.getUser();
                                user.setDiamond(Math.max(0, user.getDiamond() - selectedCoins));
                                sessionManager.saveUser(user);
                                bottomSheetDialog.dismiss();

                                new androidx.appcompat.app.AlertDialog.Builder(context, R.style.customStyle)
                                        .setTitle("Lucky Bag Sent!")
                                        .setMessage(selectedCoins + " coins have been deducted and your Lucky Bag was sent successfully.")
                                        .setPositiveButton("OK", null)
                                        .show();
                                notifyRoomLuckyBagCreated();
                                return;
                            } else {
                                boolean inProgress = res.has("alreadyInProgress")
                                        && res.get("alreadyInProgress").getAsBoolean();
                                String msg = inProgress
                                        ? context.getString(R.string.lucky_bag_already_in_progress)
                                        : (res.has("message") ? res.get("message").getAsString()
                                        : "Failed to create Lucky Bag");
                                if (inProgress) {
                                    new androidx.appcompat.app.AlertDialog.Builder(context, R.style.customStyle)
                                            .setTitle("Lucky Bag")
                                            .setMessage(msg)
                                            .setPositiveButton(android.R.string.ok, null)
                                            .show();
                                } else {
                                    Toast.makeText(context, msg, Toast.LENGTH_LONG).show();
                                }
                            }
                        } else {
                            Toast.makeText(context, "Failed to create Lucky Bag: HTTP " + response.code(), Toast.LENGTH_LONG).show();
                        }
                    }

                    @Override
                    public void onFailure(Call<JsonObject> call, Throwable t) {
                        Toast.makeText(context, "Network connection failed. Cannot create Lucky Bag.", Toast.LENGTH_LONG).show();
                    }
                });
    }

    private void notifyRoomLuckyBagCreated() {
        if (context instanceof HostLiveAudioActivity) {
            ((HostLiveAudioActivity) context).refreshActiveLuckyBag();
        } else if (context instanceof WatchAudioLiveActivity) {
            ((WatchAudioLiveActivity) context).refreshActiveLuckyBag();
        }
    }

    private void fetchSettings() {
        RetrofitBuilder.create()
                .getLuckyBagSettings()
                .enqueue(new retrofit2.Callback<JsonObject>() {
                    @Override
                    public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            JsonObject res = response.body();
                            if (res.has("status") && res.get("status").getAsBoolean() && res.has("data")) {
                                JsonObject data = res.getAsJsonObject("data");
                                if (data.has("coinSlabs")) {
                                    com.google.gson.JsonArray coinsArr = data.getAsJsonArray("coinSlabs");
                                    for (int i = 0; i < Math.min(coinsArr.size(), coinSlabs.length); i++) {
                                        coinSlabs[i] = coinsArr.get(i).getAsInt();
                                    }
                                }
                                if (data.has("recipientSlabs")) {
                                    com.google.gson.JsonArray recArr = data.getAsJsonArray("recipientSlabs");
                                    for (int i = 0; i < Math.min(recArr.size(), userSlabs.length); i++) {
                                        userSlabs[i] = recArr.get(i).getAsInt();
                                    }
                                }
                                if (data.has("durationSlabs")) {
                                    com.google.gson.JsonArray durArr = data.getAsJsonArray("durationSlabs");
                                    for (int i = 0; i < Math.min(durArr.size(), durationSlabs.length); i++) {
                                        durationSlabs[i] = durArr.get(i).getAsInt();
                                    }
                                }
                                updateSlabTexts();
                            }
                        }
                    }

                    @Override
                    public void onFailure(Call<JsonObject> call, Throwable t) {
                        // ignore and use default slabs
                    }
                });
    }

    private void updateSlabTexts() {
        for (int i = 0; i < coinViews.length; i++) {
            coinViews[i].setText(String.valueOf(coinSlabs[i]));
        }
        for (int i = 0; i < userViews.length; i++) {
            userViews[i].setText(String.valueOf(userSlabs[i]));
        }
        selectCoinSlab(0);
        selectUserSlab(0);
    }
}
