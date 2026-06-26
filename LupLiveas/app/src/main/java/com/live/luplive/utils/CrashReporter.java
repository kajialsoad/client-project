package com.live.luplive.utils;

import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.util.Log;

import androidx.annotation.NonNull;

import java.io.File;
import java.io.FileOutputStream;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Captures unhandled crashes and saves them to a file for remote testers
 * who don't have ADB access. Logs can be viewed/shared via CrashLogActivity.
 */
public class CrashReporter implements Thread.UncaughtExceptionHandler {

    private static final String TAG = "CrashReporter";
    private final Context context;
    private final Thread.UncaughtExceptionHandler defaultHandler;

    private CrashReporter(Context context) {
        this.context = context.getApplicationContext();
        this.defaultHandler = Thread.getDefaultUncaughtExceptionHandler();
    }

    /**
     * Install the crash reporter. Call this once in Application.onCreate().
     */
    public static void install(Context context) {
        Thread.setDefaultUncaughtExceptionHandler(new CrashReporter(context));
        Log.d(TAG, "✅ CrashReporter installed — crashes will be logged to file");
    }

    @Override
    public void uncaughtException(@NonNull Thread thread, @NonNull Throwable throwable) {
        try {
            // Save crash to file
            String crashLog = buildCrashLog(thread, throwable);
            saveCrashLogToFile(crashLog);
            Log.e(TAG, "❌ CRASH CAPTURED:\n" + crashLog);
        } catch (Exception e) {
            Log.e(TAG, "Failed to save crash log", e);
        }

        // Forward to default handler (so system crash dialog appears)
        if (defaultHandler != null) {
            defaultHandler.uncaughtException(thread, throwable);
        }
    }

    private String buildCrashLog(Thread thread, Throwable throwable) {
        StringBuilder log = new StringBuilder();
        
        // Timestamp
        String timestamp = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss.SSS", Locale.US)
                .format(new Date());
        log.append("=== CRASH REPORT ===\n");
        log.append("Time: ").append(timestamp).append("\n");
        log.append("Thread: ").append(thread.getName()).append(" (ID: ").append(thread.getId()).append(")\n");
        
        // Device info
        log.append("\n=== DEVICE INFO ===\n");
        log.append("Brand: ").append(Build.BRAND).append("\n");
        log.append("Model: ").append(Build.MODEL).append("\n");
        log.append("Android: ").append(Build.VERSION.RELEASE).append(" (SDK ").append(Build.VERSION.SDK_INT).append(")\n");
        log.append("App Version: ").append(getAppVersion()).append("\n");
        
        // Stack trace
        log.append("\n=== STACK TRACE ===\n");
        StringWriter sw = new StringWriter();
        PrintWriter pw = new PrintWriter(sw);
        throwable.printStackTrace(pw);
        log.append(sw.toString());
        
        // Caused by chain
        Throwable cause = throwable.getCause();
        while (cause != null) {
            log.append("\nCaused by:\n");
            cause.printStackTrace(pw);
            cause = cause.getCause();
        }
        
        log.append("\n=== END ===\n");
        return log.toString();
    }

    private void saveCrashLogToFile(String crashLog) {
        try {
            File crashDir = new File(context.getFilesDir(), "crashes");
            if (!crashDir.exists()) {
                crashDir.mkdirs();
            }
            
            String filename = "crash_" + System.currentTimeMillis() + ".txt";
            File crashFile = new File(crashDir, filename);
            
            FileOutputStream fos = new FileOutputStream(crashFile);
            fos.write(crashLog.getBytes());
            fos.close();
            
            Log.d(TAG, "✅ Crash log saved: " + crashFile.getAbsolutePath());
            
            // Keep only last 10 crash logs
            cleanupOldLogs(crashDir);
            
        } catch (Exception e) {
            Log.e(TAG, "Failed to save crash log to file", e);
        }
    }

    private void cleanupOldLogs(File crashDir) {
        try {
            File[] files = crashDir.listFiles();
            if (files != null && files.length > 10) {
                // Sort by date, delete oldest
                java.util.Arrays.sort(files, (f1, f2) -> 
                    Long.compare(f1.lastModified(), f2.lastModified()));
                
                for (int i = 0; i < files.length - 10; i++) {
                    files[i].delete();
                }
            }
        } catch (Exception e) {
            Log.e(TAG, "Failed to cleanup old logs", e);
        }
    }

    private String getAppVersion() {
        try {
            return context.getPackageManager()
                    .getPackageInfo(context.getPackageName(), 0)
                    .versionName;
        } catch (Exception e) {
            return "Unknown";
        }
    }

    /**
     * Get directory where crash logs are stored
     */
    public static File getCrashLogsDir(Context context) {
        return new File(context.getFilesDir(), "crashes");
    }

    /**
     * Get all crash log files sorted by date (newest first)
     */
    public static File[] getAllCrashLogs(Context context) {
        File crashDir = getCrashLogsDir(context);
        if (!crashDir.exists()) {
            return new File[0];
        }
        
        File[] files = crashDir.listFiles();
        if (files == null || files.length == 0) {
            return new File[0];
        }
        
        // Sort by date descending (newest first)
        java.util.Arrays.sort(files, (f1, f2) -> 
            Long.compare(f2.lastModified(), f1.lastModified()));
        
        return files;
    }

    /**
     * Clear all crash logs
     */
    public static void clearAllLogs(Context context) {
        File crashDir = getCrashLogsDir(context);
        if (crashDir.exists()) {
            File[] files = crashDir.listFiles();
            if (files != null) {
                for (File file : files) {
                    file.delete();
                }
            }
        }
        Log.d(TAG, "✅ All crash logs cleared");
    }
}
