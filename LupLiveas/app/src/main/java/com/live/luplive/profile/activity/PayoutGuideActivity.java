package com.live.luplive.profile.activity;

import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityPayoutGuideBinding;
import com.live.luplive.popups.PopupBuilder;

public class PayoutGuideActivity extends BaseActivity {

    private ActivityPayoutGuideBinding binding;
    private PopupBuilder popupBuilder;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_payout_guide);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));

        popupBuilder = new PopupBuilder(this);
        setupListeners();
    }

    private void setupListeners() {
        binding.itemGuide1.setOnClickListener(v -> showDetail("Minimum Withdrawal", "Minimum withdrawal threshold is 10,500 Diamonds ($1). Any balance above this can be withdrawn."));
        binding.itemGuide2.setOnClickListener(v -> showDetail("Withdrawal Method", "Supported payment channels: bKash, Nagad, Rocket, and direct Bank Transfer."));
        binding.itemGuide3.setOnClickListener(v -> showDetail("Processing Time", "Withdrawal requests are processed within 24 to 72 business hours after submission."));
        binding.itemGuide4.setOnClickListener(v -> showDetail("Payment Rules", "All transactions adhere to LupLive's standard payment and security compliance policy."));
        binding.itemGuide5.setOnClickListener(v -> showDetail("Rejection Rules", "Requests may be rejected due to incorrect payment details, fraudulent activities, or insufficient coin balances."));
        binding.itemGuide6.setOnClickListener(v -> showDetail("Agency Payment Rules", "Agency revenue shares and anchor payouts are calculated based on monthly gross receipts."));
        binding.itemGuide7.setOnClickListener(v -> showDetail("Host Payment Rules", "Hosts earn directly from live gifts, PK battles, and audio room interactions."));
    }

    private void showDetail(String title, String message) {
        if (popupBuilder != null) {
            popupBuilder.showSimplePopup(message, "OK", null);
        } else {
            Toast.makeText(this, title + ": " + message, Toast.LENGTH_LONG).show();
        }
    }

    public void onClickBack(View view) {
        finish();
    }
}
