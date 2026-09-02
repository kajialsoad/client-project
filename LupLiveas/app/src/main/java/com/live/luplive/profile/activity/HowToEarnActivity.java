package com.live.luplive.profile.activity;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.activity.HostRequestActivity;
import com.live.luplive.databinding.ActivityHowToEarnBinding;

public class HowToEarnActivity extends BaseActivity {

    private ActivityHowToEarnBinding binding;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_how_to_earn);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));

        setupListeners();
    }

    private void setupListeners() {
        binding.cardStep1.setOnClickListener(v -> {
            try {
                startActivity(new Intent(this, HostRequestActivity.class));
            } catch (Exception e) {
                Toast.makeText(this, "Agency তৈরি করুন", Toast.LENGTH_SHORT).show();
            }
        });

        binding.cardStep2.setOnClickListener(v -> Toast.makeText(this, "Host/Anchor Recruit করুন", Toast.LENGTH_SHORT).show());
        binding.cardStep3.setOnClickListener(v -> Toast.makeText(this, "Live-এ Gift সংগ্রহ করুন", Toast.LENGTH_SHORT).show());
        binding.cardStep4.setOnClickListener(v -> Toast.makeText(this, "Performance বাড়ান", Toast.LENGTH_SHORT).show());
        binding.cardStep5.setOnClickListener(v -> {
            finish(); // Returns to My Income screen
        });
    }

    public void onClickBack(View view) {
        finish();
    }
}
