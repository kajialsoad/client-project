package com.live.luplive.profile.activity;

import android.app.DatePickerDialog;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityKycSubmitBinding;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.Calendar;
import java.util.HashMap;
import java.util.Map;

import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class KycSubmitActivity extends BaseActivity {

    private ActivityKycSubmitBinding binding;
    private Uri frontUri, backUri, selfieUri;
    private String selectedIdType = "NID";

    private final ActivityResultLauncher<String> pickFront =
            registerForActivityResult(new ActivityResultContracts.GetContent(), uri -> {
                if (uri != null && !isFinishing() && !isDestroyed()) {
                    frontUri = uri;
                    Glide.with(this).load(uri).into(binding.ivFrontPreview);
                    binding.tvFrontLabel.setText("Front Selected ✅");
                    binding.tvFrontLabel.setTextColor(Color.parseColor("#10AC84"));
                }
            });

    private final ActivityResultLauncher<String> pickBack =
            registerForActivityResult(new ActivityResultContracts.GetContent(), uri -> {
                if (uri != null && !isFinishing() && !isDestroyed()) {
                    backUri = uri;
                    Glide.with(this).load(uri).into(binding.ivBackPreview);
                    binding.tvBackLabel.setText("Back Selected ✅");
                    binding.tvBackLabel.setTextColor(Color.parseColor("#10AC84"));
                }
            });

    private final ActivityResultLauncher<String> pickSelfie =
            registerForActivityResult(new ActivityResultContracts.GetContent(), uri -> {
                if (uri != null && !isFinishing() && !isDestroyed()) {
                    selfieUri = uri;
                    Glide.with(this).load(uri).into(binding.ivSelfiePreview);
                    binding.tvSelfieLabel.setText("Selfie Selected ✅");
                    binding.tvSelfieLabel.setTextColor(Color.parseColor("#10AC84"));
                }
            });

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_kyc_submit);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));
        binding.tvStatusIcon.setText("🛡");

        binding.ivBack.setOnClickListener(v -> finish());
        setupIdTypes();
        setupListeners();
        loadKycStatus();
    }

    private void setupIdTypes() {
        String[] types = new String[]{"National ID Card (NID)", "Passport", "Driving License", "Smart NID"};
        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_dropdown_item, types);
        binding.spIdType.setAdapter(adapter);
    }

    private void setupListeners() {
        binding.etDob.setOnClickListener(v -> {
            Calendar c = Calendar.getInstance();
            new DatePickerDialog(this, (view, year, month, dayOfMonth) -> {
                String dob = String.format("%04d-%02d-%02d", year, month + 1, dayOfMonth);
                binding.etDob.setText(dob);
            }, c.get(Calendar.YEAR) - 20, c.get(Calendar.MONTH), c.get(Calendar.DAY_OF_MONTH)).show();
        });

        binding.btnUploadFront.setOnClickListener(v -> pickFront.launch("image/*"));
        binding.btnUploadBack.setOnClickListener(v -> pickBack.launch("image/*"));
        binding.btnUploadSelfie.setOnClickListener(v -> pickSelfie.launch("image/*"));

        binding.btnSubmitKyc.setOnClickListener(v -> submitKyc());
    }

    private void loadKycStatus() {
        if (sessionManager == null || sessionManager.getUser() == null) {
            updateUiForStatus("NONE", null);
            return;
        }
        String userId = sessionManager.getUser().getId();
        if (userId == null || userId.isEmpty()) {
            updateUiForStatus("NONE", null);
            return;
        }

        binding.progressBar.setVisibility(View.VISIBLE);
        RetrofitBuilder.create().getMyKyc(userId).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                if (isFinishing() || isDestroyed()) {
                    return;
                }
                binding.progressBar.setVisibility(View.GONE);
                try {
                    JsonObject kyc = firstJsonObject(response.body(), "data", "kyc");
                    String status = kyc != null ? optString(kyc, "status", "NONE") : "NONE";
                    updateUiForStatus(status, kyc);
                } catch (Exception e) {
                    Log.e("KycSubmitActivity", "Failed to parse KYC status", e);
                    updateUiForStatus("NONE", null);
                }
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
                if (isFinishing() || isDestroyed()) {
                    return;
                }
                binding.progressBar.setVisibility(View.GONE);
                updateUiForStatus("NONE", null);
            }
        });
    }

    private void updateUiForStatus(String status, JsonObject kyc) {
        if (binding == null) {
            return;
        }
        String safeStatus = status != null ? status : "NONE";
        binding.layoutForm.setVisibility(View.VISIBLE);
        binding.btnSubmitKyc.setEnabled(true);
        binding.btnSubmitKyc.setText("Submit Verification");
        binding.btnSubmitKyc.setAlpha(1f);

        if ("APPROVED".equalsIgnoreCase(safeStatus)) {
            binding.tvStatusIcon.setText("✅");
            binding.tvStatusTitle.setText("KYC Verified & Approved");
            binding.tvStatusTitle.setTextColor(Color.parseColor("#10AC84"));
            binding.tvStatusDesc.setText("Your official identity has been verified by Master Admin. Full privileges are unlocked.");
            binding.layoutForm.setVisibility(View.GONE);
        } else if ("PENDING".equalsIgnoreCase(safeStatus)) {
            binding.tvStatusIcon.setText("⏳");
            binding.tvStatusTitle.setText("Verification Under Review");
            binding.tvStatusTitle.setTextColor(Color.parseColor("#F59E0B"));
            binding.tvStatusDesc.setText("Your submitted documents are currently being audited by Master Admin. Approval usually takes 1-6 hours.");
            binding.btnSubmitKyc.setEnabled(false);
            binding.btnSubmitKyc.setText("Audit in Progress ⏳");
            binding.btnSubmitKyc.setAlpha(0.6f);
        } else if ("REJECTED".equalsIgnoreCase(safeStatus)) {
            String note = optString(kyc, "note", "Document details unreadable or invalid.");
            binding.tvStatusIcon.setText("❌");
            binding.tvStatusTitle.setText("KYC Rejected");
            binding.tvStatusTitle.setTextColor(Color.parseColor("#EF4444"));
            binding.tvStatusDesc.setText("Reason: " + note + "\nPlease resubmit valid, high-resolution document photos.");
            binding.btnSubmitKyc.setText("Resubmit Verification");
        } else {
            binding.tvStatusIcon.setText("🛡");
            binding.tvStatusTitle.setText("Submit Your KYC");
            binding.tvStatusTitle.setTextColor(Color.parseColor("#1D2129"));
            binding.tvStatusDesc.setText("Upload your ID and selfie for account verification.");
        }
    }

    private static JsonObject firstJsonObject(JsonObject parent, String... keys) {
        if (parent == null || keys == null) {
            return null;
        }
        for (String key : keys) {
            JsonObject object = optJsonObject(parent, key);
            if (object != null) {
                return object;
            }
        }
        return null;
    }

    private static JsonObject optJsonObject(JsonObject parent, String key) {
        if (parent == null || key == null || !parent.has(key)) {
            return null;
        }
        JsonElement element = parent.get(key);
        if (element == null || element.isJsonNull() || !element.isJsonObject()) {
            return null;
        }
        return element.getAsJsonObject();
    }

    private static String optString(JsonObject object, String key, String fallback) {
        if (object == null || key == null || !object.has(key)) {
            return fallback;
        }
        JsonElement element = object.get(key);
        if (element == null || element.isJsonNull()) {
            return fallback;
        }
        try {
            if (element.isJsonPrimitive()) {
                return element.getAsString();
            }
        } catch (Exception ignored) {
            return fallback;
        }
        return fallback;
    }

    private static boolean isJsonTrue(JsonObject object, String key) {
        if (object == null || key == null || !object.has(key)) {
            return false;
        }
        JsonElement element = object.get(key);
        if (element == null || element.isJsonNull() || !element.isJsonPrimitive()) {
            return false;
        }
        try {
            if (element.getAsJsonPrimitive().isBoolean()) {
                return element.getAsBoolean();
            }
            String value = element.getAsString();
            return "true".equalsIgnoreCase(value) || "1".equals(value);
        } catch (Exception ignored) {
            return false;
        }
    }

    private void submitKyc() {
        String fullName = binding.etFullName.getText().toString().trim();
        String nationality = binding.etNationality.getText().toString().trim();
        String dob = binding.etDob.getText().toString().trim();
        String idNumber = binding.etIdNumber.getText().toString().trim();
        String phone = binding.etPhone.getText().toString().trim();

        if (fullName.isEmpty() || idNumber.isEmpty()) {
            Toast.makeText(this, "Please enter your full legal name and ID number", Toast.LENGTH_SHORT).show();
            return;
        }

        if (sessionManager == null || sessionManager.getUser() == null) {
            Toast.makeText(this, "Please log in first", Toast.LENGTH_SHORT).show();
            return;
        }

        binding.progressBar.setVisibility(View.VISIBLE);
        binding.btnSubmitKyc.setEnabled(false);
        binding.btnSubmitKyc.setText("Uploading Documents...");

        Map<String, RequestBody> partMap = new HashMap<>();
        partMap.put("userId", toRb(sessionManager.getUser().getId()));
        partMap.put("fullName", toRb(fullName));
        partMap.put("nationality", toRb(nationality.isEmpty() ? "Bangladesh" : nationality));
        partMap.put("dob", toRb(dob));
        partMap.put("idType", toRb(binding.spIdType.getSelectedItem() != null ? binding.spIdType.getSelectedItem().toString() : "NID"));
        partMap.put("idNumber", toRb(idNumber));
        partMap.put("phone", toRb(phone));

        MultipartBody.Part frontPart = uriToMultipart(frontUri, "idFrontImage");
        MultipartBody.Part backPart = uriToMultipart(backUri, "idBackImage");
        MultipartBody.Part selfiePart = uriToMultipart(selfieUri, "selfieImage");

        RetrofitBuilder.create().submitKyc(partMap, frontPart, backPart, selfiePart).enqueue(new Callback<JsonObject>() {
            @Override
            public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                if (isFinishing() || isDestroyed()) {
                    return;
                }
                binding.progressBar.setVisibility(View.GONE);
                try {
                    JsonObject body = response.body();
                    boolean ok = response.isSuccessful() && isJsonTrue(body, "status");
                    if (ok) {
                        Toast.makeText(KycSubmitActivity.this, "✅ KYC Submitted Successfully! Under review.", Toast.LENGTH_LONG).show();
                        loadKycStatus();
                    } else {
                        String msg = optString(body, "message", "Submission failed");
                        Toast.makeText(KycSubmitActivity.this, msg, Toast.LENGTH_LONG).show();
                        binding.btnSubmitKyc.setEnabled(true);
                        binding.btnSubmitKyc.setText("Submit Verification");
                    }
                } catch (Exception e) {
                    Log.e("KycSubmitActivity", "Failed to parse KYC submit response", e);
                    binding.btnSubmitKyc.setEnabled(true);
                    binding.btnSubmitKyc.setText("Submit Verification");
                    Toast.makeText(KycSubmitActivity.this, "Submission failed", Toast.LENGTH_LONG).show();
                }
            }

            @Override
            public void onFailure(Call<JsonObject> call, Throwable t) {
                if (isFinishing() || isDestroyed()) {
                    return;
                }
                binding.progressBar.setVisibility(View.GONE);
                binding.btnSubmitKyc.setEnabled(true);
                binding.btnSubmitKyc.setText("Submit Verification");
                Toast.makeText(
                        KycSubmitActivity.this,
                        t.getMessage() != null ? t.getMessage() : "Submission failed",
                        Toast.LENGTH_LONG
                ).show();
            }
        });
    }

    private static RequestBody toRb(String value) {
        return RequestBody.create(MediaType.parse("text/plain"), value != null ? value : "");
    }

    private MultipartBody.Part uriToMultipart(Uri uri, String paramName) {
        if (uri == null) return null;
        try {
            InputStream is = getContentResolver().openInputStream(uri);
            if (is == null) return null;
            File tempFile = new File(getCacheDir(), paramName + "_" + System.currentTimeMillis() + ".jpg");
            FileOutputStream fos = new FileOutputStream(tempFile);
            byte[] buf = new byte[4096];
            int len;
            while ((len = is.read(buf)) > 0) {
                fos.write(buf, 0, len);
            }
            fos.close();
            is.close();

            RequestBody reqFile = RequestBody.create(MediaType.parse("image/*"), tempFile);
            return MultipartBody.Part.createFormData(paramName, tempFile.getName(), reqFile);
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    public void onClickBack(View view) {
        finish();
    }
}
