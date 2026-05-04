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
            
            // Re-inject agency ID before navigation if it's an agency URL
            if (urlNewString.contains("agency.luplive.com")) {
                String currentAgencyId = extractAgencyIdFromUrl(website);
                if (currentAgencyId != null && !currentAgencyId.isEmpty()) {
                    injectAgencyId(view, currentAgencyId);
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
            
            // Extract and inject agency ID into localStorage
            if (url.contains("agency.luplive.com")) {
                String agencyId = extractAgencyIdFromUrl(url);
                if (agencyId == null || agencyId.isEmpty()) {
                    // Try to get from original URL
                    agencyId = extractAgencyIdFromUrl(website);
                }
                
                if (agencyId != null && !agencyId.isEmpty()) {
                    injectAgencyId(view, agencyId);
                }
            }
        }
    }
    
    // Helper method to extract agency ID from URL
    private String extractAgencyIdFromUrl(String url) {
        if (url == null || !url.contains("?id=")) {
            return null;
        }
        
        try {
            String agencyId = url.substring(url.indexOf("?id=") + 4);
            // Remove any trailing parameters
            if (agencyId.contains("&")) {
                agencyId = agencyId.substring(0, agencyId.indexOf("&"));
            }
            return agencyId;
        } catch (Exception e) {
            android.util.Log.e("WebActivity", "Error extracting agency ID: " + e.getMessage());
            return null;
        }
    }
    
    // Helper method to inject agency ID into localStorage
    private void injectAgencyId(WebView view, String agencyId) {
        android.util.Log.d("WebActivity", "Injecting agencyId into localStorage: " + agencyId);
        
        // Inject agency ID into localStorage
        view.evaluateJavascript(
            "(function() { " +
            "  try { " +
            "    localStorage.setItem('agencyId', '" + agencyId + "'); " +
            "    console.log('Agency ID injected: " + agencyId + "'); " +
            "    return 'success'; " +
            "  } catch(e) { " +
            "    console.error('Failed to inject agency ID: ' + e); " +
            "    return 'error: ' + e; " +
            "  } " +
            "})();",
            value -> {
                android.util.Log.d("WebActivity", "localStorage injection result: " + value);
                // Verify it was set
                view.evaluateJavascript(
                    "(function() { return localStorage.getItem('agencyId'); })();",
                    storedValue -> android.util.Log.d("WebActivity", "Verified localStorage agencyId: " + storedValue)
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