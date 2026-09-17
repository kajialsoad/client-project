package com.live.luplive.live.bottomsheet;

import android.content.Context;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.annotation.NonNull;

import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.live.luplive.R;
import com.live.luplive.databinding.BottomSheetAdminSettingBinding;
import com.live.luplive.live.model.AdminPermissionManager;

import java.util.ArrayList;
import java.util.List;

public class BottomSheetAdminSetting {

    private static final String TAG = "BottomSheetAdminSetting";

    private final BottomSheetDialog bottomSheetDialog;
    private final AdminPermissionManager adminPermissionManager;
    private final String roomId;
    private final String userId;
    private final String userName;
    private final OnAdminSettingsSavedListener listener;

    public interface OnAdminSettingsSavedListener {
        void onSaved(List<String> permissions);
    }

    public BottomSheetAdminSetting(Context context, String roomId, String userId, String userName, AdminPermissionManager adminPermissionManager, OnAdminSettingsSavedListener listener) {
        this.roomId = roomId;
        this.userId = userId;
        this.userName = userName;
        this.adminPermissionManager = adminPermissionManager;
        this.listener = listener;

        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        View contentView = LayoutInflater.from(context).inflate(R.layout.bottom_sheet_admin_setting, null, false);
        BottomSheetAdminSettingBinding binding = BottomSheetAdminSettingBinding.bind(contentView);
        bottomSheetDialog.setContentView(contentView);

        if (bottomSheetDialog.getWindow() != null) {
            bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        bottomSheetDialog.setOnShowListener(dialog -> expandAdminSettingSheet(context));

        loadPermissions(binding);

        binding.btnSet.setOnClickListener(v -> {
            savePermissions(binding, context);
            bottomSheetDialog.dismiss();
        });

        bottomSheetDialog.show();
    }

    private void expandAdminSettingSheet(@NonNull Context context) {
        FrameLayout bottomSheet = bottomSheetDialog.findViewById(com.google.android.material.R.id.design_bottom_sheet);
        if (bottomSheet == null) {
            Log.w(TAG, "design_bottom_sheet missing; admin setting list may not size correctly");
            return;
        }
        int maxHeight = (int) (context.getResources().getDisplayMetrics().heightPixels * 0.85f);
        ViewGroup.LayoutParams params = bottomSheet.getLayoutParams();
        params.height = maxHeight;
        bottomSheet.setLayoutParams(params);

        BottomSheetBehavior<FrameLayout> behavior = BottomSheetBehavior.from(bottomSheet);
        behavior.setSkipCollapsed(true);
        behavior.setFitToContents(false);
        behavior.setPeekHeight(maxHeight);
        behavior.setState(BottomSheetBehavior.STATE_EXPANDED);
    }

    private void loadPermissions(BottomSheetAdminSettingBinding binding) {
        if (adminPermissionManager == null || roomId == null || userId == null) {
            Log.w(TAG, "Cannot load admin permissions: manager/room/user missing");
            return;
        }
        boolean alreadyAdmin = adminPermissionManager.isAdmin(roomId, userId);
        boolean isMusic = alreadyAdmin && adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_MUSIC);
        boolean isRoomPhoto = alreadyAdmin && adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_ROOM_PHOTO);
        boolean isRoomName = alreadyAdmin && adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_ROOM_NAME);
        boolean isSeatMode = alreadyAdmin && adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_SEAT_MODE);
        boolean isSeatControl = alreadyAdmin && adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_SEAT_CONTROL);
        boolean isSeatShare = alreadyAdmin && adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_SEAT_SHARE);
        boolean isGiveMic = alreadyAdmin && adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_GIVE_MIC);
        boolean isBlockList = alreadyAdmin && adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_BLOCK_LIST);
        boolean isChangeBg = alreadyAdmin && adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_CHANGE_BG);
        boolean isMute = alreadyAdmin && adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_USER_MUTE);
        boolean isLock = alreadyAdmin && adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_LOCK_MIC);
        boolean isRemove = alreadyAdmin && adminPermissionManager.hasPermission(roomId, userId, AdminPermissionManager.PERM_USER_KICK);

        // First-time Set Admin: turn every switch on so saving actually grants admin.
        if (!alreadyAdmin) {
            isMusic = true;
            isRoomPhoto = true;
            isRoomName = true;
            isSeatMode = true;
            isSeatControl = true;
            isSeatShare = true;
            isGiveMic = true;
            isBlockList = true;
            isChangeBg = true;
            isMute = true;
            isLock = true;
            isRemove = true;
        }

        binding.switchMusic.setChecked(isMusic);
        binding.switchRoomPhoto.setChecked(isRoomPhoto);
        binding.switchRoomName.setChecked(isRoomName);
        binding.switchSeatMode.setChecked(isSeatMode);
        binding.switchSeatControl.setChecked(isSeatControl);
        binding.switchSeatShare.setChecked(isSeatShare);
        binding.switchGiveMic.setChecked(isGiveMic);
        binding.switchBlockList.setChecked(isBlockList);
        binding.switchChangeBg.setChecked(isChangeBg);
        binding.switchMute.setChecked(isMute);
        binding.switchLock.setChecked(isLock);
        binding.switchRemove.setChecked(isRemove);
    }

    private void savePermissions(BottomSheetAdminSettingBinding binding, Context context) {
        List<String> activePermissions = new ArrayList<>();

        if (binding.switchMusic.isChecked()) activePermissions.add(AdminPermissionManager.PERM_MUSIC);
        if (binding.switchRoomPhoto.isChecked()) activePermissions.add(AdminPermissionManager.PERM_ROOM_PHOTO);
        if (binding.switchRoomName.isChecked()) activePermissions.add(AdminPermissionManager.PERM_ROOM_NAME);
        if (binding.switchSeatMode.isChecked()) activePermissions.add(AdminPermissionManager.PERM_SEAT_MODE);
        if (binding.switchSeatControl.isChecked()) activePermissions.add(AdminPermissionManager.PERM_SEAT_CONTROL);
        if (binding.switchSeatShare.isChecked()) activePermissions.add(AdminPermissionManager.PERM_SEAT_SHARE);
        if (binding.switchGiveMic.isChecked()) activePermissions.add(AdminPermissionManager.PERM_GIVE_MIC);
        if (binding.switchBlockList.isChecked()) activePermissions.add(AdminPermissionManager.PERM_BLOCK_LIST);
        if (binding.switchChangeBg.isChecked()) activePermissions.add(AdminPermissionManager.PERM_CHANGE_BG);
        if (binding.switchMute.isChecked()) activePermissions.add(AdminPermissionManager.PERM_USER_MUTE);
        if (binding.switchLock.isChecked()) activePermissions.add(AdminPermissionManager.PERM_LOCK_MIC);
        if (binding.switchRemove.isChecked()) activePermissions.add(AdminPermissionManager.PERM_USER_KICK);

        if (adminPermissionManager != null && roomId != null && userId != null) {
            if (activePermissions.isEmpty()) {
                adminPermissionManager.removeAdminRole(roomId, userId);
            } else {
                adminPermissionManager.updatePermissions(roomId, userId, activePermissions);
            }
        }

        Toast.makeText(context, "Admin settings updated for " + userName, Toast.LENGTH_SHORT).show();

        if (listener != null) {
            listener.onSaved(activePermissions);
        }
    }
}
