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

        // Software layer avoids purple/pink stripe corruption on some devices & screen mirrors
        binding.webview.setLayerType(View.LAYER_TYPE_SOFTWARE, null);
        
        WebSettings settings = binding.webview.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true); // Enable Database storage (crucial for modern WebApps / IndexedDB)
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT); // Enable caching for instant page load

        // Enable cookies and third-party cookies for the WebView to prevent slow/blocked API requests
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
        binding.webview.loadUrl(url);
    }

    private class SafeWebViewClient extends WebViewClient {

        @Override
        public void onReceivedSslError(WebView view, SslErrorHandler handler, SslError error) {
            // Accept SSL certificate to allow loading
            handler.proceed();
        }

        // Req 7: Detect 401/403 on the main document and break redirect loops.
        // The panels authenticate via an ID injected into localStorage. If that
        // ID is missing/expired the SPA can bounce between login <-> home
        // endlessly. We retry once (re-injecting the ID) and then stop.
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
                    // Re-inject credentials from the original deep link and reload once.
                    reinjectCredentialsAndReload(view);
                } else {
                    binding.pd.setVisibility(View.GONE);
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
            binding.pd.setVisibility(View.VISIBLE);
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            android.util.Log.d("WebActivity", "Page finished: " + url);
            if (!redirect) loadingFinished = true;
            binding.pd.setVisibility(View.GONE);
            redirect = false;

            // Req 7: reaching an authenticated panel page means auth succeeded,
            // so clear the retry guard for any future 401 within this session.
            if (url != null && (url.contains("homePage") || url.contains("phone-panel"))) {
                authRetryCount = 0;
            }
            
            // Extract and inject ID into localStorage based on URL
            if (url.contains("agency.luplive.com")) {
                String agencyId = extractIdFromUrl(url);
                if (agencyId == null || agencyId.isEmpty()) {
                    // Try to get from original URL
                    agencyId = extractIdFromUrl(website);
                }
                
                if (agencyId != null && !agencyId.isEmpty()) {
                    injectId(view, agencyId, "agencyId");
                    // Reload once so React SPA picks agencyId from localStorage reliably
                    view.evaluateJavascript(
                        "(function(){" +
                        "  try {" +
                        "    if (!window.__agencyIdReloaded) {" +
                        "      window.__agencyIdReloaded = true;" +
                        "      var path = window.location.pathname || '/';" +
                        "      if (path === '/' || path === '') {" +
                        "        window.location.replace('/agencypanel/homePage?id=" + agencyId + "');" +
                        "      }" +
                        "    }" +
                        "  } catch(e) {}" +
                        "})();",
                        null
                    );
                }
            } else if (url.contains("bd.luplive.com")) {
                String bdId = extractIdFromUrl(url);
                if (bdId == null || bdId.isEmpty()) {
                    bdId = extractIdFromUrl(website);
                }
                if (bdId != null && !bdId.isEmpty()) {
                    injectId(view, bdId, "bdId");
                    view.evaluateJavascript(
                        "(function(){" +
                        "  try {" +
                        "    if (!window.__bdIdReloaded) {" +
                        "      window.__bdIdReloaded = true;" +
                        "      var path = window.location.pathname || '/';" +
                        "      if (path === '/' || path === '') {" +
                        "        window.location.replace('/bdpanel/homePage?id=" + bdId + "');" +
                        "      }" +
                        "    }" +
                        "  } catch(e) {}" +
                        "})();",
                        null
                    );
                }
            } else if (url.contains("host.luplive.com")) {
                String hostId = extractIdFromUrl(url);
                if (hostId == null || hostId.isEmpty()) {
                    // Try to get from original URL
                    hostId = extractIdFromUrl(website);
                }
                
                if (hostId != null && !hostId.isEmpty()) {
                    injectId(view, hostId, "hostId");
                    view.evaluateJavascript(
                        "(function(){" +
                        "  try {" +
                        "    if (!window.__hostIdReloaded) {" +
                        "      window.__hostIdReloaded = true;" +
                        "      var path = window.location.pathname || '/';" +
                        "      if (path === '/' || path === '' || path.indexOf('hostlogin') >= 0) {" +
                        "        window.location.replace('/host/homePage?id=" + hostId + "');" +
                        "      }" +
                        "    }" +
                        "  } catch(e) {}" +
                        "})();",
                        null
                    );
                }
            } else if (url.contains("reseller.luplive.com")) {
                String resellerId = extractIdFromUrl(url);
                if (resellerId == null || resellerId.isEmpty()) {
                    resellerId = extractIdFromUrl(website);
                }
                if (resellerId != null && !resellerId.isEmpty()) {
                    injectId(view, resellerId, "resellerId");
                    injectId(view, resellerId, "agencyId");
                    view.evaluateJavascript(
                        "(function(){" +
                        "  try {" +
                        "    if (!window.__resellerIdReloaded) {" +
                        "      window.__resellerIdReloaded = true;" +
                        "      var path = window.location.pathname || '/';" +
                        "      if (path === '/' || path === '') {" +
                        "        window.location.replace('/resellerpanel/homePage?id=" + resellerId + "');" +
                        "      }" +
                        "    }" +
                        "  } catch(e) {}" +
                        "})();",
                        null
                    );
                }
            } else if (url.contains("coinseller.luplive.com")) {
                String coinSellerId = extractIdFromUrl(url);
                if (coinSellerId == null || coinSellerId.isEmpty()) {
                    coinSellerId = extractIdFromUrl(website);
                }
                if (coinSellerId != null && !coinSellerId.isEmpty()) {
                    injectId(view, coinSellerId, "coinSellerId");
                    injectId(view, coinSellerId, "agencyId");
                    view.evaluateJavascript(
                        "(function(){" +
                        "  try {" +
                        "    if (!window.__coinSellerIdReloaded) {" +
                        "      window.__coinSellerIdReloaded = true;" +
                        "      var path = window.location.pathname || '/';" +
                        "      if (path === '/' || path === '') {" +
                        "        window.location.replace('/coinsellerpanel/homePage?id=" + coinSellerId + "');" +
                        "      }" +
                        "    }" +
                        "  } catch(e) {}" +
                        "})();",
                        null
                    );
                }
            } else if (url.contains("admin.luplive.com") && url.contains("phone-panel")) {
                String panelId = extractIdFromUrl(url);
                if (panelId == null || panelId.isEmpty()) {
                    panelId = extractIdFromUrl(website);
                }
                if (panelId != null && !panelId.isEmpty()) {
                    injectId(view, panelId, "managementAccountId");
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
}