package com.live.luplive.live.bottomsheet;

import android.content.Context;
import android.os.CountDownTimer;
import android.view.LayoutInflater;
import android.widget.FrameLayout;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.BottomsheetWaitingResponseForPkBinding;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;

/**
 * Bottom sheet for waiting PK response.
 * Fully defensive and leak-safe implementation.
 */
public class PkWaitingForResponseBottomSheet {

    private BottomsheetWaitingResponseForPkBinding binding;
    private final SessionManager sessionManager;
    private final BottomSheetDialog bottomSheetDialog;
    private final Context context;
    private CountDownTimer countDownTimer;

    public PkWaitingForResponseBottomSheet(@NonNull Context context) {
        this.context = context;
        this.sessionManager = new SessionManager(context);

        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        if (bottomSheetDialog.getWindow() != null) {
            bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        bottomSheetDialog.setOnShowListener(dialog -> {
            BottomSheetDialog d = (BottomSheetDialog) dialog;
            FrameLayout bottomSheet = d.findViewById(com.google.android.material.R.id.design_bottom_sheet);
            if (bottomSheet != null) {
                BottomSheetBehavior.from(bottomSheet).setState(BottomSheetBehavior.STATE_EXPANDED);
            }
        });

        bottomSheetDialog.setCancelable(false);
        bottomSheetDialog.setCanceledOnTouchOutside(false);
    }

    /**
     * Shows the PK waiting bottom sheet.
     */
    public BottomSheetDialog showPkBottomSheet(
            @NonNull PkAudioLiveUserRoot.UsersItem hostLocal,
            @NonNull PkAudioLiveUserRoot.UsersItem hostRemote,
            @NonNull OnPkWaitingResponseListener pkWaitingResponseListener
    ) {
        if (context == null) return null;
        // Defensive inflate (prevent re-inflate if already showing)
        if (binding == null) {
            binding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.bottomsheet_waiting_response_for_pk, null, false);
        }
        bottomSheetDialog.setContentView(binding.getRoot());

        // Set user images (defensive: null and empty checks)
        try {
            if (sessionManager.getUser() != null) {
                binding.localHostImage.setUserImage(
                        sessionManager.getUser().getImage(),
                        sessionManager.getUser().getAvatarFrameImage(),
                        23
                );
            }
            if (hostRemote != null) {
                binding.remoteHostImage.setUserImage(
                        hostRemote.getImage(),
                        hostRemote.getAvatarFrameImage(),
                        23
                );
            }
        } catch (Exception e) {
            // Log or handle, but never crash
        }

        // Set host names (defensive)
        binding.localHostName.setText(hostLocal != null && hostLocal.getName() != null ? hostLocal.getName() : "-");
        binding.remoteHostName.setText(hostRemote != null && hostRemote.getName() != null ? hostRemote.getName() : "-");

        // Handle cut waiting by host
        binding.pkRequestCutByHost.setOnClickListener(view -> {
            pkWaitingResponseListener.onCutWaitingByHostClick();
            dismiss();
        });

        // Cancel any running timer
        if (countDownTimer != null) countDownTimer.cancel();

        // Start countdown timer (10 seconds)
        countDownTimer = new CountDownTimer(10_000, 1_000) {
            @Override
            public void onTick(long millisUntilFinished) {
                long seconds = millisUntilFinished / 1000;
                String formatted = String.format("00:%02d", seconds);
                binding.pendingTimer.setText(formatted);
            }
            @Override
            public void onFinish() {
                dismiss();
            }
        };
        countDownTimer.start();

        // Show the dialog safely
        if (!bottomSheetDialog.isShowing()) {
            bottomSheetDialog.show();
        }
        return bottomSheetDialog;
    }

    /**
     * Dismiss the dialog and cleanup timer.
     */
    public void dismiss() {
        if (countDownTimer != null) {
            countDownTimer.cancel();
            countDownTimer = null;
        }
        if (bottomSheetDialog != null && bottomSheetDialog.isShowing()) {
            bottomSheetDialog.dismiss();
        }
    }

    public interface OnPkWaitingResponseListener {
        void onCutWaitingByHostClick();
    }
}

