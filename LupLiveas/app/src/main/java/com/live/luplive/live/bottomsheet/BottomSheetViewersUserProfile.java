package com.live.luplive.live.bottomsheet;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.text.TextUtils;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.databinding.BottomSheetOnlineProfileBinding;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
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
        bottomSheetDialog.setOnShowListener(dialog -> {
            BottomSheetDialog d = (BottomSheetDialog) dialog;
            FrameLayout bottomSheet = d.findViewById(com.google.android.material.R.id.design_bottom_sheet);
            if (bottomSheet != null) {
                BottomSheetBehavior.from(bottomSheet).setState(BottomSheetBehavior.STATE_EXPANDED);
            }
        });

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

        // Load user image with standard frame padding
        if (!TextUtils.isEmpty(userData.getImage()) || !TextUtils.isEmpty(userData.getAvatarFrameImage())) {
            binding.userImg.setUserImage(userData.getImage(), userData.getAvatarFrameImage());
        } else {
            binding.userImg.setUserImage(null, null);
        }

        // If equipped frame is a CP (couple) frame, show partner avatar inside its small ring.
        binding.userImg.setCouplePartner(null);
        String coupleUserId = safeString(userData.getId()).isEmpty() ? userData.getUserId() : userData.getId();
        com.live.luplive.utils.CoupleFrameResolver.resolve(
                coupleUserId,
                userData.getAvatarFrameImage(),
                partnerImage -> {
                    try {
                        binding.userImg.setCouplePartner(partnerImage);
                    } catch (Exception ignored) {
                    }
                });

        binding.userName.setText(safeString(userData.getName()));
        binding.userId.setText("ID: " + cleanDisplayId(userData.getUniqueId()));
        binding.tvAge.setText("Age " + userData.getAge());
        binding.location.setText(safeString(userData.getCountry()));
        binding.tvLevel.setText(userData.getLevel() != null ? safeString(userData.getLevel().getName()) : "");
        binding.tvFollowrs.setText(String.valueOf(userData.getFollowers()));
        binding.tvVideos.setText(String.valueOf(userData.getVideo()));
        binding.tvPosts.setText(String.valueOf(userData.getPost()));

        binding.tvAge.setVisibility(userData.getAge() > 0 ? View.VISIBLE : View.GONE);
        binding.location.setVisibility(TextUtils.isEmpty(userData.getCountry()) ? View.GONE : View.VISIBLE);
        binding.tvLevel.setVisibility(userData.getLevel() != null && !TextUtils.isEmpty(userData.getLevel().getName()) ? View.VISIBLE : View.GONE);

        if (userData.isHost()) {
            binding.tvType.setVisibility(View.VISIBLE);
            binding.tvType.getLayoutParams().width = android.view.ViewGroup.LayoutParams.WRAP_CONTENT;
            binding.tvType.getLayoutParams().height = android.view.ViewGroup.LayoutParams.WRAP_CONTENT;
            binding.tvType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_user_place,0,0,0);
            binding.tvType.setText(context.getString(R.string.creator));
            binding.tvType.setBackgroundResource(R.drawable.bg_audio_profile_chip);
        } else if (userData.isAgency()) {
            binding.tvType.setVisibility(View.VISIBLE);
            binding.tvType.getLayoutParams().width = context.getResources().getDimensionPixelSize(R.dimen.badge_agency_width);
            binding.tvType.getLayoutParams().height = context.getResources().getDimensionPixelSize(R.dimen.badge_agency_height);
            binding.tvType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_agency_badge,0,0,0);
            binding.tvType.setText(context.getString(R.string.agency));
            binding.tvType.setBackgroundResource(R.drawable.bg_agency_hd);
        } else {
            binding.tvType.setVisibility(View.GONE);
        }

        if (userData.isCoinSeller()) {
            binding.tvCoinType.setVisibility(View.VISIBLE);
            binding.tvCoinType.getLayoutParams().width = context.getResources().getDimensionPixelSize(R.dimen.badge_d_seller_width);
            binding.tvCoinType.getLayoutParams().height = context.getResources().getDimensionPixelSize(R.dimen.badge_d_seller_height);
            binding.tvCoinType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_d_seller_badge, 0,0,0);
            binding.tvCoinType.setText(context.getString(R.string.coin_seller));
            binding.tvCoinType.setBackgroundResource(R.drawable.bg_d_seller_hd);
        } else {
            binding.tvCoinType.setVisibility(View.GONE);
        }

        binding.layVIPType.setVisibility(userData.isVIP() ? View.VISIBLE : View.GONE);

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
        binding.mute.setImageResource(isMuted ? R.drawable.speaker_off : R.drawable.speaker);

        // Seat action text & icon
        if (seatItem.isReserved()) {
            binding.txtSeat.setText(R.string.remove_mic);
            binding.seat.setImageResource(R.drawable.remove_sit);
        } else {
            binding.txtSeat.setText(R.string.invite_mic);
            binding.seat.setImageResource(R.drawable.take_sit);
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

    // Never show a raw Mongo ObjectId (24 hex chars) or "null" as the user ID.
    // The real ID is the numeric uniqueId; anything else is treated as missing.
    private static String cleanDisplayId(@Nullable String uniqueId) {
        if (uniqueId == null) return "";
        String v = uniqueId.trim();
        if (v.isEmpty() || v.equalsIgnoreCase("null") || v.matches("^[a-fA-F0-9]{24}$")) return "";
        return v;
    }

    public interface OnClickListener {
        void onUnMute(@NonNull BottomSheetOnlineProfileBinding sheetDialogBinding);

        void onRemoveSeat();

        void onKickOut();

        void inviteUser();
    }
}

