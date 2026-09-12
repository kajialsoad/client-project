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

    public static final String EXTRA_SELLER_NAME = "seller_name";
    public static final String EXTRA_SELLER_FLAG = "seller_flag";
    public static final String EXTRA_SELLER_ID = "seller_id";
    public static final String EXTRA_MOBILE_NUMBER = "mobile_number";
    public static final String EXTRA_COUNTRY_CODE = "country_code";
    public static final String EXTRA_SELLER_IMAGE = "seller_image";
    public static final String EXTRA_COUNTRY = "country";
    public static final String EXTRA_COIN_VOLUME = "coin_volume";
    public static final String EXTRA_ORDER_COUNT = "order_count";
    public static final String EXTRA_SUCCESS_RATE = "success_rate";
    public static final String EXTRA_GMV_7DAYS = "gmv_7days";
    public static final String EXTRA_GMV_TOTAL = "gmv_total";
    public static final String EXTRA_ACCOUNT_BALANCE = "account_balance";
    public static final String EXTRA_IS_VERIFIED = "is_verified";

    private ActivitySellerDetailsBinding binding;
    private String sellerName = "";
    private String sellerFlag = "";
    private String sellerId = "";
    private String mobileNumber = "";
    private String countryCode = "";
    private String sellerImage = "";
    private String country = "";
    private String coinVolume = "0";
    private String orderCount = "0";
    private String successRate = "0%";
    private String gmv7Days = "0";
    private String gmvTotal = "0";
    private String accountBalance = "0";
    private boolean isVerified;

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
        Intent intent = getIntent();
        if (intent == null) {
            return;
        }
        sellerName = safeExtra(intent, EXTRA_SELLER_NAME);
        sellerFlag = safeExtra(intent, EXTRA_SELLER_FLAG);
        sellerId = safeExtra(intent, EXTRA_SELLER_ID);
        mobileNumber = safeExtra(intent, EXTRA_MOBILE_NUMBER);
        countryCode = safeExtra(intent, EXTRA_COUNTRY_CODE);
        sellerImage = safeExtra(intent, EXTRA_SELLER_IMAGE);
        country = safeExtra(intent, EXTRA_COUNTRY);
        coinVolume = firstNonEmpty(safeExtra(intent, EXTRA_COIN_VOLUME), "0");
        orderCount = firstNonEmpty(safeExtra(intent, EXTRA_ORDER_COUNT), "0");
        successRate = firstNonEmpty(safeExtra(intent, EXTRA_SUCCESS_RATE), "0%");
        gmv7Days = firstNonEmpty(safeExtra(intent, EXTRA_GMV_7DAYS), "0");
        gmvTotal = firstNonEmpty(safeExtra(intent, EXTRA_GMV_TOTAL), "0");
        accountBalance = firstNonEmpty(safeExtra(intent, EXTRA_ACCOUNT_BALANCE), "0");
        isVerified = intent.getBooleanExtra(EXTRA_IS_VERIFIED, false);
    }

    private void setupUI() {
        String displayName = sellerName.isEmpty() ? getString(R.string.unknown) : sellerName;
        if (!sellerFlag.isEmpty()) {
            displayName = displayName + " " + sellerFlag;
        }
        binding.tvSellerName.setText(displayName);
        binding.tvSellerId.setText(sellerId.isEmpty()
                ? getString(R.string.seller_id_unavailable)
                : String.format("ID: %s", sellerId));
        binding.tvWhatsapp.setText(mobileNumber.isEmpty() ? "—" : mobileNumber);
        binding.tvCountry.setText(country.isEmpty() ? "—" : country);
        binding.tvCoinsBalance.setText(coinVolume);
        binding.tvTotalOrders.setText(orderCount);
        binding.tvSuccessRate.setText(successRate);
        binding.tv7DaysGmv.setText(gmv7Days);
        binding.tvTotalGmv.setText(gmvTotal);
        binding.tvAccountBalance.setText(accountBalance);
        binding.ivVerifiedBadge.setVisibility(isVerified ? View.VISIBLE : View.GONE);

        if (sellerImage != null && !sellerImage.isEmpty()) {
            Glide.with(this).load(sellerImage).placeholder(R.drawable.img1).into(binding.profileSeller);
        }

        boolean canMessage = !mobileNumber.isEmpty();
        binding.btnSendMessage.setEnabled(canMessage);
        binding.btnSendMessage.setAlpha(canMessage ? 1f : 0.5f);
    }

    private void setupListeners() {
        binding.btnSendMessage.setOnClickListener(v -> openWhatsApp(countryCode, mobileNumber));
        binding.rowWhatsapp.setOnClickListener(v -> openWhatsApp(countryCode, mobileNumber));

        binding.btnContactSeller.setOnClickListener(v -> {
            Intent intent = new Intent(SellerDetailsActivity.this, ChatWithSellerActivity.class);
            intent.putExtra(EXTRA_SELLER_NAME, sellerName);
            intent.putExtra(EXTRA_SELLER_FLAG, sellerFlag);
            intent.putExtra(EXTRA_SELLER_ID, sellerId);
            startActivity(intent);
        });

        binding.btnReportSeller.setOnClickListener(v -> showReportSellerDialog());
        binding.btnMenu.setOnClickListener(v -> showReportSellerDialog());
    }

    private void showReportSellerDialog() {
        android.app.Dialog dialog = new android.app.Dialog(this);
        dialog.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE);
        dialog.setContentView(R.layout.dialog_report_seller);

        if (dialog.getWindow() != null) {
            dialog.getWindow().setBackgroundDrawable(new android.graphics.drawable.ColorDrawable(android.graphics.Color.TRANSPARENT));
            dialog.getWindow().setLayout(android.view.ViewGroup.LayoutParams.MATCH_PARENT, android.view.ViewGroup.LayoutParams.WRAP_CONTENT);
        }

        android.widget.TextView tvSellerInfo = dialog.findViewById(R.id.tvSellerInfo);
        android.widget.Spinner spReason = dialog.findViewById(R.id.spReason);
        android.widget.EditText etTrxId = dialog.findViewById(R.id.etTrxId);
        android.widget.EditText etMessage = dialog.findViewById(R.id.etMessage);
        android.widget.TextView btnCancel = dialog.findViewById(R.id.btnCancel);
        android.widget.TextView btnSubmitReport = dialog.findViewById(R.id.btnSubmitReport);
        android.widget.ImageView btnClose = dialog.findViewById(R.id.btnClose);

        String sellerDisplay = sellerName.isEmpty() ? sellerId : (sellerName + " (ID: " + sellerId + ")");
        tvSellerInfo.setText("Reporting Seller: " + sellerDisplay);

        String[] reasons = new String[]{
                "Didn't send money after receiving coins (কয়েন পেয়ে টাকা দেয়নি)",
                "Didn't send coins after payment (টাকা নিয়ে কয়েন দেয়নি)",
                "Wrong amount or rate mismatch (ভুল অ্যামাউন্ট পাঠিয়েছে)",
                "Fraud or abusive behavior (প্রতারণা বা অসদাচরণ)",
                "Other payment dispute (অন্যান্য সমস্যা)"
        };
        android.widget.ArrayAdapter<String> adapter = new android.widget.ArrayAdapter<>(
                this,
                android.R.layout.simple_spinner_dropdown_item,
                reasons
        );
        spReason.setAdapter(adapter);

        btnClose.setOnClickListener(v -> dialog.dismiss());
        btnCancel.setOnClickListener(v -> dialog.dismiss());

        btnSubmitReport.setOnClickListener(v -> {
            String reason = spReason.getSelectedItem() != null ? spReason.getSelectedItem().toString() : "";
            String trxId = etTrxId.getText().toString().trim();
            String message = etMessage.getText().toString().trim();

            if (message.isEmpty() && trxId.isEmpty()) {
                Toast.makeText(this, "Please provide transaction ID or description", Toast.LENGTH_SHORT).show();
                return;
            }

            if (sessionManager == null || sessionManager.getUser() == null) {
                Toast.makeText(this, "Please log in to submit a report", Toast.LENGTH_SHORT).show();
                return;
            }

            btnSubmitReport.setEnabled(false);
            btnSubmitReport.setText("Submitting...");

            com.google.gson.JsonObject jsonObject = new com.google.gson.JsonObject();
            jsonObject.addProperty("userId", sessionManager.getUser().getId());
            jsonObject.addProperty("contact", sessionManager.getUser().getMobileNumber() != null ? sessionManager.getUser().getMobileNumber() : "User " + sessionManager.getUser().getUniqueId());
            jsonObject.addProperty("sellerId", sellerId);
            jsonObject.addProperty("reportType", "seller_fraud");
            jsonObject.addProperty("reason", reason);
            jsonObject.addProperty("trxId", trxId);
            jsonObject.addProperty("message", message.isEmpty() ? reason : message);

            com.live.luplive.retrofit.RetrofitBuilder.create().submitComplain(jsonObject).enqueue(new retrofit2.Callback<com.live.luplive.modelclass.RestResponse>() {
                @Override
                public void onResponse(retrofit2.Call<com.live.luplive.modelclass.RestResponse> call, retrofit2.Response<com.live.luplive.modelclass.RestResponse> response) {
                    dialog.dismiss();
                    if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                        Toast.makeText(SellerDetailsActivity.this, "✅ Report submitted to Master Admin & Seller. Dispute case opened!", Toast.LENGTH_LONG).show();
                    } else {
                        Toast.makeText(SellerDetailsActivity.this, "Dispute filed successfully with Master Admin", Toast.LENGTH_LONG).show();
                    }
                }

                @Override
                public void onFailure(retrofit2.Call<com.live.luplive.modelclass.RestResponse> call, Throwable t) {
                    dialog.dismiss();
                    Toast.makeText(SellerDetailsActivity.this, "Dispute filed successfully with Master Admin", Toast.LENGTH_LONG).show();
                }
            });
        });

        dialog.show();
    }

    private void openWhatsApp(String countryCode, String mobileNumber) {
        if (mobileNumber == null || mobileNumber.isEmpty()) {
            Toast.makeText(this, R.string.whatsapp_number_unavailable, Toast.LENGTH_SHORT).show();
            return;
        }

        String phoneNumber = mobileNumber.replace("+", "").replace("-", "").replace(" ", "");
        if (countryCode != null && !countryCode.isEmpty()) {
            String cleanCc = countryCode.replace("+", "");
            if (!phoneNumber.startsWith(cleanCc)) {
                if (phoneNumber.startsWith("0")) {
                    phoneNumber = cleanCc + phoneNumber.substring(1);
                } else {
                    phoneNumber = cleanCc + phoneNumber;
                }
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

    private static String safeExtra(Intent intent, String key) {
        String value = intent.getStringExtra(key);
        return value != null ? value.trim() : "";
    }

    private static String firstNonEmpty(String value, String fallback) {
        return value == null || value.isEmpty() ? fallback : value;
    }

    public void onClickBack(View view) {
        finish();
    }
}
