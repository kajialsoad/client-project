package com.live.luplive.profile.activity;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityHostListBinding;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.retrofit.RetrofitBuilder;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class HostMissionsActivity extends BaseActivity {

    private ActivityHostListBinding binding;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_host_list);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));
        binding.tvTitle.setText(R.string.host_missions);
        loadMissions();
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadMissions();
    }

    private void loadMissions() {
        UserRoot.User user = sessionManager != null ? sessionManager.getUser() : null;
        if (user == null) {
            return;
        }
        binding.progressBar.setVisibility(View.VISIBLE);
        RetrofitBuilder.create().getHostMissionStatus(user.getId()).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                binding.progressBar.setVisibility(View.GONE);
                JsonObject data = response.body() != null ? HostJson.asObject(response.body(), "data") : null;
                bindMissions(data != null ? HostJson.asArray(data, "missions") : null);
            }

            @Override
            public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                binding.progressBar.setVisibility(View.GONE);
                Toast.makeText(HostMissionsActivity.this, R.string.host_data_load_failed, Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void bindMissions(@Nullable JsonArray missions) {
        binding.layoutRows.removeAllViews();
        boolean empty = missions == null || missions.size() == 0;
        HostJson.setEmpty(binding.tvEmpty, binding.layoutRows, empty);
        if (empty) {
            return;
        }
        for (JsonElement element : missions) {
            if (!element.isJsonObject()) {
                continue;
            }
            JsonObject mission = element.getAsJsonObject();
            String code = HostJson.getString(mission, "code");
            String title = HostJson.getString(mission, "title");
            int reward = HostJson.getInt(mission, "rewardRCoin");
            int percent = HostJson.getInt(mission, "progressPercent");
            boolean claimed = HostJson.getBoolean(mission, "claimed");
            boolean claimable = HostJson.getBoolean(mission, "claimable");
            String state = claimed
                    ? getString(R.string.mission_claimed)
                    : claimable ? getString(R.string.claim_reward) : getString(R.string.mission_in_progress);
            TextView row = HostJson.row(
                    binding.tvTitle,
                    title + "\n+" + reward + " rCoin  •  " + percent + "%  •  " + state
            );
            if (claimable && !claimed) {
                row.setOnClickListener(v -> claim(code));
            }
            binding.layoutRows.addView(row);
        }
    }

    private void claim(String missionCode) {
        UserRoot.User user = sessionManager.getUser();
        if (user == null || missionCode.isEmpty()) {
            return;
        }
        JsonObject payload = new JsonObject();
        payload.addProperty("userId", user.getId());
        payload.addProperty("missionCode", missionCode);
        binding.progressBar.setVisibility(View.VISIBLE);
        RetrofitBuilder.create().claimHostMission(payload).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                binding.progressBar.setVisibility(View.GONE);
                JsonObject body = response.body();
                String message = body != null ? HostJson.getString(body, "message") : getString(R.string.host_data_load_failed);
                Toast.makeText(HostMissionsActivity.this, message, Toast.LENGTH_SHORT).show();
                if (body != null && HostJson.getBoolean(body, "status")) {
                    loadMissions();
                }
            }

            @Override
            public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                binding.progressBar.setVisibility(View.GONE);
                Toast.makeText(HostMissionsActivity.this, R.string.host_data_load_failed, Toast.LENGTH_SHORT).show();
            }
        });
    }

    public void onClickBack(View view) {
        finish();
    }
}
