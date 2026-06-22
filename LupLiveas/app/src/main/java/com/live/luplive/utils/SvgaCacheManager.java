package com.live.luplive.utils;

import android.content.Context;
import android.text.TextUtils;
import android.util.Log;

import androidx.annotation.NonNull;

import com.opensource.svgaplayer.SVGAParser;

import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.URL;
import java.net.URLConnection;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * SvgaCacheManager
 *
 * A utility class to download, cache, and decode SVGA files locally.
 *
 * References:
 * 1. https://developer.android.com/training/data-storage/app-specific
 * 2. https://github.com/svga/SVGAPlayer-Android
 * 3. https://docs.oracle.com/javase/tutorial/essential/io/
 */
public class SvgaCacheManager {

    private static final String TAG = "SvgaCacheManager";
    private static final ExecutorService executor = Executors.newCachedThreadPool();

    public static File getSvgaCacheDir(Context context) {
        File svgaCacheDir = new File(context.getCacheDir(), "svga_cache");
        if (!svgaCacheDir.exists()) {
            boolean created = svgaCacheDir.mkdirs();
            if (!created) {
                Log.w(TAG, "Failed to create svga_cache directory.");
            }
        }
        return svgaCacheDir;
    }

    public static boolean isCached(String url, Context context) {
        File cachedFile = new File(getSvgaCacheDir(context), String.valueOf(url.hashCode()));
        return cachedFile.exists() && cachedFile.length() > 0;
    }

    public static void invalidateCache(String url, Context context) {
        if (context == null || TextUtils.isEmpty(url)) {
            return;
        }
        File cachedFile = new File(getSvgaCacheDir(context), String.valueOf(url.hashCode()));
        if (cachedFile.exists()) {
            //noinspection ResultOfMethodCallIgnored
            cachedFile.delete();
        }
    }

    public static void clearAllCache(Context context) {
        if (context == null) {
            return;
        }
        File dir = getSvgaCacheDir(context);
        File[] files = dir.listFiles();
        if (files == null) {
            return;
        }
        for (File file : files) {
            //noinspection ResultOfMethodCallIgnored
            file.delete();
        }
    }

    /**
     * Downloads the SVGA if missing, then invokes onReady on a background thread.
     */
    public static void ensureCached(String url, Context context, Runnable onReady, Runnable onError) {
        if (TextUtils.isEmpty(url) || context == null) {
            if (onError != null) {
                onError.run();
            }
            return;
        }
        if (isCached(url, context)) {
            if (onReady != null) {
                onReady.run();
            }
            return;
        }
        executor.execute(() -> {
            File svgaCacheDir = getSvgaCacheDir(context);
            File cachedFile = new File(svgaCacheDir, String.valueOf(url.hashCode()));
            InputStream inputStream = null;
            FileOutputStream outputStream = null;
            try {
                URL urlObj = new URL(url);
                URLConnection connection = urlObj.openConnection();
                connection.setConnectTimeout(5000);
                connection.setReadTimeout(10000);
                connection.connect();

                inputStream = connection.getInputStream();
                outputStream = new FileOutputStream(cachedFile);

                byte[] buffer = new byte[4096];
                int bytesRead;
                while ((bytesRead = inputStream.read(buffer)) != -1) {
                    outputStream.write(buffer, 0, bytesRead);
                }
                outputStream.flush();

                if (onReady != null) {
                    onReady.run();
                }
            } catch (Exception e) {
                Log.e(TAG, "ensureCached failed for: " + url, e);
                try {
                    if (cachedFile.exists()) {
                        //noinspection ResultOfMethodCallIgnored
                        cachedFile.delete();
                    }
                } catch (Exception ignore) {
                }
                if (onError != null) {
                    onError.run();
                }
            } finally {
                try {
                    if (inputStream != null) inputStream.close();
                    if (outputStream != null) outputStream.close();
                } catch (Exception ignore) {
                }
            }
        });
    }

    /**
     * Downloads and caches the SVGA file asynchronously.
     * Will always run in background thread automatically.
     */
    public static void downloadAndCacheSvga(String url, Context context) {
        executor.execute(() -> {
            File svgaCacheDir = getSvgaCacheDir(context);
            File cachedFile = new File(svgaCacheDir, String.valueOf(url.hashCode()));

            if (cachedFile.exists() && cachedFile.length() > 0) {
//                Log.d(TAG, "Already cached: " + cachedFile.getAbsolutePath());
//                Log.d("svga", "✅ SVGA already cached: " + cachedFile.getAbsolutePath() + " [urlHash=" + url.hashCode() + "]");
                return;
            }

            InputStream inputStream = null;
            FileOutputStream outputStream = null;
            try {
//                Log.d("svga", "Downloading from: " + url);
                URL urlObj = new URL(url);
                URLConnection connection = urlObj.openConnection();
                connection.setConnectTimeout(3000);
                connection.setReadTimeout(3000);
                connection.connect();

                inputStream = connection.getInputStream();
                outputStream = new FileOutputStream(cachedFile);

                byte[] buffer = new byte[4096];
                int bytesRead;
                while ((bytesRead = inputStream.read(buffer)) != -1) {
                    outputStream.write(buffer, 0, bytesRead);
                }
                outputStream.flush();

//                Log.d(TAG, "✅ SVGA cached at: " + cachedFile.getAbsolutePath() + " [Size=" + cachedFile.length() + " bytes]");


            } catch (Exception e) {
                Log.e("svga", "❌ SVGA download failed from: " + url + " | Reason: " + e.getMessage(), e);
                try {
                    if (cachedFile.exists()) {
                        //noinspection ResultOfMethodCallIgnored
                        cachedFile.delete();
                    }
                } catch (Exception ignore) {
                }
            } finally {
                try {
                    if (inputStream != null) inputStream.close();
                    if (outputStream != null) outputStream.close();
                } catch (Exception ignore) {
                }
            }
        });
    }

    public static void decodeSvgaFromCache(
            @NonNull Context context,
            @NonNull String url,
            @NonNull SVGAParser.ParseCompletion parseCompletion
    ) {
        File cachedFile = new File(getSvgaCacheDir(context), String.valueOf(url.hashCode()));

        if (!cachedFile.exists() || cachedFile.length() == 0) {
            Log.w(TAG, "No valid cache file found for: " + url);
//            Log.d("svga", "📦 Attempting decode from cache: " + cachedFile.getAbsolutePath());
            parseCompletion.onError();
            return;
        }

        try {
            SVGAParser parser = new SVGAParser(context);
//            Log.d("svga", "🎬 Decoding SVGA from: " + cachedFile.getAbsolutePath());

            parser.decodeFromInputStream(
                    new BufferedInputStream(new FileInputStream(cachedFile)),
                    url,
                    parseCompletion,
                    true,
                    null,
                    null
            );
        } catch (Exception e) {
            Log.e(TAG, "Failed to decode from cache: " + e.getMessage(), e);
//            Log.e("svga", "❌ Decode failed for SVGA: " + cachedFile.getAbsolutePath() + " | Reason: " + e.getMessage(), e);

            parseCompletion.onError();
        }
    }
}
