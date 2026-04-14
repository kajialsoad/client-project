package com.live.luplive.live.bottomsheet;

import android.annotation.SuppressLint;
import android.content.Context;
import android.view.LayoutInflater;
import android.widget.FrameLayout;

import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.BottomsheetAudiorromPasscodeUpdateBinding;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;

public class BottomSheetAudioRoomPasscode {

    private final BottomSheetDialog bottomSheetDialog;
    SessionManager sessionManager;

    @SuppressLint("SetTextI18n")
    public BottomSheetAudioRoomPasscode(Context context, PkAudioLiveUserRoot.UsersItem liveUser, OnWelcomeMessageSubmittedListener listener) {
        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        bottomSheetDialog.setOnShowListener(dialog -> {
            BottomSheetDialog d = (BottomSheetDialog) dialog;
            FrameLayout bottomSheet = d.findViewById(com.google.android.material.R.id.design_bottom_sheet);
            assert bottomSheet != null;
            BottomSheetBehavior.from(bottomSheet).setState(BottomSheetBehavior.STATE_EXPANDED);
        });

        BottomsheetAudiorromPasscodeUpdateBinding audioRoomWelcomeMsgBinding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.bottomsheet_audiorrom_passcode_update, null, false);
        bottomSheetDialog.setContentView(audioRoomWelcomeMsgBinding.getRoot());
        sessionManager = new SessionManager(context);
        bottomSheetDialog.show();

        audioRoomWelcomeMsgBinding.tvRoomName.setText(liveUser.getRoomName());

        if (liveUser.isIsFake()) {
            audioRoomWelcomeMsgBinding.etPasscode.setText(R.string._123456);
        }

        audioRoomWelcomeMsgBinding.tvSubmit.setOnClickListener(v -> {
            if (!audioRoomWelcomeMsgBinding.etPasscode.getText().toString().isEmpty()) {
                if (liveUser.getPrivateCode() == Integer.parseInt(audioRoomWelcomeMsgBinding.etPasscode.getText().toString())) {
                    listener.OnWelcomeMessageSubmitted(Integer.parseInt(audioRoomWelcomeMsgBinding.etPasscode.getText().toString()));
                    bottomSheetDialog.dismiss();
                } else {
                    audioRoomWelcomeMsgBinding.etPasscode.setError(context.getString(R.string.enter_valid_passcode));
                }
            } else {
                audioRoomWelcomeMsgBinding.etPasscode.setError(context.getString(R.string.enter_passcode));
            }
        });

        audioRoomWelcomeMsgBinding.btnClose.setOnClickListener(view -> {
            listener.OnWelcomeMessageSubmitted(0);
            bottomSheetDialog.dismiss();
        });

        bottomSheetDialog.setOnCancelListener(dialogInterface -> {
            listener.OnWelcomeMessageSubmitted(0);
            bottomSheetDialog.dismiss();
        });

        audioRoomWelcomeMsgBinding.tvSubmit.setOnClickListener(v -> {
            if (!audioRoomWelcomeMsgBinding.etPasscode.getText().toString().isEmpty()) {
                if (liveUser.getPrivateCode() == Integer.parseInt(audioRoomWelcomeMsgBinding.etPasscode.getText().toString())) {
                    listener.OnWelcomeMessageSubmitted(Integer.parseInt(audioRoomWelcomeMsgBinding.etPasscode.getText().toString()));
                    bottomSheetDialog.dismiss();
                } else {
                    audioRoomWelcomeMsgBinding.etPasscode.setError(context.getString(R.string.enter_valid_passcode));
                }
            } else {
                audioRoomWelcomeMsgBinding.etPasscode.setError(context.getString(R.string.enter_passcode));
            }
        });

    }

    public interface OnWelcomeMessageSubmittedListener {
        void OnWelcomeMessageSubmitted(int privateCode);
    }

}
