package com.live.luplive.utils;

import android.graphics.Rect;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewConfiguration;
import android.view.ViewGroup;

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
        final boolean[] ignoreSwipe = {false};

        target.setOnTouchListener((v, event) -> {
            switch (event.getActionMasked()) {
                case MotionEvent.ACTION_DOWN:
                    downRaw[0] = event.getRawX();
                    downRaw[1] = event.getRawY();
                    dragging[0] = false;
                    ignoreSwipe[0] = isClickableTarget(v, v, event.getRawX(), event.getRawY());
                    if (ignoreSwipe[0]) {
                        return false;
                    }
                    return true;

                case MotionEvent.ACTION_MOVE:
                    if (ignoreSwipe[0]) {
                        return false;
                    }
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
                    if (ignoreSwipe[0]) {
                        ignoreSwipe[0] = false;
                        return false;
                    }
                    if (!dragging[0]) {
                        if (event.getActionMasked() == MotionEvent.ACTION_UP) {
                            v.performClick();
                        }
                        return true;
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

    private static boolean isClickableTarget(View root, View view, float rawX, float rawY) {
        if (view == null || view.getVisibility() != View.VISIBLE) {
            return false;
        }
        if (view != root && view.isClickable() && isRawTouchInsideView(view, rawX, rawY)) {
            return true;
        }
        if (view instanceof ViewGroup) {
            ViewGroup group = (ViewGroup) view;
            for (int i = group.getChildCount() - 1; i >= 0; i--) {
                if (isClickableTarget(root, group.getChildAt(i), rawX, rawY)) {
                    return true;
                }
            }
        }
        return false;
    }

    private static boolean isRawTouchInsideView(View view, float rawX, float rawY) {
        Rect rect = new Rect();
        view.getGlobalVisibleRect(rect);
        return rect.contains((int) rawX, (int) rawY);
    }
}
