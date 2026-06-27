package com.live.luplive.utils;

import android.content.Context;
import android.os.Build;
import android.os.Handler;
import android.os.HandlerThread;
import android.util.Log;

import com.google.firebase.crashlytics.FirebaseCrashlytics;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileOutputStream;
import java.io.FileReader;
import java.io.InputStreamReader;
import java.io.PrintWriter;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/**
 * Continuously captures ALL app logcat output (not just crashes).
 * 
 * Features:
 * - Records all Log.d(), Log.e(), Log.w() from the app
 * - Saves to a rolling log file (last 2000 lines)
 * - Logs key events to Firebase Crashlytics breadcrumbs
 * - Accessible from Developer Dashboard
 * 
 * Usage: AppLogCollector.install(context) in Application.onCreate()
 */
public class AppLogCollector {

    private static final String TAG = "AppLogCollector";
    private static final int MAX_LOG_LINES = 2000;
    private static final String LOG_FILENAME = "app_logcat.txt";
    
    private static AppLogCollector instance;
    private Context context;
    private HandlerThread logThread;
    private Handler logHandler;
    private Process logcatProcess;
    private volatile boolean isRunning = false;
    private File logFile;
    private int lineCount = 0;

    private AppLogCollector(Context context) {
        this.context = context.getApplicationContext();
        this.logFile = new File(context.getFilesDir(), LOG_FILENAME);
    }

    /**
     * Install and start continuous log collection.
     * Call once in Application.onCreate() after CrashReporter.install().
     */
    public static synchronized void install(Context context) {
        if (instance != null && instance.isRunning) {
            Log.d(TAG, "AppLogCollector already running");
            return;
        }
        instance = new AppLogCollector(context);
        instance.startCollecting();
        Log.d(TAG, "✅ AppLogCollector installed — continuous log capture active");
    }

    /**
     * Stop log collection (call on app terminate if needed)
     */
    public static synchronized void stop() {
        if (instance != null) {
            instance.stopCollecting();
        }
    }

    /**
     * Get the collected log file
     */
    public static File getLogFile(Context context) {
        return new File(context.getFilesDir(), LOG_FILENAME);
    }

    /**
     * Read the last N lines from the log file
     */
    public static String getRecentLogs(Context context, int maxLines) {
        File file = getLogFile(context);
        if (!file.exists()) {
            return "No logs captured yet. App may have just started.";
        }

        try {
            // Read all lines and return last N
            BufferedReader reader = new BufferedReader(new FileReader(file));
            java.util.LinkedList<String> lines = new java.util.LinkedList<>();
            String line;
            while ((line = reader.readLine()) != null) {
                lines.add(line);
                if (lines.size() > maxLines) {
                    lines.removeFirst();
                }
            }
            reader.close();

            StringBuilder sb = new StringBuilder();
            for (String l : lines) {
                sb.append(l).append("\n");
            }
            return sb.toString();

        } catch (Exception e) {
            return "Error reading logs: " + e.getMessage();
        }
    }

    /**
     * Get log file size in KB
     */
    public static long getLogFileSizeKB(Context context) {
        File file = getLogFile(context);
        return file.exists() ? file.length() / 1024 : 0;
    }

    /**
     * Clear collected logs
     */
    public static void clearLogs(Context context) {
        File file = getLogFile(context);
        if (file.exists()) {
            file.delete();
        }
        Log.d(TAG, "✅ All collected logs cleared");
    }

    private void startCollecting() {
        logThread = new HandlerThread("LogCollectorThread");
        logThread.start();
        logHandler = new Handler(logThread.getLooper());
        
        logHandler.post(this::captureLogcat);
        isRunning = true;
    }

    private void stopCollecting() {
        isRunning = false;
        if (logcatProcess != null) {
            logcatProcess.destroy();
            logcatProcess = null;
        }
        if (logThread != null) {
            logThread.quitSafely();
            logThread = null;
        }
    }

    private void captureLogcat() {
        try {
            // Clear old logcat buffer first
            Runtime.getRuntime().exec(new String[]{"logcat", "-c"}).waitFor();
            
            // Start continuous logcat capture for our process
            int pid = android.os.Process.myPid();
            logcatProcess = Runtime.getRuntime().exec(
                new String[]{"logcat", "-v", "time", "--pid=" + pid}
            );
            
            BufferedReader reader = new BufferedReader(
                new InputStreamReader(logcatProcess.getInputStream())
            );
            
            // Open log file in append mode (will truncate periodically)
            PrintWriter writer = new PrintWriter(new FileOutputStream(logFile, false));
            
            // Write header
            writer.println("═══ APP LOG CAPTURE STARTED ═══");
            writer.println("Time: " + new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(new Date()));
            writer.println("Device: " + Build.BRAND + " " + Build.MODEL + " (Android " + Build.VERSION.RELEASE + ")");
            writer.println("PID: " + pid);
            writer.println("═══════════════════════════════\n");
            writer.flush();
            lineCount = 5;
            
            String line;
            while (isRunning && (line = reader.readLine()) != null) {
                writer.println(line);
                lineCount++;
                
                // Flush immediately after every line so the Developer Dashboard
                // always reads the very latest log lines. Previously this flushed
                // only every 10 lines, so during quiet periods (e.g. a log every
                // few seconds) the newest lines stayed stuck in the buffer and the
                // dashboard kept showing stale logs.
                writer.flush();
                
                // Log key events to Firebase Crashlytics breadcrumbs
                logToFirebase(line);
                
                // Truncate file if too large (keep last MAX_LOG_LINES)
                if (lineCount >= MAX_LOG_LINES * 2) {
                    writer.flush();
                    writer.close();
                    truncateLogFile();
                    writer = new PrintWriter(new FileOutputStream(logFile, true));
                }
            }
            
            writer.flush();
            writer.close();
            
        } catch (Exception e) {
            Log.e(TAG, "Error capturing logcat: " + e.getMessage(), e);
            
            // Retry after 5 seconds if still running
            if (isRunning && logHandler != null) {
                logHandler.postDelayed(this::captureLogcat, 5000);
            }
        }
    }

    /**
     * Send important log lines to Firebase Crashlytics as breadcrumbs.
     * This way, even if a crash happens, Firebase shows what happened before.
     */
    private void logToFirebase(String logLine) {
        try {
            // Only log important things to Firebase (to avoid flooding)
            if (logLine.contains("onBlock") || 
                logLine.contains("onBanned") ||
                logLine.contains("onLiveEnd") ||
                logLine.contains("onRoomDeleted") ||
                logLine.contains("onRoomForceClose") ||
                logLine.contains("onBlockUserAlert") ||
                logLine.contains("confirmEndLive") ||
                logLine.contains("confirmedEndLive") ||
                logLine.contains("endLive") ||
                logLine.contains("joinChannel") ||
                logLine.contains("leaveChannel") ||
                logLine.contains("finish()") ||
                logLine.contains("FloatingButton") ||
                logLine.contains("CRASH") ||
                logLine.contains("Exception") ||
                logLine.contains("Error") ||
                logLine.contains("isAudioRoomExit") ||
                logLine.contains("isUserBackgroundLive") ||
                logLine.contains("[DEBUG]")) {
                
                FirebaseCrashlytics.getInstance().log(logLine);
            }
        } catch (Exception ignored) {
            // Firebase not initialized yet or other issue — ignore
        }
    }

    /**
     * Keep only the last MAX_LOG_LINES lines in the log file
     */
    private void truncateLogFile() {
        try {
            BufferedReader reader = new BufferedReader(new FileReader(logFile));
            java.util.LinkedList<String> lines = new java.util.LinkedList<>();
            String line;
            while ((line = reader.readLine()) != null) {
                lines.add(line);
                if (lines.size() > MAX_LOG_LINES) {
                    lines.removeFirst();
                }
            }
            reader.close();

            // Rewrite file with only last N lines
            PrintWriter writer = new PrintWriter(new FileOutputStream(logFile, false));
            writer.println("═══ LOG TRUNCATED (keeping last " + MAX_LOG_LINES + " lines) ═══\n");
            for (String l : lines) {
                writer.println(l);
            }
            writer.flush();
            writer.close();
            lineCount = lines.size() + 1;

        } catch (Exception e) {
            Log.e(TAG, "Error truncating log file", e);
        }
    }
}
