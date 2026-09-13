package com.live.luplive.profile.activity;

import android.app.DatePickerDialog;
import android.app.TimePickerDialog;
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
import com.live.luplive.databinding.ActivityHostScheduleBinding;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;
import java.util.TimeZone;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class HostLiveScheduleActivity extends BaseActivity {

    private ActivityHostScheduleBinding binding;
    private Date scheduledAt;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_host_schedule);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));
        binding.tvScheduleTime.setOnClickListener(v -> pickDateTime());
        binding.btnCreate.setOnClickListener(v -> createSchedule());
        loadSchedules();
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadSchedules();
    }

    private void pickDateTime() {
        Calendar calendar = Calendar.getInstance();
        if (scheduledAt != null) {
            calendar.setTime(scheduledAt);
        } else {
            calendar.add(Calendar.HOUR_OF_DAY, 1);
        }
        new DatePickerDialog(this, (view, year, month, dayOfMonth) -> {
            calendar.set(Calendar.YEAR, year);
            calendar.set(Calendar.MONTH, month);
            calendar.set(Calendar.DAY_OF_MONTH, dayOfMonth);
            new TimePickerDialog(this, (timeView, hourOfDay, minute) -> {
                calendar.set(Calendar.HOUR_OF_DAY, hourOfDay);
                calendar.set(Calendar.MINUTE, minute);
                calendar.set(Calendar.SECOND, 0);
                scheduledAt = calendar.getTime();
                binding.tvScheduleTime.setText(formatLocal(scheduledAt));
            }, calendar.get(Calendar.HOUR_OF_DAY), calendar.get(Calendar.MINUTE), false).show();
        }, calendar.get(Calendar.YEAR), calendar.get(Calendar.MONTH), calendar.get(Calendar.DAY_OF_MONTH)).show();
    }

    private void createSchedule() {
        UserRoot.User user = sessionManager != null ? sessionManager.getUser() : null;
        String title = binding.etTitle.getText() != null ? binding.etTitle.getText().toString().trim() : "";
        if (user == null || title.isEmpty()) {
            Toast.makeText(this, R.string.schedule_title_hint, Toast.LENGTH_SHORT).show();
            return;
        }
        if (scheduledAt == null || scheduledAt.getTime() <= System.currentTimeMillis()) {
            Toast.makeText(this, R.string.schedule_future_required, Toast.LENGTH_SHORT).show();
            return;
        }
        JsonObject payload = new JsonObject();
        payload.addProperty("userId", user.getId());
        payload.addProperty("title", title);
        payload.addProperty("scheduledAt", toIso(scheduledAt));
        payload.addProperty("timezone", "Asia/Dhaka");
        binding.progressBar.setVisibility(View.VISIBLE);
        RetrofitBuilder.create().createLiveSchedule(payload).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                binding.progressBar.setVisibility(View.GONE);
                JsonObject body = response.body();
                String message = body != null ? HostJson.getString(body, "message") : getString(R.string.host_data_load_failed);
                Toast.makeText(HostLiveScheduleActivity.this, message, Toast.LENGTH_SHORT).show();
                if (body != null && HostJson.getBoolean(body, "status")) {
                    binding.etTitle.setText("");
                    scheduledAt = null;
                    binding.tvScheduleTime.setText(R.string.pick_schedule_time);
                    loadSchedules();
                }
            }

            @Override
            public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                binding.progressBar.setVisibility(View.GONE);
                Toast.makeText(HostLiveScheduleActivity.this, R.string.host_data_load_failed, Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void loadSchedules() {
        UserRoot.User user = sessionManager != null ? sessionManager.getUser() : null;
        if (user == null) {
            return;
        }
        binding.progressBar.setVisibility(View.VISIBLE);
        RetrofitBuilder.create().getLiveSchedules(user.getId()).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                binding.progressBar.setVisibility(View.GONE);
                JsonObject data = response.body() != null ? HostJson.asObject(response.body(), "data") : null;
                bindSchedules(data != null ? HostJson.asArray(data, "schedules") : null);
            }

            @Override
            public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                binding.progressBar.setVisibility(View.GONE);
            }
        });
    }

    private void bindSchedules(@Nullable JsonArray schedules) {
        binding.layoutRows.removeAllViews();
        if (schedules == null || schedules.size() == 0) {
            binding.layoutRows.addView(HostJson.row(binding.tvScheduleTime, getString(R.string.host_no_items)));
            return;
        }
        for (JsonElement element : schedules) {
            if (!element.isJsonObject()) {
                continue;
            }
            JsonObject item = element.getAsJsonObject();
            String id = HostJson.getString(item, "_id");
            String title = HostJson.getString(item, "title");
            String status = HostJson.getString(item, "status");
            String time = HostJson.getString(item, "scheduledAt");
            TextView row = HostJson.row(binding.tvScheduleTime, title + "\n" + status + "  •  " + time);
            if ("scheduled".equalsIgnoreCase(status)) {
                row.setOnClickListener(v -> cancelSchedule(id));
            }
            binding.layoutRows.addView(row);
        }
    }

    private void cancelSchedule(String scheduleId) {
        UserRoot.User user = sessionManager.getUser();
        if (user == null || scheduleId.isEmpty()) {
            return;
        }
        JsonObject payload = new JsonObject();
        payload.addProperty("userId", user.getId());
        binding.progressBar.setVisibility(View.VISIBLE);
        RetrofitBuilder.create().cancelLiveSchedule(scheduleId, payload).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                binding.progressBar.setVisibility(View.GONE);
                loadSchedules();
            }

            @Override
            public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                binding.progressBar.setVisibility(View.GONE);
            }
        });
    }

    private static String formatLocal(Date date) {
        SimpleDateFormat format = new SimpleDateFormat("dd MMM yyyy, hh:mm a", Locale.US);
        return format.format(date);
    }

    private static String toIso(Date date) {
        SimpleDateFormat format = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US);
        format.setTimeZone(TimeZone.getTimeZone("UTC"));
        return format.format(date);
    }

    public void onClickBack(View view) {
        finish();
    }
}
