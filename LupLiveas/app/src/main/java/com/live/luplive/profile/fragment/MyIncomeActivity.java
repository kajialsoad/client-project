package com.live.luplive.profile.fragment;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.Toast;

import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.activity.HostRequestActivity;
import com.live.luplive.databinding.ActivityMyIncomeBinding;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.profile.activity.CoinSellerListActivity;
import com.live.luplive.profile.activity.HowToEarnActivity;
import com.live.luplive.profile.activity.PayoutGuideActivity;
import com.live.luplive.profile.activity.RecordActivity;
import com.live.luplive.profile.activity.SalaryRechargeActivity;
import com.live.luplive.profile.activity.TransactionHistoryActivity;
import com.live.luplive.profile.dialog.CashWithdrawalDialog;

public class MyIncomeActivity extends BaseActivity {

    private ActivityMyIncomeBinding binding;
    private PopupBuilder popupBuilder;

    public MyIncomeActivity() {
        // Required empty public constructor
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_my_income);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));
        popupBuilder = new PopupBuilder(MyIncomeActivity.this);
        setupListeners();
        updateUI();
    }

    @Override
    public void onResume() {
        super.onResume();
        updateUI();
    }

    private void setupListeners() {
        // 1. Recharge by salary -> Opens Salary Recharge screen
        binding.btnRechargeSalary.setOnClickListener(v -> {
            startActivity(new Intent(MyIncomeActivity.this, SalaryRechargeActivity.class));
        });

        // 2. Cash Withdrawal -> Opens Cash Withdrawal popup/dialog
        binding.btnCashWithdrawal.setOnClickListener(v -> {
            CashWithdrawalDialog dialog = new CashWithdrawalDialog(MyIncomeActivity.this);
            dialog.setOnWithdrawalAppliedListener(amount -> {
                Toast.makeText(MyIncomeActivity.this, getString(R.string.withdrawal_applied_success), Toast.LENGTH_LONG).show();
            });
            dialog.show();
        });

        // 3. Shipping agent withdrawal -> Opens Coin Seller / Shipping Agent screen
        binding.btnShippingAgent.setOnClickListener(v -> {
            startActivity(new Intent(MyIncomeActivity.this, CoinSellerListActivity.class));
        });

        // History button
        binding.btnHistory.setOnClickListener(v -> {
            startActivity(new Intent(MyIncomeActivity.this, TransactionHistoryActivity.class));
        });

        // Host Withdrawal Request Button
        binding.btnHostWithdrawalRequest.setOnClickListener(v -> {
            try {
                startActivity(new Intent(MyIncomeActivity.this, HostRequestActivity.class));
            } catch (Exception e) {
                Toast.makeText(MyIncomeActivity.this, "Host Withdrawal Request", Toast.LENGTH_SHORT).show();
            }
        });

        // Contact Agency Responsible Link
        binding.tvContactAgency.setOnClickListener(v -> {
            startActivity(new Intent(MyIncomeActivity.this, HowToEarnActivity.class));
        });

        // Tab toggle & navigation
        binding.tabHowToMakeMoney.setOnClickListener(v -> {
            startActivity(new Intent(MyIncomeActivity.this, HowToEarnActivity.class));
        });

        binding.tabPayoutGuide.setOnClickListener(v -> {
            startActivity(new Intent(MyIncomeActivity.this, PayoutGuideActivity.class));
        });
    }

    private void updateUI() {
        if (sessionManager != null && sessionManager.getUser() != null) {
            double rCoin = sessionManager.getUser().getRCoin();
            int dollars = (int) (rCoin / 10000);
            binding.tvResidualIncome.setText(String.format("%s($%d)", RayziUtils.formatCoin(rCoin), dollars));
        } else {
            binding.tvResidualIncome.setText("326($0)");
        }
    }

    public void onClickBack(View view) {
        finish();
    }
}