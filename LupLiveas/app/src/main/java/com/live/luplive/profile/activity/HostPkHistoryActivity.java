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
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityHostFeedBinding;
import com.live.luplive.retrofit.RetrofitBuilder;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class HostPkHistoryActivity extends BaseActivity {

    private ActivityHostFeedBinding binding;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_host_feed);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));
        binding.tvTitle.setText(R.string.host_pk_history);
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadAnalytics();
    }

    private void loadAnalytics() {
        if (sessionManager == null || sessionManager.getUser() == null) return;
        binding.progressBar.setVisibility(View.VISIBLE);
        RetrofitBuilder.create()
                .getHostPkAnalytics(sessionManager.getUser().getId())
                .enqueue(new Callback<JsonObject>() {
                    @Override
                    public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                        binding.progressBar.setVisibility(View.GONE);
                        JsonObject analytics = response.body() != null
                                ? HostJsonUtils.getObject(response.body(), "analytics")
                                : null;
                        bindAnalytics(analytics);
                    }

                    @Override
                    public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                        binding.progressBar.setVisibility(View.GONE);
                        bindAnalytics(null);
                    }
                });
    }

    private void bindAnalytics(@Nullable JsonObject analytics) {
        binding.layoutContent.removeAllViews();
        if (analytics == null) {
            addRow(getString(R.string.host_pk_empty));
            return;
        }

        addRow(getString(
                R.string.host_pk_summary,
                HostJsonUtils.getString(analytics, "totalBattles"),
                HostJsonUtils.getString(analytics, "victories"),
                String.valueOf(HostJsonUtils.getInt(analytics, "defeats")),
                HostJsonUtils.getString(analytics, "activeStreak")
        ));

        JsonArray matches = HostJsonUtils.getArray(analytics, "recentMatches");
        if (matches == null || matches.size() == 0) {
            addRow(getString(R.string.host_pk_empty));
            return;
        }

        for (JsonElement element : matches) {
            JsonObject match = HostJsonUtils.asObject(element);
            if (match == null) continue;
            addRow(getString(
                    R.string.host_pk_match_row,
                    HostJsonUtils.getString(match, "vs"),
                    HostJsonUtils.getString(match, "result"),
                    HostJsonUtils.getString(match, "myScore"),
                    HostJsonUtils.getString(match, "opScore"),
                    HostJsonUtils.getString(match, "coin")
            ));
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
