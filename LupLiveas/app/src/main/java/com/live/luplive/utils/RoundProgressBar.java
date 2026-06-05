package com.live.luplive.utils;

import android.animation.ArgbEvaluator;
import android.content.Context;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.util.AttributeSet;
import android.view.View;

import androidx.annotation.Nullable;

public class RoundProgressBar extends View {
    private final Paint backgroundPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final Paint progressPaint = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final RectF rect = new RectF();
    private final ArgbEvaluator argbEvaluator = new ArgbEvaluator();

    private float sweepAngle;

    private final int color1 = 0xFFFFDAB9;
    private final int color2 = 0xFFA5D6A7;
    private final int color3 = 0xFFFFB74D;
    private final int color4 = 0xFFFFEB3B;

    public RoundProgressBar(Context context) {
        super(context);
        init();
    }

    public RoundProgressBar(Context context, @Nullable AttributeSet attrs) {
        super(context, attrs);
        init();
    }

    public RoundProgressBar(Context context, @Nullable AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        init();
    }

    private void init() {
        backgroundPaint.setColor(0x33878787);
        backgroundPaint.setStyle(Paint.Style.STROKE);
        backgroundPaint.setStrokeWidth(10f);

        progressPaint.setStyle(Paint.Style.STROKE);
        progressPaint.setStrokeWidth(10f);
        progressPaint.setColor(color1);
    }

    @Override
    protected void onDraw(Canvas canvas) {
        super.onDraw(canvas);

        float padding = progressPaint.getStrokeWidth() / 2f;
        rect.set(padding, padding, getWidth() - padding, getHeight() - padding);

        canvas.drawArc(rect, -90, 360, false, backgroundPaint);
        updateColorSmoothly(sweepAngle);
        canvas.drawArc(rect, -90, sweepAngle, false, progressPaint);
    }

    private void updateColorSmoothly(float angle) {
        float fraction = angle / 360f;

        if (fraction <= 0.30f) {
            float localFraction = fraction / 0.30f;
            progressPaint.setColor((int) argbEvaluator.evaluate(localFraction, color1, color2));
        } else if (fraction <= 0.60f) {
            float localFraction = (fraction - 0.30f) / 0.30f;
            progressPaint.setColor((int) argbEvaluator.evaluate(localFraction, color2, color3));
        } else {
            float localFraction = (fraction - 0.60f) / 0.40f;
            progressPaint.setColor((int) argbEvaluator.evaluate(localFraction, color3, color4));
        }
    }

    public float getSweepAngle() {
        return sweepAngle;
    }

    public void setSweepAngle(float sweepAngle) {
        this.sweepAngle = sweepAngle;
        invalidate();
    }
}
