package com.live.luplive.live.activity;

import android.annotation.SuppressLint;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.text.TextUtils;
import android.util.Log;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityWebGameBinding;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.socket.MySocketManager;
import com.google.gson.JsonObject;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class WebGameActivity extends BaseActivity {
    private static final String TAG = "WebGameActivity";
    private static final String EXTERNAL_GAME_TOKEN = "bdfhg45hjfgjh";
    private ActivityWebGameBinding binding;
    private WebView webView;
    private SessionManager sessionManager;
    private String gameUrl;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_web_game);
        sessionManager = new SessionManager(this);

        gameUrl = getIntent().getStringExtra("game_url");
        if (TextUtils.isEmpty(gameUrl)) {
            Toast.makeText(this, "Game URL is missing", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }

        webView = binding.webViewGame;
        binding.closeBtn.setOnClickListener(v -> finish());

        if (webView != null) {
            webView.setBackgroundColor(Color.TRANSPARENT);
            final String introUserId = (sessionManager.getUser() != null && sessionManager.getUser().getUniqueId() != null)
                    ? sessionManager.getUser().getUniqueId() : "0";
            webView.setWebViewClient(new SafeWebViewClient(introUserId));
            webView.setWebChromeClient(new android.webkit.WebChromeClient());

            android.webkit.WebSettings settings = webView.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(true);
            settings.setDatabaseEnabled(true);
            settings.setAllowFileAccess(true);
            settings.setAllowContentAccess(true);
            settings.setLoadWithOverviewMode(true);
            settings.setUseWideViewPort(true);
            settings.setBuiltInZoomControls(false);
            settings.setDisplayZoomControls(false);
            settings.setSupportZoom(false);
            settings.setDefaultTextEncodingName("utf-8");
            settings.setJavaScriptCanOpenWindowsAutomatically(true);
            settings.setMediaPlaybackRequiresUserGesture(false);
            settings.setCacheMode(android.webkit.WebSettings.LOAD_DEFAULT);

            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.LOLLIPOP) {
                settings.setMixedContentMode(android.webkit.WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
                CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);
            }

            if (gameUrl.contains("lucky-fruit.vercel.app") || gameUrl.contains("funint.site")) {
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("token", EXTERNAL_GAME_TOKEN);
                jsonObject.addProperty("userid", introUserId);

                String username = sessionManager.getUser() != null && sessionManager.getUser().getName() != null ? sessionManager.getUser().getName() : "User";
                jsonObject.addProperty("username", username);

                String avatar = sessionManager.getUser() != null && sessionManager.getUser().getImage() != null ? sessionManager.getUser().getImage() : "";
                jsonObject.addProperty("avater", avatar);

                double balance = sessionManager.getUser() != null ? sessionManager.getUser().getDiamond() : 0;
                jsonObject.addProperty("balance", balance);

                Log.d(TAG, "🎮 External Game validation Request: " + jsonObject.toString());

                RetrofitBuilder.create().validateExternalGameUser(jsonObject)
                    .enqueue(new Callback<JsonObject>() {
                        @Override
                        public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                            if (response.isSuccessful() && response.body() != null) {
                                JsonObject body = response.body();
                                if (body.has("status") && body.get("status").getAsBoolean()) {
                                    String tempUrl = gameUrl;
                                    if (tempUrl.contains("?")) {
                                        tempUrl += "&userid=" + introUserId + "&token=" + EXTERNAL_GAME_TOKEN;
                                    } else {
                                        tempUrl += "?userid=" + introUserId + "&token=" + EXTERNAL_GAME_TOKEN;
                                    }

                                    final String finalUrl = tempUrl;
                                    Log.d(TAG, "🎮 Loading External Game URL: " + finalUrl);

                                    webView.post(() -> webView.loadUrl(finalUrl));
                                    return;
                                }
                            }
                            finish();
                        }

                        @Override
                        public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                            finish();
                        }
                    });
            } else {
                String finalUrl = gameUrl + "?id=" + introUserId;
                Log.d(TAG, "🎮 Loading Game URL: " + finalUrl);
                webView.loadUrl(finalUrl);
            }

            WebView.setWebContentsDebuggingEnabled(true);
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.loadUrl("about:blank");
            webView.clearHistory();
            webView.removeAllViews();
            webView.destroy();
            webView = null;
        }

        // Trigger user coin update socket emission when game activity closes
        if (sessionManager != null && sessionManager.getUser() != null) {
            try {
                if (MySocketManager.getInstance().getSocket() != null) {
                    MySocketManager.getInstance().getSocket().emit(Const.USER_COIN_UPDATE, sessionManager.getUser().getId());
                    Log.d(TAG, "🎮 Emitted USER_COIN_UPDATE event on exiting WebGameActivity");
                }
            } catch (Exception e) {
                e.printStackTrace();
            }
        }
        super.onDestroy();
    }

    private class SafeWebViewClient extends WebViewClient {
        private final String introUserId;

        SafeWebViewClient(String introUserId) {
            this.introUserId = introUserId;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            if (request != null && request.getUrl() != null && isIntroApi(request.getUrl())) {
                return buildIntroSuccessResponse();
            }
            return super.shouldInterceptRequest(view, request);
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, String url) {
            if (url != null && isIntroApi(Uri.parse(url))) {
                return buildIntroSuccessResponse();
            }
            return super.shouldInterceptRequest(view, url);
        }

        @Override
        public void onPageStarted(WebView view, String url, Bitmap favicon) {
            Log.d(TAG, "🎮 Page Started: " + url);
            binding.loader.setVisibility(View.VISIBLE);
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            Log.d(TAG, "✅ Page Finished: " + url);
            if (binding.loader != null) {
                binding.loader.postDelayed(() -> binding.loader.setVisibility(View.GONE), 250);
            }
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.M) {
                Log.e(TAG, "❌ WebView Error: " + error.getErrorCode() + " URL: " + request.getUrl());
            }
            binding.loader.setVisibility(View.GONE);
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            if (view != null) view.destroy();
            return true;
        }

        private boolean isIntroApi(Uri uri) {
            return uri != null
                    && "funint.site".equalsIgnoreCase(uri.getHost())
                    && uri.getPath() != null
                    && uri.getPath().contains("/api/intro");
        }

        private WebResourceResponse buildIntroSuccessResponse() {
            String body = "{\"status\":true,\"user_id\":" + introUserId + "}";
            ByteArrayInputStream inputStream = new ByteArrayInputStream(body.getBytes(StandardCharsets.UTF_8));
            WebResourceResponse response = new WebResourceResponse("application/json", "utf-8", inputStream);

            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.LOLLIPOP) {
                Map<String, String> headers = new HashMap<>();
                headers.put("Access-Control-Allow-Origin", "*");
                headers.put("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
                headers.put("Access-Control-Allow-Headers", "*");
                response.setResponseHeaders(headers);
                response.setStatusCodeAndReasonPhrase(200, "OK");
            }
            return response;
        }
    }
}
