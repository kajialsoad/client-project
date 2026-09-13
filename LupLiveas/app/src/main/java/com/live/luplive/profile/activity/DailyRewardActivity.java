package com.live.luplive.profile.activity;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityDailyRewardBinding;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.retrofit.RetrofitBuilder;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class DailyRewardActivity extends BaseActivity {

    private ActivityDailyRewardBinding binding;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_daily_reward);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));
        setupListeners();
        loadDailyRewardData();
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadDailyRewardData();
    }

    private void setupListeners() {
        binding.btnClaimToday.setOnClickListener(v -> claimTodayReward());
        binding.btnSpinWheel.setOnClickListener(v -> spinWheel());
    }

    private void loadDailyRewardData() {
        if (sessionManager == null || sessionManager.getUser() == null) {
            return;
        }
        binding.progressBar.setVisibility(View.VISIBLE);
        fetchStatus();
        fetchHistory();
    }

    private void fetchStatus() {
        RetrofitBuilder.create()
                .getDailyRewardStatus(sessionManager.getUser().getId())
                .enqueue(new Callback<JsonObject>() {
                    @Override
                    public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                        if (response.isSuccessful() && response.body() != null && getBoolean(response.body(), "status")) {
                            bindStatus(response.body());
                        }
                        hideLoader();
                    }

                    @Override
                    public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                        hideLoader();
                    }
                });
    }

    private void fetchHistory() {
        RetrofitBuilder.create()
                .getDailyRewardHistory(sessionManager.getUser().getId())
                .enqueue(new Callback<JsonObject>() {
                    @Override
                    public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            bindHistory(response.body().has("history")
                                    ? response.body().getAsJsonArray("history")
                                    : null);
                        } else {
                            bindHistory(null);
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                        bindHistory(null);
                    }
                });
    }

    private void bindStatus(JsonObject data) {
        int userDiamonds = getInt(data, "userDiamonds");
        int streak = getInt(data, "streak");
        int todayReward = getInt(data, "todayReward");
        boolean isClaimedToday = getBoolean(data, "isClaimedToday");
        int spinCost = getInt(data, "spinCost");
        if (spinCost <= 0) {
            spinCost = 10;
        }

        updateStoredDiamond(userDiamonds);
        binding.tvDiamondBalance.setText(getString(R.string.diamond_balance_label, RayziUtils.formatCoin(userDiamonds)));
        binding.tvStreak.setText(getString(R.string.current_streak_label, streak));
        binding.tvTodayReward.setText(getString(R.string.today_reward_label, todayReward));
        binding.tvWheelCost.setText(getString(R.string.spin_cost_label, spinCost));
        binding.btnClaimToday.setEnabled(!isClaimedToday);
        binding.btnClaimToday.setAlpha(isClaimedToday ? 0.6f : 1f);
        binding.btnClaimToday.setText(isClaimedToday
                ? getString(R.string.reward_claimed_today)
                : getString(R.string.claim_today_reward));

        bindRewardLadder(data.getAsJsonArray("ladder"));
    }

    private void bindRewardLadder(@Nullable JsonArray ladder) {
        binding.layoutRewardLadder.removeAllViews();
        if (ladder == null || ladder.size() == 0) {
            return;
        }

        for (JsonElement item : ladder) {
            if (!item.isJsonObject()) continue;
            JsonObject dayObj = item.getAsJsonObject();
            TextView row = new TextView(this);
            row.setLayoutParams(defaultLayoutParams());
            row.setPadding(dp(12), dp(10), dp(12), dp(10));
            row.setTextSize(13f);
            row.setTextColor(Color.parseColor("#1D2129"));
            row.setBackgroundResource(R.drawable.bg_package_card);

            int day = getInt(dayObj, "day");
            int reward = getInt(dayObj, "reward");
            boolean isClaimed = getBoolean(dayObj, "isClaimed");
            boolean isCurrent = getBoolean(dayObj, "isCurrent");

            String state;
            if (isClaimed) {
                state = getString(R.string.reward_state_claimed);
            } else if (isCurrent) {
                state = getString(R.string.reward_state_today);
            } else {
                state = getString(R.string.reward_state_locked);
            }
            row.setText(getString(R.string.reward_ladder_row, day, reward, state));
            binding.layoutRewardLadder.addView(row);
        }
    }

    private void bindHistory(@Nullable JsonArray history) {
        binding.layoutHistory.removeAllViews();

        if (history == null || history.size() == 0) {
            TextView empty = new TextView(this);
            empty.setLayoutParams(defaultLayoutParams());
            empty.setText(R.string.no_reward_history);
            empty.setTextColor(Color.parseColor("#667085"));
            empty.setTextSize(13f);
            binding.layoutHistory.addView(empty);
            return;
        }

        int limit = Math.min(history.size(), 5);
        for (int i = 0; i < limit; i++) {
            JsonObject item = history.get(i).getAsJsonObject();
            TextView row = new TextView(this);
            row.setLayoutParams(defaultLayoutParams());
            row.setPadding(dp(12), dp(10), dp(12), dp(10));
            row.setTextSize(13f);
            row.setTextColor(Color.parseColor("#1D2129"));
            row.setBackgroundResource(R.drawable.bg_package_card);

            String prizeName = getString(item, "prizeName");
            String date = getString(item, "date");
            row.setText(getString(R.string.reward_history_row, prizeName, date));
            binding.layoutHistory.addView(row);
        }
    }

    private void claimTodayReward() {
        JsonObject payload = basePayload();
        if (payload == null) return;

        customDialogClass.show();
        RetrofitBuilder.create().claimDailyReward(payload).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                customDialogClass.dismiss();
                if (response.isSuccessful() && response.body() != null && getBoolean(response.body(), "status")) {
                    updateStoredDiamond(getInt(response.body(), "userDiamonds"));
                    Toast.makeText(DailyRewardActivity.this, getString(response.body(), "message"), Toast.LENGTH_SHORT).show();
                    loadDailyRewardData();
                } else {
                    String message = response.body() != null ? getString(response.body(), "message") : getString(R.string.daily_reward_action_failed);
                    Toast.makeText(DailyRewardActivity.this, message, Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                customDialogClass.dismiss();
                Toast.makeText(DailyRewardActivity.this, t.getMessage() != null ? t.getMessage() : getString(R.string.daily_reward_action_failed), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void spinWheel() {
        JsonObject payload = basePayload();
        if (payload == null) return;

        customDialogClass.show();
        RetrofitBuilder.create().spinDailyRewardWheel(payload).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                customDialogClass.dismiss();
                if (response.isSuccessful() && response.body() != null && getBoolean(response.body(), "status")) {
                    updateStoredDiamond(getInt(response.body(), "userDiamonds"));
                    String result = getString(response.body(), "prize");
                    binding.tvWheelResult.setText(result.isEmpty() ? getString(R.string.spin_result_waiting) : result);
                    Toast.makeText(DailyRewardActivity.this, result, Toast.LENGTH_SHORT).show();
                    loadDailyRewardData();
                } else {
                    String message = response.body() != null ? getString(response.body(), "message") : getString(R.string.daily_reward_action_failed);
                    Toast.makeText(DailyRewardActivity.this, message, Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                customDialogClass.dismiss();
                Toast.makeText(DailyRewardActivity.this, t.getMessage() != null ? t.getMessage() : getString(R.string.daily_reward_action_failed), Toast.LENGTH_SHORT).show();
            }
        });
    }

    @Nullable
    private JsonObject basePayload() {
        if (sessionManager == null || sessionManager.getUser() == null) {
            Toast.makeText(this, R.string.user_data_is_not_available, Toast.LENGTH_SHORT).show();
            return null;
        }
        JsonObject payload = new JsonObject();
        payload.addProperty("userId", sessionManager.getUser().getId());
        return payload;
    }

    private void updateStoredDiamond(int userDiamonds) {
        if (sessionManager == null || sessionManager.getUser() == null) return;
        UserRoot.User user = sessionManager.getUser();
        user.setDiamond(userDiamonds);
        sessionManager.saveUser(user);
    }

    private void hideLoader() {
        binding.progressBar.setVisibility(View.GONE);
    }

    private LinearLayout.LayoutParams defaultLayoutParams() {
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        params.bottomMargin = dp(8);
        return params;
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    private static boolean getBoolean(JsonObject object, String key) {
        return object.has(key) && !object.get(key).isJsonNull() && object.get(key).getAsBoolean();
    }

    private static int getInt(JsonObject object, String key) {
        return object.has(key) && !object.get(key).isJsonNull()
                ? (int) Math.round(object.get(key).getAsDouble())
                : 0;
    }

    private static String getString(JsonObject object, String key) {
        return object.has(key) && !object.get(key).isJsonNull()
                ? object.get(key).getAsString()
                : "";
    }

    public void onClickBack(View view) {
        finish();
    }
}
