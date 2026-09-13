package com.live.luplive.profile.activity;

import android.graphics.Color;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.Nullable;

import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.live.luplive.R;

public final class HostJson {

    private HostJson() {
    }

    public static boolean getBoolean(JsonObject object, String key) {
        return object != null && object.has(key) && !object.get(key).isJsonNull() && object.get(key).getAsBoolean();
    }

    public static int getInt(JsonObject object, String key) {
        return object != null && object.has(key) && !object.get(key).isJsonNull()
                ? (int) Math.round(object.get(key).getAsDouble())
                : 0;
    }

    public static String getString(JsonObject object, String key) {
        if (object == null || !object.has(key) || object.get(key).isJsonNull()) {
            return "";
        }
        JsonElement element = object.get(key);
        return element.isJsonPrimitive() ? element.getAsString() : element.toString();
    }

    @Nullable
    public static JsonObject asObject(JsonObject parent, String key) {
        if (parent == null || !parent.has(key) || !parent.get(key).isJsonObject()) {
            return null;
        }
        return parent.getAsJsonObject(key);
    }

    @Nullable
    public static JsonArray asArray(JsonObject parent, String key) {
        if (parent == null || !parent.has(key) || !parent.get(key).isJsonArray()) {
            return null;
        }
        return parent.getAsJsonArray(key);
    }

    public static TextView row(TextView templateHost, String text) {
        TextView row = new TextView(templateHost.getContext());
        LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT,
                LinearLayout.LayoutParams.WRAP_CONTENT
        );
        params.bottomMargin = Math.round(8 * templateHost.getResources().getDisplayMetrics().density);
        row.setLayoutParams(params);
        int pad = Math.round(12 * templateHost.getResources().getDisplayMetrics().density);
        row.setPadding(pad, pad, pad, pad);
        row.setTextSize(13f);
        row.setTextColor(Color.parseColor("#1D2129"));
        row.setBackgroundResource(R.drawable.bg_package_card);
        row.setText(text);
        return row;
    }

    public static void setEmpty(TextView emptyView, LinearLayout rows, boolean empty) {
        emptyView.setVisibility(empty ? View.VISIBLE : View.GONE);
        rows.setVisibility(empty ? View.GONE : View.VISIBLE);
    }
}
