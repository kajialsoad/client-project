package com.live.luplive.profile.activity;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityTransactionHistoryBinding;

public class TransactionHistoryActivity extends BaseActivity {

    private ActivityTransactionHistoryBinding binding;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_transaction_history);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));

        setupListeners();
    }

    private void setupListeners() {
        binding.tabAll.setOnClickListener(v -> filterTransactions(0, binding.tabAll));
        binding.tabRecharge.setOnClickListener(v -> filterTransactions(1, binding.tabRecharge));
        binding.tabWithdrawal.setOnClickListener(v -> filterTransactions(2, binding.tabWithdrawal));
        binding.tabIncome.setOnClickListener(v -> filterTransactions(3, binding.tabIncome));

        binding.btnFilter.setOnClickListener(v -> {
            Toast.makeText(this, "Filter Options", Toast.LENGTH_SHORT).show();
        });
    }

    private void filterTransactions(int tabIndex, TextView selectedTab) {
        TextView[] tabs = {binding.tabAll, binding.tabRecharge, binding.tabWithdrawal, binding.tabIncome};
        for (TextView tab : tabs) {
            if (tab == selectedTab) {
                tab.setBackgroundResource(R.drawable.bg_tab_pill_selected);
                tab.setTextColor(Color.parseColor("#FFFFFF"));
            } else {
                tab.setBackgroundResource(R.drawable.bg_tab_pill_unselected);
                tab.setTextColor(Color.parseColor("#4E5969"));
            }
        }

        switch (tabIndex) {
            case 0: // All
                binding.itemTx1.setVisibility(View.VISIBLE);
                binding.itemTx2.setVisibility(View.VISIBLE);
                binding.itemTx3.setVisibility(View.VISIBLE);
                binding.itemTx4.setVisibility(View.VISIBLE);
                binding.itemTx5.setVisibility(View.VISIBLE);
                break;
            case 1: // Recharge
                binding.itemTx1.setVisibility(View.VISIBLE);
                binding.itemTx2.setVisibility(View.GONE);
                binding.itemTx3.setVisibility(View.GONE);
                binding.itemTx4.setVisibility(View.GONE);
                binding.itemTx5.setVisibility(View.GONE);
                break;
            case 2: // Withdrawal
                binding.itemTx1.setVisibility(View.GONE);
                binding.itemTx2.setVisibility(View.VISIBLE);
                binding.itemTx3.setVisibility(View.VISIBLE);
                binding.itemTx4.setVisibility(View.GONE);
                binding.itemTx5.setVisibility(View.VISIBLE);
                break;
            case 3: // Income
                binding.itemTx1.setVisibility(View.GONE);
                binding.itemTx2.setVisibility(View.GONE);
                binding.itemTx3.setVisibility(View.GONE);
                binding.itemTx4.setVisibility(View.VISIBLE);
                binding.itemTx5.setVisibility(View.GONE);
                break;
        }
    }

    public void onClickBack(View view) {
        finish();
    }
}
