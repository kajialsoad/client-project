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
import com.live.luplive.databinding.ActivityHostCenterBinding;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.retrofit.RetrofitBuilder;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class HostCenterActivity extends BaseActivity {

    private static final String HOST_PORTAL_URL = "https://host.luplive.com/";

    private ActivityHostCenterBinding binding;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_host_center);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));
        setupListeners();
        loadHub();
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadHub();
    }

    private void setupListeners() {
        binding.btnMissions.setOnClickListener(v ->
                startActivity(new Intent(this, HostMissionsActivity.class)));
        binding.btnSchedule.setOnClickListener(v ->
                startActivity(new Intent(this, HostLiveScheduleActivity.class)));
        binding.btnTopFans.setOnClickListener(v ->
                startActivity(new Intent(this, HostTopFansActivity.class)));
        binding.btnPkHistory.setOnClickListener(v ->
                startActivity(new Intent(this, HostPkHistoryActivity.class)));
        binding.btnSalary.setOnClickListener(v ->
                startActivity(new Intent(this, MySalaryActivity.class)));
        binding.btnPortal.setOnClickListener(v -> openPortal());
        binding.tvLevel.setOnClickListener(v ->
                HostHubDetailActivity.open(this, HostHubDetailActivity.TYPE_LEVEL));
        binding.tvViewers.setOnClickListener(v ->
                HostHubDetailActivity.open(this, HostHubDetailActivity.TYPE_VIEWERS));
        binding.tvAgency.setOnClickListener(v ->
                HostHubDetailActivity.open(this, HostHubDetailActivity.TYPE_AGENCY));
        binding.tvHealth.setOnClickListener(v ->
                HostHubDetailActivity.open(this, HostHubDetailActivity.TYPE_WARNING));
    }

    private void loadHub() {
        UserRoot.User user = sessionManager != null ? sessionManager.getUser() : null;
        if (user == null) {
            return;
        }
        binding.progressBar.setVisibility(View.VISIBLE);
        RetrofitBuilder.create().getHostCenterHub(user.getId()).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                binding.progressBar.setVisibility(View.GONE);
                if (response.isSuccessful() && response.body() != null && HostJson.getBoolean(response.body(), "status")) {
                    bindHub(HostJson.asObject(response.body(), "data"));
                }
            }

            @Override
            public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                binding.progressBar.setVisibility(View.GONE);
                Toast.makeText(HostCenterActivity.this, R.string.host_data_load_failed, Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void bindHub(JsonObject data) {
        if (data == null) {
            return;
        }
        JsonObject level = HostJson.asObject(data, "level");
        JsonObject viewers = HostJson.asObject(data, "viewers");
        JsonObject health = HostJson.asObject(data, "health");
        JsonObject agency = HostJson.asObject(data, "agency");

        binding.tvLevel.setText(getString(
                R.string.host_level_label,
                level != null ? HostJson.getString(level, "levelName") : "-"
        ));
        binding.tvViewers.setText(getString(
                R.string.host_viewer_label,
                viewers != null ? String.valueOf(HostJson.getInt(viewers, "peakViewers")) : "0",
                viewers != null ? String.valueOf(HostJson.getInt(viewers, "followersGained")) : "0"
        ));
        binding.tvHealth.setText(getString(
                R.string.host_health_label,
                health != null ? HostJson.getString(health, "standing") : "-",
                health != null ? HostJson.getInt(health, "trustScore") : 0
        ));

        boolean linked = agency != null && HostJson.getBoolean(agency, "linked");
        String agencyName = agency != null ? HostJson.getString(agency, "name") : "";
        binding.tvAgency.setText(linked && !agencyName.isEmpty()
                ? getString(R.string.host_agency_label, agencyName)
                : getString(R.string.host_no_agency));

        UserRoot.User user = sessionManager.getUser();
        boolean canOpenPortal = user != null
                && user.getHostLoginString() != null
                && !user.getHostLoginString().trim().isEmpty();
        binding.btnPortal.setVisibility(canOpenPortal ? View.VISIBLE : View.GONE);
    }

    private void openPortal() {
        UserRoot.User user = sessionManager.getUser();
        if (user == null || user.getHostLoginString() == null || user.getHostLoginString().trim().isEmpty()) {
            Toast.makeText(this, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
            return;
        }
        WebActivity.open(this, getString(R.string.host_menu), user.getHostLoginString().contains("http")
                ? user.getHostLoginString()
                : HOST_PORTAL_URL, false);
    }

    public void onClickBack(View view) {
        finish();
    }
}
