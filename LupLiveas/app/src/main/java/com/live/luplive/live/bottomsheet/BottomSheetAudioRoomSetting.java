package com.live.luplive.live.bottomsheet;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.CompoundButton;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.BottomSheetAudioroomSettingsBinding;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.live.utils.RoomPasscodeHelper;
import com.live.luplive.modelclass.RestResponse;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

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

        Glide.with(context)
                .load(liveUser.getRoomImage())
                .into(audioRoomSettingsBinding.imgRoom);

        audioRoomSettingsBinding.tvSeatCount.setText(BottomSheetAudioRoomWheatMode.getDisplaySeatCount(liveUser.getSeat().size()) + context.getString(R.string.people));
        audioRoomSettingsBinding.tvName.setText(liveUser.getRoomName());
        audioRoomSettingsBinding.tvWelcomeMsg.setText(liveUser.getRoomWelcome());
        audioRoomSettingsBinding.tvRoomIdSub.setText("ID : " + liveUser.getUniqueId());

        updateLockUi(context, audioRoomSettingsBinding, liveUser.getPrivateCode() != 0, liveUser.getPrivateCode());

        setActionState(audioRoomSettingsBinding.tvName, canEditRoomName);
        setActionState(audioRoomSettingsBinding.tvWelcomeMsg, canManageAdvancedSettings);
        setActionState(audioRoomSettingsBinding.ivEdit, canManageAdvancedSettings);
        setActionState(audioRoomSettingsBinding.layWheat, canChangeSeatMode);
        setActionState(audioRoomSettingsBinding.layBannedList, canOpenBlockList);
        setActionState(audioRoomSettingsBinding.layRoomClose, canCloseRoom);
        setActionState(audioRoomSettingsBinding.layChangeBg, canChangeBackground);
        setActionState(audioRoomSettingsBinding.layRoomLock, canManageAdvancedSettings);
        audioRoomSettingsBinding.switchRoomLock.setEnabled(canManageAdvancedSettings);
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
            if (!canCloseRoom) return;
            roomSettingListener.onRoomClose();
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

        attachRoomLockListener(context, liveUser, audioRoomSettingsBinding, roomSettingListener, canManageAdvancedSettings);
    }

    private void attachRoomLockListener(Context context,
                                        PkAudioLiveUserRoot.UsersItem liveUser,
                                        BottomSheetAudioroomSettingsBinding binding,
                                        RoomSettingListener roomSettingListener,
                                        boolean canManageAdvancedSettings) {
        binding.switchRoomLock.setOnCheckedChangeListener(null);
        binding.switchRoomLock.setChecked(liveUser.getPrivateCode() != 0);
        binding.switchRoomLock.setOnCheckedChangeListener((buttonView, isChecked) -> {
            if (!canManageAdvancedSettings) {
                buttonView.setChecked(!isChecked);
                return;
            }
            if (isChecked) {
                if (liveUser.getPrivateCode() == 0) {
                    roomSettingListener.onRoomPasscodeChanged(binding);
                } else {
                    updateLockUi(context, binding, true, liveUser.getPrivateCode());
                }
            } else {
                unlockRoom(context, liveUser, binding, roomSettingListener, canManageAdvancedSettings);
            }
        });
    }

    private void unlockRoom(Context context,
                            PkAudioLiveUserRoot.UsersItem liveUser,
                            BottomSheetAudioroomSettingsBinding binding,
                            RoomSettingListener roomSettingListener,
                            boolean canManageAdvancedSettings) {
        Call<RestResponse> call = RetrofitBuilder.create().updatePasscode("0", liveUser.getLiveUserId());
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    liveUser.setPrivateCode(0);
                    updateLockUi(context, binding, false, 0);
                    RoomPasscodeHelper.broadcastPrivateCode(liveUser, 0);
                    roomSettingListener.onRoomLockChanged(0);
                    Toast.makeText(context, R.string.room_unlocked, Toast.LENGTH_SHORT).show();
                } else {
                    attachRoomLockListener(context, liveUser, binding, roomSettingListener, canManageAdvancedSettings);
                    Toast.makeText(context, R.string.failed_to_update_passcode, Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<RestResponse> call, Throwable t) {
                attachRoomLockListener(context, liveUser, binding, roomSettingListener, canManageAdvancedSettings);
                Toast.makeText(context, R.string.something_went_wrong_text, Toast.LENGTH_SHORT).show();
            }
        });
    }

    public static void updateLockUi(Context context, BottomSheetAudioroomSettingsBinding binding, boolean locked, int passcode) {
        binding.switchRoomLock.setChecked(locked);
        if (locked) {
            binding.tvLockHint.setText(R.string.room_locked_hint);
            binding.tvTitleRoomPasscode.setVisibility(View.VISIBLE);
            binding.layPasscode.setVisibility(View.VISIBLE);
            binding.tvPassCode.setText(passcode != 0 ? String.valueOf(passcode) : "");
        } else {
            binding.tvLockHint.setText(R.string.room_unlocked_hint);
            binding.tvTitleRoomPasscode.setVisibility(View.GONE);
            binding.layPasscode.setVisibility(View.GONE);
            binding.tvPassCode.setText("");
        }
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

        void onRoomLockChanged(int privateCode);

        void onRoomBackgroundChanged();

        void onBannedUser();

        void onRoomClose();

    }
}
