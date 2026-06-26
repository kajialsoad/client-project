package com.live.luplive.activity;

import android.app.Dialog;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.Log;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.EditText;
import android.widget.ListView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.PickVisualMediaRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.resource.bitmap.CenterCrop;
import com.bumptech.glide.load.resource.bitmap.RoundedCorners;
import com.bumptech.glide.request.RequestOptions;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.ActivityHostRequestBinding;
import com.live.luplive.modelclass.CountryResponse;
import com.live.luplive.modelclass.RestResponse;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.io.File;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Objects;

import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class HostRequestActivity extends BaseActivity {

    public static final String TAG = "HostRequestActivity";
    private ActivityHostRequestBinding binding;
    private SessionManager sessionManager;
    private static final int REQUEST_FRONT_IMAGE = 100;
    private String frontImagePath = "";
    private String selectedCountry = "";
    private List<CountryResponse.CountryItem> countryList = new ArrayList<>();

    private final ActivityResultLauncher<PickVisualMediaRequest> imagePickerLauncher =
            registerForActivityResult(new PickVisualMedia(), uri -> {
                if (uri != null) {
                    String imagePath = getRealPathFromURI(uri);
                    RequestOptions requestOptions = new RequestOptions()
                            .transforms(new CenterCrop(), new RoundedCorners(25));

                    frontImagePath = imagePath;
                    binding.ivSelectedImage.setVisibility(View.VISIBLE);
                    binding.layUploadFront.setVisibility(View.GONE);
                    Glide.with(this).load(frontImagePath).apply(requestOptions).into(binding.ivSelectedImage);
                }
            });

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_host_request);
        getWindow().setStatusBarColor(Color.parseColor("#360D46"));
        sessionManager = new SessionManager(this);

        setupInitialViews();
        setupClickListeners();
    }

    private void setupInitialViews() {
        if (sessionManager.getUser() != null) {
            binding.etName.setText(Objects.requireNonNullElse(sessionManager.getUser().getName(), ""));
            binding.etUserId.setText(Objects.requireNonNullElse(sessionManager.getUser().getUniqueId(), ""));
            selectedCountry = sessionManager.getUser().getCountry() != null ? sessionManager.getUser().getCountry() : "";
            binding.etCountry.setText(selectedCountry);
        }
        fetchCountries();

        String agencyCode = getIntent() != null ? getIntent().getStringExtra(Const.DATA) : "";
        binding.etAgencyCode.setText(Objects.requireNonNullElse(agencyCode, ""));
    }

    private void setupClickListeners() {
        binding.ivBack.setOnClickListener(v -> onBackPressed());

        binding.layFrontPhoto.setOnClickListener(v -> launchImagePicker());

        binding.etCountry.setOnClickListener(v -> showCountryPickerDialog());

        binding.txtNext.setOnClickListener(v -> validateAndSubmitForm());
    }

    private void fetchCountries() {
        RetrofitBuilder.create().getCountries().enqueue(new Callback<CountryResponse>() {
            @Override
            public void onResponse(Call<CountryResponse> call, Response<CountryResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    countryList = response.body().getCountries();
                    Log.d(TAG, "Fetched " + countryList.size() + " countries successfully");
                } else {
                    Log.w(TAG, "Failed to fetch countries: " + (response.body() != null ? response.body().getMessage() : "empty body"));
                }
            }

            @Override
            public void onFailure(Call<CountryResponse> call, Throwable t) {
                Log.e(TAG, "Failed to fetch countries api", t);
            }
        });
    }

    private void showCountryPickerDialog() {
        if (countryList == null || countryList.isEmpty()) {
            Toast.makeText(this, "Loading countries list, please wait...", Toast.LENGTH_SHORT).show();
            fetchCountries();
            return;
        }

        Dialog dialog = new Dialog(this);
        dialog.setContentView(R.layout.dialog_country_picker);
        if (dialog.getWindow() != null) {
            dialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        EditText etSearch = dialog.findViewById(R.id.etSearch);
        ListView listView = dialog.findViewById(R.id.listView);

        List<String> countryNames = new ArrayList<>();
        for (CountryResponse.CountryItem item : countryList) {
            countryNames.add(item.getName());
        }

        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, R.layout.item_country, R.id.tvCountryName, countryNames);
        listView.setAdapter(adapter);

        etSearch.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                adapter.getFilter().filter(s);
            }

            @Override
            public void afterTextChanged(Editable s) {}
        });

        listView.setOnItemClickListener((parent, view, position, id) -> {
            String pickedName = adapter.getItem(position);
            selectedCountry = pickedName;
            binding.etCountry.setText(selectedCountry);
            dialog.dismiss();
        });

        dialog.show();
    }

    private void launchImagePicker() {
        imagePickerLauncher.launch(new PickVisualMediaRequest.Builder()
                .setMediaType(ActivityResultContracts.PickVisualMedia.ImageOnly.INSTANCE)
                .build());
    }

    private void validateAndSubmitForm() {
        String name = binding.etName.getText().toString().trim();
        String userId = binding.etUserId.getText().toString().trim();
        String country = binding.etCountry.getText().toString().trim();
        String agency = binding.etAgencyCode.getText().toString().trim();
        String mobileNumber = binding.etMobileNumber.getText().toString().trim();

        if (name.isEmpty()) {
            showToast(R.string.enter_name);
        } else if (userId.isEmpty()) {
            Toast.makeText(this, "User ID is required", Toast.LENGTH_SHORT).show();
        } else if (country.isEmpty()) {
            Toast.makeText(this, "Country is required", Toast.LENGTH_SHORT).show();
        } else if (mobileNumber.isEmpty()) {
            showToast(R.string.enter_mobile_number);
        } else if (frontImagePath.isEmpty()) {
            showToast(R.string.select_personal_photo);
        } else {
            submitHostRequest(name, userId, country, mobileNumber, agency);
        }
    }

    private void submitHostRequest(String name, String uniqueId, String country, String mobile, String agency) {
        customDialogClass.show();

        if (name == null || name.isEmpty() || mobile == null || mobile.isEmpty()) {
            showToast(R.string.all_fields_required);
            customDialogClass.dismiss();
            return;
        }

        File imageFile = new File(frontImagePath);
        if (!imageFile.exists()) {
            showToast(R.string.image_file_not_found);
            customDialogClass.dismiss();
            return;
        }

        RequestBody imageRequest = RequestBody.create(MediaType.parse("multipart/form-data"), imageFile);
        MultipartBody.Part imagePart = MultipartBody.Part.createFormData("profileImage", imageFile.getName(), imageRequest);

        HashMap<String, RequestBody> formFields = new HashMap<>();
        formFields.put("userId", toPlainText(sessionManager.getUser().getId()));
        formFields.put("name", toPlainText(name));
        formFields.put("uniqueId", toPlainText(uniqueId));
        formFields.put("country", toPlainText(country));
        formFields.put("mobileNumber", toPlainText(mobile));
        formFields.put("agencyCode", toPlainText(agency));

        RetrofitBuilder.create().addHostRequest(formFields, imagePart)
                .enqueue(new Callback<>() {
                    @Override
                    public void onResponse(@NonNull Call<RestResponse> call, @NonNull Response<RestResponse> response) {
                        customDialogClass.dismiss();

                        if (response.isSuccessful() && response.body() != null) {
                            RestResponse body = response.body();
                            if (body.isStatus()) {
                                showToast(R.string.host_request_send);
                                finish();
                            } else {
                                Toast.makeText(HostRequestActivity.this, body.getMessage(), Toast.LENGTH_SHORT).show();
                                Log.w(TAG, "Host request failed: " + body.getMessage());
                            }
                        } else {
                            String errorMsg = "Please try again later.";
                            try {
                                if (response.errorBody() != null) {
                                    errorMsg = response.errorBody().string();
                                }
                            } catch (Exception ignored) { }
                            Toast.makeText(HostRequestActivity.this, errorMsg, Toast.LENGTH_SHORT).show();
                            Log.e(TAG, "Failed to submit host request. HTTP " + response.code());
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<RestResponse> call, @NonNull Throwable t) {
                        customDialogClass.dismiss();
                        showToast(R.string.try_after_some_time);
                        Log.e(TAG, "Failed to submit host request: " + t.getMessage(), t);
                    }
                });
    }

    private RequestBody toPlainText(String value) {
        return RequestBody.create(MediaType.parse("text/plain"), value != null ? value : "");
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        if (resultCode != RESULT_OK || data == null || data.getData() == null) {
            return;
        }

        Uri selectedImageUri = data.getData();
        String imagePath = getRealPathFromURI(selectedImageUri);
        RequestOptions requestOptions = new RequestOptions().transforms(new CenterCrop(), new RoundedCorners(25));

        if (requestCode == REQUEST_FRONT_IMAGE) {
            frontImagePath = imagePath;
            binding.ivSelectedImage.setVisibility(View.VISIBLE);
            binding.layUploadFront.setVisibility(View.GONE);
            Glide.with(this).load(frontImagePath).apply(requestOptions).into(binding.ivSelectedImage);
        }
    }

    private void showToast(int resId) {
        Toast.makeText(this, resId, Toast.LENGTH_SHORT).show();
    }

    @Nullable
    public String getRealPathFromURI(Uri uri) {
        try {
            String[] projection = {MediaStore.Images.Media.DATA};
            try (var cursor = getContentResolver().query(uri, projection, null, null, null)) {
                if (cursor != null && cursor.moveToFirst()) {
                    int columnIndex = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATA);
                    return cursor.getString(columnIndex);
                }
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return "";
    }
}
