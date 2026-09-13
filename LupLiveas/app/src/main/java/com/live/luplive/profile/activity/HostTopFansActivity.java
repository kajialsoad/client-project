package com.live.luplive.profile.activity;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityHostFeedBinding;
import com.live.luplive.retrofit.RetrofitBuilder;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class HostTopFansActivity extends BaseActivity {

    private ActivityHostFeedBinding binding;
    private String period = "daily";

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_host_feed);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));
        binding.tvTitle.setText(R.string.host_top_fans);
        binding.layoutTabs.setVisibility(View.VISIBLE);
        addTab(getString(R.string.period_today), "daily");
        addTab(getString(R.string.period_week), "weekly");
        addTab(getString(R.string.period_month), "monthly");
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadFans();
    }

    private void addTab(String label, String value) {
        TextView tab = new TextView(this);
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
        params.setMarginEnd(Math.round(8 * getResources().getDisplayMetrics().density));
        tab.setLayoutParams(params);
        tab.setPadding(16, 18, 16, 18);
        tab.setGravity(android.view.Gravity.CENTER);
        tab.setText(label);
        tab.setTextSize(12f);
        tab.setTextColor(Color.parseColor("#1D2129"));
        tab.setBackgroundResource(R.drawable.bg_package_card);
        tab.setOnClickListener(v -> {
            period = value;
            loadFans();
        });
        binding.layoutTabs.addView(tab);
    }

    private void loadFans() {
        if (sessionManager == null || sessionManager.getUser() == null) return;
        binding.progressBar.setVisibility(View.VISIBLE);
        RetrofitBuilder.create()
                .getHostFansRanking(sessionManager.getUser().getId(), period)
                .enqueue(new Callback<JsonObject>() {
                    @Override
                    public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                        binding.progressBar.setVisibility(View.GONE);
                        JsonArray fans = null;
                        JsonArray history = response.body() != null ? HostJsonUtils.getArray(response.body(), "data") : null;
                        if (history != null && history.size() > 0) {
                            JsonObject first = HostJsonUtils.asObject(history.get(0));
                            fans = first != null ? HostJsonUtils.getArray(first, "data") : null;
                        }
                        bindFans(fans);
                    }

                    @Override
                    public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                        binding.progressBar.setVisibility(View.GONE);
                        bindFans(null);
                    }
                });
    }

    private void bindFans(@Nullable JsonArray fans) {
        binding.layoutContent.removeAllViews();
        if (fans == null || fans.size() == 0) {
            addRow(getString(R.string.host_no_items));
            return;
        }

        int rank = 1;
        for (JsonElement element : fans) {
            JsonObject fan = HostJsonUtils.asObject(element);
            if (fan == null) continue;
            addRow(getString(
                    R.string.host_fan_row,
                    rank,
                    HostJsonUtils.getString(fan, "name"),
                    HostJsonUtils.getString(fan, "uniqueId"),
                    RayziUtils.formatCoin(HostJsonUtils.getDouble(fan, "totalSpentDiamond"))
            ));
            rank += 1;
        }
    }

    private void addRow(String text) {
        TextView row = new TextView(this);
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        params.bottomMargin = Math.round(10 * getResources().getDisplayMetrics().density);
        row.setLayoutParams(params);
        row.setPadding(28, 24, 28, 24);
        row.setTextSize(13f);
        row.setTextColor(Color.parseColor("#1D2129"));
        row.setBackgroundResource(R.drawable.bg_package_card);
        row.setText(text);
        binding.layoutContent.addView(row);
    }

    public void onClickBack(View view) {
        finish();
    }
}
