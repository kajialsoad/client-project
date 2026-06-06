package com.live.luplive.live.bottomsheet;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.BottomSheetAudioroomSettingsBinding;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;

public class BottomSheetAudioRoomSetting {

    private final BottomSheetDialog bottomSheetDialog;
    SessionManager sessionManager;

    public BottomSheetAudioRoomSetting(Context context, PkAudioLiveUserRoot.UsersItem liveUser, RoomSettingListener roomSettingListener) {
        this(context, liveUser, true, true, true, true, true, true, true, true, roomSettingListener);
    }

    public BottomSheetAudioRoomSetting(Context context,
                                       PkAudioLiveUserRoot.UsersItem liveUser,
                                       boolean canEditRoomPhoto,
                                       boolean canEditRoomName,
                                       boolean canManageAdvancedSettings,
                                       boolean canChangeSeatMode,
                                       boolean canOpenBlockList,
                                       boolean canCloseRoom,
                                       boolean canChangeBackground,
                                       boolean canCopyPasscode,
                                       RoomSettingListener roomSettingListener) {
        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        bottomSheetDialog.setOnShowListener(dialog -> {
            BottomSheetDialog d = (BottomSheetDialog) dialog;
            FrameLayout bottomSheet = d.findViewById(com.google.android.material.R.id.design_bottom_sheet);
            BottomSheetBehavior.from(bottomSheet).setState(BottomSheetBehavior.STATE_EXPANDED);
        });

        BottomSheetAudioroomSettingsBinding audioRoomSettingsBinding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.bottom_sheet_audioroom_settings, null, false);
        bottomSheetDialog.setContentView(audioRoomSettingsBinding.getRoot());
        bottomSheetDialog.show();
        sessionManager = new SessionManager(context);

        if (liveUser.getPrivateCode() == 0) {
            audioRoomSettingsBinding.tvTitleRoomPasscode.setVisibility(View.GONE);
            audioRoomSettingsBinding.layPasscode.setVisibility(View.GONE);
        } else {
            audioRoomSettingsBinding.tvTitleRoomPasscode.setVisibility(View.VISIBLE);
            audioRoomSettingsBinding.layPasscode.setVisibility(View.VISIBLE);
        }

        Glide.with(context)
                .load(liveUser.getRoomImage())
                .into(audioRoomSettingsBinding.imgRoom);

        audioRoomSettingsBinding.tvSeatCount.setText(BottomSheetAudioRoomWheatMode.getDisplaySeatCount(liveUser.getSeat().size()) + context.getString(R.string.people));
        audioRoomSettingsBinding.tvName.setText(liveUser.getRoomName());
        audioRoomSettingsBinding.tvWelcomeMsg.setText(liveUser.getRoomWelcome());
        audioRoomSettingsBinding.tvPassCode.setText((liveUser.getPrivateCode() != 0) ? String.valueOf(liveUser.getPrivateCode()) : "");

        setActionState(audioRoomSettingsBinding.tvName, canEditRoomName);
        setActionState(audioRoomSettingsBinding.tvWelcomeMsg, canManageAdvancedSettings);
        setActionState(audioRoomSettingsBinding.ivEdit, canManageAdvancedSettings);
        setActionState(audioRoomSettingsBinding.layWheat, canChangeSeatMode);
        setActionState(audioRoomSettingsBinding.layBannedList, canOpenBlockList);
        setActionState(audioRoomSettingsBinding.layRoomClose, canCloseRoom);
        setActionState(audioRoomSettingsBinding.layChangeBg, canChangeBackground);
        audioRoomSettingsBinding.btnPencil.setVisibility(canEditRoomPhoto ? View.VISIBLE : View.GONE);
        audioRoomSettingsBinding.ivCopy.setVisibility(canCopyPasscode ? View.VISIBLE : View.GONE);
        audioRoomSettingsBinding.ivEdit.setVisibility(canManageAdvancedSettings ? View.VISIBLE : View.GONE);

        audioRoomSettingsBinding.tvName.setCompoundDrawablesRelativeWithIntrinsicBounds(
                0, 0, canEditRoomName ? R.drawable.edit_profile_icon_only : 0, 0
        );
        audioRoomSettingsBinding.tvWelcomeMsg.setCompoundDrawablesRelativeWithIntrinsicBounds(
                0, 0, canManageAdvancedSettings ? R.drawable.edit_profile_icon_only : 0, 0
        );

        audioRoomSettingsBinding.tvName.setOnClickListener(view -> {
            if (!canEditRoomName) return;
            roomSettingListener.onRoomNameChanged(audioRoomSettingsBinding);
        });

        audioRoomSettingsBinding.tvWelcomeMsg.setOnClickListener(view -> {
            if (!canManageAdvancedSettings) return;
            roomSettingListener.onRoomWelcomeMessageChanged(audioRoomSettingsBinding);
        });

        audioRoomSettingsBinding.btnPencil.setOnClickListener(view -> {
            if (!canEditRoomPhoto) return;
            roomSettingListener.onRoomImageChanged(audioRoomSettingsBinding);
            bottomSheetDialog.dismiss();

        });

        audioRoomSettingsBinding.btnClose.setOnClickListener(v -> bottomSheetDialog.dismiss());

        audioRoomSettingsBinding.ivEdit.setOnClickListener(v -> {
            if (!canManageAdvancedSettings) return;
            roomSettingListener.onRoomPasscodeChanged(audioRoomSettingsBinding);
        });

        audioRoomSettingsBinding.layRoomClose.setOnClickListener(v -> {
//                new PopupBuilder(context).showReliteDiscardPopup("Are you sure you want to delete your room?", "","Yes", "No", () -> {
//                    RetrofitBuilder.create().deleteRoom(sessionManager.getUser().getId()).enqueue(new Callback<RestResponse>() {
//                        @Override
//                        public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
//                            Toast.makeText(context, "Your room deleted successfully..", Toast.LENGTH_SHORT).show();
//                            sessionManager.setIsAudioRoomBackground(false);
//                        }
//
//                        @Override
//                        public void onFailure(Call<RestResponse> call, Throwable t) {
//
//                        }
//                    });
//                });
            if (!canCloseRoom) return;
            roomSettingListener.onRoomClose();
        });

        audioRoomSettingsBinding.tvPassCode.setOnClickListener(view -> {
//            roomSettingListener.onRoomPasscodeChanged(audioroomSettingsBinding);

        });

        audioRoomSettingsBinding.ivCopy.setOnClickListener(view -> {
            if (!canCopyPasscode) return;
            ClipboardManager clipboard = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
            ClipData clip = ClipData.newPlainText("", audioRoomSettingsBinding.tvPassCode.getText().toString());
            clipboard.setPrimaryClip(clip);
            Toast.makeText(context, R.string.copied_to_clipboard, Toast.LENGTH_SHORT).show();
        });

        audioRoomSettingsBinding.layWheat.setOnClickListener(v -> {
            if (!canChangeSeatMode) return;
            roomSettingListener.onSeatSizeChanged(audioRoomSettingsBinding);
            bottomSheetDialog.dismiss();
        });

        audioRoomSettingsBinding.layChangeBg.setOnClickListener(view -> {
            if (!canChangeBackground) return;
            roomSettingListener.onRoomBackgroundChanged();
            bottomSheetDialog.dismiss();
        });

        audioRoomSettingsBinding.layBannedList.setOnClickListener(v -> {
            if (!canOpenBlockList) return;
            roomSettingListener.onBannedUser();
            bottomSheetDialog.dismiss();
        });

    }

    private void setActionState(View view, boolean enabled) {
        view.setEnabled(enabled);
        view.setClickable(enabled);
        view.setAlpha(enabled ? 1f : 0.45f);
    }

    public interface RoomSettingListener {

        void onRoomNameChanged(BottomSheetAudioroomSettingsBinding audioRoomSettingsBinding);

        void onRoomImageChanged(BottomSheetAudioroomSettingsBinding audioRoomSettingsBinding);

        void onSeatSizeChanged(BottomSheetAudioroomSettingsBinding audioRoomSettingsBinding);

        void onRoomWelcomeMessageChanged(BottomSheetAudioroomSettingsBinding audioRoomSettings);

        void onRoomPasscodeChanged(BottomSheetAudioroomSettingsBinding audioRoomSettings);

        void onRoomBackgroundChanged();

        void onBannedUser();

        void onRoomClose();

    }
}
