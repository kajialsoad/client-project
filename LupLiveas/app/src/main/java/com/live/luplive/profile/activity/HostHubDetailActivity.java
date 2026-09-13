package com.live.luplive.profile.activity;

import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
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

public class HostHubDetailActivity extends BaseActivity {

    public static final String TYPE_LEVEL = "level";
    public static final String TYPE_VIEWERS = "viewers";
    public static final String TYPE_AGENCY = "agency";
    public static final String TYPE_WARNING = "warning";
    private static final String EXTRA_TYPE = "hub_type";

    private ActivityHostFeedBinding binding;
    private String type = TYPE_LEVEL;

    public static void open(Context context, String type) {
        Intent intent = new Intent(context, HostHubDetailActivity.class);
        intent.putExtra(EXTRA_TYPE, type);
        context.startActivity(intent);
    }

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_host_feed);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));
        type = getIntent() != null ? getIntent().getStringExtra(EXTRA_TYPE) : TYPE_LEVEL;
        if (type == null) type = TYPE_LEVEL;
        binding.tvTitle.setText(resolveTitle());
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadHub();
    }

    private int resolveTitle() {
        switch (type) {
            case TYPE_VIEWERS:
                return R.string.host_viewer_analytics;
            case TYPE_AGENCY:
                return R.string.host_agency_contact;
            case TYPE_WARNING:
                return R.string.host_warning_center;
            case TYPE_LEVEL:
            default:
                return R.string.host_level_privileges;
        }
    }

    private void loadHub() {
        if (sessionManager == null || sessionManager.getUser() == null) return;
        binding.progressBar.setVisibility(View.VISIBLE);
        RetrofitBuilder.create()
                .getHostCenterHub(sessionManager.getUser().getId())
                .enqueue(new Callback<JsonObject>() {
                    @Override
                    public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                        binding.progressBar.setVisibility(View.GONE);
                        if (response.isSuccessful() && response.body() != null && HostJsonUtils.getBoolean(response.body(), "status")) {
                            bindHub(HostJsonUtils.getObject(response.body(), "data"));
                        } else {
                            showMessage(getString(R.string.host_data_load_failed));
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                        binding.progressBar.setVisibility(View.GONE);
                        showMessage(getString(R.string.host_data_load_failed));
                    }
                });
    }

    private void bindHub(@Nullable JsonObject data) {
        binding.layoutContent.removeAllViews();
        if (data == null) {
            showMessage(getString(R.string.host_data_load_failed));
            return;
        }

        switch (type) {
            case TYPE_VIEWERS:
                bindViewers(HostJsonUtils.getObject(data, "viewers"));
                break;
            case TYPE_AGENCY:
                bindAgency(HostJsonUtils.getObject(data, "agency"));
                break;
            case TYPE_WARNING:
                bindWarning(HostJsonUtils.getObject(data, "health"));
                break;
            case TYPE_LEVEL:
            default:
                bindLevel(HostJsonUtils.getObject(data, "level"));
                break;
        }
    }

    private void bindLevel(@Nullable JsonObject level) {
        if (level == null) {
            showMessage(getString(R.string.host_no_items));
            return;
        }
        addRow(getString(R.string.host_level_label, HostJsonUtils.getString(level, "levelName"))
                + "\nLive hours: " + HostJsonUtils.getDouble(level, "totalLiveHours"));
        JsonArray privileges = HostJsonUtils.getArray(level, "privileges");
        if (privileges == null) return;
        for (JsonElement element : privileges) {
            JsonObject row = HostJsonUtils.asObject(element);
            if (row == null) continue;
            addRow(getString(
                    R.string.host_hub_privilege_row,
                    HostJsonUtils.getString(row, "title"),
                    HostJsonUtils.getBoolean(row, "unlocked") ? "Unlocked" : "Locked",
                    HostJsonUtils.getString(row, "detail")
            ));
        }
    }

    private void bindViewers(@Nullable JsonObject viewers) {
        if (viewers == null) {
            showMessage(getString(R.string.host_no_items));
            return;
        }
        addRow(getString(
                R.string.host_viewer_label,
                String.valueOf(HostJsonUtils.getInt(viewers, "peakViewers")),
                String.valueOf(HostJsonUtils.getInt(viewers, "followersGained"))
        ) + "\nSessions: " + HostJsonUtils.getInt(viewers, "sessionCount")
                + "  •  Avg hours: " + HostJsonUtils.getDouble(viewers, "avgWatchHours"));

        JsonArray sessions = HostJsonUtils.getArray(viewers, "recentSessions");
        if (sessions == null || sessions.size() == 0) return;
        for (JsonElement element : sessions) {
            JsonObject session = HostJsonUtils.asObject(element);
            if (session == null) continue;
            addRow(getString(
                    R.string.host_hub_session_row,
                    HostJsonUtils.getString(session, "startTime"),
                    HostJsonUtils.getInt(session, "viewers"),
                    HostJsonUtils.getInt(session, "fans"),
                    HostJsonUtils.getInt(session, "gifts")
            ));
        }
    }

    private void bindAgency(@Nullable JsonObject agency) {
        if (agency == null || !HostJsonUtils.getBoolean(agency, "linked")) {
            showMessage(getString(R.string.host_no_agency));
            return;
        }
        String mobile = HostJsonUtils.getString(agency, "mobile");
        addRow(getString(R.string.host_agency_label, HostJsonUtils.getString(agency, "name"))
                + "\nCode: " + HostJsonUtils.getString(agency, "agencyCode")
                + "\nWhatsApp: " + (mobile.isEmpty() ? getString(R.string.whatsapp_number_unavailable) : mobile));
        if (!mobile.isEmpty()) {
            addActionRow(getString(R.string.host_whatsapp_agency), v -> {
                Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse("https://wa.me/" + mobile.replaceAll("\\D", "")));
                startActivity(intent);
            });
        }
    }

    private void bindWarning(@Nullable JsonObject health) {
        if (health == null) {
            showMessage(getString(R.string.host_no_items));
            return;
        }
        addRow(getString(
                R.string.host_health_label,
                HostJsonUtils.getString(health, "standing"),
                HostJsonUtils.getInt(health, "trustScore")
        ) + "\nReports: " + HostJsonUtils.getInt(health, "reportCount"));
        JsonArray guidelines = HostJsonUtils.getArray(health, "guidelines");
        if (guidelines == null) return;
        for (JsonElement element : guidelines) {
            if (element == null || element.isJsonNull()) continue;
            addRow(element.getAsString());
        }
    }

    private void showMessage(String message) {
        binding.layoutContent.removeAllViews();
        addRow(message);
    }

    private void addRow(String text) {
        addActionRow(text, null);
    }

    private void addActionRow(String text, @Nullable View.OnClickListener listener) {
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
        if (listener != null) {
            row.setOnClickListener(listener);
        }
        binding.layoutContent.addView(row);
    }

    public void onClickBack(View view) {
        finish();
    }
}
