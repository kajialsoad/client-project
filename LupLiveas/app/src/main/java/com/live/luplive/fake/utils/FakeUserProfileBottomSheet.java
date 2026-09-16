package com.live.luplive.fake.utils;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.chat.activity.FakeChatActivity;
import com.live.luplive.databinding.BottomSheetFakeUserProfileBinding;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.retrofit.Const;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.gson.Gson;

public class FakeUserProfileBottomSheet {
    private static final String TAG = "UserProfileBottomSheet";
    private final BottomSheetDialog bottomSheetDialog;
    private final BottomSheetFakeUserProfileBinding sheetDialogBinding;
    private OnUserTapListener onUserTapListener;
    private final Context context;
    private final SessionManager sessionManager;

    public FakeUserProfileBottomSheet(Context context) {
        this.context = context;
        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        sessionManager = new SessionManager(context);

        if (bottomSheetDialog.getWindow() != null) {
            bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        bottomSheetDialog.setOnShowListener(dialog -> {
            try {
                BottomSheetDialog d = (BottomSheetDialog) dialog;
                FrameLayout bottomSheet = d.findViewById(com.google.android.material.R.id.design_bottom_sheet);
                if (bottomSheet != null) {
                    BottomSheetBehavior.from(bottomSheet).setState(BottomSheetBehavior.STATE_EXPANDED);
                }
            } catch (Exception e) {
                Log.e(TAG, "Error expanding bottom sheet", e);
            }
        });

        sheetDialogBinding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.bottom_sheet_fake_user_profile, null, false);
        bottomSheetDialog.setContentView(sheetDialogBinding.getRoot());
    }

    public OnUserTapListener getOnUserTapListener() {
        return onUserTapListener;
    }

    public void setOnUserTapListener(OnUserTapListener onUserTapListener) {
        this.onUserTapListener = onUserTapListener;
    }

    public void show(boolean isHost, GuestProfileRoot.User user, String liveStreamingId, boolean isWatchAudioActivity) {
        if (user == null || sessionManager == null || context == null) {
            Log.e(TAG, "User or sessionManager or context is null. Aborting show().");
            return;
        }

        Log.d(TAG, "show: " +user.getName());

        try {
            String currentUserId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : "";
            String targetUserId = safeString(user.getId()).isEmpty() ? user.getUserId() : user.getId();
            boolean isSelf = currentUserId.equalsIgnoreCase(targetUserId);
            
            Log.d(TAG, "========== FAKE PROFILE POPUP ==========");
            Log.d(TAG, "currentUserId: " + currentUserId);
            Log.d(TAG, "user.getId(): " + user.getId());
            Log.d(TAG, "user.getUserId(): " + user.getUserId());
            Log.d(TAG, "targetUserId: " + targetUserId);
            Log.d(TAG, "isSelf: " + isSelf);
            Log.d(TAG, "========================================");

            sheetDialogBinding.btnClose.setOnClickListener(v -> bottomSheetDialog.dismiss());

            // Hide Follow, Message, Block buttons if viewing own profile OR if user is host
            if (isSelf || isHost) {
                Log.d(TAG, "Hiding buttons - isSelf: " + isSelf + ", isHost: " + isHost);
                // Hide the entire action buttons container
                sheetDialogBinding.lytActionButtons.setVisibility(View.GONE);
                Log.d(TAG, "Action buttons container visibility: " + sheetDialogBinding.lytActionButtons.getVisibility());
            } else {
                Log.d(TAG, "Showing buttons - isSelf: " + isSelf + ", isHost: " + isHost);
                sheetDialogBinding.lytActionButtons.setVisibility(View.VISIBLE);
            }

            try {
              /*  Glide.with(context)
                        .load(userDummy.getImage())
                        .apply(MainApplication.requestOptions)
                        .circleCrop()
                        .placeholder(R.drawable.profile_placeholder)
                        .error(R.drawable.profile_placeholder)
                        .into(sheetDilogBinding.imgUser);*/

                sheetDialogBinding.imgUser.setUserImage(user.getImage(), user.getAvatarFrameImage(), 30);
            } catch (Exception e) {
                Log.w(TAG, "Error loading user image", e);
            }

            sheetDialogBinding.tvNameTitle.setText(user.getName());
            sheetDialogBinding.tvName.setText(user.getName());
            sheetDialogBinding.tvAge.setText(String.valueOf(user.getAge()));
            sheetDialogBinding.tvCountry.setText(user.getCountry());
            if (user.getLevel() != null && user.getLevel().getName() != null
                    && !user.getLevel().getName().trim().isEmpty()) {
                sheetDialogBinding.tvLevel.setText(user.getLevel().getName());
                sheetDialogBinding.tvLevel.setVisibility(View.VISIBLE);
            } else {
                sheetDialogBinding.tvLevel.setVisibility(View.GONE);
            }
            sheetDialogBinding.tvFollowersCountFigma.setText(String.valueOf(user.getFollowers()));
            sheetDialogBinding.tvPosts.setText(String.valueOf(user.getPost()));
            sheetDialogBinding.tvFollowrs.setText(String.valueOf(user.getFollowers()));
            sheetDialogBinding.tvVideos.setText(String.valueOf(user.getVideo()));

            sheetDialogBinding.tvFollowStatus.setText(user.isFollow() ? context.getString(R.string.following) : context.getString(R.string.follow));

            sheetDialogBinding.userId.setText("ID: " + cleanDisplayId(user.getUniqueId()));

            sheetDialogBinding.tvFollowStatus.setCompoundDrawablesRelativeWithIntrinsicBounds(
                    user.isFollow() ? R.drawable.ic_following_fill : R.drawable.icon_follow_fill,
                    0,
                    0,
                    0
            );

            sheetDialogBinding.lytFollowUnfollow.setBackgroundResource(user.isFollow()
                    ? R.drawable.bg_following
                    : R.drawable.bg_follow);
            sheetDialogBinding.pdFollow.setVisibility(View.GONE);

            sheetDialogBinding.copy.setOnClickListener(v -> {
                if (user != null && user.getUniqueId() != null) {
                    ClipboardManager clipboard = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
                    ClipData clip = ClipData.newPlainText("", user.getUniqueId());
                    clipboard.setPrimaryClip(clip);
                    Toast.makeText(context, R.string.copied_successfully, Toast.LENGTH_SHORT).show();
                }
            });

            // User type badges
            if (user.isHost()) {
                sheetDialogBinding.tvType.setVisibility(View.VISIBLE);
                sheetDialogBinding.tvType.getLayoutParams().width = android.view.ViewGroup.LayoutParams.WRAP_CONTENT;
                sheetDialogBinding.tvType.getLayoutParams().height = android.view.ViewGroup.LayoutParams.WRAP_CONTENT;
                sheetDialogBinding.tvType.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_user_place, 0, 0, 0);
                sheetDialogBinding.tvType.setText(R.string.creator);
                sheetDialogBinding.tvType.setBackgroundResource(R.drawable.bg_audio_profile_chip);
            } else if (user.isAgency()) {
                sheetDialogBinding.tvType.setVisibility(View.VISIBLE);
                sheetDialogBinding.tvType.getLayoutParams().width = context.getResources().getDimensionPixelSize(R.dimen.badge_agency_width);
                sheetDialogBinding.tvType.getLayoutParams().height = context.getResources().getDimensionPixelSize(R.dimen.badge_agency_height);
                sheetDialogBinding.tvType.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_agency_badge, 0, 0, 0);
                sheetDialogBinding.tvType.setText(R.string.agency);
                sheetDialogBinding.tvType.setBackgroundResource(R.drawable.bg_agency_hd);
            } else {
                sheetDialogBinding.tvType.setVisibility(View.GONE);
            }

            if (user.isVIP()) {
                sheetDialogBinding.tvVIPType.setVisibility(View.VISIBLE);
                sheetDialogBinding.tvVIPType.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_crown, 0, 0, 0);
            } else {
                sheetDialogBinding.tvVIPType.setVisibility(View.GONE);
            }

            if (user.isCoinSeller()) {
                sheetDialogBinding.tvCoinType.setVisibility(View.VISIBLE);
                sheetDialogBinding.tvCoinType.getLayoutParams().width = context.getResources().getDimensionPixelSize(R.dimen.badge_d_seller_width);
                sheetDialogBinding.tvCoinType.getLayoutParams().height = context.getResources().getDimensionPixelSize(R.dimen.badge_d_seller_height);
                sheetDialogBinding.tvCoinType.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_d_seller_badge, 0, 0, 0);
                sheetDialogBinding.tvCoinType.setText(R.string.coin_seller);
                sheetDialogBinding.tvCoinType.setBackgroundResource(R.drawable.bg_d_seller_hd);
            } else {
                sheetDialogBinding.tvCoinType.setVisibility(View.GONE);
            }

            // Follow/unfollow button logic
            // Hold a local state flag
            final boolean[] isFollowing = {false};

            sheetDialogBinding.lytFollowUnfollow.setOnClickListener(v -> {
                // Disable while processing
                sheetDialogBinding.lytFollowUnfollow.setEnabled(false);
                sheetDialogBinding.pdFollow.setVisibility(View.VISIBLE);
                sheetDialogBinding.tvFollowStatus.setVisibility(View.INVISIBLE);

                // Simulate API delay
                v.postDelayed(() -> {
                    // Toggle state
                    isFollowing[0] = !isFollowing[0];

                    if (isFollowing[0]) {
                        // User just followed
                        sheetDialogBinding.tvFollowStatus.setText(R.string.unfollow);
                        sheetDialogBinding.tvFollowStatus.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_following_fill,0,0,0);
                        sheetDialogBinding.lytFollowUnfollow.setBackgroundTintList(
                                ContextCompat.getColorStateList(context, R.color.lightGray1)
                        );
                    } else {
                        // User just unfollowed
                        sheetDialogBinding.tvFollowStatus.setText(R.string.follow);
                        sheetDialogBinding.tvFollowStatus.setCompoundDrawablesWithIntrinsicBounds(R.drawable.icon_follow_fill,0,0,0);
                        sheetDialogBinding.lytFollowUnfollow.setBackgroundTintList(
                                ContextCompat.getColorStateList(context, R.color.pink)
                        );
                    }

                    sheetDialogBinding.pdFollow.setVisibility(View.GONE);
                    sheetDialogBinding.tvFollowStatus.setVisibility(View.VISIBLE);
                    sheetDialogBinding.lytFollowUnfollow.setEnabled(true);

                }, 500); // half-second delay to mimic network
            });

            // Message button logic
            sheetDialogBinding.btnMessage.setOnClickListener(view -> {
                try {
                    Intent intent = new Intent(context, FakeChatActivity.class)
                            .putExtra(Const.CHATROOM, new Gson().toJson(user))
                            .putExtra("fromUserProfileSheet", true);
                    context.startActivity(intent);
                } catch (Exception e) {
                    Log.e(TAG, "Error starting ChatActivity", e);
                }
            });

            // Block button logic
            sheetDialogBinding.btnBlock.setOnClickListener(v -> {
                if (onUserTapListener != null) {
                    onUserTapListener.onBlockClick(user);
                }
                bottomSheetDialog.dismiss();
            });

            bottomSheetDialog.show();
        } catch (Exception e) {
            Log.e(TAG, "Exception in UserProfileBottomSheet.show()", e);
        }
    }

    private static String safeString(@Nullable String str) {
        return str == null ? "" : str;
    }

    private static String cleanDisplayId(@Nullable String uniqueId) {
        if (uniqueId == null) return "";
        String v = uniqueId.trim();
        if (v.isEmpty() || v.equalsIgnoreCase("null") || v.matches("^[a-fA-F0-9]{24}$")) return "";
        return v;
    }

    public interface OnUserTapListener {
        void onBlockClick(GuestProfileRoot.User userDummy);
    }
}

