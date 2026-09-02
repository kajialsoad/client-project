package com.live.luplive.profile.activity;

import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivitySellerDetailsBinding;

public class SellerDetailsActivity extends BaseActivity {

    private ActivitySellerDetailsBinding binding;
    private String sellerName = "SUMMU";
    private String sellerFlag = "🇧🇩";
    private String sellerId = "1074929";
    private String mobileNumber = "01703272159";
    private String countryCode = "+880";
    private String sellerImage = "";

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_seller_details);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));

        getIntentData();
        setupUI();
        setupListeners();
    }

    private void getIntentData() {
        if (getIntent() != null) {
            if (getIntent().hasExtra("seller_name")) sellerName = getIntent().getStringExtra("seller_name");
            if (getIntent().hasExtra("seller_flag")) sellerFlag = getIntent().getStringExtra("seller_flag");
            if (getIntent().hasExtra("seller_id")) sellerId = getIntent().getStringExtra("seller_id");
            if (getIntent().hasExtra("mobile_number")) mobileNumber = getIntent().getStringExtra("mobile_number");
            if (getIntent().hasExtra("country_code")) countryCode = getIntent().getStringExtra("country_code");
            if (getIntent().hasExtra("seller_image")) sellerImage = getIntent().getStringExtra("seller_image");
        }
    }

    private void setupUI() {
        binding.tvSellerName.setText(String.format("%s %s", sellerName, sellerFlag));
        binding.tvSellerId.setText(String.format("ID: %s", sellerId));
        binding.tvWhatsapp.setText(mobileNumber);

        if (sellerImage != null && !sellerImage.isEmpty()) {
            Glide.with(this).load(sellerImage).placeholder(R.drawable.img1).into(binding.profileSeller);
        }
    }

    private void setupListeners() {
        // Send Message -> Open WhatsApp
        binding.btnSendMessage.setOnClickListener(v -> openWhatsApp(countryCode, mobileNumber));
        binding.rowWhatsapp.setOnClickListener(v -> openWhatsApp(countryCode, mobileNumber));

        // Contact Seller -> Open ChatWithSellerActivity
        binding.btnContactSeller.setOnClickListener(v -> {
            Intent intent = new Intent(SellerDetailsActivity.this, ChatWithSellerActivity.class);
            intent.putExtra("seller_name", sellerName);
            intent.putExtra("seller_flag", sellerFlag);
            intent.putExtra("seller_id", sellerId);
            startActivity(intent);
        });
    }

    private void openWhatsApp(String countryCode, String mobileNumber) {
        if (mobileNumber == null || mobileNumber.isEmpty()) {
            mobileNumber = "01703272159";
        }

        String phoneNumber = mobileNumber.replace("+", "").replace("-", "").replace(" ", "");
        if (!phoneNumber.startsWith("880") && !phoneNumber.startsWith("91") && !phoneNumber.startsWith("88")) {
            if (countryCode != null && !countryCode.isEmpty()) {
                String cleanCc = countryCode.replace("+", "");
                if (phoneNumber.startsWith("0")) {
                    phoneNumber = cleanCc + phoneNumber.substring(1);
                } else {
                    phoneNumber = cleanCc + phoneNumber;
                }
            } else {
                phoneNumber = "880" + (phoneNumber.startsWith("0") ? phoneNumber.substring(1) : phoneNumber);
            }
        }

        Uri uri = Uri.parse("https://api.whatsapp.com/send?phone=" + phoneNumber + "&text=Hello%20I%20want%20to%20withdraw%20coins");
        Intent intent = new Intent(Intent.ACTION_VIEW, uri);
        try {
            startActivity(intent);
        } catch (Exception e) {
            Toast.makeText(this, getString(R.string.whatsapp_not_installed), Toast.LENGTH_SHORT).show();
        }
    }

    public void onClickBack(View view) {
        finish();
    }
}
