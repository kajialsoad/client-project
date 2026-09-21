package com.live.luplive.utils;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Rect;
import android.graphics.drawable.ColorDrawable;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewTreeObserver;
import android.view.WindowManager;
import android.widget.PopupWindow;

import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

public class KeyboardUtil {

    /**
     * Lifts a bottom-anchored bar above the IME when the keyboard opens.
     */
    public static void liftBottomBarForIme(View bottomBar, float baseBottomMarginDp) {
        if (bottomBar == null) {
            return;
        }
        final int baseMarginPx = (int) (baseBottomMarginDp * bottomBar.getResources().getDisplayMetrics().density);
        ViewCompat.setOnApplyWindowInsetsListener(bottomBar, (v, insets) -> {
            int imeBottom = insets.getInsets(WindowInsetsCompat.Type.ime()).bottom;
            ViewGroup.LayoutParams params = v.getLayoutParams();
            if (params instanceof ViewGroup.MarginLayoutParams) {
                ViewGroup.MarginLayoutParams lp = (ViewGroup.MarginLayoutParams) params;
                lp.bottomMargin = baseMarginPx + imeBottom;
                v.setLayoutParams(lp);
            }
            return insets;
        });
        ViewCompat.requestApplyInsets(bottomBar);
    }

    public interface KeyboardVisibilityListener {
        void onKeyboardVisibilityChanged(boolean isVisible, int keyboardHeight);
    }

    public static void attach(final Activity activity, final KeyboardVisibilityListener listener) {
        final View popupView = new View(activity);
        final PopupWindow popupWindow = new PopupWindow(popupView, 0, WindowManager.LayoutParams.MATCH_PARENT);
        
        popupWindow.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        popupWindow.setInputMethodMode(PopupWindow.INPUT_METHOD_NEEDED);
        popupWindow.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        
        popupView.getViewTreeObserver().addOnGlobalLayoutListener(new ViewTreeObserver.OnGlobalLayoutListener() {
            private int previousHeightDiff = 0;
            
            @Override
            public void onGlobalLayout() {
                Rect r = new Rect();
                popupView.getWindowVisibleDisplayFrame(r);
                int screenHeight = activity.getWindow().getDecorView().getHeight();
                int heightDiff = screenHeight - r.bottom;
                
                boolean isVisible = heightDiff > screenHeight / 4;
                
                if (heightDiff != previousHeightDiff) {
                    listener.onKeyboardVisibilityChanged(isVisible, heightDiff);
                    previousHeightDiff = heightDiff;
                }
            }
        });
        
        activity.getWindow().getDecorView().post(() -> {
            if (!activity.isFinishing() && !activity.isDestroyed()) {
                popupWindow.showAtLocation(activity.getWindow().getDecorView(), Gravity.NO_GRAVITY, 0, 0);
            }
        });
    }
}
