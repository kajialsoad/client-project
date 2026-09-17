package com.live.luplive.live.bottomsheet;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.Toast;

import com.live.luplive.live.model.AdminPermissionManager;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.LinearLayoutManager;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.TagsAdapter;
import com.live.luplive.TagsResponse;
import com.live.luplive.activity.MyBadgesActivity;
import com.live.luplive.adapter.BadgesAdapter;
import com.live.luplive.chat.activity.ChatActivity;
import com.live.luplive.databinding.BottomSheetUserProfileBinding;
import com.live.luplive.modelclass.BadgeResponse;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.modelclass.MySvgaPurchaseModel;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.retrofit.UserApiCall;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.gson.Gson;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class UserProfileBottomSheet {
    private static final String TAG = "UserProfileBottomSheet";

    private final BottomSheetDialog bottomSheetDialog;
    private final BottomSheetUserProfileBinding sheetDialogBinding;
    private final UserApiCall userApiCall;
    private OnUserTapListener onUserTapListener;
    private final Context context;
    private final SessionManager sessionManager;
    // Tracks the user currently displayed so late-arriving badge/tag responses
    // from a previously opened profile are discarded instead of being shown on
    // top of another user's profile.
    private String currentProfileUniqueId = null;
    private GuestProfileRoot.User pendingSetAdminUser;

    public UserProfileBottomSheet(Context context) {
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

        userApiCall = new UserApiCall(context);
        sheetDialogBinding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.bottom_sheet_user_profile, null, false);
        bottomSheetDialog.setContentView(sheetDialogBinding.getRoot());
        bottomSheetDialog.setOnDismissListener(dialog -> {
            GuestProfileRoot.User pending = pendingSetAdminUser;
            pendingSetAdminUser = null;
            if (pending != null && onUserTapListener != null) {
                onUserTapListener.onSetAdminClick(pending);
            }
        });
    }

    public OnUserTapListener getOnUserTapListener() {
        return onUserTapListener;
    }

    public void setOnUserTapListener(OnUserTapListener onUserTapListener) {
        this.onUserTapListener = onUserTapListener;
    }

    /**
     * Original show() without admin info – defaults to no admin features.
     */
    public void show(boolean isHost, GuestProfileRoot.User user, String liveStreamingId, boolean isWatchAudioActivity) {
        show(isHost, user, liveStreamingId, isWatchAudioActivity, false, false, false, false, false, false, false, false);
    }

    /**
     * Enhanced show() with admin permission state.
     *
     * @param isHost              true if the current user is the room host
     * @param user                the user whose profile is being shown
     * @param liveStreamingId     live streaming room ID
     * @param isWatchAudioActivity true if called from the viewer activity
     * @param isCurrentUserHost   true if the logged-in user is the host (controls button visibility)
     * @param isTargetAdmin       true if the target user is already an admin
     * @param isTargetHost        true if the target user is the host of the room
     */
    public void show(boolean isHost, GuestProfileRoot.User user, String liveStreamingId,
                     boolean isWatchAudioActivity, boolean isCurrentUserHost, boolean isTargetAdmin, boolean isTargetHost,
                     boolean canMute, boolean canKick, boolean isCurrentUserAdmin, boolean canSeatAction, boolean isTargetMember) {
        if (user == null || sessionManager == null || context == null) {
            Log.e(TAG, "User or sessionManager or context is null. Aborting show().");
            return;
        }

        try {
            pendingSetAdminUser = null;
            String currentUserId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : "";
            String initialTargetId = safeString(user.getId()).isEmpty() ? user.getUserId() : user.getId();
            boolean isSelf = currentUserId.equalsIgnoreCase(initialTargetId)
                    || currentUserId.equalsIgnoreCase(safeString(user.getUserId()));
            
            Log.d(TAG, "========== PROFILE POPUP ==========");
            Log.d(TAG, "currentUserId: " + currentUserId);
            Log.d(TAG, "user.getId(): " + user.getId());
            Log.d(TAG, "user.getUserId(): " + user.getUserId());
            Log.d(TAG, "initialTargetId: " + initialTargetId);
            Log.d(TAG, "isSelf: " + isSelf);
            Log.d(TAG, "isCurrentUserHost: " + isCurrentUserHost);
            Log.d(TAG, "isTargetMember: " + isTargetMember);
            Log.d(TAG, "===================================");

            sheetDialogBinding.imgUser.setOnClickListener(view -> {
                Intent intent = new Intent(context, MyBadgesActivity.class);
                intent.putExtra("image", user.getImage());
                intent.putExtra("username", user.getUsername());
                intent.putExtra("name", user.getName());
                intent.putExtra("age", user.getAge());
                // Null-safe level name extraction
                String levelName = user.getLevel() != null ? user.getLevel().getName() : "Level 1";
                intent.putExtra("level", levelName != null ? levelName : "Level 1");
                intent.putExtra("uniqueId", user.getUniqueId());
                intent.putExtra("isFollow", user.isFollow());
                intent.putExtra("userId", safeString(user.getId()).isEmpty() ? user.getUserId() : user.getId());
                // If viewing own profile, don't pass status="1" (which shows Follow/Message/Block buttons)
                intent.putExtra("status", isSelf ? "0" : "1");
                context.startActivity(intent);
            });
            // Reset any badges/tags from a previously shown profile so they
            // never leak onto this user while the fresh data loads.
            currentProfileUniqueId = user.getUniqueId();
            sheetDialogBinding.rvAssignedTag.setAdapter(null);
            sheetDialogBinding.rvSquareBadges.setAdapter(null);
            getUserBadges(user.getUniqueId());
            getUserSquareBadges(user.getUniqueId());
            // ─── Admin Role Tag ───
            if (isTargetHost) {
                sheetDialogBinding.tvAdminTag.setText("Room Owner");
                sheetDialogBinding.tvAdminTag.setVisibility(View.VISIBLE);
            } else if (isTargetAdmin) {
                sheetDialogBinding.tvAdminTag.setText("Audio Room Admin");
                sheetDialogBinding.tvAdminTag.setVisibility(View.VISIBLE);
            } else {
                sheetDialogBinding.tvAdminTag.setVisibility(View.GONE);
            }

            boolean showAdminSeatAction = isCurrentUserAdmin && canSeatAction && !isSelf && !isTargetHost;
            boolean hostControls = isCurrentUserHost && !isSelf && !isTargetHost;
            boolean showSetAdmin = hostControls;
            boolean showRemoveAdmin = hostControls && isTargetAdmin;
            boolean showMute = (isCurrentUserHost || canMute) && !isSelf && !isTargetHost;
            boolean showKick = (isCurrentUserHost || canKick) && !isSelf && !isTargetHost;
            boolean showLock = (isCurrentUserHost || canSeatAction) && !isSelf && !isTargetHost;
            boolean showBan = (isCurrentUserHost || isCurrentUserAdmin) && !isSelf && !isTargetHost;
            boolean showRemoveSeat = (isCurrentUserHost || canSeatAction) && !isSelf && !isTargetHost;
            boolean showAdminGrid = hostControls || showMute || showKick || showLock || showBan || showRemoveSeat;

            sheetDialogBinding.cardAdminActions.setVisibility(showAdminGrid ? View.VISIBLE : View.GONE);

            if (showSetAdmin) {
                if (showAdminSeatAction && !isCurrentUserHost) {
                    sheetDialogBinding.btnSetAdmin.setText("Sit Here");
                } else {
                    sheetDialogBinding.btnSetAdmin.setText("Set Admin");
                }
            }

            View.OnClickListener muteClick = v -> {
                if (onUserTapListener != null) onUserTapListener.onMuteClick(user);
                bottomSheetDialog.dismiss();
            };
            View.OnClickListener kickClick = v -> {
                if (onUserTapListener != null) onUserTapListener.onKickClick(user);
                bottomSheetDialog.dismiss();
            };
            View.OnClickListener setAdminClick = v -> {
                if (onUserTapListener == null) {
                    Log.w(TAG, "onUserTapListener is null, cannot handle primary action");
                    Toast.makeText(context, "Cannot set admin right now.", Toast.LENGTH_SHORT).show();
                    return;
                }
                if (isCurrentUserHost) {
                    pendingSetAdminUser = user;
                    bottomSheetDialog.dismiss();
                } else if (showAdminSeatAction) {
                    onUserTapListener.onSeatActionClick(user);
                    bottomSheetDialog.dismiss();
                }
            };
            View.OnClickListener removeAdminClick = v -> {
                if (onUserTapListener != null) {
                    onUserTapListener.onRemoveAdminClick(user);
                } else {
                    Log.w(TAG, "onUserTapListener is null, cannot handle Remove Admin");
                }
                bottomSheetDialog.dismiss();
            };
            View.OnClickListener lockClick = v -> {
                if (onUserTapListener != null) onUserTapListener.onLockClick(user);
                bottomSheetDialog.dismiss();
            };
            View.OnClickListener banClick = v -> {
                if (onUserTapListener != null) onUserTapListener.onBanRoomClick(user);
                bottomSheetDialog.dismiss();
            };
            View.OnClickListener removeSeatClick = v -> {
                if (onUserTapListener != null) onUserTapListener.onRemoveFromSeatClick(user);
                bottomSheetDialog.dismiss();
            };

            bindAdminCell(sheetDialogBinding.cellSetAdmin, sheetDialogBinding.btnSetAdmin, showSetAdmin, setAdminClick);
            bindAdminCell(sheetDialogBinding.cellRemoveAdmin, sheetDialogBinding.btnRemoveAdmin, showRemoveAdmin, removeAdminClick);
            bindAdminCell(sheetDialogBinding.cellMuteUser, sheetDialogBinding.btnMuteUser, showMute, muteClick);
            bindAdminCell(sheetDialogBinding.cellKickUser, sheetDialogBinding.btnKickUser, showKick, kickClick);
            bindAdminCell(sheetDialogBinding.cellLock, null, showLock, lockClick);
            bindAdminCell(sheetDialogBinding.cellBanRoom, null, showBan, banClick);
            bindAdminCell(sheetDialogBinding.cellRemove, null, showRemoveSeat, removeSeatClick);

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
                // Null-safe avatar frame image handling
                String avatarFrame = user.getAvatarFrameImage();
                if (avatarFrame == null) {
                    avatarFrame = ""; // Use empty string if null
                }
                
                // Use standard frame padding for consistency across all pages
                sheetDialogBinding.imgUser.setUserImage(user.getImage(), avatarFrame);

                // If equipped frame is a CP (couple) frame, show partner avatar inside its small ring.
                sheetDialogBinding.imgUser.setCouplePartner(null);
                com.live.luplive.utils.CoupleFrameResolver.resolve(
                        initialTargetId,
                        avatarFrame,
                        partnerImage -> {
                            try {
                                sheetDialogBinding.imgUser.setCouplePartner(partnerImage);
                            } catch (Exception ignored) {
                            }
                        });
            } catch (Exception e) {
                Log.w(TAG, "Error loading user image", e);
            }

            sheetDialogBinding.tvName.setText(user.getName());
            sheetDialogBinding.tvAge.setText("Age " + user.getAge());
            sheetDialogBinding.tvCountry.setText(safeString(user.getCountry()));
            // Null-safe level display
            if (user.getLevel() != null && user.getLevel().getName() != null) {
                sheetDialogBinding.tvLevel.setText(user.getLevel().getName());
            } else {
                sheetDialogBinding.tvLevel.setText("Level 1");
            }
            sheetDialogBinding.tvPosts.setText(String.valueOf(user.getPost()));
            sheetDialogBinding.tvFollowrs.setText(String.valueOf(user.getFollowers()));
            sheetDialogBinding.tvVideos.setText(String.valueOf(user.getVideo()));
            sheetDialogBinding.tvAge.setVisibility(user.getAge() > 0 ? View.VISIBLE : View.GONE);
            sheetDialogBinding.tvCountry.setVisibility(safeString(user.getCountry()).isEmpty() ? View.GONE : View.VISIBLE);

            sheetDialogBinding.tvFollowStatus.setText(user.isFollow() ? context.getString(R.string.following) : context.getString(R.string.follow));
            sheetDialogBinding.userId.setText("ID: " + cleanDisplayId(user.getUniqueId()));

            sheetDialogBinding.tvFollowStatus.setCompoundDrawablesRelativeWithIntrinsicBounds(
                    user.isFollow() ? R.drawable.ic_following_fill : R.drawable.icon_follow_fill,
                    0,
                    0,
                    0
            );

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
                sheetDialogBinding.tvType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_user_place, 0, 0, 0);
                sheetDialogBinding.tvType.setText(R.string.creator);
                sheetDialogBinding.tvType.setBackgroundResource(R.drawable.bg_audio_profile_chip);
            } else if (user.isAgency()) {
                sheetDialogBinding.tvType.setVisibility(View.VISIBLE);
                sheetDialogBinding.tvType.getLayoutParams().width = context.getResources().getDimensionPixelSize(R.dimen.badge_agency_width);
                sheetDialogBinding.tvType.getLayoutParams().height = context.getResources().getDimensionPixelSize(R.dimen.badge_agency_height);
                sheetDialogBinding.tvType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_agency_badge, 0, 0, 0);
                sheetDialogBinding.tvType.setText(R.string.agency);
                sheetDialogBinding.tvType.setBackgroundResource(R.drawable.bg_agency_hd);
            } else {
                sheetDialogBinding.tvType.setVisibility(View.GONE);
            }

            if (user.isVIP()) {
                sheetDialogBinding.tvVIPType.setVisibility(View.VISIBLE);
                sheetDialogBinding.tvVIPType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_crown, 0, 0, 0);
            } else {
                sheetDialogBinding.tvVIPType.setVisibility(View.GONE);
            }

            if (user.isCoinSeller()) {
                sheetDialogBinding.tvCoinType.setVisibility(View.VISIBLE);
                sheetDialogBinding.tvCoinType.getLayoutParams().width = context.getResources().getDimensionPixelSize(R.dimen.badge_d_seller_width);
                sheetDialogBinding.tvCoinType.getLayoutParams().height = context.getResources().getDimensionPixelSize(R.dimen.badge_d_seller_height);
                sheetDialogBinding.tvCoinType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_d_seller_badge, 0, 0, 0);
                sheetDialogBinding.tvCoinType.setText(R.string.coin_seller);
                sheetDialogBinding.tvCoinType.setBackgroundResource(R.drawable.bg_d_seller_hd);
            } else {
                sheetDialogBinding.tvCoinType.setVisibility(View.GONE);
            }
            sheetDialogBinding.lytFollowUnfollow.setOnClickListener(v -> {
                Log.d(TAG, "lytFollowUnfollow clicked - user.isFollow(): " + user.isFollow());
                
                // If already following, navigate to My Following page
                if (user.isFollow()) {
                    Log.d(TAG, "User is following, navigating to My Following page");
                    Intent intent = new Intent(context, com.live.luplive.guestuser.activity.FollowersListActivity.class);
                    intent.putExtra(Const.TYPE, 1); // 1 = Following list
                    intent.putExtra(Const.USERID, currentUserId);
                    context.startActivity(intent);
                    bottomSheetDialog.dismiss();
                    return;
                }
                
                Log.d(TAG, "User is not following, starting follow action");
                
                // Otherwise, follow the user
                sheetDialogBinding.lytFollowUnfollow.setEnabled(false);
                sheetDialogBinding.pdFollow.setVisibility(View.VISIBLE);
                sheetDialogBinding.tvFollowStatus.setVisibility(View.INVISIBLE);

                String targetId = safeString(user.getId()).isEmpty() ? user.getUserId() : user.getId();
                userApiCall.followUnfollowUser(!user.isFollow(), targetId, liveStreamingId, new UserApiCall.OnFollowUnfollowListener() {
                    @Override
                    public void onFollowSuccess() {
                        Log.d(TAG, "Follow success");
                        sheetDialogBinding.pdFollow.setVisibility(View.GONE);
                        user.setFollow(true);
                        sheetDialogBinding.tvFollowStatus.setText(R.string.following);
                        sheetDialogBinding.tvFollowStatus.setVisibility(View.VISIBLE);
                        sheetDialogBinding.tvFollowStatus.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_following_fill, 0, 0, 0);
                        sheetDialogBinding.lytFollowUnfollow.setEnabled(true);
                    }

                    @Override
                    public void onUnfollowSuccess() {
                        Log.d(TAG, "Unfollow success");
                        sheetDialogBinding.pdFollow.setVisibility(View.GONE);
                        user.setFollow(false);
                        sheetDialogBinding.tvFollowStatus.setText(R.string.follow);
                        sheetDialogBinding.tvFollowStatus.setVisibility(View.VISIBLE);
                        sheetDialogBinding.tvFollowStatus.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.icon_follow_fill, 0, 0, 0);
                        sheetDialogBinding.lytFollowUnfollow.setEnabled(true);
                    }

                    @Override
                    public void onFail() {
                        Log.e(TAG, "Follow/unfollow failed");
                        sheetDialogBinding.pdFollow.setVisibility(View.GONE);
                        sheetDialogBinding.tvFollowStatus.setVisibility(View.VISIBLE);
                        sheetDialogBinding.lytFollowUnfollow.setEnabled(true);
                        Log.w(TAG, "Follow/unfollow failed");
                    }
                });
            });

            sheetDialogBinding.btnMessage.setOnClickListener(view -> {
                try {
                    Intent intent = new Intent(context, ChatActivity.class)
                            .putExtra(Const.USER, new Gson().toJson(user))
                            .putExtra("fromUserProfileSheet", true);
                    context.startActivity(intent);
                } catch (Exception e) {
                    Log.e(TAG, "Error starting ChatActivity", e);
                }
            });

            sheetDialogBinding.btnBlock.setOnClickListener(v -> {
                if (onUserTapListener != null) {
                    onUserTapListener.onBlockClick(user);
                } else {
                    String targetId = safeString(user.getId()).isEmpty() ? user.getUserId() : user.getId();
                    userApiCall.blockUnblock(targetId, new UserApiCall.OnBlockUnblockListener() {
                        @Override
                        public void onBlockSuccess() {
                            Toast.makeText(context, R.string.blocked_successfully, Toast.LENGTH_SHORT).show();
                        }

                        @Override
                        public void onUnblockSuccess() {
                            Toast.makeText(context, R.string.unblocked_successfully, Toast.LENGTH_SHORT).show();
                        }
                    });
                }
                bottomSheetDialog.dismiss();
            });

            bottomSheetDialog.show();
        } catch (Exception e) {
            Log.e(TAG, "Exception in UserProfileBottomSheet.show()", e);
        }
    }

    private void getUserBadges(String userId) {
        RetrofitBuilder.create().getBadges(userId)
                .enqueue(new Callback<>() {
                    @Override
                    public void onResponse(@NonNull Call<TagsResponse> call,
                                           @NonNull Response<TagsResponse> response) {

                        // Discard responses for a profile that is no longer shown.
                        if (userId == null || !userId.equals(currentProfileUniqueId)) {
                            return;
                        }

                        if (response.isSuccessful() && response.body() != null) {

                            TagsResponse res = response.body();

                            if (res.isStatus() && res.getTags() != null && !res.getTags().isEmpty()) {

                                // Set Layout Manager if not set
                                sheetDialogBinding.rvAssignedTag.setLayoutManager(
                                        new LinearLayoutManager(context,
                                                LinearLayoutManager.HORIZONTAL,
                                                false)
                                );

                                // Set adapter
                                TagsAdapter adapter =
                                        new TagsAdapter(context, res.getTags());

                                sheetDialogBinding.rvAssignedTag.setAdapter(adapter);

                            } else {
                                // No tags for this user: make sure none are shown.
                                sheetDialogBinding.rvAssignedTag.setAdapter(null);
                            }
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<TagsResponse> call,
                                          @NonNull Throwable throwable) {

                    }
                });
    }

    private void getUserSquareBadges(String userId) {
        RetrofitBuilder.create().getUserBadges(userId)
                .enqueue(new Callback<>() {
                    @Override
                    public void onResponse(@NonNull Call<BadgeResponse> call,
                                           @NonNull Response<BadgeResponse> response) {
                        // Discard responses for a profile that is no longer shown.
                        if (userId == null || !userId.equals(currentProfileUniqueId)) {
                            return;
                        }
                        if (response.isSuccessful() && response.body() != null) {
                            BadgeResponse res = response.body();
                            if (res.isStatus() && res.getBadges() != null && !res.getBadges().isEmpty()) {
                                LinearLayoutManager layoutManager = new LinearLayoutManager(context, LinearLayoutManager.HORIZONTAL, false);
                                sheetDialogBinding.rvSquareBadges.setLayoutManager(layoutManager);
                                sheetDialogBinding.rvSquareBadges.setAdapter(
                                        new BadgesAdapter(res.getBadges(), context, detail -> {
                                            // Handle click
                                        })
                                );
                            } else {
                                // No square badges for this user: clear any stale ones.
                                sheetDialogBinding.rvSquareBadges.setAdapter(null);
                            }
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<BadgeResponse> call, @NonNull Throwable t) {
                    }
                });
    }

    private static void bindAdminCell(@Nullable View cell, @Nullable View label, boolean visible,
                                      @Nullable View.OnClickListener listener) {
        int visibility = visible ? View.VISIBLE : View.GONE;
        if (cell != null) {
            cell.setVisibility(visibility);
            cell.setClickable(visible);
            cell.setOnClickListener(visible ? listener : null);
        }
        if (label != null) {
            label.setVisibility(visibility);
            label.setOnClickListener(visible ? listener : null);
        }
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

    public interface OnUserTapListener {
        void onBlockClick(GuestProfileRoot.User user);
        void onSetAdminClick(GuestProfileRoot.User user);
        void onRemoveAdminClick(GuestProfileRoot.User user);
        void onSeatActionClick(GuestProfileRoot.User user);
        void onMuteClick(GuestProfileRoot.User user);
        void onKickClick(GuestProfileRoot.User user);
        default void onLockClick(GuestProfileRoot.User user) {
        }
        default void onBanRoomClick(GuestProfileRoot.User user) {
        }
        default void onRemoveFromSeatClick(GuestProfileRoot.User user) {
        }
    }
}

