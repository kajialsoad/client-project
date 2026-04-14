package com.live.luplive.profile.activity;

import android.app.DatePickerDialog;
import android.content.Intent;
import android.os.Bundle;
import android.widget.DatePicker;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.MyLoader;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityHistoryBinding;
import com.live.luplive.profile.adapter.CoinHistoryAdapter;
import com.live.luplive.profile.modelclass.CustomDate;
import com.live.luplive.profile.modelclass.HistoryListRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.google.gson.Gson;

import java.util.Calendar;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class HistoryActivity extends BaseActivity {

    private ActivityHistoryBinding binding;
    private final CoinHistoryAdapter coinHistoryAdapter = new CoinHistoryAdapter();
    private CustomDate startDate;
    private CustomDate endDate;
    private String coinType = "";
    private int start = 0;
    private final MyLoader myLoader = new MyLoader();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        try {
            binding = DataBindingUtil.setContentView(this, R.layout.activity_history);
            binding.setMyLoder(myLoader);

            initializeIntentData();
            setupUI();
            setupDatePickers();
            getRecordData(false, false);

            // Swipe refresh
            binding.swipeRefresh.setOnRefreshListener(refreshLayout -> {
                getRecordData(false, true);
            });

            // Load more
            binding.swipeRefresh.setOnLoadMoreListener(refreshLayout -> {
                getRecordData(true, false);
            });

        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void initializeIntentData() {
        Intent intent = getIntent();
        if (intent != null) {
            coinType = intent.getStringExtra(Const.TYPE);
            String startJson = intent.getStringExtra(Const.START_DATE);
            String endJson = intent.getStringExtra(Const.END_DATE);

            if (startJson != null && endJson != null) {
                startDate = new Gson().fromJson(startJson, CustomDate.class);
                endDate = new Gson().fromJson(endJson, CustomDate.class);
            }
        }
    }

    private void setupUI() {
        if (coinType != null && coinType.equals(Const.RCOINS)) {
            binding.topLayout.setBackgroundTintList(ContextCompat.getColorStateList(this, R.color.purple));
            binding.tvTitle.setText(Const.CoinName + getString(R.string.record));
        }

        binding.rvHistory.setAdapter(coinHistoryAdapter);
        coinHistoryAdapter.setCoinType(coinType);

        if (startDate != null) {
            binding.tvDate1.setText(startDate.getDateForHuman());
        }

        if (endDate != null) {
            binding.tvDate2.setText(endDate.getDateForHuman());
        }

        binding.ivBack.setOnClickListener(v -> onBackPressed());

        binding.rvHistory.post(() -> {
            int screenHeight = binding.rvHistory.getRootView().getHeight();
            binding.rvHistory.setMinimumHeight(screenHeight);
        });

    }

    private void setupDatePickers() {
        binding.lytDate1.setOnClickListener(view -> showDatePicker(true));
        binding.lytDate2.setOnClickListener(view -> showDatePicker(false));
    }

    private void showDatePicker(boolean isStartDate) {
        Calendar calendar = Calendar.getInstance();
        DatePickerDialog dialog = new DatePickerDialog(this,
                (DatePicker view, int year, int month, int dayOfMonth) -> {
                    CustomDate selectedDate = new CustomDate(dayOfMonth, month + 1, year);
                    if (isStartDate) {
                        startDate = selectedDate;
                        binding.tvDate1.setText(selectedDate.getDateForHuman());
                    } else {
                        endDate = selectedDate;
                        binding.tvDate2.setText(selectedDate.getDateForHuman());
                    }
                    getRecordData(false, true);
                },
                calendar.get(Calendar.YEAR),
                calendar.get(Calendar.MONTH),
                calendar.get(Calendar.DAY_OF_MONTH));

        dialog.getDatePicker().setMaxDate(System.currentTimeMillis());
        dialog.show();
    }

    private void getRecordData(boolean isLoadMore, boolean isRefreshing) {
        if (startDate == null || endDate == null) return;

        // Control loading indicators
        if (!isLoadMore && !isRefreshing) {
            myLoader.isFirstTimeLoading.set(true); // Show shimmer
        }

        if (!isLoadMore) {
            start = 0;
        } else {
            start += Const.LIMIT;
        }

        myLoader.noData.set(false);

        Call<HistoryListRoot> call = RetrofitBuilder.create().getCoinHistory(
                sessionManager.getUser().getId(),
                startDate.getDateForServer(),
                endDate.getDateForServer(),
                coinType,
                start,
                Const.LIMIT
        );

        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<HistoryListRoot> call, @NonNull Response<HistoryListRoot> response) {
                myLoader.isFirstTimeLoading.set(false);
                binding.swipeRefresh.finishRefresh();
                binding.swipeRefresh.finishLoadMore();

                if (response.isSuccessful() && response.body() != null) {
                    HistoryListRoot result = response.body();
                    if (result.isStatus() && result.getHistory() != null && !result.getHistory().isEmpty()) {
                        coinHistoryAdapter.submitList(result.getHistory());
                        binding.tvIncome.setText(RayziUtils.formatCoin(result.getIncomeTotal()));
                        binding.tvOutcome.setText(RayziUtils.formatCoin(result.getOutgoingTotal()));
                    } else if (start == 0) {
                        myLoader.noData.set(true);
                    }
                }
            }

            @Override
            public void onFailure(@NonNull Call<HistoryListRoot> call, @NonNull Throwable t) {
                myLoader.isFirstTimeLoading.set(false);
                binding.swipeRefresh.finishRefresh();
                binding.swipeRefresh.finishLoadMore();
                t.printStackTrace();
            }
        });
    }


    @Override
    public void onBackPressed() {
        super.onBackPressed();
        finish();
    }
}
