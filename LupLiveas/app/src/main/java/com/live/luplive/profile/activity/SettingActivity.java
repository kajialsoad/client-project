package com.live.luplive.profile.activity;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.widget.CompoundButton;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.Nullable;
import androidx.core.app.NotificationManagerCompat;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.activity.ComplainListActivity;
import com.live.luplive.activity.CreateComplainActivity;
import com.live.luplive.activity.SplashActivity;
import com.live.luplive.databinding.ActivitySettingBinding;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.retrofit.Const;
import com.live.luplive.socket.MySocketManager;
import com.google.android.gms.auth.api.signin.GoogleSignIn;
import com.google.android.gms.auth.api.signin.GoogleSignInClient;
import com.google.android.gms.auth.api.signin.GoogleSignInOptions;

public class SettingActivity extends BaseActivity {

    private ActivitySettingBinding binding;
    private static final int REQUEST_NOTIFICATION_PERMISSION = 1001;

    private final ActivityResultLauncher<String> notificationPermissionLauncher =
            registerForActivityResult(new ActivityResultContracts.RequestPermission(), isGranted -> {
                if (isGranted) {
                    binding.switchNotification.setChecked(true);
                    sessionManager.notificationOnOff(true);
                    Toast.makeText(this, "Notification permission granted", Toast.LENGTH_SHORT).show();
                } else {
                    // Permission denied. Decide whether to show rationale or go to settings
                    binding.switchNotification.setChecked(false);
                    sessionManager.notificationOnOff(false);
//                    Toast.makeText(this,
//                            "Notification permission denied. You can enable it later in settings.",
//                            Toast.LENGTH_SHORT).show();

                    new PopupBuilder(SettingActivity.this)
                            .showPopUpWithVector(R.drawable.vector_notification,
                                    getString(R.string.notification_permission_denied),
                                    getString(R.string.you_have_to_enable_it_from_settings),
                                    getString(R.string.open_settings), this::openAppNotificationSettings);
                }
            });

    private CompoundButton.OnCheckedChangeListener notifListener;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_setting);
        getWindow().setStatusBarColor(Color.parseColor("#360D46"));
        binding.tvVersion.setText(getString(R.string.version) + BuildConfig.VERSION_CODE);

        initView();
        initListeners();

        notifListener = (buttonView, isChecked) -> {
            if (isChecked) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) {
                        sessionManager.notificationOnOff(true);
                    } else {
                        binding.switchNotification.setChecked(false);
                        notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS);
                    }
                } else {
                    if (NotificationManagerCompat.from(this).areNotificationsEnabled()) {
                        sessionManager.notificationOnOff(true);
                    } else {
                        binding.switchNotification.setChecked(false);
                        Toast.makeText(this, "You have to enable it from settings.", Toast.LENGTH_SHORT).show();
                    }
                }
            } else {
                sessionManager.notificationOnOff(false);
            }
        };

        binding.switchNotification.setOnCheckedChangeListener(notifListener);

    }

    private void initView() {

        if (sessionManager != null) {
            binding.switchNotification.setChecked(sessionManager.isNotificationOn());
        }

        binding.lytStealth.setOnClickListener(v ->
                startActivity(new Intent(this, StealthModeActivity.class))
        );

        binding.lytSupport.setOnClickListener(v ->
                startActivity(new Intent(this, CreateComplainActivity.class))
        );

        binding.lytComplains.setOnClickListener(v ->
                startActivity(new Intent(this, ComplainListActivity.class))
        );

        if (isRTL(this)) {
            binding.notification.setGravity(Gravity.END);
            binding.termsOfService.setGravity(Gravity.END);
            binding.privacyPolicy.setGravity(Gravity.END);
            binding.aboutUs.setGravity(Gravity.END);
            binding.logout.setGravity(Gravity.END);
            binding.ivBack.setScaleX(-1);
        }
    }

    private void initListeners() {
        // 🛠️ SECRET: Tap version text 5 times to open Developer Dashboard
        setupDeveloperModeGesture();
        
        binding.switchNotification.setOnCheckedChangeListener((buttonView, isChecked) -> {
            if (isChecked) {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) {
                        sessionManager.notificationOnOff(true);
                    } else {
                        // Immediately revert the UI; request permission
                        binding.switchNotification.setChecked(false);
                        notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS);
                    }
                } else {
                    // Android 12 and below: user may have blocked notifications at OS level
                    if (NotificationManagerCompat.from(this).areNotificationsEnabled()) {
                        sessionManager.notificationOnOff(true);
                    } else {
                        binding.switchNotification.setChecked(false);
                        Toast.makeText(this,
                                "Notifications are disabled. Please enable them in settings.",
                                Toast.LENGTH_SHORT).show();
                        // Offer to open notification settings (not App info)
//                        openAppNotificationSettings();
                    }
                }
            } else {
                sessionManager.notificationOnOff(false);
            }
        });


        binding.btnLogout.setOnClickListener(v -> showLogoutPopup());
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQUEST_NOTIFICATION_PERMISSION) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                Toast.makeText(this, R.string.notification_permission_granted, Toast.LENGTH_SHORT).show();
                binding.switchNotification.setChecked(true); // Now turn ON
                sessionManager.notificationOnOff(true);
            } else {
                Toast.makeText(this, getString(R.string.notification_permission_denied), Toast.LENGTH_SHORT).show();
                binding.switchNotification.setChecked(false); // Keep OFF
            }
        }
    }

    private void openAppNotificationSettings() {
        Intent intent = new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                .putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, getPackageName());
        startActivity(intent);
    }

    private void openAppSettings() {
        Intent intent = new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
        intent.setData(android.net.Uri.parse("package:" + getPackageName()));
        startActivity(intent);
    }

    /**
     * 🛠️ SECRET DEVELOPER MODE
     * Tap app version 5 times quickly to open Developer Dashboard
     * For testers to access crash logs, logcat, and system info
     */
    private int versionTapCount = 0;
    private long lastTapTime = 0;
    
    private void setupDeveloperModeGesture() {
        binding.tvVersion.setOnClickListener(v -> {
            long currentTime = System.currentTimeMillis();
            
            // Reset counter if more than 2 seconds since last tap
            if (currentTime - lastTapTime > 2000) {
                versionTapCount = 0;
            }
            
            versionTapCount++;
            lastTapTime = currentTime;
            
            // Show tap count feedback (only in debug builds)
            if (BuildConfig.DEBUG) {
                Toast.makeText(this, "Developer mode: " + versionTapCount + "/5", Toast.LENGTH_SHORT).show();
            }
            
            // Open Developer Dashboard after 5 taps
            if (versionTapCount >= 5) {
                versionTapCount = 0; // Reset
                openDeveloperDashboard();
            }
        });
    }
    
    private void openDeveloperDashboard() {
        // Only allow in debug builds
        if (!BuildConfig.DEBUG) {
            Toast.makeText(this, "Developer tools are only available in debug builds", Toast.LENGTH_SHORT).show();
            return;
        }
        
        Toast.makeText(this, "🛠️ Opening Developer Dashboard...", Toast.LENGTH_SHORT).show();
        
        Intent intent = new Intent(this, com.live.luplive.activity.DeveloperDashboardActivity.class);
        startActivity(intent);
    }

    private void showLogoutPopup() {
        new PopupBuilder(this).showReliteDiscardPopup(
                R.drawable.vector_logout,
                getString(R.string.log_out),
                getString(R.string.do_you_really_want_to_log_out),
                getString(R.string.continue_text),
                getString(R.string.cancel),
                this::logoutUser
        );
    }

    private void logoutUser() {
        try {
            GoogleSignInOptions gso = new GoogleSignInOptions.Builder(GoogleSignInOptions.DEFAULT_SIGN_IN).build();
            GoogleSignInClient googleSignInClient = GoogleSignIn.getClient(this, gso);
            googleSignInClient.signOut();

            if (sessionManager != null) {
                sessionManager.saveBooleanValue(Const.IS_LOGIN, false);
                sessionManager.ClearAllData();
            }

            if (MySocketManager.getInstance().getSocket() != null) {
                MySocketManager.getInstance().getSocket().disconnect();
            }

            Intent intent = new Intent(this, SplashActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            startActivity(intent);
            finish();

        } catch (Exception e) {
            e.printStackTrace();
            Toast.makeText(this, getString(R.string.failed_to_logout_please_try_again), Toast.LENGTH_SHORT).show();
        }
    }

    public void onClickPrivacy(View view) {
        openWebPage(getString(R.string.privacy_policy), sessionManager != null ? sessionManager.getSetting().getPrivacyPolicyLink() : "");
    }

    public void onClickAbout(View view) {
        openWebPage(getString(R.string.about_us), sessionManager != null ? sessionManager.getSetting().getAboutUsLink() : "");
    }

    public void onClickTerms(View view) {
        openWebPage(getString(R.string.terms_of_service), sessionManager != null ? sessionManager.getSetting().getTermsAndConditionLink() : "");
    }

    private void openWebPage(String title, String url) {
        if (url != null && !url.isEmpty()) {
            WebActivity.open(this, title, url, true);
        } else {
            Toast.makeText(this, getString(R.string.link_not_available), Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onResume() {
        super.onResume();

        boolean enabled;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            enabled = checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED
                    && NotificationManagerCompat.from(this).areNotificationsEnabled();
        } else {
            enabled = NotificationManagerCompat.from(this).areNotificationsEnabled();
        }

        // Update switch without re-triggering the listener
        binding.switchNotification.setOnCheckedChangeListener(null);
        binding.switchNotification.setChecked(enabled);
        sessionManager.notificationOnOff(enabled);
        binding.switchNotification.setOnCheckedChangeListener(notifListener);
    }
}
