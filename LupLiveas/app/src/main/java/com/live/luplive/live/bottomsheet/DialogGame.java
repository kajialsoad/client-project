package com.live.luplive.live.bottomsheet;

import android.annotation.SuppressLint;
import android.app.Dialog;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.Window;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.DialogGameBinding;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.google.gson.JsonObject;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class DialogGame {
    private static final String TAG = "DialogGame";
    private DialogGameBinding binding;
    private Dialog dialog;
    private WebView webView;

    @SuppressLint("SetJavaScriptEnabled")
    public DialogGame(@NonNull Context context, @NonNull String gameUrl, @NonNull OnDialogDismissListener onDialogDismissListener) {
        SessionManager sessionManager = new SessionManager(context);

        dialog = new Dialog(context);
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE);
        dialog.setCancelable(true);
        dialog.setCanceledOnTouchOutside(true);

        if (dialog.getWindow() != null) {
            dialog.getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        }

        binding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.dialog_game, null, false);
        dialog.setContentView(binding.getRoot());

        // WebView setup
        webView = binding.webViewGame;
        if (webView != null) {
            webView.setBackgroundColor(Color.TRANSPARENT);
            webView.setWebViewClient(new SafeWebViewClient());
            webView.setWebChromeClient(new android.webkit.WebChromeClient());
            
            // Enable JavaScript and all necessary storage/access settings for modern SPAs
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
            
            // Enable mixed content (HTTP + HTTPS)
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.LOLLIPOP) {
                settings.setMixedContentMode(android.webkit.WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
                CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true);
            }
            
            String userId = (sessionManager.getUser() != null && sessionManager.getUser().getUniqueId() != null)
                    ? sessionManager.getUser().getUniqueId() : "";

            if (gameUrl != null && (gameUrl.contains("lucky-fruit.vercel.app") || gameUrl.contains("funint.site"))) {
                // External game API integration with our backend
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("token", "187871878");
                jsonObject.addProperty("userid", userId);
                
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
                                        tempUrl += "&userid=" + userId + "&token=187871878";
                                    } else {
                                        tempUrl += "?userid=" + userId + "&token=187871878";
                                    }
                                    
                                    final String finalUrl = tempUrl;
                                    Log.d(TAG, "🎮 Loading External Game URL: " + finalUrl);
                                    
                                    // Make sure we load the URL on the main thread
                                    webView.post(() -> {
                                        webView.loadUrl(finalUrl);
                                    });
                                    return;
                                } else {
                                    Log.e(TAG, "❌ External game validation failed: status is false or missing");
                                    if (body.has("message")) {
                                        Log.e(TAG, "❌ Error message: " + body.get("message").getAsString());
                                    }
                                }
                            } else {
                                Log.e(TAG, "❌ External game validation response unsuccessful. Code: " + response.code());
                                try {
                                    if (response.errorBody() != null) {
                                        Log.e(TAG, "❌ Error Body: " + response.errorBody().string());
                                    }
                                } catch (Exception e) {
                                    e.printStackTrace();
                                }
                            }
                            
                            // If validation fails, dismiss the dialog
                            webView.post(() -> {
                                dismiss(onDialogDismissListener);
                            });
                        }

                        @Override
                        public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                            Log.e(TAG, "❌ External game validation error", t);
                            webView.post(() -> {
                                dismiss(onDialogDismissListener);
                            });
                        }
                    });
            } else {
                String finalUrl = gameUrl + "?id=" + userId;
                
                Log.d(TAG, "🎮 Loading Game URL: " + finalUrl);
                Log.d(TAG, "🎮 Game URL: " + gameUrl);
                Log.d(TAG, "🎮 User ID: " + userId);
                
                webView.loadUrl(finalUrl);
            }
            
            WebView.setWebContentsDebuggingEnabled(true);
        }

        binding.loader.setVisibility(View.VISIBLE);

        binding.closeBtn.setOnClickListener(v -> dismiss(onDialogDismissListener));
        dialog.setOnDismissListener(d -> dismiss(onDialogDismissListener));

        dialog.setOnKeyListener((dialogInterface, keyCode, event) -> {
            if (keyCode == android.view.KeyEvent.KEYCODE_BACK) {
                // Prevent closing with back button
                return true;
            }
            return false;
        });

        if (!dialog.isShowing()) {
            dialog.show();
        }
    }

    private void dismiss(OnDialogDismissListener onDialogDismissListener) {
        if (webView != null) {
            webView.loadUrl("about:blank");
            webView.clearHistory();
            webView.removeAllViews();
            webView.destroy();
            webView = null;
        }
        if (dialog != null && dialog.isShowing()) {
            dialog.dismiss();
        }
        if (onDialogDismissListener != null) {
            onDialogDismissListener.onDismiss();
        }
    }

    private class SafeWebViewClient extends WebViewClient {
        @Override
        public void onPageStarted(WebView view, String url, Bitmap favicon) {
            Log.d(TAG, "🎮 Page Started: " + url);
            if (binding != null) binding.loader.setVisibility(View.VISIBLE);
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            return false;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, String url) {
            return false;
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            Log.d(TAG, "✅ Page Finished: " + url);
            // Hide loader with postDelayed to ensure JS has time to render
            if (binding != null && binding.loader != null) {
                binding.loader.postDelayed(() -> binding.loader.setVisibility(View.GONE), 500);
            }
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.M) {
                // Only log the error code to prevent huge dumps from HTML bodies
                Log.e(TAG, "❌ WebView Error: " + error.getErrorCode());
                Log.e(TAG, "❌ Failed URL: " + request.getUrl());
            } else {
                Log.e(TAG, "❌ WebView Error: " + (error != null ? error.getErrorCode() : "unknown"));
            }
            if (binding != null && binding.loader != null) {
                binding.loader.setVisibility(View.GONE);
            }
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            Log.e(TAG, "❌ WebView RenderProcessGone: " + (detail != null ? detail.toString() : "unknown"));
            if (view != null) view.destroy();
            return true;
        }
    }

    public interface OnDialogDismissListener {
        void onDismiss();
    }
}

