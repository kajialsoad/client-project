package com.live.luplive.profile.activity;

import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.SslErrorHandler;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.webkit.ConsoleMessage;
import android.widget.Toast;
import android.net.http.SslError;

import androidx.appcompat.app.AppCompatActivity;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityWebBinding;
import com.live.luplive.retrofit.Const;

public class WebActivity extends BaseActivity {

    ActivityWebBinding binding;
    private String website = "";
    private String title = "";
    private boolean loadingFinished = true;
    private boolean redirect = false;
    private boolean isToolbar = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this,R.layout.activity_web);
        getWindow().setStatusBarColor(Color.parseColor("#360D46"));

        handleIntent(getIntent());
    }

    public static void open(Context context, String title, String url, boolean isToolbar) {
        Intent intent = new Intent(context, WebActivity.class);
        intent.putExtra(Const.TITLE, title);
        intent.putExtra(Const.URL, url);
        intent.putExtra("isToolbar", isToolbar);
        context.startActivity(intent);
    }

    private void handleIntent(Intent intent) {
        binding.pd.setVisibility(View.VISIBLE);

        if (intent == null) return;

        website = intent.getStringExtra(Const.URL);
        title = intent.getStringExtra(Const.TITLE);
        isToolbar = intent.getBooleanExtra("isToolbar", false);

        if (title != null) binding.tvTitle.setText(title);
        binding.topLayout.setVisibility(isToolbar ? View.VISIBLE : View.GONE);

        if (website != null && !website.trim().isEmpty()) {
            loadUrl(website);
        } else {
            Toast.makeText(this, "Invalid URL", Toast.LENGTH_SHORT).show();
            finish();
        }
    }

    private void loadUrl(String url) {
        // Clear WebView cache to ensure fresh content loads
        binding.webview.clearCache(true);
        binding.webview.clearHistory();
        
        WebSettings settings = binding.webview.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE); // Force no cache

        binding.webview.addJavascriptInterface(new WebAppInterface(this), "Android");
        binding.webview.setWebViewClient(new SafeWebViewClient());
        
        // Enable console logging
        binding.webview.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage consoleMessage) {
                android.util.Log.d("WebView-Console", 
                    consoleMessage.message() + " -- From line " + 
                    consoleMessage.lineNumber() + " of " + 
                    consoleMessage.sourceId());
                return true;
            }
        });
        
        // Log the URL being loaded
        android.util.Log.d("WebActivity", "Loading URL: " + url);
        binding.webview.loadUrl(url);
    }

    private class SafeWebViewClient extends WebViewClient {

        @Override
        public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) {
            // Accept SSL certificate to allow loading
            handler.proceed();
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String urlNewString) {
            android.util.Log.d("WebActivity", "Navigating to: " + urlNewString);
            
            // Re-inject IDs before navigation
            if (urlNewString.contains("agency.luplive.com")) {
                String currentAgencyId = extractIdFromUrl(website);
                if (currentAgencyId != null && !currentAgencyId.isEmpty()) {
                    injectId(view, currentAgencyId, "agencyId");
                }
            } else if (urlNewString.contains("host.luplive.com")) {
                String currentHostId = extractIdFromUrl(website);
                if (currentHostId != null && !currentHostId.isEmpty()) {
                    injectId(view, currentHostId, "hostId");
                }
            }
            
            if (!loadingFinished) redirect = true;
            loadingFinished = false;
            view.loadUrl(urlNewString);
            return true;
        }

        @Override
        public void onPageStarted(WebView view, String url, Bitmap facIcon) {
            android.util.Log.d("WebActivity", "Page started: " + url);
            loadingFinished = false;
            binding.pd.setVisibility(View.VISIBLE);
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            android.util.Log.d("WebActivity", "Page finished: " + url);
            if (!redirect) loadingFinished = true;
            binding.pd.setVisibility(View.GONE);
            redirect = false;
            
            // Extract and inject ID into localStorage based on URL
            if (url.contains("agency.luplive.com")) {
                String agencyId = extractIdFromUrl(url);
                if (agencyId == null || agencyId.isEmpty()) {
                    // Try to get from original URL
                    agencyId = extractIdFromUrl(website);
                }
                
                if (agencyId != null && !agencyId.isEmpty()) {
                    injectId(view, agencyId, "agencyId");
                }
            } else if (url.contains("host.luplive.com")) {
                String hostId = extractIdFromUrl(url);
                if (hostId == null || hostId.isEmpty()) {
                    // Try to get from original URL
                    hostId = extractIdFromUrl(website);
                }
                
                if (hostId != null && !hostId.isEmpty()) {
                    injectId(view, hostId, "hostId");
                }
            }
        }
    }
    
    // Helper method to extract ID from URL (works for both agency and host)
    private String extractIdFromUrl(String url) {
        if (url == null || !url.contains("?id=")) {
            return null;
        }
        
        try {
            String id = url.substring(url.indexOf("?id=") + 4);
            // Remove any trailing parameters or hash routes
            if (id.contains("&")) {
                id = id.substring(0, id.indexOf("&"));
            }
            if (id.contains("#")) {
                id = id.substring(0, id.indexOf("#"));
            }
            return id.trim();
        } catch (Exception e) {
            android.util.Log.e("WebActivity", "Error extracting ID: " + e.getMessage());
            return null;
        }
    }
    
    // Helper method to inject ID into localStorage
    private void injectId(WebView view, String id, String key) {
        android.util.Log.d("WebActivity", "Injecting " + key + " into localStorage: " + id);
        
        // Inject ID into localStorage
        view.evaluateJavascript(
            "(function() { " +
            "  try { " +
            "    localStorage.setItem('" + key + "', '" + id + "'); " +
            "    console.log('" + key + " injected: " + id + "'); " +
            "    return 'success'; " +
            "  } catch(e) { " +
            "    console.error('Failed to inject " + key + ": ' + e); " +
            "    return 'error: ' + e; " +
            "  } " +
            "})();",
            value -> {
                android.util.Log.d("WebActivity", "localStorage injection result: " + value);
                // Verify it was set
                view.evaluateJavascript(
                    "(function() { return localStorage.getItem('" + key + "'); })();",
                    storedValue -> android.util.Log.d("WebActivity", "Verified localStorage " + key + ": " + storedValue)
                );
            }
        );
    }

    public static class WebAppInterface {
        private final Context mContext;

        public WebAppInterface(Context context) {
            this.mContext = context;
        }

        @JavascriptInterface
        public void showToast(String toast) {
            ((AppCompatActivity) mContext).finish();
        }

        @JavascriptInterface
        public void showAndroidToast(String toast) {
            Toast.makeText(mContext, toast + " asasa", Toast.LENGTH_SHORT).show();
        }

        @JavascriptInterface
        public void ok(String toast) {
            Toast.makeText(mContext, toast + mContext.getString(R.string.ok), Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    public void onBackPressed() {
        super.onBackPressed();
        finish();
    }
}