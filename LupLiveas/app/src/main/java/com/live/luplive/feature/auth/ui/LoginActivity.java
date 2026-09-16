package com.live.luplive.feature.auth.ui;

import static com.live.luplive.GoogleLoginManager.RC_SIGN_IN;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Log;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.GoogleLoginManager;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.activity.EditProfileActivity;
import com.live.luplive.activity.MainActivity;
import com.live.luplive.databinding.ActivityLoginBinding;
import com.live.luplive.dialog.CustomDialogClass;
import com.live.luplive.live.model.LiveStreamRoot;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.google.android.gms.auth.api.signin.GoogleSignIn;
import com.google.android.gms.auth.api.signin.GoogleSignInAccount;
import com.google.android.gms.tasks.Task;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.gson.Gson;
import com.google.gson.JsonObject;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class LoginActivity extends BaseActivity {

    ActivityLoginBinding binding;
    private static final String TAG = "LoginActivity";
    private CustomDialogClass customDialogClass;
    private String androidId, fcmToken = "";
    private boolean isActivityDestroyed = false;
    private GoogleLoginManager googleLoginManager;

    // === NEW: simple counter to keep loader up across multiple async steps ===
    private int pendingOps = 0;

    private static final int MIN_PASSWORD_LENGTH = 6;
    private boolean isSignupMode = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {

        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_login);
        getWindow().setStatusBarColor(Color.parseColor("#2F0A44"));

        initMain();
        initListener();
        setupVideoBackground();
    }

    private void applyAuthMode() {
        binding.etName.setVisibility(isSignupMode ? android.view.View.VISIBLE : android.view.View.GONE);
        binding.etUserId.setVisibility(isSignupMode ? android.view.View.GONE : android.view.View.VISIBLE);
        binding.btnPasswordAction.setText(isSignupMode ? R.string.auth_sign_up : R.string.auth_login);
        binding.btnAuthModeToggle.setText(
                isSignupMode ? R.string.auth_switch_to_login : R.string.auth_switch_to_signup);
    }

    private void submitPasswordAuth() {
        String password = binding.etPassword.getText().toString().trim();
        if (password.isEmpty()) {
            Toast.makeText(this, R.string.auth_enter_password, Toast.LENGTH_SHORT).show();
            return;
        }

        JsonObject json = new JsonObject();
        if (isSignupMode) {
            String name = binding.etName.getText().toString().trim();
            if (name.isEmpty()) {
                Toast.makeText(this, R.string.auth_enter_name, Toast.LENGTH_SHORT).show();
                return;
            }
            if (password.length() < MIN_PASSWORD_LENGTH) {
                Toast.makeText(this, R.string.auth_password_too_short, Toast.LENGTH_SHORT).show();
                return;
            }
            json.addProperty("name", name);
        } else {
            String userId = binding.etUserId.getText().toString().trim();
            if (userId.isEmpty()) {
                Toast.makeText(this, R.string.auth_enter_user_id, Toast.LENGTH_SHORT).show();
                return;
            }
            json.addProperty("uniqueId", userId);
        }
        json.addProperty("password", password);
        json.addProperty("country", sessionManager.getStringValue(Const.COUNTRY));
        json.addProperty("ip", sessionManager.getStringValue(Const.IPADDRESS));
        json.addProperty("identity", androidId);

        beginBlockingLoading();
        resetPending();
        sendPasswordAuth(json);
    }

    private void sendPasswordAuth(JsonObject json) {
        pendingOps++;
        json.addProperty("fcmToken", fcmToken != null ? fcmToken : "");
        final boolean wasSignup = isSignupMode;
        Call<UserRoot> call = wasSignup
                ? RetrofitBuilder.create().passwordSignup(json)
                : RetrofitBuilder.create().passwordLogin(json);
        call.enqueue(new Callback<UserRoot>() {
            @Override
            public void onResponse(Call<UserRoot> call, Response<UserRoot> response) {
                if (response.isSuccessful() && response.body() != null
                        && response.body().isStatus() && response.body().getUser() != null) {
                    sessionManager.saveUser(response.body().getUser());
                    if (wasSignup) {
                        Toast.makeText(LoginActivity.this,
                                getString(R.string.auth_your_user_id_is, String.valueOf(response.body().getUser().getUniqueId())),
                                Toast.LENGTH_LONG).show();
                    }
                    proceedToNextStepWithBlockingLoader();
                } else {
                    String message = response.body() != null && response.body().getMessage() != null
                            ? response.body().getMessage()
                            : getString(R.string.something_went_wrong_text);
                    Toast.makeText(LoginActivity.this, message, Toast.LENGTH_SHORT).show();
                }
                endOneOpAndMaybeDismiss();
            }

            @Override
            public void onFailure(Call<UserRoot> call, Throwable t) {
                Log.e(TAG, "Password auth failed: " + t.getLocalizedMessage(), t);
                Toast.makeText(LoginActivity.this, getString(R.string.unexpected_error_occurred_please_try_again), Toast.LENGTH_SHORT).show();
                endOneOpAndMaybeDismiss();
            }
        });
    }

    private void initListener() {
        applyAuthMode();
        binding.btnAuthModeToggle.setOnClickListener(v -> {
            isSignupMode = !isSignupMode;
            applyAuthMode();
        });
        binding.btnPasswordAction.setOnClickListener(v -> submitPasswordAuth());

        binding.btnQuickLogin.setOnClickListener(view -> {
            beginBlockingLoading(); // show loader once at the start
            resetPending();
            JsonObject jsonObject = new JsonObject();
            jsonObject.addProperty("name", "");
            jsonObject.addProperty("gender", "");
            jsonObject.addProperty("image", "");
            jsonObject.addProperty("email", androidId);
            jsonObject.addProperty("loginType", 2);

            sendData(jsonObject);
        });

        binding.btnGoogleLogin.setOnClickListener(v -> {
            beginBlockingLoading();
            resetPending();
            googleLoginManager.onLogin();
        });
    }

    @SuppressLint("HardwareIds")
    private void initMain() {
        androidId = Settings.Secure.getString(getContentResolver(), Settings.Secure.ANDROID_ID);
        customDialogClass = new CustomDialogClass(this, R.style.customStyle);
        customDialogClass.setCancelable(false);
        initFCMToken();
        initGoogleLogin();
    }

    private void initFCMToken() {
        FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task -> {
            if (task.isSuccessful()) {
                fcmToken = task.getResult();
            } else {
                Log.w(TAG, "FCM token fetch failed", task.getException());
            }
        });
    }

    private void initGoogleLogin() {

        googleLoginManager = new GoogleLoginManager(this, new GoogleLoginManager.OnGoogleLoginListener() {
            @Override
            public void onLoginSuccess(GoogleLoginManager.GoogleUser googleUser) {
                JsonObject json = new JsonObject();
                json.addProperty("name", safe(googleUser.getName()));
                if (googleUser.getImage() != null && !googleUser.getImage().isEmpty()) {
                    json.addProperty("image", googleUser.getImage());
                }
                json.addProperty("email", safe(googleUser.getEmail(), androidId));
                json.addProperty("loginType", 0);
                // loader already shown before onLogin(); proceed directly
                sendData(json);
            }

            @Override
            public void onFailure(String error) {
                Log.e(TAG, "Google login failed: " + error);
                Toast.makeText(LoginActivity.this, getString(R.string.unexpected_error_occurred_please_try_again), Toast.LENGTH_SHORT).show();
                dismissDialog();
            }
        });

    }

    private void sendData(JsonObject jsonObject) {
        // track this network call
        pendingOps++;

        jsonObject.addProperty("age", 18);
        jsonObject.addProperty("country", sessionManager.getStringValue(Const.COUNTRY));
        jsonObject.addProperty("ip", sessionManager.getStringValue(Const.IPADDRESS));
        jsonObject.addProperty("identity", androidId);
        jsonObject.addProperty("fcmToken", fcmToken != null ? fcmToken : "");

        RetrofitBuilder.create().createUser(jsonObject).enqueue(new Callback<UserRoot>() {
            @Override
            public void onResponse(Call<UserRoot> call, Response<UserRoot> response) {
                try {
                    if (response.isSuccessful() && response.body() != null) {
                        UserRoot userRoot = response.body();

                        if (userRoot.isStatus() && userRoot.getUser() != null) {
                            sessionManager.saveUser(userRoot.getUser());
                            // proceed but keep loader until live-status check finishes / we navigate
                            proceedToNextStepWithBlockingLoader();
                        } else {
                            Log.w(TAG, "API responded with failure status or missing user object.");
                            Toast.makeText(LoginActivity.this,
                                    userRoot.getMessage() != null ? userRoot.getMessage() : getString(R.string.something_went_wrong_text),
                                    Toast.LENGTH_SHORT).show();
                        }
                    } else {
                        Log.e(TAG, "Response error: Code=" + response.code() + ", Message=" + response.message());
                        Toast.makeText(LoginActivity.this, getString(R.string.unexpected_error_occurred_please_try_again), Toast.LENGTH_SHORT).show();
                    }
                } finally {
                    endOneOpAndMaybeDismiss();
                }
            }

            @Override
            public void onFailure(Call<UserRoot> call, Throwable t) {
                Log.e(TAG, "API call failed: " + t.getLocalizedMessage(), t);
                Toast.makeText(LoginActivity.this, "Network error: " + t.getLocalizedMessage(), Toast.LENGTH_SHORT).show();
                endOneOpAndMaybeDismiss();
            }
        });
    }

    // === NEW: perform profile gate, then live status check, then navigate; loader stays up ===
    private void proceedToNextStepWithBlockingLoader() {
        UserRoot.User user = sessionManager.getUser();
        if (user == null || isEmpty(user.getUsername()) || isEmpty(user.getGender())) {
            startActivity(new Intent(this, EditProfileActivity.class));
            return;
        }

        sessionManager.saveBooleanValue(Const.IS_LOGIN, true);

        // check live status (keep loader up)
        pendingOps++;
        RetrofitBuilder.create().checkUserLiveOrNot(sessionManager.getUser().getId())
                .enqueue(new Callback<LiveStreamRoot>() {
                    @Override
                    public void onResponse(Call<LiveStreamRoot> call, Response<LiveStreamRoot> response) {
                        try {
                            if (response.isSuccessful() && response.body() != null) {
                                LiveStreamRoot liveStreamRoot = response.body();
                                if (liveStreamRoot.isStatus()) {
                                    sessionManager.setIsAudioRoomBackground(true);
                                    sessionManager.saveLiveUserForBackground(new Gson().fromJson(
                                            new Gson().toJson(liveStreamRoot.getLiveUser()),
                                            PkAudioLiveUserRoot.UsersItem.class
                                    ));
                                } else {
                                    sessionManager.setIsAudioRoomBackground(false);
                                }
                            }
                        } finally {
                            // close loader and then navigate
                            endOneOpAndMaybeDismiss();
                            startActivity(new Intent(LoginActivity.this, MainActivity.class));
                            finish();
                        }
                    }

                    @Override
                    public void onFailure(Call<LiveStreamRoot> call, Throwable t) {
                        Log.e(TAG, "Error checking live status", t);

                        // close loader and then navigate
                        endOneOpAndMaybeDismiss();
                        startActivity(new Intent(LoginActivity.this, MainActivity.class));
                        finish();
                    }
                });
    }


    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == RC_SIGN_IN && resultCode == Activity.RESULT_OK && data != null) {
            Task<GoogleSignInAccount> task = GoogleSignIn.getSignedInAccountFromIntent(data);
            googleLoginManager.handleSignInResult(task);
        } else {
            Log.w(TAG, "Google sign-in canceled or failed");
            dismissDialog();
        }
    }

    private boolean isEmpty(String str) {
        return str == null || str.trim().isEmpty();
    }

    private String safe(String value) {
        return value != null ? value : "";
    }

    private String safe(String value, String fallback) {
        return value != null && !value.trim().isEmpty() ? value : fallback;
    }

    private void setupVideoBackground() {
        try {
            android.net.Uri uri = android.net.Uri.parse("android.resource://" + getPackageName() + "/" + R.raw.loginscreen);
            binding.videoBackground.setVideoURI(uri);

            binding.videoBackground.setOnPreparedListener(mediaPlayer -> {
                mediaPlayer.setLooping(false);
                mediaPlayer.setVolume(0f, 0f); // Mute audio

                // Adjust VideoView scale to achieve center crop
                int videoWidth = mediaPlayer.getVideoWidth();
                int videoHeight = mediaPlayer.getVideoHeight();
                float videoProportion = (float) videoWidth / (float) videoHeight;

                int screenWidth = getResources().getDisplayMetrics().widthPixels;
                int screenHeight = getResources().getDisplayMetrics().heightPixels;
                float screenProportion = (float) screenWidth / (float) screenHeight;

                android.view.ViewGroup.LayoutParams lp = binding.videoBackground.getLayoutParams();
                if (videoProportion > screenProportion) {
                    lp.width = (int) ((float) screenHeight * videoProportion);
                    lp.height = screenHeight;
                } else {
                    lp.width = screenWidth;
                    lp.height = (int) ((float) screenWidth / videoProportion);
                }
                binding.videoBackground.setLayoutParams(lp);
            });

            binding.videoBackground.start();
        } catch (Exception e) {
            Log.e(TAG, "Error setting up video background", e);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (binding != null && binding.videoBackground != null) {
            binding.videoBackground.start();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (binding != null && binding.videoBackground != null) {
            binding.videoBackground.pause();
        }
//        dismissDialog();
    }

    @Override
    protected void onDestroy() {
        isActivityDestroyed = true;
        super.onDestroy();
    }

    private void dismissDialog() {
        if (!isActivityDestroyed && customDialogClass != null && customDialogClass.isShowing()) {
            customDialogClass.dismiss();
        }
        setButtonsEnabled(true);
    }

    // === NEW: show loader safely and disable taps to prevent double-requests ===
    private void beginBlockingLoading() {
        if (!isActivityDestroyed && customDialogClass != null && !customDialogClass.isShowing()) {
            customDialogClass.show();
        }
        setButtonsEnabled(false);
    }

    // === NEW: track async ops and close loader only when everything finished ===
    private void endOneOpAndMaybeDismiss() {
        pendingOps = Math.max(0, pendingOps - 1);
        if (pendingOps == 0) {
            dismissDialog();
        }
    }

    private void resetPending() {
        pendingOps = 0;
        setButtonsEnabled(false);
    }

    private void setButtonsEnabled(boolean enabled) {
        if (binding == null) return;
        binding.btnQuickLogin.setEnabled(enabled);
        binding.btnGoogleLogin.setEnabled(enabled);
        if (binding.btnPasswordAction != null) {
            binding.btnPasswordAction.setEnabled(enabled);
        }
        if (binding.btnAuthModeToggle != null) {
            binding.btnAuthModeToggle.setEnabled(enabled);
        }
        float alpha = enabled ? 1f : 0.6f;
        binding.btnQuickLogin.setAlpha(alpha);
        binding.btnGoogleLogin.setAlpha(alpha);
        if (binding.btnPasswordAction != null) {
            binding.btnPasswordAction.setAlpha(alpha);
        }
        if (binding.btnAuthModeToggle != null) {
            binding.btnAuthModeToggle.setAlpha(alpha);
        }
    }
}
