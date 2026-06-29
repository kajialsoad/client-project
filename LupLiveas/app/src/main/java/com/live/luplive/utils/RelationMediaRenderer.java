package com.live.luplive.utils;

import android.content.Context;
import android.util.LruCache;
import android.graphics.Bitmap;
import android.graphics.drawable.Animatable;
import android.graphics.drawable.AnimatedImageDrawable;
import android.graphics.drawable.BitmapDrawable;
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
    // Keeps already-decoded SVGA entities in memory so reopening a screen shows them instantly
    // (no network, no disk read, no re-decode).
    private static final LruCache<String, SVGAVideoEntity> SVGA_ENTITY_CACHE = new LruCache<>(40);

    private RelationMediaRenderer() {
    }

    public static void clear(SVGAImageView imageView) {
        if (imageView == null) return;
        try {
            imageView.setTag(null);
        } catch (Exception ignored) {
        }
        try {
            imageView.stopAnimation(true);
        } catch (Exception ignored) {
        }
        try {
            imageView.clear();
        } catch (Exception ignored) {
        }
    }

    public static void render(Context context, SVGAImageView imageView, String mediaPath, int placeholderRes) {
        render(context, imageView, mediaPath, placeholderRes, true);
    }

    public static void render(Context context, SVGAImageView imageView, String mediaPath, int placeholderRes, boolean playAnimation) {
        if (context == null || imageView == null) return;
        if (isActivityDestroyed(context)) return;

        final String absoluteUrl = TextUtils.isEmpty(mediaPath) ? "" : Urls.toAbsolute(mediaPath);
        final String tagValue = absoluteUrl + (playAnimation ? "_play" : "_static");
        Object currentTag = imageView.getTag();
        if (currentTag instanceof String && tagValue.equals(currentTag)) {
            // Already rendering/rendered this exact URL and animation setting, do not interrupt.
            return;
        }

        clear(imageView);
        imageView.setTag(tagValue);
        imageView.setScaleType(ImageView.ScaleType.FIT_CENTER);

        if (TextUtils.isEmpty(mediaPath)) {
            imageView.setImageResource(placeholderRes);
            return;
        }

        if (Urls.isSvga(mediaPath) || Urls.isSvga(absoluteUrl)) {
            renderSvga(context, imageView, absoluteUrl, placeholderRes, playAnimation);
            return;
        }

        if (shouldDecodeWithImageDecoder(absoluteUrl)) {
            if (playAnimation) {
                renderWithImageDecoder(imageView, absoluteUrl, placeholderRes);
            } else {
                renderStaticWithImageDecoder(imageView, absoluteUrl, placeholderRes);
            }
            return;
        }

        if (!playAnimation) {
            Glide.with(context)
                    .asBitmap()
                    .load(absoluteUrl)
                    .diskCacheStrategy(DiskCacheStrategy.ALL)
                    .placeholder(placeholderRes)
                    .error(placeholderRes)
                    .into(new CustomTarget<Bitmap>() {
                        @Override
                        public void onResourceReady(Bitmap resource, Transition<? super Bitmap> transition) {
                            imageView.setImageDrawable(new BitmapDrawable(context.getResources(), resource));
                            imageView.invalidate();
                        }

                        @Override
                        public void onLoadCleared(Drawable placeholder) {
                            if (placeholder != null) {
                                imageView.setImageDrawable(placeholder);
                            } else if (placeholderRes != 0) {
                                imageView.setImageResource(placeholderRes);
                            }
                        }

                        @Override
                        public void onLoadFailed(Drawable errorDrawable) {
                            super.onLoadFailed(errorDrawable);
                            imageView.setTag(null);
                            if (errorDrawable != null) {
                                imageView.setImageDrawable(errorDrawable);
                            } else if (placeholderRes != 0) {
                                imageView.setImageResource(placeholderRes);
                            }
                        }
                    });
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
                        startAnimatedDrawableIfNeeded(resource, playAnimation);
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
                        imageView.setTag(null);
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

        Context context = imageView.getContext();
        if (isActivityDestroyed(context)) return;

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
            Glide.with(context)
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
                    if (isActivityDestroyed(imageView.getContext())) {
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
                    Context innerContext = imageView.getContext();
                    if (isActivityDestroyed(innerContext)) {
                        return;
                    }

                    Glide.with(innerContext)
                            .asDrawable()
                            .load(absoluteUrl)
                            // Animated WebP decodes to AnimatedImageDrawable, which has no Glide
                            // resource encoder; DiskCacheStrategy.DATA caches only source bytes and
                            // avoids NoResultEncoderAvailableException on Android P+.
                            .diskCacheStrategy(DiskCacheStrategy.DATA)
                            .placeholder(placeholderRes)
                            .error(placeholderRes)
                            .into(imageView);
                });
            }
        });
    }

    /**
     * Renders a frozen first frame of an animated (or static) webp/gif as a static Bitmap.
     * <p>
     * Glide's {@code asBitmap()} cannot decode an animated WebP into a Bitmap (animated WebP
     * support only yields a Drawable), so it fails for animated gems and falls back to the
     * transparent placeholder, leaving them blank. {@link ImageDecoder#decodeBitmap} always
     * returns a static first frame for animated sources, which renders reliably across devices
     * (including Samsung, where AnimatedImageDrawable.stop() can blank the view).
     */
    private static void renderStaticWithImageDecoder(SVGAImageView imageView, String absoluteUrl, int placeholderRes) {
        final String tagValue = absoluteUrl + "_static";
        imageView.setTag(tagValue);
        if (placeholderRes != 0) {
            imageView.setImageResource(placeholderRes);
        }

        final Context context = imageView.getContext();
        if (isActivityDestroyed(context)) return;

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
            // ImageDecoder is unavailable pre-P; best effort via Glide's static bitmap decoder.
            Glide.with(context)
                    .asBitmap()
                    .load(absoluteUrl)
                    .diskCacheStrategy(DiskCacheStrategy.ALL)
                    .placeholder(placeholderRes)
                    .error(placeholderRes)
                    .into(new CustomTarget<Bitmap>() {
                        @Override
                        public void onResourceReady(Bitmap resource, Transition<? super Bitmap> transition) {
                            imageView.setImageDrawable(new BitmapDrawable(context.getResources(), resource));
                            imageView.invalidate();
                        }

                        @Override
                        public void onLoadCleared(Drawable placeholder) {
                            if (placeholder != null) {
                                imageView.setImageDrawable(placeholder);
                            } else if (placeholderRes != 0) {
                                imageView.setImageResource(placeholderRes);
                            }
                        }
                    });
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

                ImageDecoder.Source source = ImageDecoder.createSource(java.nio.ByteBuffer.wrap(bytes));
                // decodeBitmap always returns a static first frame, even for animated sources.
                final Bitmap firstFrame = ImageDecoder.decodeBitmap(source, (decoder, info, src) ->
                        decoder.setAllocator(ImageDecoder.ALLOCATOR_SOFTWARE));

                MAIN_HANDLER.post(() -> {
                    Object currentTag = imageView.getTag();
                    if (!(currentTag instanceof String) || !tagValue.equals(currentTag)) {
                        return;
                    }
                    if (isActivityDestroyed(imageView.getContext())) {
                        return;
                    }
                    imageView.setImageDrawable(new BitmapDrawable(imageView.getResources(), firstFrame));
                    imageView.invalidate();
                });
            } catch (Exception ignored) {
                MAIN_HANDLER.post(() -> {
                    Object currentTag = imageView.getTag();
                    if (!(currentTag instanceof String) || !tagValue.equals(currentTag)) {
                        return;
                    }
                    Context innerContext = imageView.getContext();
                    if (isActivityDestroyed(innerContext)) {
                        return;
                    }
                    // Last resort: load as a (possibly animated) drawable and freeze it.
                    Glide.with(innerContext)
                            .asDrawable()
                            .load(absoluteUrl)
                            // DATA (source bytes only) avoids NoResultEncoderAvailableException for
                            // animated WebP, which decodes to the non-encodable AnimatedImageDrawable.
                            .diskCacheStrategy(DiskCacheStrategy.DATA)
                            .placeholder(placeholderRes)
                            .error(placeholderRes)
                            .into(new CustomTarget<Drawable>() {
                                @Override
                                public void onResourceReady(Drawable resource, Transition<? super Drawable> transition) {
                                    imageView.setImageDrawable(resource);
                                    startAnimatedDrawableIfNeeded(resource, false);
                                    imageView.invalidate();
                                }

                                @Override
                                public void onLoadCleared(Drawable placeholder) {
                                    if (placeholder != null) {
                                        imageView.setImageDrawable(placeholder);
                                    } else if (placeholderRes != 0) {
                                        imageView.setImageResource(placeholderRes);
                                    }
                                }
                            });
                });
            }
        });
    }

    private static void startAnimatedDrawableIfNeeded(Drawable resource) {
        startAnimatedDrawableIfNeeded(resource, true);
    }

    private static void startAnimatedDrawableIfNeeded(Drawable resource, boolean playAnimation) {
        if (resource == null) return;

        if (resource instanceof GifDrawable) {
            if (playAnimation) {
                ((GifDrawable) resource).start();
            } else {
                ((GifDrawable) resource).stop();
            }
            return;
        }

        if (resource instanceof AnimatedImageDrawable) {
            if (playAnimation) {
                ((AnimatedImageDrawable) resource).start();
            } else {
                ((AnimatedImageDrawable) resource).stop();
            }
            return;
        }

        if (resource instanceof Animatable) {
            if (playAnimation) {
                ((Animatable) resource).start();
            } else {
                ((Animatable) resource).stop();
            }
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
            int placeholderRes,
            boolean playAnimation
    ) {
        final String tagValue = absoluteUrl + (playAnimation ? "_play" : "_static");

        // 1) Instant path: the SVGA was already decoded earlier in this session.
        SVGAVideoEntity cachedEntity = SVGA_ENTITY_CACHE.get(absoluteUrl);
        if (cachedEntity != null) {
            applySvgaEntity(imageView, cachedEntity, playAnimation, tagValue);
            return;
        }

        imageView.setImageResource(placeholderRes);

        // 2) Ensure the file is FULLY downloaded to disk before decoding. The previous
        //    implementation fired an async download and decoded from cache immediately,
        //    so on the first visit the cache was still empty -> blank until a manual reload.
        SvgaCacheManager.ensureCached(absoluteUrl, context,
                () -> MAIN_HANDLER.post(() -> {
                    if (!isStillSvgaTarget(imageView, tagValue)) return;
                    decodeCachedSvga(context, imageView, absoluteUrl, placeholderRes, playAnimation, tagValue);
                }),
                () -> MAIN_HANDLER.post(() -> {
                    if (!isStillSvgaTarget(imageView, tagValue)) return;
                    decodeSvgaFromUrl(context, imageView, absoluteUrl, placeholderRes, playAnimation, tagValue);
                }));
    }

    /**
     * Pre-downloads and decodes SVGA media in the background so that when the view actually
     * needs it the entity is already in {@link #SVGA_ENTITY_CACHE} and renders instantly.
     */
    public static void preload(Context context, String mediaPath) {
        if (context == null || TextUtils.isEmpty(mediaPath)) return;
        final String absoluteUrl = Urls.toAbsolute(mediaPath);
        if (TextUtils.isEmpty(absoluteUrl)) return;
        if (!(Urls.isSvga(mediaPath) || Urls.isSvga(absoluteUrl))) return;
        if (SVGA_ENTITY_CACHE.get(absoluteUrl) != null) return;

        final Context appContext = context.getApplicationContext() != null ? context.getApplicationContext() : context;
        SvgaCacheManager.ensureCached(absoluteUrl, appContext,
                () -> SvgaCacheManager.decodeSvgaFromCache(appContext, absoluteUrl, new SVGAParser.ParseCompletion() {
                    @Override
                    public void onComplete(SVGAVideoEntity videoItem) {
                        SVGA_ENTITY_CACHE.put(absoluteUrl, videoItem);
                    }

                    @Override
                    public void onError() {
                    }
                }),
                null);
    }

    private static boolean isStillSvgaTarget(SVGAImageView imageView, String tagValue) {
        if (imageView == null || isActivityDestroyed(imageView.getContext())) return false;
        Object currentTag = imageView.getTag();
        return currentTag instanceof String && tagValue.equals(currentTag);
    }

    private static void applySvgaEntity(SVGAImageView imageView, SVGAVideoEntity entity, boolean playAnimation, String tagValue) {
        imageView.setTag(tagValue);
        imageView.setImageDrawable(new SVGADrawable(entity));
        if (playAnimation) {
            imageView.startAnimation();
        } else {
            imageView.stopAnimation(true);
        }
    }

    private static void decodeCachedSvga(Context context, SVGAImageView imageView, String absoluteUrl, int placeholderRes, boolean playAnimation, String tagValue) {
        SvgaCacheManager.decodeSvgaFromCache(context, absoluteUrl, new SVGAParser.ParseCompletion() {
            @Override
            public void onComplete(SVGAVideoEntity videoItem) {
                SVGA_ENTITY_CACHE.put(absoluteUrl, videoItem);
                if (!isStillSvgaTarget(imageView, tagValue)) return;
                applySvgaEntity(imageView, videoItem, playAnimation, tagValue);
            }

            @Override
            public void onError() {
                decodeSvgaFromUrl(context, imageView, absoluteUrl, placeholderRes, playAnimation, tagValue);
            }
        });
    }

    private static void decodeSvgaFromUrl(Context context, SVGAImageView imageView, String absoluteUrl, int placeholderRes, boolean playAnimation, String tagValue) {
        try {
            SVGAParser parser = new SVGAParser(context);
            parser.decodeFromURL(new URL(absoluteUrl), new SVGAParser.ParseCompletion() {
                @Override
                public void onComplete(SVGAVideoEntity videoItem) {
                    SVGA_ENTITY_CACHE.put(absoluteUrl, videoItem);
                    if (!isStillSvgaTarget(imageView, tagValue)) return;
                    applySvgaEntity(imageView, videoItem, playAnimation, tagValue);
                }

                @Override
                public void onError() {
                    if (!isStillSvgaTarget(imageView, tagValue)) return;
                    imageView.setTag(null);
                    imageView.setImageResource(placeholderRes != 0 ? placeholderRes : R.drawable.bg_circle_light);
                }
            }, null);
        } catch (Exception ignored) {
            if (!isStillSvgaTarget(imageView, tagValue)) return;
            imageView.setTag(null);
            imageView.setImageResource(placeholderRes != 0 ? placeholderRes : R.drawable.bg_circle_light);
        }
    }

    private static boolean isActivityDestroyed(Context context) {
        if (context == null) return true;
        if (context instanceof android.app.Activity) {
            android.app.Activity activity = (android.app.Activity) context;
            return activity.isDestroyed() || activity.isFinishing();
        }
        if (context instanceof android.content.ContextWrapper) {
            return isActivityDestroyed(((android.content.ContextWrapper) context).getBaseContext());
        }
        return false;
    }
}
