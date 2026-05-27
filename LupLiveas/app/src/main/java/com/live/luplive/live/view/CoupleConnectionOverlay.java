package com.live.luplive.live.view;

import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.CornerPathEffect;
import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.Shader;
import android.util.AttributeSet;
import android.util.TypedValue;
import android.view.Gravity;
import android.widget.FrameLayout;
import android.widget.ImageView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.widget.AppCompatImageView;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.engine.DiskCacheStrategy;
import com.live.luplive.BuildConfig;

import java.util.ArrayList;
import java.util.List;

public class CoupleConnectionOverlay extends FrameLayout {
    public static final int TYPE_COUPLE = 1;
    public static final int TYPE_FRIEND = 2;

    private final Paint glowPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint pathPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint sparklePaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final List<ConnectionItem> connections = new ArrayList<>();
    public CoupleConnectionOverlay(@NonNull Context context) {
        this(context, null);
    }

    public CoupleConnectionOverlay(@NonNull Context context, @Nullable AttributeSet attrs) {
        this(context, attrs, 0);
    }

    public CoupleConnectionOverlay(@NonNull Context context, @Nullable AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        setWillNotDraw(false);
        setClickable(false);
        setFocusable(false);
        setClipChildren(false);
        setClipToPadding(false);

        glowPaint.setStyle(Paint.Style.STROKE);
        glowPaint.setStrokeCap(Paint.Cap.ROUND);
        glowPaint.setStrokeJoin(Paint.Join.ROUND);
        glowPaint.setStrokeWidth(dp(10));
        glowPaint.setColor(Color.parseColor("#66FF4FB5"));
        glowPaint.setMaskFilter(new android.graphics.BlurMaskFilter(dp(10), android.graphics.BlurMaskFilter.Blur.NORMAL));

        pathPaint.setStyle(Paint.Style.STROKE);
        pathPaint.setStrokeCap(Paint.Cap.ROUND);
        pathPaint.setStrokeJoin(Paint.Join.ROUND);
        pathPaint.setStrokeWidth(dp(3.5f));
        pathPaint.setPathEffect(new CornerPathEffect(dp(8)));

        sparklePaint.setStyle(Paint.Style.FILL);
        sparklePaint.setColor(Color.parseColor("#FFF6C8"));
    }

    public void clearConnections() {
        connections.clear();
        removeAllViews();
        invalidate();
    }

    public void setConnections(@Nullable List<ConnectionItem> items) {
        connections.clear();
        removeAllViews();
        if (items != null) {
            connections.addAll(items);
        }

        for (ConnectionItem item : connections) {
            addDecorViews(item);
        }
        invalidate();
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);
        for (ConnectionItem item : connections) {
            drawConnection(canvas, item);
        }
    }

    private void drawConnection(Canvas canvas, ConnectionItem item) {
        float startX = item.startX;
        float startY = item.startY;
        float endX = item.endX;
        float endY = item.endY;

        Path path = buildWavePath(startX, startY, endX, endY);
        Shader shader = new LinearGradient(
                startX, startY, endX, endY,
                item.getGradientColors(),
                null,
                Shader.TileMode.CLAMP
        );
        pathPaint.setShader(shader);
        glowPaint.setColor(item.isFriend() ? Color.parseColor("#66FFB74D") : Color.parseColor("#66FF4FB5"));

        canvas.drawPath(path, glowPaint);
        canvas.drawPath(path, pathPaint);

        float midX = (startX + endX) / 2f;
        float midY = (startY + endY) / 2f;
        canvas.drawCircle(midX, midY, dp(3), sparklePaint);
        canvas.drawCircle(midX - dp(10), midY + dp(6), dp(1.8f), sparklePaint);
        canvas.drawCircle(midX + dp(10), midY - dp(6), dp(1.8f), sparklePaint);
    }

    private Path buildWavePath(float startX, float startY, float endX, float endY) {
        Path path = new Path();
        path.moveTo(startX, startY);

        float dx = endX - startX;
        float dy = endY - startY;
        float distance = (float) Math.hypot(dx, dy);
        float amplitude = Math.max(dp(10), Math.min(dp(24), distance * 0.14f));
        float nx = distance == 0 ? 0 : -dy / distance;
        float ny = distance == 0 ? 0 : dx / distance;
        int segments = 4;

        for (int i = 1; i <= segments; i++) {
            float t = i / (float) segments;
            float baseX = startX + dx * t;
            float baseY = startY + dy * t;
            float direction = i % 2 == 0 ? -1f : 1f;
            float pointX = i == segments ? endX : baseX + nx * amplitude * direction;
            float pointY = i == segments ? endY : baseY + ny * amplitude * direction;
            path.lineTo(pointX, pointY);
        }
        return path;
    }

    private void addDecorViews(ConnectionItem item) {
        if (!item.hasBoxMedia()) {
            return;
        }

        float midX = (item.startX + item.endX) / 2f;
        float midY = (item.startY + item.endY) / 2f;
        int boxSize = (int) dp(item.isFriend() ? 42 : 58);

        AppCompatImageView boxView = createMediaView();
        LayoutParams boxParams = new LayoutParams(boxSize, boxSize);
        boxParams.gravity = Gravity.TOP | Gravity.START;
        boxParams.leftMargin = Math.round(midX - (boxSize / 2f));
        boxParams.topMargin = Math.round(midY - (boxSize / 2f));
        addView(boxView, boxParams);

        Glide.with(getContext())
                .load(toAbsoluteUrl(item.boxMedia))
                .diskCacheStrategy(DiskCacheStrategy.ALL)
                .dontAnimate()
                .into(boxView);
    }

    private AppCompatImageView createMediaView() {
        AppCompatImageView view = new AppCompatImageView(getContext());
        view.setClickable(false);
        view.setFocusable(false);
        view.setScaleType(ImageView.ScaleType.FIT_CENTER);
        return view;
    }

    private String toAbsoluteUrl(String mediaPath) {
        if (mediaPath == null || mediaPath.isEmpty()) {
            return "";
        }
        if (mediaPath.startsWith("http://") || mediaPath.startsWith("https://")) {
            return mediaPath;
        }
        return BuildConfig.BASE_URL + mediaPath;
    }

    private float dp(float value) {
        return TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value, getResources().getDisplayMetrics());
    }

    public static class ConnectionItem {
        public final float startX;
        public final float startY;
        public final float endX;
        public final float endY;
        public final String boxMedia;
        public final int relationType;

        public ConnectionItem(float startX, float startY, float endX, float endY, @Nullable String boxMedia, int relationType) {
            this.startX = startX;
            this.startY = startY;
            this.endX = endX;
            this.endY = endY;
            this.boxMedia = boxMedia;
            this.relationType = relationType;
        }

        public boolean hasBoxMedia() {
            return boxMedia != null && !boxMedia.isEmpty();
        }

        public boolean isFriend() {
            return relationType == TYPE_FRIEND;
        }

        public int[] getGradientColors() {
            if (isFriend()) {
                return new int[]{
                        Color.parseColor("#FFFFF176"),
                        Color.parseColor("#FFFFA726"),
                        Color.parseColor("#FFFF7043")
                };
            }
            return new int[]{
                    Color.parseColor("#FF7DE7FF"),
                    Color.parseColor("#FFFF63C9"),
                    Color.parseColor("#FFFFD26E")
            };
        }
    }
}
