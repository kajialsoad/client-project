package com.live.luplive.live.bottomsheet;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.text.TextUtils;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.live.luplive.R;
import com.live.luplive.databinding.BottomSheetOnlineProfileBinding;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.google.android.material.bottomsheet.BottomSheetDialog;

public class BottomSheetViewersUserProfile {

    private final BottomSheetDialog bottomSheetDialog;
    private final Context context;

    public BottomSheetViewersUserProfile(@NonNull Context context,
                                         @Nullable PkAudioLiveUserRoot.UsersItem.SeatItem seatItem,
                                         @Nullable GuestProfileRoot.User userData,
                                         @NonNull OnClickListener onClickListener) {
        this.context = context;

        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        if (bottomSheetDialog.getWindow() != null) {
            bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        BottomSheetOnlineProfileBinding binding = DataBindingUtil.inflate(
                LayoutInflater.from(context),
                R.layout.bottom_sheet_online_profile,
                null,
                false);

        bottomSheetDialog.setContentView(binding.getRoot());
        bottomSheetDialog.show();

        if (userData != null) {
            setupUserProfile(binding, userData);
        } else {
            binding.getRoot().setVisibility(View.GONE);
            return;
        }

        setupSeatAndMuteStatus(binding, seatItem);

        setupListeners(binding, seatItem, onClickListener);
    }

    private void setupUserProfile(@NonNull BottomSheetOnlineProfileBinding binding,
                                  @NonNull GuestProfileRoot.User userData) {

        // Load user image
        if (!TextUtils.isEmpty(userData.getImage()) || !TextUtils.isEmpty(userData.getAvatarFrameImage())) {
            binding.userImg.setUserImage(userData.getImage(), userData.getAvatarFrameImage(), 20);
        } else {
            binding.userImg.setUserImage(null, null, 20);
        }

        binding.userName.setText(safeString(userData.getName()));
        binding.userId.setText(safeString("ID: " + userData.getUniqueId()));
        binding.gender.setText(safeString(userData.getGender()));
        binding.location.setText(safeString(userData.getCountry()));
        binding.tvLevel.setText(userData.getLevel() != null ? safeString(userData.getLevel().getName()) : "");

        if (userData.isVIP()) {
            binding.tvType.setVisibility(View.VISIBLE);
            binding.tvType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_crown, 0, 0, 0);
            binding.tvType.setText(context.getString(R.string.vip));
        } else if (userData.isHost()) {
            binding.tvType.setVisibility(View.VISIBLE);
            binding.tvType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_user_place,0,0,0);
            binding.tvType.setText(context.getString(R.string.creator));
        } else if (userData.isAgency()) {
            binding.tvType.setVisibility(View.VISIBLE);
            binding.tvType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_agency,0,0,0);
            binding.tvType.setText(context.getString(R.string.agency));
        } else {
            binding.tvType.setVisibility(View.GONE);
        }

        if (userData.isCoinSeller()) {
            binding.tvCoinType.setVisibility(View.VISIBLE);
            binding.tvCoinType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_agency, 0,0,0);
            binding.tvCoinType.setText(context.getString(R.string.coin_seller));
        } else {
            binding.tvCoinType.setVisibility(View.GONE);
        }

        binding.copy.setOnClickListener(v -> {
            if (userData != null && userData.getUniqueId() != null) {
                ClipboardManager clipboard = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
                ClipData clip = ClipData.newPlainText("", userData.getUniqueId());
                clipboard.setPrimaryClip(clip);
                Toast.makeText(context, R.string.copied_successfully, Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void setupSeatAndMuteStatus(@NonNull BottomSheetOnlineProfileBinding binding,
                                        @Nullable PkAudioLiveUserRoot.UsersItem.SeatItem seatItem) {
        if (seatItem == null) {
            // Hide seat and mute controls if no seat info
            binding.unMuteMic.setVisibility(View.GONE);
            binding.removeSit.setVisibility(View.GONE);
            binding.kickOut.setVisibility(View.GONE);
            return;
        }

        // Mute/unmute mic text & icon
        boolean isMuted = seatItem.isMute() == 1 || seatItem.isMute() == 2;
        binding.txtMic.setText(isMuted ? R.string.unmute_mic : R.string.mute_mic);
        Glide.with(context)
                .load(isMuted ? R.drawable.speaker_off : R.drawable.speaker)
                .into(binding.mute);

        // Seat action text & icon
        if (seatItem.isReserved()) {
            binding.txtSeat.setText(R.string.remove_mic);
            Glide.with(context).load(R.drawable.remove_sit).into(binding.seat);
        } else {
            binding.txtSeat.setText(R.string.invite_mic);
            Glide.with(context).load(R.drawable.take_sit).into(binding.seat);
        }
    }

    private void setupListeners(@NonNull BottomSheetOnlineProfileBinding binding,
                                @Nullable PkAudioLiveUserRoot.UsersItem.SeatItem seatItem,
                                @NonNull OnClickListener onClickListener) {

        binding.unMuteMic.setOnClickListener(v -> {
            try {
                onClickListener.onUnMute(binding);
            } catch (Exception e) {
                e.printStackTrace();
            }
            bottomSheetDialog.dismiss();
        });

        binding.removeSit.setOnClickListener(v -> {
            try {
                if (seatItem != null && seatItem.isReserved()) {
                    onClickListener.onRemoveSeat();
                } else {
                    onClickListener.inviteUser();
                }
            } catch (Exception e) {
                e.printStackTrace();
            }
            bottomSheetDialog.dismiss();
        });

        binding.kickOut.setOnClickListener(v -> {
            try {
                onClickListener.onKickOut();
            } catch (Exception e) {
                e.printStackTrace();
            }
            bottomSheetDialog.dismiss();
        });

        binding.btnClose.setOnClickListener(v -> bottomSheetDialog.dismiss());
    }

    private static String safeString(@Nullable String str) {
        return str == null ? "" : str;
    }

    public interface OnClickListener {
        void onUnMute(@NonNull BottomSheetOnlineProfileBinding sheetDialogBinding);

        void onRemoveSeat();

        void onKickOut();

        void inviteUser();
    }
}

