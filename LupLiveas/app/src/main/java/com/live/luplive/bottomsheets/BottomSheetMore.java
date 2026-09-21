package com.live.luplive.bottomsheets;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;

import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.live.luplive.R;

public class BottomSheetMore {
    private BottomSheetDialog bottomSheetDialog;

    public interface OnClickListener {
        void onGameClick();
        void onMusicClick();
        void onStoreClick();
        void onLuckyBagClick();
        void onSeatModeClick();
        void onThemeClick();
        default void onShareClick() {}
        default void onMessageClick() {}
        default void onCleanerClick() {}
    }

    public BottomSheetMore(Context context, boolean showMusic, boolean showSeatMode, boolean showTheme, OnClickListener onClickListener) {
        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);

        View view = LayoutInflater.from(context).inflate(R.layout.bottom_sheet_more, null);
        bottomSheetDialog.setContentView(view);

        view.findViewById(R.id.btnClose).setOnClickListener(v -> bottomSheetDialog.dismiss());

        // Game click
        view.findViewById(R.id.btnGame).setOnClickListener(v -> {
            onClickListener.onGameClick();
            bottomSheetDialog.dismiss();
        });

        // Music click
        View musicBtn = view.findViewById(R.id.btnMusicItem);
        if (showMusic) {
            musicBtn.setVisibility(View.VISIBLE);
            musicBtn.setOnClickListener(v -> {
                onClickListener.onMusicClick();
                bottomSheetDialog.dismiss();
            });
        } else {
            musicBtn.setVisibility(View.GONE);
        }

        // Store click
        view.findViewById(R.id.btnStoreItem).setOnClickListener(v -> {
            onClickListener.onStoreClick();
            bottomSheetDialog.dismiss();
        });

        // Lucky Bag click
        view.findViewById(R.id.btnLuckyBagItem).setOnClickListener(v -> {
            onClickListener.onLuckyBagClick();
            bottomSheetDialog.dismiss();
        });

        // Seat mode click
        View seatModeBtn = view.findViewById(R.id.btnSeatModeItem);
        if (showSeatMode) {
            seatModeBtn.setVisibility(View.VISIBLE);
            seatModeBtn.setOnClickListener(v -> {
                onClickListener.onSeatModeClick();
                bottomSheetDialog.dismiss();
            });
        } else {
            seatModeBtn.setVisibility(View.GONE);
        }

        // Theme click
        View themeBtn = view.findViewById(R.id.btnThemeItem);
        if (showTheme) {
            themeBtn.setVisibility(View.VISIBLE);
            themeBtn.setOnClickListener(v -> {
                onClickListener.onThemeClick();
                bottomSheetDialog.dismiss();
            });
        } else {
            themeBtn.setVisibility(View.GONE);
        }

        // Share click
        View shareBtn = view.findViewById(R.id.btnShareItem);
        if (shareBtn != null) {
            shareBtn.setOnClickListener(v -> {
                onClickListener.onShareClick();
                bottomSheetDialog.dismiss();
            });
        }

        // Message click
        View messageBtn = view.findViewById(R.id.btnMessageItem);
        if (messageBtn != null) {
            messageBtn.setOnClickListener(v -> {
                onClickListener.onMessageClick();
                bottomSheetDialog.dismiss();
            });
        }

        View cleanerBtn = view.findViewById(R.id.btnCleanerItem);
        if (cleanerBtn != null) {
            cleanerBtn.setOnClickListener(v -> {
                onClickListener.onCleanerClick();
                bottomSheetDialog.dismiss();
            });
        }

        bottomSheetDialog.show();
    }
}
