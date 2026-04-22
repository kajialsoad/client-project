package com.live.luplive.utils;

import android.animation.ValueAnimator;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.util.AttributeSet;
import android.view.View;
import android.view.animation.OvershootInterpolator;

public class CurvedBottomBarBackground extends View {

    private Paint paint;
    private Path path;

    // The x-coordinate of the center of the curve
    private float curveCenterLocation = 0f;

    // Dimensions of the curve
    private final float NOTCH_WIDTH = 230f; // Width of the hole
    private final float NOTCH_DEPTH = 100f;  // Depth of the hole

    public CurvedBottomBarBackground(Context context) {
        super(context);
        init();
    }

    public CurvedBottomBarBackground(Context context, AttributeSet attrs) {
        super(context, attrs);
        init();
    }

    public CurvedBottomBarBackground(Context context, AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        init();
    }

    private void init() {
        paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        paint.setStyle(Paint.Style.FILL);
        paint.setColor(Color.WHITE);
        paint.setShadowLayer(20, 0, -10, Color.parseColor("#15000000")); // Soft shadow above
        setLayerType(LAYER_TYPE_SOFTWARE, paint);
        path = new Path();
    }

    public void setCurveCenterLocation(float location) {
        this.curveCenterLocation = location;
        invalidate();
    }

    public void animateCurveTo(float targetX) {
        ValueAnimator animator = ValueAnimator.ofFloat(curveCenterLocation, targetX);
        animator.setDuration(400);
        animator.setInterpolator(new OvershootInterpolator(0.8f)); // Bouncy effect
        animator.addUpdateListener(animation -> {
            curveCenterLocation = (float) animation.getAnimatedValue();
            invalidate();
        });
        animator.start();
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);

        int width = getWidth();
        int height = getHeight();

        path.reset();

        if (curveCenterLocation == 0f) {
            curveCenterLocation = width / 8f; // Default position (1st tab out of 4)
        }

        float cX = curveCenterLocation;

        path.moveTo(0, 0);
        path.lineTo(cX - NOTCH_WIDTH / 2, 0);

        // Smooth cubic bezier notch
        path.cubicTo(
                cX - NOTCH_WIDTH / 4, 0,
                cX - NOTCH_WIDTH / 2.5f, NOTCH_DEPTH,
                cX, NOTCH_DEPTH
        );

        path.cubicTo(
                cX + NOTCH_WIDTH / 2.5f, NOTCH_DEPTH,
                cX + NOTCH_WIDTH / 4, 0,
                cX + NOTCH_WIDTH / 2, 0
        );

        path.lineTo(width, 0);
        path.lineTo(width, height);
        path.lineTo(0, height);
        path.close();

        canvas.drawPath(path, paint);
    }
}
