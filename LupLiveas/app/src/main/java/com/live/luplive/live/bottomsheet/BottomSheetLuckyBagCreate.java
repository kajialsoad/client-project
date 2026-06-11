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

    private int selectedCoins = 10000;
    private int selectedUsers = 10;
    private int selectedUserIndex = 0;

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

        BottomSheetLuckyBagCreateBinding binding = DataBindingUtil.inflate(
                LayoutInflater.from(context), R.layout.bottom_sheet_lucky_bag_create, null, false);
        bottomSheetDialog.setContentView(binding.getRoot());

        coinViews = new TextView[]{
                binding.coinSlab1, binding.coinSlab2, binding.coinSlab3, binding.coinSlab4, binding.coinSlab5
        };

        userViews = new TextView[]{
                binding.userSlab1, binding.userSlab2, binding.userSlab3, binding.userSlab4, binding.userSlab5
        };

        setupUI(binding);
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

            sendCreateRequest();
        });

        // Info click
        binding.btnInfo.setOnClickListener(v -> {
            Toast.makeText(context, "Select coins and winners to send a Lucky Bag to the room.", Toast.LENGTH_SHORT).show();
        });
        
        binding.btnRecord.setOnClickListener(v -> {
            Toast.makeText(context, "Lucky Bag records will be shown here.", Toast.LENGTH_SHORT).show();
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

    private void sendCreateRequest() {
        JsonObject body = new JsonObject();
        body.addProperty("userId", sessionManager.getUser().getId());
        body.addProperty("liveStreamingId", liveStreamingId);
        body.addProperty("totalValue", selectedCoins);
        body.addProperty("recipientsCount", selectedUsers);

        int duration = 30; // default countdown fallback
        if (selectedUserIndex >= 0 && selectedUserIndex < durationSlabs.length) {
            duration = durationSlabs[selectedUserIndex];
        }
        body.addProperty("duration", duration);
        body.addProperty("distributionType", "Equal"); // Equal coins default distribution

        RetrofitBuilder.create()
                .createLuckyBag(body)
                .enqueue(new Callback<JsonObject>() {
                    @Override
                    public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            JsonObject res = response.body();
                            if (res.has("status") && res.get("status").getAsBoolean()) {
                                Toast.makeText(context, "Lucky Bag sent successfully!", Toast.LENGTH_SHORT).show();
                                
                                // Deduct coins locally
                                com.live.luplive.modelclass.UserRoot.User user = sessionManager.getUser();
                                user.setDiamond(Math.max(0, user.getDiamond() - selectedCoins));
                                sessionManager.saveUser(user);

                                bottomSheetDialog.dismiss();
                                return;
                            } else {
                                String msg = res.has("message") ? res.get("message").getAsString() : "Failed to create Lucky Bag";
                                Toast.makeText(context, msg, Toast.LENGTH_LONG).show();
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
