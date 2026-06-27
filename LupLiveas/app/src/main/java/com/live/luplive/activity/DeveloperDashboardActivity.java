package com.live.luplive.activity;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.View;
import android.widget.Button;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;

import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.utils.CrashReporter;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Developer/Tester Dashboard - All-in-one testing & debugging screen
 * 
 * Features:
 * - System information
 * - Crash logs viewer
 * - Live logcat (last 200 lines)
 * - Network status
 * - Copy/Share everything
 * 
 * Access: Long press app version in Settings 5 times
 * OR: adb shell am start -n com.live.luplive/.activity.DeveloperDashboardActivity
 */
public class DeveloperDashboardActivity extends AppCompatActivity {

    private static final String TAG = "DevDashboard";
    
    private TextView tvSystemInfo;
    private TextView tvCrashLogs;
    private TextView tvLogcat;
    private ScrollView scrollLogcat;
    private Button btnRefreshLogcat;
    private Button btnClearCrashLogs;
    private Button btnCopyAll;
    private Button btnShareAll;
    private Button btnTriggerTestCrash;
    
    private SessionManager sessionManager;
    private Handler handler = new Handler(Looper.getMainLooper());
    private boolean autoRefreshLogcat = true;

    /** How often the logcat view re-reads the capture file while the screen is open. */
    private static final long LOGCAT_AUTO_REFRESH_MS = 1500;

    private final Runnable logcatAutoRefreshTask = new Runnable() {
        @Override
        public void run() {
            if (!autoRefreshLogcat) {
                return;
            }
            loadLogcat();
            handler.postDelayed(this, LOGCAT_AUTO_REFRESH_MS);
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        
        // ⚠️ SECURITY: Only allow in debug builds
        if (!BuildConfig.DEBUG) {
            Toast.makeText(this, "Developer tools only available in debug builds", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }
        
        setContentView(R.layout.activity_developer_dashboard);
        
        if (getSupportActionBar() != null) {
            getSupportActionBar().setTitle("🛠️ Developer Dashboard");
            getSupportActionBar().setDisplayHomeAsUpEnabled(true);
        }
        
        sessionManager = new SessionManager(this);
        
        initViews();
        loadAllData();
        setupButtons();
    }

    private void initViews() {
        tvSystemInfo = findViewById(R.id.tvSystemInfo);
        tvCrashLogs = findViewById(R.id.tvCrashLogs);
        tvLogcat = findViewById(R.id.tvLogcat);
        scrollLogcat = findViewById(R.id.scrollLogcat);

        // Allow finger scrolling inside the logcat box. The whole screen is a ScrollView,
        // so without this the outer ScrollView steals the touch and the inner logcat
        // cannot be scrolled by finger.
        scrollLogcat.setOnTouchListener((v, event) -> {
            v.getParent().requestDisallowInterceptTouchEvent(true);
            if (event.getAction() == android.view.MotionEvent.ACTION_UP
                    || event.getAction() == android.view.MotionEvent.ACTION_CANCEL) {
                v.getParent().requestDisallowInterceptTouchEvent(false);
            }
            return false;
        });
        btnRefreshLogcat = findViewById(R.id.btnRefreshLogcat);
        btnClearCrashLogs = findViewById(R.id.btnClearCrashLogs);
        btnCopyAll = findViewById(R.id.btnCopyAll);
        btnShareAll = findViewById(R.id.btnShareAll);
        btnTriggerTestCrash = findViewById(R.id.btnTriggerTestCrash);
    }

    private void loadAllData() {
        loadSystemInfo();
        loadCrashLogs();
        loadLogcat();
    }

    private void setupButtons() {
        btnRefreshLogcat.setOnClickListener(v -> {
            autoRefreshLogcat = !autoRefreshLogcat;
            if (autoRefreshLogcat) {
                Toast.makeText(this, "🔄 Live logcat ON", Toast.LENGTH_SHORT).show();
                startLogcatAutoRefresh();
            } else {
                Toast.makeText(this, "⏸️ Live logcat paused", Toast.LENGTH_SHORT).show();
                stopLogcatAutoRefresh();
                loadLogcat();
            }
        });
        
        btnClearCrashLogs.setOnClickListener(v -> {
            new AlertDialog.Builder(this)
                .setTitle("Clear All Crash Logs?")
                .setMessage("This will delete all locally saved crash logs. Firebase logs remain intact.")
                .setPositiveButton("Clear", (dialog, which) -> {
                    CrashReporter.clearAllLogs(this);
                    loadCrashLogs();
                    Toast.makeText(this, "✅ Crash logs cleared", Toast.LENGTH_SHORT).show();
                })
                .setNegativeButton("Cancel", null)
                .show();
        });
        
        btnCopyAll.setOnClickListener(v -> {
            String fullReport = buildFullReport();
            ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            ClipData clip = ClipData.newPlainText("Developer Report", fullReport);
            clipboard.setPrimaryClip(clip);
            Toast.makeText(this, "✅ Full report copied to clipboard", Toast.LENGTH_LONG).show();
        });
        
        btnShareAll.setOnClickListener(v -> {
            String fullReport = buildFullReport();
            Intent shareIntent = new Intent(Intent.ACTION_SEND);
            shareIntent.setType("text/plain");
            shareIntent.putExtra(Intent.EXTRA_SUBJECT, "LupLive Developer Report");
            shareIntent.putExtra(Intent.EXTRA_TEXT, fullReport);
            startActivity(Intent.createChooser(shareIntent, "Share Developer Report"));
        });
        
        btnTriggerTestCrash.setOnClickListener(v -> {
            new AlertDialog.Builder(this)
                .setTitle("⚠️ Trigger Test Crash?")
                .setMessage("This will crash the app to test crash reporting. Crash log will be saved and uploaded to Firebase.")
                .setPositiveButton("Crash Now", (dialog, which) -> {
                    // Give user time to see the dialog close
                    handler.postDelayed(() -> {
                        throw new RuntimeException("🧪 TEST CRASH from Developer Dashboard");
                    }, 500);
                })
                .setNegativeButton("Cancel", null)
                .show();
        });
    }

    private void loadSystemInfo() {
        StringBuilder info = new StringBuilder();
        
        info.append("═══ SYSTEM INFO ═══\n\n");
        
        // App info
        info.append("📱 App Version: ").append(BuildConfig.VERSION_NAME)
            .append(" (").append(BuildConfig.VERSION_CODE).append(")\n");
        info.append("🏗️ Build Type: ").append(BuildConfig.DEBUG ? "DEBUG" : "RELEASE").append("\n");
        info.append("🌐 Base URL: ").append(BuildConfig.BASE_URL).append("\n\n");
        
        // Device info
        info.append("📲 Device: ").append(Build.BRAND).append(" ").append(Build.MODEL).append("\n");
        info.append("🤖 Android: ").append(Build.VERSION.RELEASE)
            .append(" (API ").append(Build.VERSION.SDK_INT).append(")\n");
        info.append("🏷️ Device ID: ").append(Build.DEVICE).append("\n\n");
        
        // User info
        if (sessionManager.getUser() != null) {
            info.append("👤 User ID: ").append(sessionManager.getUser().getId()).append("\n");
            info.append("👤 User Name: ").append(sessionManager.getUser().getName()).append("\n");
            info.append("💎 Diamonds: ").append(sessionManager.getUser().getDiamond()).append("\n");
        } else {
            info.append("👤 User: Not logged in\n");
        }
        
        info.append("\n⏰ Current Time: ")
            .append(new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(new Date()));
        
        tvSystemInfo.setText(info.toString());
    }

    private void loadCrashLogs() {
        File[] crashLogs = CrashReporter.getAllCrashLogs(this);
        
        StringBuilder logs = new StringBuilder();
        logs.append("═══ CRASH LOGS (").append(crashLogs.length).append(") ═══\n\n");
        
        if (crashLogs.length == 0) {
            logs.append("✅ No crashes found!\n");
            logs.append("This is good — app is stable.\n");
        } else {
            for (int i = 0; i < Math.min(crashLogs.length, 5); i++) {
                File crashFile = crashLogs[i];
                String date = new SimpleDateFormat("MMM dd HH:mm:ss", Locale.US)
                    .format(new Date(crashFile.lastModified()));
                
                logs.append("📄 Crash #").append(i + 1).append(" - ").append(date).append("\n");
                
                // Read first few lines of crash
                try {
                    BufferedReader reader = new BufferedReader(new FileReader(crashFile));
                    String line;
                    int lineCount = 0;
                    while ((line = reader.readLine()) != null && lineCount < 5) {
                        logs.append("  ").append(line).append("\n");
                        lineCount++;
                    }
                    logs.append("  ...\n");
                    reader.close();
                } catch (Exception e) {
                    logs.append("  Error reading crash log\n");
                }
                
                logs.append("\n");
            }
            
            if (crashLogs.length > 5) {
                logs.append("... and ").append(crashLogs.length - 5).append(" more crashes\n");
            }
            
            logs.append("\n💡 Tap 'Copy All' to get full crash logs");
        }
        
        tvCrashLogs.setText(logs.toString());
    }

    private void loadLogcat() {
        new Thread(() -> {
            try {
                // Read from AppLogCollector's continuous capture file (ALL logs, not just errors)
                String allLogs = com.live.luplive.utils.AppLogCollector.getRecentLogs(this, 200);
                long fileSizeKB = com.live.luplive.utils.AppLogCollector.getLogFileSizeKB(this);
                
                String header = "═══ APP LOGCAT (Last 200 lines, ALL activities) ═══\n"
                    + "📦 Log file size: " + fileSizeKB + " KB\n"
                    + "🔄 Continuously capturing since app start\n"
                    + "🔴 Red = Error/Crash  |  🟠 Orange = Warning\n\n";
                
                // Build styled text with colors for errors/warnings
                android.text.SpannableStringBuilder styledLog = new android.text.SpannableStringBuilder();
                styledLog.append(header);
                
                String[] lines = allLogs.split("\n");
                for (String line : lines) {
                    int start = styledLog.length();
                    styledLog.append(line).append("\n");
                    int end = styledLog.length();
                    
                    // Color code by log level
                    if (line.contains(" E/") || line.contains(" E ") || 
                        line.contains("Exception") || line.contains("CRASH") || 
                        line.contains("Error") || line.contains("FATAL")) {
                        // 🔴 RED for errors/crashes
                        styledLog.setSpan(
                            new android.text.style.ForegroundColorSpan(0xFFD32F2F),
                            start, end,
                            android.text.Spannable.SPAN_EXCLUSIVE_EXCLUSIVE
                        );
                    } else if (line.contains(" W/") || line.contains(" W ") || 
                               line.contains("Warning") || line.contains("WARN")) {
                        // 🟠 ORANGE for warnings
                        styledLog.setSpan(
                            new android.text.style.ForegroundColorSpan(0xFFFF6F00),
                            start, end,
                            android.text.Spannable.SPAN_EXCLUSIVE_EXCLUSIVE
                        );
                    }
                }
                
                runOnUiThread(() -> {
                    // Only auto-scroll to bottom if the user is already near the bottom,
                    // so live refresh doesn't yank the view down while they scroll up to read.
                    boolean atBottom = isLogcatScrolledToBottom();
                    tvLogcat.setText(styledLog);
                    if (atBottom) {
                        scrollLogcat.post(() -> scrollLogcat.fullScroll(View.FOCUS_DOWN));
                    }
                });
                
            } catch (Exception e) {
                runOnUiThread(() -> {
                    tvLogcat.setText("❌ Could not read logs\n\nError: " + e.getMessage());
                });
            }
        }).start();
    }

    /**
     * Returns true when the inner logcat ScrollView is at (or very near) the bottom.
     */
    private boolean isLogcatScrolledToBottom() {
        if (scrollLogcat.getChildCount() == 0) {
            return true;
        }
        View child = scrollLogcat.getChildAt(0);
        int diff = child.getBottom() - (scrollLogcat.getHeight() + scrollLogcat.getScrollY());
        // Treat "within 40px of the bottom" as being at the bottom.
        return diff <= 40;
    }

    private String buildFullReport() {
        StringBuilder report = new StringBuilder();
        
        report.append("═══════════════════════════════════\n");
        report.append("   LUPLIVE DEVELOPER REPORT\n");
        report.append("═══════════════════════════════════\n\n");
        
        report.append(tvSystemInfo.getText()).append("\n\n");
        report.append("═══════════════════════════════════\n\n");
        report.append(tvCrashLogs.getText()).append("\n\n");
        
        // Include full crash logs
        File[] crashLogs = CrashReporter.getAllCrashLogs(this);
        if (crashLogs.length > 0) {
            report.append("═══ FULL CRASH LOGS ═══\n\n");
            for (File crashFile : crashLogs) {
                try {
                    BufferedReader reader = new BufferedReader(new FileReader(crashFile));
                    String line;
                    while ((line = reader.readLine()) != null) {
                        report.append(line).append("\n");
                    }
                    report.append("\n--- END OF CRASH ---\n\n");
                    reader.close();
                } catch (Exception e) {
                    report.append("Error reading ").append(crashFile.getName()).append("\n\n");
                }
            }
        }
        
        report.append("═══════════════════════════════════\n\n");
        report.append(tvLogcat.getText()).append("\n\n");
        report.append("═══════════════════════════════════\n");
        report.append("End of Report\n");
        report.append("Generated: ").append(new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(new Date()));
        
        return report.toString();
    }

    @Override
    protected void onResume() {
        super.onResume();
        // Resume live logcat updates while the screen is visible.
        if (autoRefreshLogcat) {
            startLogcatAutoRefresh();
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        // Stop polling when the screen is not visible to save resources.
        stopLogcatAutoRefresh();
    }

    private void startLogcatAutoRefresh() {
        handler.removeCallbacks(logcatAutoRefreshTask);
        handler.post(logcatAutoRefreshTask);
    }

    private void stopLogcatAutoRefresh() {
        handler.removeCallbacks(logcatAutoRefreshTask);
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        handler.removeCallbacksAndMessages(null);
    }

    @Override
    public boolean onSupportNavigateUp() {
        finish();
        return true;
    }
}
