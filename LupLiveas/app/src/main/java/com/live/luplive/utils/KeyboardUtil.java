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

public class KeyboardUtil {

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
