package com.live.luplive.profile.activity;

import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityChatWithSellerBinding;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class ChatWithSellerActivity extends BaseActivity {

    private ActivityChatWithSellerBinding binding;
    private String sellerName = "SUMMU";
    private String sellerFlag = "🇧🇩";

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_chat_with_seller);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));

        if (getIntent() != null) {
            if (getIntent().hasExtra("seller_name")) sellerName = getIntent().getStringExtra("seller_name");
            if (getIntent().hasExtra("seller_flag")) sellerFlag = getIntent().getStringExtra("seller_flag");
        }

        binding.tvChatSellerName.setText(String.format("%s %s", sellerName, sellerFlag));

        setupListeners();
    }

    private void setupListeners() {
        binding.btnSend.setOnClickListener(v -> sendMessage());
    }

    private void sendMessage() {
        String msg = binding.etMessage.getText().toString().trim();
        if (msg.isEmpty()) return;

        binding.etMessage.setText("");
        addUserMessage(msg);

        // Auto reply after 1.2s for demo
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            addSellerMessage("জি ভাইয়া, আপনার অর্ডারটি প্রসেসিং এ আছে। একটু অপেক্ষা করুন।");
        }, 1200);
    }

    private void addUserMessage(String message) {
        LinearLayout row = new LinearLayout(this);
        row.setLayoutParams(new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        ));
        row.setGravity(Gravity.END);
        ((LinearLayout.LayoutParams) row.getLayoutParams()).topMargin = 20;

        LinearLayout bubble = new LinearLayout(this);
        bubble.setBackgroundResource(R.drawable.bg_chat_bubble_green);
        bubble.setOrientation(LinearLayout.VERTICAL);
        bubble.setPadding(35, 25, 35, 25);
        LinearLayout.LayoutParams bubbleParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        bubbleParams.setMarginStart(120);
        bubble.setLayoutParams(bubbleParams);

        TextView tvMsg = new TextView(this);
        tvMsg.setText(message);
        tvMsg.setTextColor(Color.parseColor("#1D2129"));
        tvMsg.setTextSize(14f);

        TextView tvTime = new TextView(this);
        SimpleDateFormat sdf = new SimpleDateFormat("hh:mm a", Locale.getDefault());
        tvTime.setText(sdf.format(new Date()) + " ✔✔");
        tvTime.setTextColor(Color.parseColor("#00C853"));
        tvTime.setTextSize(10f);
        tvTime.setGravity(Gravity.END);
        ((LinearLayout.LayoutParams) tvTime.getLayoutParams() != null ? (LinearLayout.LayoutParams) tvTime.getLayoutParams() : new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT)).topMargin = 8;

        bubble.addView(tvMsg);
        bubble.addView(tvTime);
        row.addView(bubble);

        binding.layoutMessages.addView(row);
        binding.scrollChat.post(() -> binding.scrollChat.fullScroll(View.FOCUS_DOWN));
    }

    private void addSellerMessage(String message) {
        LinearLayout row = new LinearLayout(this);
        row.setLayoutParams(new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        ));
        row.setGravity(Gravity.START);
        ((LinearLayout.LayoutParams) row.getLayoutParams()).topMargin = 20;

        LinearLayout bubble = new LinearLayout(this);
        bubble.setBackgroundResource(R.drawable.bg_chat_bubble_white);
        bubble.setOrientation(LinearLayout.VERTICAL);
        bubble.setPadding(35, 25, 35, 25);
        LinearLayout.LayoutParams bubbleParams = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.WRAP_CONTENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        bubbleParams.setMarginEnd(120);
        bubble.setLayoutParams(bubbleParams);

        TextView tvMsg = new TextView(this);
        tvMsg.setText(message);
        tvMsg.setTextColor(Color.parseColor("#1D2129"));
        tvMsg.setTextSize(14f);

        TextView tvTime = new TextView(this);
        SimpleDateFormat sdf = new SimpleDateFormat("hh:mm a", Locale.getDefault());
        tvTime.setText(sdf.format(new Date()));
        tvTime.setTextColor(Color.parseColor("#86909C"));
        tvTime.setTextSize(10f);
        tvTime.setGravity(Gravity.END);
        ((LinearLayout.LayoutParams) tvTime.getLayoutParams() != null ? (LinearLayout.LayoutParams) tvTime.getLayoutParams() : new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT)).topMargin = 8;

        bubble.addView(tvMsg);
        bubble.addView(tvTime);
        row.addView(bubble);

        binding.layoutMessages.addView(row);
        binding.scrollChat.post(() -> binding.scrollChat.fullScroll(View.FOCUS_DOWN));
    }

    public void onClickBack(View view) {
        finish();
    }
}
