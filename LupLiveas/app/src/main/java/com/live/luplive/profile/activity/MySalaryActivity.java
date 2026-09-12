package com.live.luplive.profile.activity;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityMySalaryBinding;
import com.live.luplive.profile.modelclass.SalaryProgressRoot;
import com.live.luplive.retrofit.UserApiCall;

import java.util.Locale;

public class MySalaryActivity extends BaseActivity {

    private ActivityMySalaryBinding binding;
    private UserApiCall userApiCall;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_my_salary);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));
        userApiCall = new UserApiCall(this);
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadProgress();
    }

    private void loadProgress() {
        binding.progressBar.setVisibility(View.VISIBLE);
        userApiCall.getSalaryProgress(new UserApiCall.OnSalaryProgressListener() {
            @Override
            public void onSuccess(SalaryProgressRoot.Data data) {
                if (binding == null) return;
                binding.progressBar.setVisibility(View.GONE);
                bindData(data);
            }

            @Override
            public void onFailure(String message) {
                if (binding == null) return;
                binding.progressBar.setVisibility(View.GONE);
                Toast.makeText(
                        MySalaryActivity.this,
                        message != null && !message.isEmpty()
                                ? message
                                : getString(R.string.salary_load_failed),
                        Toast.LENGTH_SHORT
                ).show();
            }
        });
    }

    private void bindData(SalaryProgressRoot.Data data) {
        SalaryProgressRoot.ProgressItem live = data != null ? data.getLive() : null;
        SalaryProgressRoot.ProgressItem voice = data != null ? data.getVoice() : null;

        String period = "";
        if (live != null && !live.getPeriod().isEmpty()) {
            period = live.getPeriod();
        } else if (voice != null) {
            period = voice.getPeriod();
        }
        binding.tvPeriod.setText(getString(R.string.salary_period) + ": " + period);

        bindRoom(
                live,
                binding.tvLiveTitle,
                getString(R.string.live_room),
                binding.tvLiveSalary,
                binding.pbLiveGift,
                binding.tvLiveGiftIncome,
                binding.tvLiveGiftTarget,
                binding.tvLiveTodayHours,
                binding.tvLiveMonthlyHours,
                binding.tvLiveActiveDays,
                binding.tvLiveExtraHours,
                binding.tvLiveEstimated,
                binding.tvLiveStatus
        );
        bindRoom(
                voice,
                binding.tvVoiceTitle,
                getString(R.string.voice_room),
                binding.tvVoiceSalary,
                binding.pbVoiceGift,
                binding.tvVoiceGiftIncome,
                binding.tvVoiceGiftTarget,
                binding.tvVoiceTodayHours,
                binding.tvVoiceMonthlyHours,
                binding.tvVoiceActiveDays,
                binding.tvVoiceExtraHours,
                binding.tvVoiceEstimated,
                binding.tvVoiceStatus
        );
    }

    private void bindRoom(
            SalaryProgressRoot.ProgressItem item,
            TextView titleView,
            String title,
            TextView salaryView,
            ProgressBar giftBar,
            TextView giftIncomeView,
            TextView giftTargetView,
            TextView todayHoursView,
            TextView monthlyHoursView,
            TextView activeDaysView,
            TextView extraHoursView,
            TextView estimatedView,
            TextView statusView
    ) {
        double giftIncome = item != null ? item.getGiftIncome() : 0;
        double giftTarget = item != null ? item.getGiftTarget() : 0;
        double percent = item != null ? item.getGiftProgressPercent() : 0;
        double estimated = item != null ? item.getEstimatedSalary() : 0;

        String levelName = item != null && item.getRule() != null ? item.getRule().getLevelName() : "";
        titleView.setText(levelName.isEmpty() ? title : title + " · " + levelName);
        salaryView.setText(String.format(Locale.US, "$%.2f", estimated));
        giftBar.setProgress((int) Math.max(0, Math.min(100, Math.round(percent))));

        giftIncomeView.setText(getString(R.string.gift_income) + ": " + RayziUtils.formatCoin(giftIncome));
        giftTargetView.setText(getString(
                R.string.gift_target_progress,
                RayziUtils.formatCoin(giftIncome),
                RayziUtils.formatCoin(giftTarget),
                (int) Math.round(percent)
        ));
        todayHoursView.setText(getString(
                R.string.today_hours_progress,
                item != null ? item.getTodayHours() : 0,
                item != null ? item.getRequiredHoursPerDay() : 0
        ));
        monthlyHoursView.setText(getString(
                R.string.monthly_hours_progress,
                item != null ? item.getTotalHours() : 0
        ));
        activeDaysView.setText(getString(
                R.string.active_days_progress,
                (int) (item != null ? item.getCompletedDays() : 0),
                (int) (item != null ? item.getRequiredDaysPerMonth() : 0)
        ));
        extraHoursView.setText(getString(
                R.string.extra_hours_progress,
                item != null ? item.getExtraHours() : 0
        ));
        estimatedView.setText(getString(R.string.estimated_salary) + ": "
                + String.format(Locale.US, "$%.2f", estimated));
        statusView.setText(getString(R.string.salary_status) + ": " + resolveStatus(item));
    }

    private String resolveStatus(SalaryProgressRoot.ProgressItem item) {
        if (item == null) {
            return getString(R.string.salary_in_progress);
        }
        if (item.isEligible()) {
            return getString(R.string.salary_eligible);
        }
        String settlement = item.getSettlementStatus();
        if (!settlement.isEmpty() && !"NOT_CREATED".equalsIgnoreCase(settlement)) {
            return settlement;
        }
        return getString(R.string.salary_in_progress);
    }

    public void onClickBack(View view) {
        finish();
    }
}
