package com.live.luplive.share;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import android.text.TextUtils;

import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class RoomInviteHelper {
    private static final String PREF = "lup_pending_room_invite";
    private static final String KEY_ROOM_ID = "roomId";
    private static final String KEY_ROOM_TYPE = "roomType";
    private static final String KEY_REF = "refCode";
    private static final Pattern URL_PATTERN = Pattern.compile(
            "(https?://[\\w\\-._~:/?#\\[\\]@!$&'()*+,;=%]+|luplive://[\\w\\-._~:/?#\\[\\]@!$&'()*+,;=%]+)"
    );

    private RoomInviteHelper() {}

    public static class Parsed {
        public String roomId = "";
        public String roomType = "";
        public String refCode = "";
        public boolean hasRoom() {
            return !TextUtils.isEmpty(roomId);
        }
    }

    public static String sanitizeLine(String value) {
        if (value == null) return "";
        return value.replaceAll("[\\r\\n\\t]+", " ").replaceAll("\\s+", " ").trim();
    }

    public static String buildShareUrl(String roomId, String roomType, String refCode) {
        String id = roomId != null ? roomId.trim() : "";
        String type = !TextUtils.isEmpty(roomType) ? roomType : "voice_room";
        String ref = refCode != null ? refCode.trim() : "";
        Uri.Builder builder = Uri.parse("https://admin.luplive.com/invite/room/" + id).buildUpon()
                .appendQueryParameter("type", type);
        if (!ref.isEmpty()) {
            builder.appendQueryParameter("ref", ref);
        }
        return builder.build().toString();
    }

    public static Parsed parseUri(Uri uri) {
        Parsed parsed = new Parsed();
        if (uri == null) return parsed;
        try {
            parsed.roomId = firstNonEmpty(
                    uri.getQueryParameter("roomId"),
                    uri.getQueryParameter("room"),
                    uri.getQueryParameter("contentId")
            );
            parsed.roomType = firstNonEmpty(uri.getQueryParameter("type"));
            parsed.refCode = firstNonEmpty(
                    uri.getQueryParameter("ref"),
                    uri.getQueryParameter("code")
            );

            List<String> pathSegments = uri.getPathSegments();
            if (pathSegments != null) {
                for (int i = 0; i < pathSegments.size(); i++) {
                    String seg = pathSegments.get(i);
                    if ("room".equalsIgnoreCase(seg) && i + 1 < pathSegments.size() && TextUtils.isEmpty(parsed.roomId)) {
                        parsed.roomId = pathSegments.get(i + 1);
                    } else if ("invite".equalsIgnoreCase(seg) && i + 1 < pathSegments.size()) {
                        String next = pathSegments.get(i + 1);
                        if (!"room".equalsIgnoreCase(next) && TextUtils.isEmpty(parsed.refCode) && next.length() != 24) {
                            parsed.refCode = next;
                        }
                    } else if (seg != null && seg.length() == 24 && TextUtils.isEmpty(parsed.roomId)) {
                        parsed.roomId = seg;
                    }
                }
            }
        } catch (Exception ignored) {
        }
        return parsed;
    }

    public static Parsed parseFromText(String text) {
        if (TextUtils.isEmpty(text)) return new Parsed();
        String normalized = text.replace('\n', ' ').replace('\r', ' ');
        Matcher matcher = URL_PATTERN.matcher(normalized);
        if (matcher.find()) {
            return parseUri(Uri.parse(matcher.group()));
        }
        return new Parsed();
    }

    public static void savePending(Context context, Parsed parsed) {
        if (context == null || parsed == null || !parsed.hasRoom()) return;
        context.getSharedPreferences(PREF, Context.MODE_PRIVATE)
                .edit()
                .putString(KEY_ROOM_ID, parsed.roomId)
                .putString(KEY_ROOM_TYPE, parsed.roomType)
                .putString(KEY_REF, parsed.refCode)
                .apply();
    }

    public static Parsed takePending(Context context) {
        Parsed parsed = new Parsed();
        if (context == null) return parsed;
        SharedPreferences prefs = context.getSharedPreferences(PREF, Context.MODE_PRIVATE);
        parsed.roomId = prefs.getString(KEY_ROOM_ID, "");
        parsed.roomType = prefs.getString(KEY_ROOM_TYPE, "");
        parsed.refCode = prefs.getString(KEY_REF, "");
        prefs.edit().clear().apply();
        return parsed;
    }

    private static String firstNonEmpty(String... values) {
        if (values == null) return "";
        for (String value : values) {
            if (!TextUtils.isEmpty(value)) return value;
        }
        return "";
    }
}
