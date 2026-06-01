package com.live.luplive.popups;

import android.app.Dialog;
import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.text.TextUtils;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.PopupSvgaPreviewBinding;
import com.live.luplive.utils.SvgaCacheManager;
import com.opensource.svgaplayer.SVGADrawable;
import com.opensource.svgaplayer.SVGADynamicEntity;
import com.opensource.svgaplayer.SVGAImageView;
import com.opensource.svgaplayer.SVGAParser;
import com.opensource.svgaplayer.SVGAVideoEntity;

import java.net.URL;

public class PopupSvgaPreview {
    private static final String TAG = "PopupSvgaPreview";
    private SessionManager sessionManager;
    private Dialog dialog;
    private long animationDurationMillis;

    private String buildAbsoluteUrl(String path) {
        if (TextUtils.isEmpty(path)) {
            return "";
        }
        String normalized = path.replace("\\", "/");
        if (normalized.startsWith("http://") || normalized.startsWith("https://")) {
            return normalized;
        }
        String base = BuildConfig.BASE_URL != null ? BuildConfig.BASE_URL.trim() : "";
        if (base.endsWith("/")) {
            base = base.substring(0, base.length() - 1);
        }
        if (normalized.startsWith("/")) {
            normalized = normalized.substring(1);
        }
        return base + "/" + normalized;
    }

    public PopupSvgaPreview(Context context, String svgaImage, String avatarFrame, String userImage) {
        if (context == null) {
            Log.e(TAG, "Context is null.");
            return;
        }

        sessionManager = new SessionManager(context);
        dialog = new Dialog(context, android.R.style.Theme_Translucent_NoTitleBar_Fullscreen);

        LayoutInflater inflater = (LayoutInflater) context.getSystemService(Context.LAYOUT_INFLATER_SERVICE);
        if (inflater == null) {
            Log.e(TAG, "Failed to get LayoutInflater.");
            return;
        }

        PopupSvgaPreviewBinding binding = DataBindingUtil.inflate(inflater, R.layout.popup_svga_preview, null, false);
        if (binding == null) {
            Log.e(TAG, "Failed to bind layout.");
            return;
        }

        dialog.setCancelable(true);
        dialog.setCanceledOnTouchOutside(true);
        dialog.setContentView(binding.getRoot());

        SVGAImageView imageView = binding.svgImage;
        if (imageView == null) {
            Log.e(TAG, "SVG ImageView is null.");
            return;
        }

        loadSvgaAnimation(context, svgaImage, imageView, binding);

        binding.userName.setText(sessionManager.getUser() != null ? sessionManager.getUser().getName() : "Unknown User");
        loadImages(context, userImage, avatarFrame, binding);

        setupAnimations(context, binding);

        dialog.setOnDismissListener(dialogInterface -> {
            if (imageView != null) {
                imageView.stopAnimation();
                imageView.clearAnimation();
            }
        });

        dialog.show();
    }

    private void loadSvgaAnimation(Context context, String svgaImage, SVGAImageView imageView, PopupSvgaPreviewBinding binding) {
        try {
            String absoluteUrl = buildAbsoluteUrl(svgaImage);
            if (TextUtils.isEmpty(absoluteUrl)) {
                Log.e(TAG, "SVGA image is empty.");
                return;
            }

            if (!SvgaCacheManager.isCached(absoluteUrl, context)) {
                SvgaCacheManager.downloadAndCacheSvga(absoluteUrl, context);
            }

            SvgaCacheManager.decodeSvgaFromCache(context, absoluteUrl, new SVGAParser.ParseCompletion() {
                @Override
                public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                    if (svgaVideoEntity == null) {
                        Log.e(TAG, "SVGA video entity is null.");
                        return;
                    }

                    SVGADynamicEntity dynamicEntity = new SVGADynamicEntity();
                    dynamicEntity.setDynamicImage(absoluteUrl, "99");

                    SVGADrawable drawable = new SVGADrawable(svgaVideoEntity, dynamicEntity);
                    imageView.setImageDrawable(drawable);
                    imageView.startAnimation();

                    animationDurationMillis = (svgaVideoEntity.getFrames() / svgaVideoEntity.getFPS()) * 1000L;
                    new Handler(Looper.getMainLooper()).postDelayed(() -> {
                        if (imageView != null) {
                            imageView.setVisibility(View.GONE);
                            imageView.clear();
                        }
                        if (dialog != null && dialog.isShowing()) {
                            dialog.dismiss();
                        }
                    }, animationDurationMillis);
                }

                @Override
                public void onError() {
                    Log.e(TAG, "Error loading SVGA animation from cache, fallback to URL: " + absoluteUrl);
                    try {
                        SVGAParser parser = new SVGAParser(context);
                        parser.decodeFromURL(new URL(absoluteUrl), new SVGAParser.ParseCompletion() {
                            @Override
                            public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                                SVGADrawable drawable = new SVGADrawable(svgaVideoEntity);
                                imageView.setImageDrawable(drawable);
                                imageView.startAnimation();

                                animationDurationMillis = (svgaVideoEntity.getFrames() / svgaVideoEntity.getFPS()) * 1000L;
                                new Handler(Looper.getMainLooper()).postDelayed(() -> {
                                    if (imageView != null) {
                                        imageView.setVisibility(View.GONE);
                                        imageView.clear();
                                    }
                                    if (dialog != null && dialog.isShowing()) {
                                        dialog.dismiss();
                                    }
                                }, animationDurationMillis);
                            }

                            @Override
                            public void onError() {
                                Log.e(TAG, "Error loading SVGA animation from URL: " + absoluteUrl);
                            }
                        }, null);
                    } catch (Exception e) {
                        Log.e(TAG, "Unexpected error occurred while loading SVGA animation fallback.", e);
                    }
                }
            });
        } catch (Exception e) {
            Log.e(TAG, "Unexpected error occurred while loading SVGA animation.", e);
        }
    }

    private void loadImages(Context context, String userImage, String avatarFrame, PopupSvgaPreviewBinding binding) {
        try {
            if (context != null) {
                Glide.with(context).load(userImage)
                        .circleCrop()
                        .into(binding.userImage);
                Glide.with(context).load(buildAbsoluteUrl(avatarFrame))
                        .into(binding.avatarFrameImage);
            }
        } catch (Exception e) {
            Log.e(TAG, "Error loading images into the views.", e);
        }
    }

    private void setupAnimations(Context context, PopupSvgaPreviewBinding binding) {
        if (context != null && binding != null) {
            Animation animation = AnimationUtils.loadAnimation(context, R.anim.slide_in_right);
            if (animation != null) {
                animation.setFillAfter(true);
                binding.nameLyt.startAnimation(animation);
            }
            binding.btnClose.setOnClickListener(v -> {
                if (dialog != null) {
                    dialog.dismiss();
                }
            });
        } else {
            Log.e(TAG, "Context or binding is null during animation setup.");
        }
    }
}
