package com.live.luplive.activity;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.ListView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;

import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.utils.CrashReporter;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileReader;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;

/**
 * Hidden activity for testers to view and share crash logs.
 * Access: Long-press the app logo 5 times on home screen.
 */
public class CrashLogActivity extends AppCompatActivity {

    private ListView listView;
    private TextView tvNoLogs;
    private Button btnClearAll;
    private File[] crashLogs;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        
        // ⚠️ SECURITY: Block access in production builds
        if (!BuildConfig.DEBUG) {
            Toast.makeText(this, "This feature is only available in debug builds", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }
        
        setContentView(R.layout.activity_crash_log);

        if (getSupportActionBar() != null) {
            getSupportActionBar().setTitle("Crash Logs (Tester Mode)");
            getSupportActionBar().setDisplayHomeAsUpEnabled(true);
        }

        listView = findViewById(R.id.listViewCrashLogs);
        tvNoLogs = findViewById(R.id.tvNoCrashLogs);
        btnClearAll = findViewById(R.id.btnClearAllLogs);

        loadCrashLogs();

        listView.setOnItemClickListener((parent, view, position, id) -> {
            showCrashLogDetail(crashLogs[position]);
        });

        btnClearAll.setOnClickListener(v -> {
            new AlertDialog.Builder(this)
                    .setTitle("Clear All Logs?")
                    .setMessage("This will delete all crash logs. Are you sure?")
                    .setPositiveButton("Clear", (dialog, which) -> {
                        CrashReporter.clearAllLogs(this);
                        loadCrashLogs();
                        Toast.makeText(this, "All logs cleared", Toast.LENGTH_SHORT).show();
                    })
                    .setNegativeButton("Cancel", null)
                    .show();
        });
    }

    private void loadCrashLogs() {
        crashLogs = CrashReporter.getAllCrashLogs(this);

        if (crashLogs.length == 0) {
            tvNoLogs.setVisibility(View.VISIBLE);
            listView.setVisibility(View.GONE);
            btnClearAll.setEnabled(false);
        } else {
            tvNoLogs.setVisibility(View.GONE);
            listView.setVisibility(View.VISIBLE);
            btnClearAll.setEnabled(true);

            List<String> items = new ArrayList<>();
            for (File file : crashLogs) {
                String date = new SimpleDateFormat("MMM dd, yyyy HH:mm:ss", Locale.US)
                        .format(new Date(file.lastModified()));
                items.add(date + " (" + (file.length() / 1024) + " KB)");
            }

            ArrayAdapter<String> adapter = new ArrayAdapter<>(this,
                    android.R.layout.simple_list_item_1, items);
            listView.setAdapter(adapter);
        }
    }

    private void showCrashLogDetail(File crashFile) {
        try {
            // Read file content
            StringBuilder content = new StringBuilder();
            BufferedReader reader = new BufferedReader(new FileReader(crashFile));
            String line;
            while ((line = reader.readLine()) != null) {
                content.append(line).append("\n");
            }
            reader.close();

            String logContent = content.toString();

            // Show dialog with options
            new AlertDialog.Builder(this)
                    .setTitle("Crash Log")
                    .setMessage(logContent.length() > 500 
                            ? logContent.substring(0, 500) + "\n\n... (truncated, use Copy to see full log)" 
                            : logContent)
                    .setPositiveButton("Copy", (dialog, which) -> {
                        ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                        ClipData clip = ClipData.newPlainText("Crash Log", logContent);
                        clipboard.setPrimaryClip(clip);
                        Toast.makeText(this, "✅ Copied to clipboard", Toast.LENGTH_SHORT).show();
                    })
                    .setNeutralButton("Share", (dialog, which) -> {
                        Intent shareIntent = new Intent(Intent.ACTION_SEND);
                        shareIntent.setType("text/plain");
                        shareIntent.putExtra(Intent.EXTRA_SUBJECT, "LupLive Crash Log");
                        shareIntent.putExtra(Intent.EXTRA_TEXT, logContent);
                        startActivity(Intent.createChooser(shareIntent, "Share Crash Log"));
                    })
                    .setNegativeButton("Close", null)
                    .show();

        } catch (Exception e) {
            Toast.makeText(this, "Failed to read log: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    public boolean onSupportNavigateUp() {
        finish();
        return true;
    }
}
