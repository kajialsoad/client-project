package com.live.luplive.activity;

import android.app.Dialog;
import android.content.Intent;
import android.content.res.ColorStateList;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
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
import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.live.luplive.R;
import com.live.luplive.databinding.ActivityEditProfileBinding;
import com.live.luplive.modelclass.CountryResponse;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class EditProfileActivity extends BaseActivity {

    private static final String TAG = "EditProfileActivity";
    ActivityEditProfileBinding binding;
    private static final int GALLERY_CODE_PROFILE = 1001;
    private static final int GALLERY_CODE_COVER = 1002;
    private UserRoot.User user;
    private String gender = Const.MALE;
    private String picturePath = "";
    private String coverPhotoPath = "";
    String name;
    private String selectedCountry = "";
    private List<CountryResponse.CountryItem> countryList = new ArrayList<>();

    private ActivityResultLauncher<PickVisualMediaRequest> pickProfileImageLauncher;
    private ActivityResultLauncher<PickVisualMediaRequest> pickCoverImageLauncher;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_edit_profile);
        getWindow().setStatusBarColor(Color.parseColor("#360D46"));

        user = sessionManager.getUser();
        if (user == null) {
            Toast.makeText(this, getString(R.string.user_data_not_found_please_login_again), Toast.LENGTH_SHORT).show();
            finishAffinity();
            return;
        }

        setupUI();
        setupListeners();

    }

    private void setupUI() {
        binding.pd1.setVisibility(View.GONE);

        Glide.with(this)
                .load(user.getImage())
                .placeholder(R.drawable.girl)
                .centerCrop()
                .into(binding.imgUser);


        binding.etName.setText(capitalize(safe(user.getName())));
        binding.etBio.setText(capitalize(safe(user.getBio())));

        binding.etUserName.setText(safe(user.getUniqueId()));
        binding.etAge.setValue(user.getAge());

        selectedCountry = user.getCountry() != null ? user.getCountry() : "";
        if (!selectedCountry.isEmpty()) {
            binding.tvLocation.setText(selectedCountry);
        }
        fetchCountries();

        binding.etName.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {

            }

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                name = s.toString();
            }

            @Override
            public void afterTextChanged(Editable s) {

            }
        });

        if (Const.FEMALE.equalsIgnoreCase(user.getGender())) {
            selectFemale();
        } else {
            selectMale();
        }

        if (isRTL(this)) {
            binding.ivBack.setScaleX(-1);
        }

        pickProfileImageLauncher = registerForActivityResult(
                new ActivityResultContracts.PickVisualMedia(),
                uri -> {
                    if (uri != null) {
                        picturePath = copyUriToInternalStorage(uri, ".jpg");
                        Glide.with(this).load(uri).into(binding.imgUser);
                    }
                }
        );

        pickCoverImageLauncher = registerForActivityResult(
                new ActivityResultContracts.PickVisualMedia(),
                uri -> {
                    if (uri != null) {
                        coverPhotoPath = copyUriToInternalStorage(uri, ".jpg");
                    }
                }
        );

    }

    private void setupListeners() {
        binding.lytMale.setOnClickListener(v -> selectMale());
        binding.lytFemale.setOnClickListener(v -> selectFemale());

        binding.imgUser.setOnClickListener(v -> choosePhoto(GALLERY_CODE_PROFILE));
        binding.btnPencil.setOnClickListener(v -> choosePhoto(GALLERY_CODE_PROFILE));

        binding.ivBack.setOnClickListener(v -> onBackPressed());

        binding.tvSubmit.setOnClickListener(v -> validateAndSubmit());
        binding.lytLocation.setOnClickListener(v -> showCountryPickerDialog());
        binding.tvLocation.setOnClickListener(v -> showCountryPickerDialog());
    }

    private void validateAndSubmit() {
        String name = binding.etName.getText().toString().trim();
        String username = binding.etUserName.getText().toString().trim();
        String bio = binding.etBio.getText().toString().trim();
        int age = binding.etAge.getValue();

        if (name.isEmpty()) {
            Toast.makeText(this, R.string.enter_your_name, Toast.LENGTH_SHORT).show();
            return;
        }

        if (username.isEmpty()) {
            Toast.makeText(this, R.string.enter_username_first, Toast.LENGTH_SHORT).show();
            return;
        }

        if (gender.isEmpty()) {
            Toast.makeText(this, R.string.select_your_gender, Toast.LENGTH_SHORT).show();
            return;
        }

        if (age < 18 || age > 105) {
            Toast.makeText(this, R.string.minimum_age_must_be_18_years, Toast.LENGTH_SHORT).show();
            return;
        }

        updateProfile(name, username, bio, age);
    }

    private void updateProfile(String name, String username, String bio, int age) {
        if (customDialogClass != null && !customDialogClass.isShowing()) {
            customDialogClass.show();
        }

        HashMap<String, RequestBody> map = new HashMap<>();
        map.put("name", RequestBody.create(MediaType.parse("text/plain"), name));
        map.put("username", RequestBody.create(MediaType.parse("text/plain"), username));
        map.put("bio", RequestBody.create(MediaType.parse("text/plain"), bio));
        map.put("userId", RequestBody.create(MediaType.parse("text/plain"), sessionManager.getUser().getId()));
        map.put("gender", RequestBody.create(MediaType.parse("text/plain"), gender));
        map.put("age", RequestBody.create(MediaType.parse("text/plain"), String.valueOf(age)));
        map.put("country", RequestBody.create(MediaType.parse("text/plain"), selectedCountry));

        MultipartBody.Part profileImage = prepareFilePart("image", picturePath);
        MultipartBody.Part coverImage = prepareFilePart("coverImage", coverPhotoPath);

        Log.d(TAG, "POST Data:");
        Log.d(TAG, "Name: " + name);
        Log.d(TAG, "Username: " + username);
        Log.d(TAG, "Bio: " + bio);
        Log.d(TAG, "UserID: " + sessionManager.getUser().getId());
        Log.d(TAG, "Gender: " + gender);
        Log.d(TAG, "Age: " + age);
        Log.d(TAG, "Country: " + selectedCountry);

        RetrofitBuilder.create().updateUser(map, profileImage, coverImage).enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<UserRoot> call, Response<UserRoot> response) {
                if (customDialogClass != null) customDialogClass.dismiss();

                if (response.isSuccessful() && response.body() != null) {
                    UserRoot userRoot = response.body();
                    if (userRoot.isStatus()) {
                        sessionManager.saveUser(userRoot.getUser());
                        sessionManager.saveBooleanValue(Const.IS_LOGIN, true);
                        startActivity(new Intent(EditProfileActivity.this, MainActivity.class));
                        finishAffinity();
//                        Toast.makeText(EditProfileActivity.this, userRoot.getMessage(), Toast.LENGTH_SHORT).show();
                    } else {
                        Log.w(TAG, getString(R.string.update_failed_) + userRoot.getMessage());
                        Toast.makeText(EditProfileActivity.this,
                                getString(R.string.update_failed_) + (userRoot.getMessage() != null ? userRoot.getMessage() : "Unknown error"),
                                Toast.LENGTH_SHORT).show();

                    }
                } else {
                    Log.e(TAG, "Update failed: HTTP " + response.code() + " - " + response.message());
                    try {
                        if (response.errorBody() != null) {
                            Log.e(TAG, "Error body: " + response.errorBody().string());
                        }
                    } catch (IOException e) {
                        e.printStackTrace();
                    }
                    Toast.makeText(EditProfileActivity.this, getString(R.string.update_failed_) + response.message(), Toast.LENGTH_SHORT).show();

                }
            }


            @Override
            public void onFailure(Call<UserRoot> call, Throwable t) {
                if (customDialogClass != null) customDialogClass.dismiss();
                Log.e(TAG, "Update API failed: " + t.getLocalizedMessage(), t);
                Toast.makeText(EditProfileActivity.this, getString(R.string.something_went_wrong_text), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private MultipartBody.Part prepareFilePart(String partName, String filePath) {
        if (filePath == null || filePath.isEmpty()) return null;

        File file = new File(filePath);
        RequestBody requestFile = RequestBody.create(MediaType.parse("multipart/form-data"), file);
        return MultipartBody.Part.createFormData(partName, file.getName(), requestFile);
    }

    private void choosePhoto(int code) {
        PickVisualMediaRequest request = new PickVisualMediaRequest.Builder()
                .setMediaType(ActivityResultContracts.PickVisualMedia.ImageOnly.INSTANCE)
                .build();

        if (code == GALLERY_CODE_PROFILE) {
            pickProfileImageLauncher.launch(request);
        } else if (code == GALLERY_CODE_COVER) {
            pickCoverImageLauncher.launch(request);
        }
    }

    @Override
    public void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (resultCode != RESULT_OK || data == null || data.getData() == null) return;

        Uri selectedImage = data.getData();
        String realPath = getRealPathFromURI(selectedImage);

        if (realPath != null) {
            if (requestCode == GALLERY_CODE_PROFILE) {
                picturePath = realPath;
                Glide.with(this).load(selectedImage).into(binding.imgUser);
            } else if (requestCode == GALLERY_CODE_COVER) {
                coverPhotoPath = realPath;
            }
        }
    }

    private void selectMale() {
        gender = Const.MALE;

        binding.tvMale.setTextColor(ContextCompat.getColor(this, R.color.white));
        binding.tvFemale.setTextColor(ContextCompat.getColor(this, R.color.white_60));
        binding.rbMale.setButtonTintList(ColorStateList.valueOf(ContextCompat.getColor(this, R.color.radio_selected)));
        binding.rbFemale.setButtonTintList(ColorStateList.valueOf(ContextCompat.getColor(this, R.color.white_60)));

        binding.rbMale.setChecked(true);
        binding.rbFemale.setChecked(false);
    }

    private void selectFemale() {
        gender = Const.FEMALE;

        binding.tvFemale.setTextColor(ContextCompat.getColor(this, R.color.white));
        binding.tvMale.setTextColor(ContextCompat.getColor(this, R.color.white_60));
        binding.rbMale.setButtonTintList(ColorStateList.valueOf(ContextCompat.getColor(this, R.color.white_60)));
        binding.rbFemale.setButtonTintList(ColorStateList.valueOf(ContextCompat.getColor(this, R.color.radio_selected)));
        binding.rbFemale.setChecked(true);
        binding.rbMale.setChecked(false);
    }

    private String safe(String value) {
        return value != null ? value : "";
    }

    private String capitalize(String str) {
        if (str == null || str.isEmpty()) return "";
        return Character.toUpperCase(str.charAt(0)) + str.substring(1);
    }

    @Override
    public void onBackPressed() {
        super.onBackPressed();
        finish();
    }

    private String copyUriToInternalStorage(Uri uri, String extension) {
        try {
            File outFile = new File(getCacheDir(), "image_" + System.currentTimeMillis() + extension);
            try (InputStream in = getContentResolver().openInputStream(uri);
                 OutputStream out = new FileOutputStream(outFile)) {
                byte[] buffer = new byte[4096];
                int bytesRead;
                while ((bytesRead = in.read(buffer)) != -1) {
                    out.write(buffer, 0, bytesRead);
                }
            }
            return outFile.getAbsolutePath();
        } catch (Exception e) {
            Log.e(TAG, "File copy failed", e);
            return null;
        }
    }

    private void fetchCountries() {
        RetrofitBuilder.create().getCountries().enqueue(new Callback<CountryResponse>() {
            @Override
            public void onResponse(Call<CountryResponse> call, Response<CountryResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    List<CountryResponse.CountryItem> countries = response.body().getCountries();
                    countryList = countries != null ? countries : new ArrayList<>();
                    Log.d(TAG, "Fetched " + countryList.size() + " countries successfully");
                } else {
                    Log.w(TAG, "Failed to fetch countries: " + (response.body() != null ?
                            response.body().getMessage() : "empty body"));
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
            if (item != null && item.getName() != null) {
                countryNames.add(item.getName());
            }
        }

        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, R.layout.item_country, R.id.tvCountryName,
                countryNames);
        listView.setAdapter(adapter);

        etSearch.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {
            }

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                adapter.getFilter().filter(s);
            }

            @Override
            public void afterTextChanged(Editable s) {
            }
        });

        listView.setOnItemClickListener((parent, view, position, id) -> {
            String pickedName = adapter.getItem(position);
            selectedCountry = pickedName != null ? pickedName : "";
            binding.tvLocation.setText(selectedCountry);
            dialog.dismiss();
        });

        dialog.show();
    }

}