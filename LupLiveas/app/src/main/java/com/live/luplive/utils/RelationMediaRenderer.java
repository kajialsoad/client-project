package com.live.luplive.utils;

import android.content.Context;
import android.util.LruCache;
import android.graphics.drawable.Animatable;
import android.graphics.drawable.AnimatedImageDrawable;
import android.text.TextUtils;
import android.graphics.drawable.Drawable;
import android.graphics.ImageDecoder;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.widget.ImageView;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.engine.DiskCacheStrategy;
import com.bumptech.glide.load.resource.gif.GifDrawable;
import com.bumptech.glide.request.target.CustomTarget;
import com.bumptech.glide.request.transition.Transition;
import com.live.luplive.R;
import com.opensource.svgaplayer.SVGADrawable;
import com.opensource.svgaplayer.SVGAImageView;
import com.opensource.svgaplayer.SVGAParser;
import com.opensource.svgaplayer.SVGAVideoEntity;

import java.net.URL;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;

public final class RelationMediaRenderer {

    private static final OkHttpClient HTTP_CLIENT = new OkHttpClient();
    private static final ExecutorService MEDIA_EXECUTOR = Executors.newCachedThreadPool();
    private static final Handler MAIN_HANDLER = new Handler(Looper.getMainLooper());
    private static final LruCache<String, byte[]> IMAGE_BYTE_CACHE = new LruCache<String, byte[]>(12 * 1024 * 1024) {
        @Override
        protected int sizeOf(String key, byte[] value) {
            return value == null ? 0 : value.length;
        }
    };

    private RelationMediaRenderer() {
    }

    public static void clear(SVGAImageView imageView) {
        if (imageView == null) return;
        try {
            imageView.stopAnimation(true);
        } catch (Exception ignored) {
        }
        try {
            imageView.clear();
        } catch (Exception ignored) {
        }
    }

    public static void clear(ImageView imageView) {
        if (imageView instanceof SVGAImageView) {
            clear((SVGAImageView) imageView);
            return;
        }
        if (imageView != null) {
            imageView.setImageDrawable(null);
        }
    }

    public static void preload(Context context, String mediaPath) {
        if (context == null || TextUtils.isEmpty(mediaPath)) return;
        final String absoluteUrl = Urls.toAbsolute(mediaPath);
        if (TextUtils.isEmpty(absoluteUrl)) return;
        Context appContext = context.getApplicationContext() != null ? context.getApplicationContext() : context;
        if (Urls.isSvga(mediaPath) || Urls.isSvga(absoluteUrl)) {
            SvgaCacheManager.downloadAndCacheSvga(absoluteUrl, appContext);
            return;
        }
        Glide.with(appContext)
                .load(absoluteUrl)
                .diskCacheStrategy(DiskCacheStrategy.ALL)
                .preload();
    }

    public static void render(Context context, SVGAImageView imageView, String mediaPath, int placeholderRes) {
        if (context == null || imageView == null) return;

        clear(imageView);
        imageView.setScaleType(ImageView.ScaleType.FIT_CENTER);

        if (TextUtils.isEmpty(mediaPath)) {
            imageView.setImageResource(placeholderRes);
            return;
        }

        final String absoluteUrl = Urls.toAbsolute(mediaPath);
        if (Urls.isSvga(mediaPath) || Urls.isSvga(absoluteUrl)) {
            renderSvga(context, imageView, absoluteUrl, placeholderRes);
            return;
        }

        if (shouldDecodeWithImageDecoder(absoluteUrl)) {
            renderWithImageDecoder(imageView, absoluteUrl, placeholderRes);
            return;
        }

        Glide.with(context)
                .asDrawable()
                .load(absoluteUrl)
                .diskCacheStrategy(DiskCacheStrategy.ALL)
                .placeholder(placeholderRes)
                .error(placeholderRes)
                .into(new CustomTarget<Drawable>() {
                    @Override
                    public void onResourceReady(Drawable resource, Transition<? super Drawable> transition) {
                        imageView.setImageDrawable(resource);
                        startAnimatedDrawableIfNeeded(resource);
                        imageView.invalidate();
                    }

                    @Override
                    public void onLoadCleared(Drawable placeholder) {
                        Drawable current = imageView.getDrawable();
                        stopAnimatedDrawableIfNeeded(current);
                        if (placeholder != null) {
                            imageView.setImageDrawable(placeholder);
                        } else if (placeholderRes != 0) {
                            imageView.setImageResource(placeholderRes);
                        }
                    }

                    @Override
                    public void onLoadFailed(Drawable errorDrawable) {
                        super.onLoadFailed(errorDrawable);
                        Drawable current = imageView.getDrawable();
                        stopAnimatedDrawableIfNeeded(current);
                        if (errorDrawable != null) {
                            imageView.setImageDrawable(errorDrawable);
                        } else if (placeholderRes != 0) {
                            imageView.setImageResource(placeholderRes);
                        }
                    }
                });
    }

    public static void render(Context context, ImageView imageView, String mediaPath, int placeholderRes) {
        if (imageView instanceof SVGAImageView) {
            render(context, (SVGAImageView) imageView, mediaPath, placeholderRes);
            return;
        }
        if (context == null || imageView == null) {
            return;
        }
        clear(imageView);
        if (TextUtils.isEmpty(mediaPath)) {
            imageView.setImageResource(placeholderRes);
            return;
        }
        String absoluteUrl = Urls.toAbsolute(mediaPath);
        Glide.with(context)
                .load(TextUtils.isEmpty(absoluteUrl) ? mediaPath : absoluteUrl)
                .diskCacheStrategy(DiskCacheStrategy.ALL)
                .placeholder(placeholderRes)
                .error(placeholderRes)
                .into(imageView);
    }

    public static void render(Context context, SVGAImageView imageView, String mediaPath, int placeholderRes, boolean ignored) {
        render(context, imageView, mediaPath, placeholderRes);
    }

    private static boolean shouldDecodeWithImageDecoder(String url) {
        if (TextUtils.isEmpty(url)) return false;
        String lower = url.toLowerCase(Locale.US);
        return lower.endsWith(".webp") || lower.endsWith(".gif");
    }

    private static void renderWithImageDecoder(SVGAImageView imageView, String absoluteUrl, int placeholderRes) {
        imageView.setTag(absoluteUrl);
        if (placeholderRes != 0) {
            imageView.setImageResource(placeholderRes);
        }

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
            Glide.with(imageView.getContext())
                    .asDrawable()
                    .load(absoluteUrl)
                    .diskCacheStrategy(DiskCacheStrategy.ALL)
                    .into(imageView);
            return;
        }

        MEDIA_EXECUTOR.execute(() -> {
            try {
                byte[] bytes = IMAGE_BYTE_CACHE.get(absoluteUrl);
                if (bytes == null || bytes.length == 0) {
                    Request request = new Request.Builder().url(absoluteUrl).build();
                    try (Response response = HTTP_CLIENT.newCall(request).execute()) {
                        if (!response.isSuccessful() || response.body() == null) {
                            throw new IllegalStateException("HTTP " + response.code());
                        }
                        bytes = response.body().bytes();
                        if (bytes != null && bytes.length > 0) {
                            IMAGE_BYTE_CACHE.put(absoluteUrl, bytes);
                        }
                    }
                }

                if (bytes == null || bytes.length == 0) {
                    throw new IllegalStateException("Empty image bytes");
                }

                byte[] finalBytes = bytes;
                ImageDecoder.Source source = ImageDecoder.createSource(java.nio.ByteBuffer.wrap(finalBytes));
                Drawable drawable = ImageDecoder.decodeDrawable(source);

                MAIN_HANDLER.post(() -> {
                    Object currentTag = imageView.getTag();
                    if (!(currentTag instanceof String) || !absoluteUrl.equals(currentTag)) {
                        return;
                    }
                    imageView.setImageDrawable(drawable);
                    startAnimatedDrawableIfNeeded(drawable);
                    imageView.invalidate();
                });
            } catch (Exception ignored) {
                MAIN_HANDLER.post(() -> {
                    Object currentTag = imageView.getTag();
                    if (!(currentTag instanceof String) || !absoluteUrl.equals(currentTag)) {
                        return;
                    }

                    Glide.with(imageView.getContext())
                            .asDrawable()
                            .load(absoluteUrl)
                            .diskCacheStrategy(DiskCacheStrategy.ALL)
                            .placeholder(placeholderRes)
                            .error(placeholderRes)
                            .into(imageView);
                });
            }
        });
    }

    private static void startAnimatedDrawableIfNeeded(Drawable resource) {
        if (resource == null) return;

        if (resource instanceof GifDrawable) {
            ((GifDrawable) resource).start();
            return;
        }

        if (resource instanceof AnimatedImageDrawable) {
            ((AnimatedImageDrawable) resource).start();
            return;
        }

        if (resource instanceof Animatable) {
            ((Animatable) resource).start();
        }
    }

    private static void stopAnimatedDrawableIfNeeded(Drawable resource) {
        if (resource instanceof Animatable) {
            ((Animatable) resource).stop();
        }
    }

    private static void renderSvga(
            Context context,
            SVGAImageView imageView,
            String absoluteUrl,
            int placeholderRes
    ) {
        imageView.setImageResource(placeholderRes);
        SvgaCacheManager.downloadAndCacheSvga(absoluteUrl, context);
        SvgaCacheManager.decodeSvgaFromCache(context, absoluteUrl, new SVGAParser.ParseCompletion() {
            @Override
            public void onComplete(SVGAVideoEntity videoItem) {
                imageView.setImageDrawable(new SVGADrawable(videoItem));
                imageView.startAnimation();
            }

            @Override
            public void onError() {
                try {
                    SVGAParser parser = new SVGAParser(context);
                    parser.decodeFromURL(new URL(absoluteUrl), new SVGAParser.ParseCompletion() {
                        @Override
                        public void onComplete(SVGAVideoEntity videoItem) {
                            imageView.setImageDrawable(new SVGADrawable(videoItem));
                            imageView.startAnimation();
                        }

                        @Override
                        public void onError() {
                            imageView.setImageResource(placeholderRes != 0 ? placeholderRes : R.drawable.bg_circle_light);
                        }
                    }, null);
                } catch (Exception ignored) {
                    imageView.setImageResource(placeholderRes != 0 ? placeholderRes : R.drawable.bg_circle_light);
                }
            }
        });
    }
}
