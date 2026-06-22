package com.live.luplive.utils;

import android.view.MotionEvent;
import android.view.View;
import android.view.ViewConfiguration;

/**
 * Lets users swipe broadcast banners away (left, right, or up) for better UX.
 */
public final class BroadcastBannerSwipeHelper {

    private BroadcastBannerSwipeHelper() {
    }

    public static void attach(View target, Runnable onDismiss) {
        if (target == null || onDismiss == null) {
            return;
        }

        int touchSlop = ViewConfiguration.get(target.getContext()).getScaledTouchSlop();
        float dismissDistance = 72f * target.getResources().getDisplayMetrics().density;

        final float[] downRaw = new float[2];
        final boolean[] dragging = {false};

        target.setOnTouchListener((v, event) -> {
            switch (event.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    downRaw[0] = event.getRawX();
                    downRaw[1] = event.getRawY();
                    dragging[0] = false;
                    return false;

                case MotionEvent.ACTION_MOVE:
                    float dx = event.getRawX() - downRaw[0];
                    float dy = event.getRawY() - downRaw[1];
                    if (!dragging[0]) {
                        if (Math.hypot(dx, dy) <= touchSlop) {
                            return false;
                        }
                        dragging[0] = true;
                        if (v.getParent() != null) {
                            v.getParent().requestDisallowInterceptTouchEvent(true);
                        }
                    }
                    v.setTranslationX(dx);
                    v.setTranslationY(dy);
                    float dragAmount = Math.max(Math.abs(dx), Math.abs(Math.min(0f, dy)));
                    v.setAlpha(Math.max(0.4f, 1f - dragAmount / (dismissDistance * 1.4f)));
                    return true;

                case MotionEvent.ACTION_UP:
                case MotionEvent.ACTION_CANCEL:
                    if (!dragging[0]) {
                        return false;
                    }
                    dx = event.getRawX() - downRaw[0];
                    dy = event.getRawY() - downRaw[1];
                    boolean dismissLeft = dx <= -dismissDistance;
                    boolean dismissRight = dx >= dismissDistance;
                    boolean dismissUp = dy <= -dismissDistance;
                    if (dismissLeft || dismissRight || dismissUp) {
                        float targetX = dismissLeft ? -v.getWidth() : (dismissRight ? v.getWidth() : dx);
                        float targetY = dismissUp ? -v.getHeight() : dy;
                        v.animate()
                                .translationX(targetX)
                                .translationY(targetY)
                                .alpha(0f)
                                .setDuration(160)
                                .withEndAction(() -> {
                                    resetView(v);
                                    onDismiss.run();
                                })
                                .start();
                    } else {
                        v.animate()
                                .translationX(0f)
                                .translationY(0f)
                                .alpha(1f)
                                .setDuration(160)
                                .start();
                    }
                    dragging[0] = false;
                    return true;

                default:
                    return false;
            }
        });
    }

    private static void resetView(View view) {
        view.animate().cancel();
        view.setTranslationX(0f);
        view.setTranslationY(0f);
        view.setAlpha(1f);
    }
}
