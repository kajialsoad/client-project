package com.live.luplive.utils;

import com.live.luplive.BuildConfig;
import java.util.Locale;

public final class Urls {
    private Urls() {}

    public static boolean isAbsolute(String s) {
        if (s == null) return false;
        String l = s.toLowerCase(Locale.US);
        return l.startsWith("http://") || l.startsWith("https://") || l.startsWith("file:") || l.startsWith("content:");
    }

    /** Only for DISPLAY time. Never store the return value in models. */
    public static String toAbsolute(String urlOrPath) {
        if (urlOrPath == null) return null;
        if (isAbsolute(urlOrPath)) return urlOrPath;

        String base = BuildConfig.BASE_URL;
        boolean baseEndsWithSlash = base.endsWith("/");
        boolean pathStartsWithSlash = urlOrPath.startsWith("/");

        if (baseEndsWithSlash && pathStartsWithSlash) {
            return base + urlOrPath.substring(1);
        }
        if (!baseEndsWithSlash && !pathStartsWithSlash) {
            return base + "/" + urlOrPath;
        }
        return base + urlOrPath;
    }

    /** Use this BEFORE writing to models / JSON. */
    public static String stripBase(String url) {
        if (url == null) return null;
        String b = BuildConfig.BASE_URL;
        return url.startsWith(b) ? url.substring(b.length()) : url;
    }

    public static boolean isSvga(String s) {
        return s != null && s.toLowerCase(Locale.US).endsWith(".svga");
    }
}

