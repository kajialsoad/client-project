package com.live.luplive;

import android.content.Context;
import android.database.Cursor;
import android.net.Uri;
import android.provider.MediaStore;
import android.text.TextUtils;
import android.widget.TextView;
import android.widget.Toast;

import androidx.fragment.app.FragmentActivity;

import com.live.luplive.live.model.StickerRoot;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;

public class RayziUtils {

    private static List<StickerRoot.StickerItem> sticker = new ArrayList<>();
    public static String formatCoin(double amount) {
        if (amount == (long) amount) {
            return String.format("%d", (long) amount);
        } else {
            return String.format("%.2f", amount).replaceAll("0+$", "").replaceAll("\\.$", "");
        }
    }

    public static List<StickerRoot.StickerItem> getSticker() {
        return sticker;
    }

    public static void marqueeText(TextView tvName) {
        tvName.setSelected(true);
        tvName.setEllipsize(TextUtils.TruncateAt.MARQUEE);
        tvName.setSingleLine(true);
        tvName.setMarqueeRepeatLimit(-1); // Set -1 for infinite marquee
        tvName.setFocusable(true);
        tvName.setFocusableInTouchMode(true);
        tvName.setWidth(150);
    }

    public static String convertSecondsToHMmSs(long seconds) {
        long s = seconds % 60;
        long m = (seconds / 60) % 60;
        long h = (seconds / (60 * 60)) % 24;
        return String.format("%d:%02d:%02d", h, m, s);
    }

    public static int getImageFromNumber(int count) {
        if (count == 10) {
            return R.drawable.x10;
        } else if (count == 9) {
            return R.drawable.x9;
        } else if (count == 8) {
            return R.drawable.x8;
        } else if (count == 7) {
            return R.drawable.x7;
        } else if (count == 6) {
            return R.drawable.x6;
        } else if (count == 5) {
            return R.drawable.x5;
        } else if (count == 4) {
            return R.drawable.x4;
        } else if (count == 3) {
            return R.drawable.x3;
        } else if (count == 2) {
            return R.drawable.x2;
        } else {
            return R.drawable.x1;
        }

    }

    public static void showToast(FragmentActivity activity, String message) {
        activity.runOnUiThread(() -> Toast.makeText(activity, message, Toast.LENGTH_LONG).show());
    }

    public enum Privacy {
        PUBLIC, FOLLOWRS, PRIVATE
    }

    public static void setStickers(List<StickerRoot.StickerItem> sticker) {
        RayziUtils.sticker = sticker;
    }

    public static File createTempFileFromUri(Context context, Uri uri) {
        try {
            InputStream inputStream = context.getContentResolver().openInputStream(uri);
            File tempFile = File.createTempFile("upload_", ".jpg", context.getCacheDir());
            FileOutputStream outputStream = new FileOutputStream(tempFile);
            byte[] buffer = new byte[4096];
            int read;
            while ((read = inputStream.read(buffer)) != -1) {
                outputStream.write(buffer, 0, read);
            }
            outputStream.close();
            inputStream.close();
            return tempFile;
        } catch (IOException e) {
            e.printStackTrace();
            return null;
        }
    }

    public abstract static class DebouncedOnClickListener implements android.view.View.OnClickListener {
        private static final long MIN_CLICK_INTERVAL = 1000; // 1 second
        private long lastClickTime = 0;

        public abstract void onDebouncedClick(android.view.View v);

        @Override
        public final void onClick(android.view.View v) {
            long currentTime = System.currentTimeMillis();
            if (currentTime - lastClickTime > MIN_CLICK_INTERVAL) {
                lastClickTime = currentTime;
                onDebouncedClick(v);
            }
        }
    }

    public static String getPathFromUri(Context context, Uri uri) {
        if (uri == null) return null;

        String[] projection = { MediaStore.Images.Media.DATA };
        Cursor cursor = null;

        try {
            if ("content".equalsIgnoreCase(uri.getScheme())) {
                cursor = context.getContentResolver().query(uri, projection, null, null, null);
                if (cursor != null && cursor.moveToFirst()) {
                    int columnIndex = cursor.getColumnIndexOrThrow(MediaStore.Images.Media.DATA);
                    return cursor.getString(columnIndex);
                }
            } else if ("file".equalsIgnoreCase(uri.getScheme())) {
                return uri.getPath();
            }
        } catch (Exception e) {
            e.printStackTrace();
        } finally {
            if (cursor != null) cursor.close();
        }

        return null;
    }


}
