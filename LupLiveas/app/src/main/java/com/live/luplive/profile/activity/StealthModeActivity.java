package com.live.luplive.profile.activity;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.google.gson.JsonObject;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityStealthModeBinding;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.retrofit.RetrofitBuilder;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class StealthModeActivity extends BaseActivity {

    private ActivityStealthModeBinding binding;
    private boolean applyingServerState;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_stealth_mode);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));
        binding.btnBuyVip.setOnClickListener(v ->
                startActivity(new Intent(this, VipPlanActivity.class)));
        binding.switchStealth.setOnCheckedChangeListener((buttonView, isChecked) -> {
            if (!applyingServerState) {
                saveSettings(isChecked, binding.switchHideWallet.isChecked());
            }
        });
        binding.switchHideWallet.setOnCheckedChangeListener((buttonView, isChecked) -> {
            if (!applyingServerState) {
                saveSettings(binding.switchStealth.isChecked(), isChecked);
            }
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadStatus();
    }

    private void loadStatus() {
        UserRoot.User user = sessionManager != null ? sessionManager.getUser() : null;
        if (user == null) {
            return;
        }
        binding.progressBar.setVisibility(View.VISIBLE);
        RetrofitBuilder.create().getStealthStatus(user.getId()).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                binding.progressBar.setVisibility(View.GONE);
                JsonObject data = response.body() != null && response.body().has("data")
                        && response.body().get("data").isJsonObject()
                        ? response.body().getAsJsonObject("data")
                        : null;
                bindStatus(data);
            }

            @Override
            public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                binding.progressBar.setVisibility(View.GONE);
                Toast.makeText(StealthModeActivity.this, R.string.host_data_load_failed, Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void bindStatus(@Nullable JsonObject data) {
        boolean vip = data != null && data.has("isVIP") && data.get("isVIP").getAsBoolean();
        boolean stealth = data != null && data.has("isStealth") && data.get("isStealth").getAsBoolean();
        boolean hideWallet = data != null && data.has("hideWallet") && data.get("hideWallet").getAsBoolean();
        String message = data != null && data.has("message")
                ? data.get("message").getAsString()
                : getString(R.string.stealth_vip_required);

        applyingServerState = true;
        binding.tvVipStatus.setText(message);
        binding.switchStealth.setChecked(stealth);
        binding.switchHideWallet.setChecked(hideWallet);
        binding.switchStealth.setEnabled(vip);
        binding.switchHideWallet.setEnabled(vip);
        binding.btnBuyVip.setVisibility(vip ? View.GONE : View.VISIBLE);
        applyingServerState = false;

        UserRoot.User user = sessionManager.getUser();
        if (user != null) {
            user.setStealth(stealth);
            user.setHideWallet(hideWallet);
            sessionManager.saveUser(user);
        }
    }

    private void saveSettings(boolean isStealth, boolean hideWallet) {
        UserRoot.User user = sessionManager != null ? sessionManager.getUser() : null;
        if (user == null) {
            return;
        }
        if (!user.isIsVIP()) {
            applyingServerState = true;
            binding.switchStealth.setChecked(false);
            binding.switchHideWallet.setChecked(false);
            applyingServerState = false;
            Toast.makeText(this, R.string.stealth_vip_required, Toast.LENGTH_SHORT).show();
            startActivity(new Intent(this, VipPlanActivity.class));
            return;
        }

        JsonObject payload = new JsonObject();
        payload.addProperty("userId", user.getId());
        payload.addProperty("isStealth", isStealth);
        payload.addProperty("hideWallet", hideWallet);
        binding.progressBar.setVisibility(View.VISIBLE);
        RetrofitBuilder.create().updateStealthSettings(payload).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                binding.progressBar.setVisibility(View.GONE);
                JsonObject body = response.body();
                JsonObject data = body != null && body.has("data") && body.get("data").isJsonObject()
                        ? body.getAsJsonObject("data")
                        : null;
                if (body != null && body.has("status") && body.get("status").getAsBoolean()) {
                    bindStatus(data);
                    return;
                }
                String message = body != null && body.has("message")
                        ? body.get("message").getAsString()
                        : getString(R.string.stealth_vip_required);
                Toast.makeText(StealthModeActivity.this, message, Toast.LENGTH_SHORT).show();
                loadStatus();
            }

            @Override
            public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                binding.progressBar.setVisibility(View.GONE);
                Toast.makeText(StealthModeActivity.this, R.string.host_data_load_failed, Toast.LENGTH_SHORT).show();
                loadStatus();
            }
        });
    }

    public void onClickBack(View view) {
        finish();
    }
}
