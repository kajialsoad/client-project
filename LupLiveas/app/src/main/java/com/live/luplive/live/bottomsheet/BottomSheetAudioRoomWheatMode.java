package com.live.luplive.live.bottomsheet;

import android.app.AlertDialog;
import android.content.Context;
import android.graphics.Color;
import android.util.Log;
import android.util.TypedValue;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.Toast;

import androidx.databinding.DataBindingUtil;

import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.BottomsheetAudioroomWheatmodeBinding;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BottomSheetAudioRoomWheatMode {

    private static final String TAG = "WheatMode";
    private final BottomSheetDialog bottomSheetDialog;
    private final Context context;
    private final int currentSize;
    private final OnSeatClickListener onSeatClickListener;
    private final BottomsheetAudioroomWheatmodeBinding binding;
    private final SessionManager sessionManager;

    private final Set<Integer> unlockedSeats = new HashSet<>();
    private final Map<Integer, Integer> seatDaysLeft = new HashMap<>();
    private final Map<Integer, Integer> seatPrices = new HashMap<Integer, Integer>() {{
        put(8, 0);
        put(12, 5000);
        put(16, 10000);
        put(20, 15000);
    }};

    public BottomSheetAudioRoomWheatMode(Context context, int size, OnSeatClickListener onSeatClickListener) {
        this.context = context;
        this.currentSize = size;
        this.onSeatClickListener = onSeatClickListener;
        this.sessionManager = new SessionManager(context);

        // 8 seat is always free
        unlockedSeats.add(8);

        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        binding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.bottomsheet_audioroom_wheatmode, null, false);
        bottomSheetDialog.setContentView(binding.getRoot());

        View bottomSheet = (View) binding.getRoot().getParent();
        BottomSheetBehavior<View> behavior = BottomSheetBehavior.from(bottomSheet);

        behavior.setFitToContents(false);
        behavior.setExpandedOffset((int) TypedValue.applyDimension(
                TypedValue.COMPLEX_UNIT_DIP, 24, context.getResources().getDisplayMetrics()));
        behavior.setHalfExpandedRatio(0.6f);
        behavior.setGestureInsetBottomIgnored(true);
        bottomSheetDialog.show();

        // VIP users unlock everything
        if (sessionManager.getUser() != null && sessionManager.getUser().isIsVIP()) {
            unlockedSeats.add(12);
            unlockedSeats.add(15);
            unlockedSeats.add(16);
            unlockedSeats.add(19);
            unlockedSeats.add(20);
        }

        renderUI();
        fetchPurchasedSeatModes();
        setupClickListeners();
    }

    private void renderUI() {
        int displaySize = getDisplaySeatCount(currentSize);
        int price12 = seatPrices.containsKey(12) ? seatPrices.get(12) : 5000;
        int price16 = seatPrices.containsKey(16) ? seatPrices.get(16) : 10000;
        int price20 = seatPrices.containsKey(20) ? seatPrices.get(20) : 15000;

        // ─── 8 SEAT ───
        if (displaySize == 8) {
            binding.laySelect8.setBackgroundColor(Color.parseColor("#BA3A7E"));
            binding.tvSeatSelect8.setText(R.string.using);
        } else {
            binding.laySelect8.setBackgroundColor(Color.parseColor("#80000000"));
            binding.tvSeatSelect8.setText(R.string.use);
        }

        // ─── 12 SEAT ───
        boolean is12Unlocked = unlockedSeats.contains(12);
        if (is12Unlocked) {
            int days = seatDaysLeft.containsKey(12) ? seatDaysLeft.get(12) : 30;
            binding.tvSeatStatus12.setText("Active (" + days + "d left)");
            binding.tvSeatStatus12.setTextColor(Color.parseColor("#00E676"));
            if (displaySize == 12) {
                binding.laySelect12.setBackgroundColor(Color.parseColor("#BA3A7E"));
                binding.tvSeatSelect12.setText(R.string.using);
            } else {
                binding.laySelect12.setBackgroundColor(Color.parseColor("#80000000"));
                binding.tvSeatSelect12.setText(R.string.use);
            }
        } else {
            binding.tvSeatStatus12.setText("Locked");
            binding.tvSeatStatus12.setTextColor(Color.parseColor("#FF8A80"));
            binding.laySelect12.setBackgroundColor(Color.parseColor("#80000000"));
            binding.tvSeatSelect12.setText("Buy (" + String.format(Locale.getDefault(), "%,d", price12) + " Coins / 30 Days)");
        }

        // ─── 16 SEAT ───
        boolean is16Unlocked = unlockedSeats.contains(16) || unlockedSeats.contains(15);
        if (is16Unlocked) {
            int days = seatDaysLeft.containsKey(16) ? seatDaysLeft.get(16) : 30;
            binding.tvSeatStatus16.setText("Active (" + days + "d left)");
            binding.tvSeatStatus16.setTextColor(Color.parseColor("#00E676"));
            if (displaySize == 16) {
                binding.laySelect16.setBackgroundColor(Color.parseColor("#BA3A7E"));
                binding.tvSeatSelect16.setText(R.string.using);
            } else {
                binding.laySelect16.setBackgroundColor(Color.parseColor("#80000000"));
                binding.tvSeatSelect16.setText(R.string.use);
            }
        } else {
            binding.tvSeatStatus16.setText("Locked");
            binding.tvSeatStatus16.setTextColor(Color.parseColor("#FF8A80"));
            binding.laySelect16.setBackgroundColor(Color.parseColor("#80000000"));
            binding.tvSeatSelect16.setText("Buy (" + String.format(Locale.getDefault(), "%,d", price16) + " Coins / 30 Days)");
        }

        // ─── 20 SEAT ───
        boolean is20Unlocked = unlockedSeats.contains(20) || unlockedSeats.contains(19);
        if (is20Unlocked) {
            int days = seatDaysLeft.containsKey(20) ? seatDaysLeft.get(20) : 30;
            binding.tvSeatStatus20.setText("Active (" + days + "d left)");
            binding.tvSeatStatus20.setTextColor(Color.parseColor("#00E676"));
            if (displaySize == 20) {
                binding.laySelect20.setBackgroundColor(Color.parseColor("#BA3A7E"));
                binding.tvSeatSelect20.setText(R.string.using);
            } else {
                binding.laySelect20.setBackgroundColor(Color.parseColor("#80000000"));
                binding.tvSeatSelect20.setText(R.string.use);
            }
        } else {
            binding.tvSeatStatus20.setText("Locked");
            binding.tvSeatStatus20.setTextColor(Color.parseColor("#FF8A80"));
            binding.laySelect20.setBackgroundColor(Color.parseColor("#80000000"));
            binding.tvSeatSelect20.setText("Buy (" + String.format(Locale.getDefault(), "%,d", price20) + " Coins / 30 Days)");
        }
    }

    private void setupClickListeners() {
        binding.laySelect8.setOnClickListener(v -> {
            onSeatClickListener.onSeatClick(8);
            bottomSheetDialog.dismiss();
        });

        binding.laySelect12.setOnClickListener(v -> handleSeatClick(12, seatPrices.containsKey(12) ? seatPrices.get(12) : 5000));
        binding.laySelect16.setOnClickListener(v -> handleSeatClick(16, seatPrices.containsKey(16) ? seatPrices.get(16) : 10000));
        binding.laySelect20.setOnClickListener(v -> handleSeatClick(20, seatPrices.containsKey(20) ? seatPrices.get(20) : 15000));

        binding.btnClose.setOnClickListener(v -> bottomSheetDialog.dismiss());
    }

    private void handleSeatClick(int seatCount, int cost) {
        if (unlockedSeats.contains(seatCount)) {
            onSeatClickListener.onSeatClick(seatCount);
            bottomSheetDialog.dismiss();
            return;
        }

        showPurchaseDialog(seatCount, cost);
    }

    private void showPurchaseDialog(int seatCount, int cost) {
        UserRoot.User user = sessionManager.getUser();
        double userCoin = user != null ? user.getrCoin() : 0;

        String message = "Unlock " + seatCount + " Seat Mode for 30 Days for " + String.format(Locale.getDefault(), "%,d", cost) + " Coins?\n\n"
                + "💰 Your Coins: " + String.format(Locale.getDefault(), "%,.0f", userCoin);

        new AlertDialog.Builder(context)
                .setTitle("Unlock " + seatCount + " Seat Mode")
                .setMessage(message)
                .setPositiveButton("Unlock (30 Days)", (dialog, which) -> {
                    if (userCoin < cost) {
                        Toast.makeText(context, "Insufficient Coins. You need " + String.format(Locale.getDefault(), "%,d", cost) + " Coins.", Toast.LENGTH_LONG).show();
                        return;
                    }
                    purchaseSeatModeApi(seatCount);
                })
                .setNegativeButton("Cancel", null)
                .show();
    }

    private void fetchPurchasedSeatModes() {
        String userId = SessionManager.getUserId(context);
        if (userId == null || userId.isEmpty()) return;

        RetrofitBuilder.create().getPurchasedSeatModes(userId).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                if (response.isSuccessful() && response.body() != null) {
                    JsonObject body = response.body();
                    if (body.has("status") && body.get("status").getAsBoolean()) {
                        if (body.has("prices") && body.get("prices").isJsonObject()) {
                            JsonObject pricesObj = body.getAsJsonObject("prices");
                            if (pricesObj.has("12")) seatPrices.put(12, pricesObj.get("12").getAsInt());
                            if (pricesObj.has("16")) seatPrices.put(16, pricesObj.get("16").getAsInt());
                            if (pricesObj.has("20")) seatPrices.put(20, pricesObj.get("20").getAsInt());
                        }
                        if (body.has("unlockedSeats")) {
                            JsonArray array = body.getAsJsonArray("unlockedSeats");
                            for (JsonElement el : array) {
                                unlockedSeats.add(el.getAsInt());
                            }
                        }
                        if (body.has("seatPlans")) {
                            JsonArray plans = body.getAsJsonArray("seatPlans");
                            for (JsonElement el : plans) {
                                JsonObject plan = el.getAsJsonObject();
                                int count = plan.get("seatCount").getAsInt();
                                int days = plan.has("daysLeft") ? plan.get("daysLeft").getAsInt() : 30;
                                seatDaysLeft.put(count, days);
                            }
                        }
                        renderUI();
                    }
                }
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
                Log.e(TAG, "getPurchasedSeatModes failed", t);
            }
        });
    }

    private void purchaseSeatModeApi(int seatCount) {
        String userId = SessionManager.getUserId(context);
        if (userId == null || userId.isEmpty()) {
            Toast.makeText(context, "Please log in to purchase", Toast.LENGTH_SHORT).show();
            return;
        }

        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("userId", userId);
        jsonObject.addProperty("seatCount", seatCount);

        RetrofitBuilder.create().purchaseSeatMode(jsonObject).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                if (response.isSuccessful() && response.body() != null) {
                    JsonObject body = response.body();
                    if (body.has("status") && body.get("status").getAsBoolean()) {
                        String msg = body.has("message") ? body.get("message").getAsString() : "Seat mode unlocked successfully!";
                        Toast.makeText(context, msg, Toast.LENGTH_LONG).show();

                        unlockedSeats.add(seatCount);
                        int days = body.has("daysLeft") ? body.get("daysLeft").getAsInt() : 30;
                        seatDaysLeft.put(seatCount, days);

                        // Update local user coin balance if returned
                        if (body.has("user")) {
                            try {
                                UserRoot.User updatedUser = new com.google.gson.Gson().fromJson(body.get("user"), UserRoot.User.class);
                                if (updatedUser != null) {
                                    sessionManager.saveUser(updatedUser);
                                }
                            } catch (Exception e) {
                                Log.e(TAG, "Failed to parse updated user", e);
                            }
                        }

                        renderUI();
                        onSeatClickListener.onSeatClick(seatCount);
                        bottomSheetDialog.dismiss();
                        return;
                    }

                    String errorMsg = body.has("message") ? body.get("message").getAsString() : "Purchase failed";
                    Toast.makeText(context, errorMsg, Toast.LENGTH_SHORT).show();
                    return;
                }

                Toast.makeText(context, "Purchase failed: HTTP " + response.code(), Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
                Toast.makeText(context, "Network error. Please try again.", Toast.LENGTH_SHORT).show();
            }
        });
    }

    public interface OnSeatClickListener {
        void onSeatClick(int seatCount);
    }

    public static int getDisplaySeatCount(int seatCount) {
        if (seatCount == 15) {
            return 16;
        }
        if (seatCount == 19) {
            return 20;
        }
        return seatCount;
    }
}
