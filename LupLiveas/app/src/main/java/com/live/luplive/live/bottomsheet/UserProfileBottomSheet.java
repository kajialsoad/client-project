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

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;
import androidx.recyclerview.widget.LinearLayoutManager;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.TagsAdapter;
import com.live.luplive.TagsResponse;
import com.live.luplive.activity.MyBadgesActivity;
import com.live.luplive.chat.activity.ChatActivity;
import com.live.luplive.databinding.BottomSheetUserProfileBinding;
import com.live.luplive.modelclass.GuestProfileRoot;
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

        try {
            String currentUserId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : "";
            boolean isSelf = currentUserId.equalsIgnoreCase(user.getUserId());

            sheetDialogBinding.imgUser.setOnClickListener(view -> {

                Intent intent = new Intent(context, MyBadgesActivity.class);
                intent.putExtra("image", user.getImage());
                intent.putExtra("username", user.getUsername());
                intent.putExtra("name", user.getName());
                intent.putExtra("age", user.getAge());
                intent.putExtra("level", user.getLevel().getName());
                intent.putExtra("uniqueId", user.getUniqueId());
                intent.getBooleanExtra("isFollow", user.isFollow());
                intent.putExtra("userId", user.getUserId());
                intent.putExtra("status", "1");
                context.startActivity(intent);

            });
            getUserBadges(user.getUniqueId());



            // Block button visibility
            sheetDialogBinding.btnBlock.setVisibility((isWatchAudioActivity || isSelf) ? View.GONE : View.VISIBLE);

            sheetDialogBinding.btnClose.setOnClickListener(v -> bottomSheetDialog.dismiss());

            if (isHost) {
                sheetDialogBinding.btnMessage.setVisibility(View.GONE);
                sheetDialogBinding.lytFollowUnfollow.setVisibility(View.GONE);
            } else {
                sheetDialogBinding.lytFollowUnfollow.setVisibility(View.VISIBLE);
                sheetDialogBinding.btnMessage.setVisibility(View.VISIBLE);
            }

            if (isSelf) {
                sheetDialogBinding.btnMessage.setVisibility(View.GONE);
                sheetDialogBinding.lytFollowUnfollow.setVisibility(View.GONE);
            } else {
                sheetDialogBinding.btnMessage.setVisibility(View.VISIBLE);
                sheetDialogBinding.lytFollowUnfollow.setVisibility(View.VISIBLE);
            }

            try {
              /*  Glide.with(context)
                        .load(user.getImage())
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
            if (user.getLevel() != null) {
                sheetDialogBinding.tvLevel.setText(user.getLevel().getName());
            }
            sheetDialogBinding.tvPosts.setText(String.valueOf(user.getPost()));
            sheetDialogBinding.tvFollowrs.setText(String.valueOf(user.getFollowers()));
            sheetDialogBinding.tvVideos.setText(String.valueOf(user.getVideo()));

            sheetDialogBinding.tvFollowStatus.setText(user.isFollow() ? context.getString(R.string.following) : context.getString(R.string.follow));

            sheetDialogBinding.userId.setText(safeString("ID: " + user.getUniqueId()));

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
                sheetDialogBinding.tvType.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_user_place, 0, 0, 0);
                sheetDialogBinding.tvType.setText(R.string.creator);
            } else if (user.isAgency()) {
                sheetDialogBinding.tvType.setVisibility(View.VISIBLE);
                sheetDialogBinding.tvType.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_agency, 0, 0, 0);
                sheetDialogBinding.tvType.setText(R.string.agency);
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
                sheetDialogBinding.tvCoinType.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_agency, 0, 0, 0);
                sheetDialogBinding.tvCoinType.setText(R.string.coin_seller);
            } else {
                sheetDialogBinding.tvCoinType.setVisibility(View.GONE);
            }



            // Follow/unfollow button logic
            sheetDialogBinding.lytFollowUnfollow.setOnClickListener(v -> {
                sheetDialogBinding.lytFollowUnfollow.setEnabled(false);
                sheetDialogBinding.pdFollow.setVisibility(View.VISIBLE);
                sheetDialogBinding.tvFollowStatus.setVisibility(View.INVISIBLE);

                userApiCall.followUnfollowUser(!user.isFollow(), user.getUserId(), liveStreamingId, new UserApiCall.OnFollowUnfollowListener() {
                    @Override
                    public void onFollowSuccess() {
                        sheetDialogBinding.pdFollow.setVisibility(View.GONE);
                        user.setFollow(true);
                        sheetDialogBinding.tvFollowStatus.setText(R.string.unfollow);
                        sheetDialogBinding.tvFollowStatus.setVisibility(View.VISIBLE);
                        sheetDialogBinding.lytFollowUnfollow.setBackgroundTintList(ContextCompat.getColorStateList(context, R.color.lightGray1));
                        sheetDialogBinding.lytFollowUnfollow.setEnabled(true);
                    }

                    @Override
                    public void onUnfollowSuccess() {
                        sheetDialogBinding.pdFollow.setVisibility(View.GONE);
                        user.setFollow(false);
                        sheetDialogBinding.tvFollowStatus.setText(R.string.follow);
                        sheetDialogBinding.tvFollowStatus.setVisibility(View.VISIBLE);
                        sheetDialogBinding.lytFollowUnfollow.setBackgroundTintList(ContextCompat.getColorStateList(context, R.color.tintColor));
                        sheetDialogBinding.lytFollowUnfollow.setEnabled(true);
                    }

                    @Override
                    public void onFail() {
                        sheetDialogBinding.pdFollow.setVisibility(View.GONE);
                        sheetDialogBinding.tvFollowStatus.setVisibility(View.VISIBLE);
                        sheetDialogBinding.lytFollowUnfollow.setEnabled(true);
                        Log.w(TAG, "Follow/unfollow failed");
                    }
                });
            });

            // Message button logic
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

    private void getUserBadges(String userId) {
        RetrofitBuilder.create().getBadges(userId)
                .enqueue(new Callback<>() {
                    @Override
                    public void onResponse(@NonNull Call<TagsResponse> call,
                                           @NonNull Response<TagsResponse> response) {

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
                                // No badges found
                            }
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<TagsResponse> call,
                                          @NonNull Throwable throwable) {

                    }
                });
    }


    private static String safeString(@Nullable String str) {
        return str == null ? "" : str;
    }

    public interface OnUserTapListener {
        void onBlockClick(GuestProfileRoot.User user);
    }
}

