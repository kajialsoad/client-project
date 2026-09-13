package com.live.luplive.profile.activity;

import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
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
    private boolean spinnerDismissed = false;
    private final Handler spinnerHandler = new Handler(Looper.getMainLooper());
    private final Runnable hideSpinnerRunnable = this::hideSpinner;
    private static final int SPINNER_TIMEOUT_MS = 4000;
    // Guards to prevent 401 / auth redirect loops (Req 7)
    private int authRetryCount = 0;
    private static final int MAX_AUTH_RETRY = 1;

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
        binding.webview.clearHistory();

        // Hardware layer ensures full GPU rendering for React SPAs, CSS3 animations, and iframes
        binding.webview.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        binding.webview.setBackgroundColor(Color.parseColor("#0F1219"));
        
        WebSettings settings = binding.webview.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);

        // Enable cookies and third-party cookies for the WebView to support cross-origin iframes
        android.webkit.CookieManager cookieManager = android.webkit.CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.LOLLIPOP) {
            cookieManager.setAcceptThirdPartyCookies(binding.webview, true);
        }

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
        scheduleSpinnerTimeout();
        binding.webview.loadUrl(url);
    }

    private void scheduleSpinnerTimeout() {
        spinnerHandler.removeCallbacks(hideSpinnerRunnable);
        spinnerHandler.postDelayed(hideSpinnerRunnable, SPINNER_TIMEOUT_MS);
    }

    private void hideSpinner() {
        spinnerDismissed = true;
        spinnerHandler.removeCallbacks(hideSpinnerRunnable);
        if (binding != null && binding.pd != null) {
            binding.pd.setVisibility(View.GONE);
        }
    }

    private class SafeWebViewClient extends WebViewClient {

        @Override
        public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) {
            // Accept SSL certificate to allow loading
            handler.proceed();
        }

        // Req 7: Detect 401/403 on the main document and break redirect loops.
        @Override
        public void onReceivedHttpError(WebView view,
                                        android.webkit.WebResourceRequest request,
                                        android.webkit.WebResourceResponse errorResponse) {
            super.onReceivedHttpError(view, request, errorResponse);
            if (request == null || !request.isForMainFrame() || errorResponse == null) {
                return;
            }
            int statusCode = errorResponse.getStatusCode();
            String failingUrl = request.getUrl() != null ? request.getUrl().toString() : "";
            android.util.Log.w("WebActivity", "HTTP " + statusCode + " on " + failingUrl);

            if (statusCode == 401 || statusCode == 403) {
                if (authRetryCount < MAX_AUTH_RETRY) {
                    authRetryCount++;
                    reinjectCredentialsAndReload(view);
                } else {
                    hideSpinner();
                    Toast.makeText(WebActivity.this,
                            getString(R.string.link_not_available),
                            Toast.LENGTH_LONG).show();
                }
            }
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String urlNewString) {
            android.util.Log.d("WebActivity", "Navigating to: " + urlNewString);
            
            if (urlNewString.startsWith("http://") || urlNewString.startsWith("https://")) {
                return false; // Let WebView load the URL natively. Avoids double loading / redirect loops.
            }
            
            try {
                Intent intent = new Intent(Intent.ACTION_VIEW, android.net.Uri.parse(urlNewString));
                view.getContext().startActivity(intent);
            } catch (Exception e) {
                android.util.Log.e("WebActivity", "Error handling custom URI scheme: " + e.getMessage());
            }
            return true;
        }

        @Override
        public void onPageStarted(WebView view, String url, Bitmap facIcon) {
            android.util.Log.d("WebActivity", "Page started: " + url);
            loadingFinished = false;
            if (!spinnerDismissed) {
                binding.pd.setVisibility(View.VISIBLE);
                scheduleSpinnerTimeout();
            }
        }

        @Override
        public void onPageCommitVisible(WebView view, String url) {
            hideSpinner();
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            android.util.Log.d("WebActivity", "Page finished: " + url);
            if (!redirect) loadingFinished = true;
            hideSpinner();
            redirect = false;

            if (url != null && (url.contains("homePage") || url.contains("phone-panel"))) {
                authRetryCount = 0;
            }
            
            // Extract and inject ID into localStorage based on URL
            String extractedId = extractIdFromUrl(url);
            if (extractedId == null || extractedId.isEmpty()) {
                extractedId = extractIdFromUrl(website);
            }

            if (extractedId != null && !extractedId.isEmpty()) {
                if (url != null && url.contains("agency.luplive.com")) {
                    injectId(view, extractedId, "agencyId");
                } else if (url != null && url.contains("bd.luplive.com")) {
                    injectId(view, extractedId, "bdId");
                } else if (url != null && url.contains("host.luplive.com")) {
                    injectId(view, extractedId, "hostId");
                } else if (url != null && url.contains("reseller.luplive.com")) {
                    injectId(view, extractedId, "resellerId");
                    injectId(view, extractedId, "agencyId");
                } else if (url != null && url.contains("coinseller.luplive.com")) {
                    injectId(view, extractedId, "coinSellerId");
                    injectId(view, extractedId, "agencyId");
                } else if (url != null && url.contains("admin.luplive.com") && url.contains("phone-panel")) {
                    injectId(view, extractedId, "managementAccountId");
                }
            }
        }
    }
    
    // Req 7: Re-load the original deep link so credentials get re-injected by
    // onPageFinished. Called at most MAX_AUTH_RETRY times to avoid loops.
    private void reinjectCredentialsAndReload(WebView view) {
        if (website == null || website.trim().isEmpty()) {
            return;
        }
        android.util.Log.d("WebActivity", "Re-injecting credentials and reloading: " + website);
        // Reset SPA one-shot reload guards so redirects fire again after re-auth.
        view.evaluateJavascript(
                "(function(){ try {" +
                "  window.__agencyIdReloaded = false;" +
                "  window.__bdIdReloaded = false;" +
                "  window.__hostIdReloaded = false;" +
                "  window.__resellerIdReloaded = false;" +
                "  window.__coinSellerIdReloaded = false;" +
                "} catch(e){} })();",
                null);
        view.loadUrl(website);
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

    @Override
    protected void onDestroy() {
        spinnerHandler.removeCallbacks(hideSpinnerRunnable);
        super.onDestroy();
    }
}