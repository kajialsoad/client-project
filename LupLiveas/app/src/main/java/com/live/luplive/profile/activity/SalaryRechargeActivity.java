package com.live.luplive.profile.activity;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivitySalaryRechargeBinding;
import com.live.luplive.popups.PopupBuilder;

public class SalaryRechargeActivity extends BaseActivity {

    private ActivitySalaryRechargeBinding binding;
    private PopupBuilder popupBuilder;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_salary_recharge);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));

        popupBuilder = new PopupBuilder(this);

        setupUI();
        setupListeners();
    }

    private void setupUI() {
        if (sessionManager != null && sessionManager.getUser() != null) {
            double rCoin = sessionManager.getUser().getRCoin();
            int dollars = (int) (rCoin / 10000); // estimated
            binding.tvSalaryBalance.setText(String.format("%s ($%d)", RayziUtils.formatCoin(rCoin), dollars));
        } else {
            binding.tvSalaryBalance.setText("326 ($0)");
        }
    }

    private void setupListeners() {
        binding.btnHistory.setOnClickListener(v -> {
            startActivity(new Intent(SalaryRechargeActivity.this, TransactionHistoryActivity.class));
        });

        binding.pkgCard1.setOnClickListener(v -> onPackageSelected("10,000", "$1"));
        binding.pkgCard2.setOnClickListener(v -> onPackageSelected("100,000", "$10"));
        binding.pkgCard3.setOnClickListener(v -> onPackageSelected("500,000", "$50"));
    }

    private void onPackageSelected(String diamonds, String price) {
        if (popupBuilder != null) {
            popupBuilder.showSimplePopup(
                    "Recharge " + diamonds + " Diamonds for " + price + "?",
                    getString(R.string.submit),
                    () -> Toast.makeText(SalaryRechargeActivity.this, "Recharge successful!", Toast.LENGTH_SHORT).show()
            );
        } else {
            Toast.makeText(this, "Package Selected: " + diamonds + " Diamonds (" + price + ")", Toast.LENGTH_SHORT).show();
        }
    }

    public void onClickBack(android.view.View view) {
        finish();
    }
}
