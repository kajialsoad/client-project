package com.live.luplive.activity;

import android.app.Dialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import android.text.TextUtils;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.databinding.ObservableBoolean;
import androidx.lifecycle.ViewModel;
import androidx.lifecycle.ViewModelProviders;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.google.gson.Gson;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.TagsAdapter;
import com.live.luplive.TagsResponse;
import com.live.luplive.adapter.BadgesAdapter;
import com.live.luplive.adapter.MyFrameAdapter;
import com.live.luplive.chat.activity.ChatActivity;
import com.live.luplive.databinding.ActivityMyBadgesBinding;
import com.live.luplive.guestuser.activity.FollowersListActivity;
import com.live.luplive.live.model.GiftCategoryRoot;
import com.live.luplive.live.model.GiftRoot;
import com.live.luplive.modelclass.BadgeResponse;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.modelclass.GuestUsersListRoot;
import com.live.luplive.modelclass.MySvgaPurchaseModel;
import com.live.luplive.modelclass.UserGiftResponse;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.retrofit.UserApiCall;
import com.live.luplive.utils.Urls;
import com.live.luplive.viewModel.ViewModelFactory;


import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Objects;

import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class MyBadgesActivity extends BaseActivity {
    private static final String TAB_BADGES = "badges";
    private static final String TAB_FRAMES = "frames";
    private static final String TAB_GIFTS = "gifts";
    private static final int PICK_COVER_IMAGE = 1001;
    private static final int PICK_PROFILE_IMAGE = 1002;
    ActivityMyBadgesBinding binding;
    String uniqueId, status, userId, statusBtn, userIds;
    private UserRoot.User user;
    private ProfileViewModel viewModel;
    private Call<GuestUsersListRoot> call;
    GuestProfileRoot.User userDummy;
    boolean isFollow;
    boolean isBlocked;
    private UserApiCall userApiCall;
    private final GiftPreviewAdapter giftPreviewAdapter = new GiftPreviewAdapter();
    private String selectedTab = TAB_BADGES;

    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = ActivityMyBadgesBinding.inflate(getLayoutInflater());
        viewModel = ViewModelProviders.of(this, new ViewModelFactory(new ProfileViewModel()).createFor()).get(ProfileViewModel.class);
        userApiCall = new UserApiCall(this);

        user = sessionManager.getUser();


        userDummy = new GuestProfileRoot.User();


        setContentView(binding.getRoot());
        setupTabs();
        setupRecyclerViews();

        if (getIntent() != null) {
            uniqueId = getIntent().getStringExtra("uniqueId");
            status = getIntent().getStringExtra("status");
            statusBtn = getIntent().getStringExtra("statusBtn");
        }

        if (Objects.equals(statusBtn, "2")) {
            binding.linearLayout.setVisibility(View.GONE);
            binding.edit.setVisibility(View.VISIBLE);

        } else {

            binding.linearLayout.setVisibility(View.VISIBLE);
            binding.edit.setVisibility(View.GONE);


        }

        binding.edit.setOnClickListener(v -> startActivity(new Intent(this, EditProfileActivity.class)));


        if (Objects.equals(status, "1")) {
            userId = uniqueId;

            // Get data from Intent
            String image = getIntent().getStringExtra("image");
            String username = getIntent().getStringExtra("username");
            String name = getIntent().getStringExtra("name");
            String age = getIntent().getStringExtra("age");
            String level = getIntent().getStringExtra("level");
            isFollow = getIntent().getBooleanExtra("isFollow", false);
            userIds = getIntent().getStringExtra("userId");
            // Set data to views
            Glide.with(this)
                    .load(image)
                    .apply(MainApplication.requestOptions)
                    .circleCrop()
                    .into(binding.imgUser2);

            binding.tvUserId.setText("ID: " + uniqueId);
            binding.tvName.setText(name);
            binding.tvAge.setText("Age " + age);
            binding.tvLevel.setText(level);
            updateFollowButtonState();
            fetchGuestProfile(userIds);

            binding.btnEditCover.setVisibility(View.GONE);
            binding.btnEditAvatar.setVisibility(View.GONE);
        } else {
            userId = sessionManager.getUser().getUniqueId();
            setUserData();
            updateFollowButtonState();

            binding.btnEditCover.setVisibility(View.VISIBLE);
            binding.btnEditAvatar.setVisibility(View.VISIBLE);

            // Enable cover photo update for own profile
            binding.imgUser1.setOnClickListener(v -> openCoverPhotoImagePicker());
            binding.btnEditCover.setOnClickListener(v -> openCoverPhotoImagePicker());

            // Enable profile photo update for own profile
            binding.imgUser2.setOnClickListener(v -> openProfilePhotoImagePicker());
            binding.btnEditAvatar.setOnClickListener(v -> openProfilePhotoImagePicker());
        }


        getUserBadges();
        getUserFrames();
        getUserGifts();
        getBadges();

        binding.imgback.setOnClickListener(v -> getOnBackPressedDispatcher().onBackPressed());

        binding.lytFollowing.setOnClickListener(v -> {
            String targetId = Objects.equals(status, "1") ? userIds : user.getId();
            startActivity(new Intent(this, FollowersListActivity.class).putExtra(Const.TYPE, 1).putExtra(Const.USERID, targetId));
        });

        binding.lytFollowrs.setOnClickListener(v -> {
        });

        binding.lytFollowUnfollow.setOnClickListener(v -> toggleFollowStatus());
        binding.btnBlockProfile.setOnClickListener(v -> toggleBlockStatus());

        binding.tvMessages.setOnClickListener(view -> {
            GuestProfileRoot.User targetUser = Objects.equals(status, "1") ? userDummy : null;
            String payload = targetUser != null && targetUser.getUserId() != null
                    ? new Gson().toJson(targetUser)
                    : new Gson().toJson(user);
            startActivity(new Intent(this, ChatActivity.class).putExtra(Const.USER, payload));
        });

        binding.copy.setOnClickListener(v -> {
            ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            if (clipboard != null) {
                String copyValue = uniqueId != null ? uniqueId : sessionManager.getUser().getUniqueId();
                clipboard.setPrimaryClip(ClipData.newPlainText("", copyValue));
                Toast.makeText(this, R.string.copied_successfully, Toast.LENGTH_SHORT).show();
            }
        });

    }

    private void setupRecyclerViews() {
        binding.badgeRecycler.setLayoutManager(new GridLayoutManager(this, 4));
        binding.framesRecycler.setLayoutManager(new GridLayoutManager(this, 4));
        binding.giftsRecycler.setLayoutManager(new GridLayoutManager(this, 4));
        binding.giftsRecycler.setAdapter(giftPreviewAdapter);
    }

    private void setupTabs() {
        binding.badges.setOnClickListener(v -> selectTab(TAB_BADGES));
        binding.myFrames.setOnClickListener(v -> selectTab(TAB_FRAMES));
        binding.tvGifts.setOnClickListener(v -> selectTab(TAB_GIFTS));
        selectTab(TAB_BADGES);
    }

    private void selectTab(String tab) {
        selectedTab = tab;
        binding.badgesLayout.setVisibility(TAB_BADGES.equals(tab) ? View.VISIBLE : View.GONE);
        binding.framesLayout.setVisibility(TAB_FRAMES.equals(tab) ? View.VISIBLE : View.GONE);
        binding.giftsLayout.setVisibility(TAB_GIFTS.equals(tab) ? View.VISIBLE : View.GONE);
        setTabState(binding.badges, TAB_BADGES.equals(tab));
        setTabState(binding.myFrames, TAB_FRAMES.equals(tab));
        setTabState(binding.tvGifts, TAB_GIFTS.equals(tab));
    }

    private void setTabState(TextView textView, boolean selected) {
        textView.setBackgroundResource(selected ? R.drawable.bg_audio_profile_tab_active : R.drawable.bg_audio_profile_tab_inactive);
        textView.setTextColor(ContextCompat.getColor(this, selected ? android.R.color.white : R.color.black));
    }

    private void getUserGifts() {
        String targetUserId = Objects.equals(status, "1") && !TextUtils.isEmpty(userIds) ? userIds : (user != null ? user.getId() : null);
        if (TextUtils.isEmpty(targetUserId)) {
            binding.noData2.setVisibility(View.VISIBLE);
            return;
        }
        RetrofitBuilder.create().getUserGifts(targetUserId).enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<UserGiftResponse> call,
                                   @NonNull Response<UserGiftResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()
                        && response.body().getGifts() != null && !response.body().getGifts().isEmpty()) {
                    List<GiftPreviewItem> items = new ArrayList<>();
                    for (UserGiftResponse.GiftStat stat : response.body().getGifts()) {
                        items.add(new GiftPreviewItem(
                                resolveGiftImage(stat.getImage()),
                                stat.getWinCount() > 0 || stat.getLossCoins() > 0 ? "Lucky Gift" : "Gift",
                                stat.getCoin(),
                                stat.getPlayCount(),
                                stat.getWinCount(),
                                stat.getLossCoins()
                        ));
                    }
                    giftPreviewAdapter.submitList(items);
                    binding.noData2.setVisibility(View.GONE);
                } else {
                    giftPreviewAdapter.submitList(null);
                    binding.noData2.setVisibility(View.VISIBLE);
                }
            }

            @Override
            public void onFailure(@NonNull Call<UserGiftResponse> call,
                                  @NonNull Throwable t) {
                t.printStackTrace();
                giftPreviewAdapter.submitList(null);
                binding.noData2.setVisibility(View.VISIBLE);
            }
        });
    }

    private String resolveGiftImage(String image) {
        if (TextUtils.isEmpty(image)) return null;
        String resolved = image;
        if (image.toLowerCase().endsWith(".svga")) {
            resolved = image.substring(0, image.length() - 5) + ".png";
        }
        return Urls.toAbsolute(resolved);
    }

    private void fetchGuestProfile(String guestId) {
        if (TextUtils.isEmpty(guestId)) return;
        userApiCall.getGuestProfile(guestId, new UserApiCall.OnGuestUserApiListener() {
            @Override
            public void onUserGot(GuestProfileRoot.User user) {
                userDummy = user;
                populateGuestProfile(user);
                isFollow = user.isFollow();
                isBlocked = user.isBlock();
                updateFollowButtonState();
                updateBlockButtonState();
            }

            @Override
            public void onFailure() {
            }
        });
    }

    private void populateGuestProfile(GuestProfileRoot.User guest) {
        if (guest == null) return;
        Glide.with(this)
                .load(TextUtils.isEmpty(guest.getCoverImage()) ? R.drawable.profile_cover_2070 : guest.getCoverImage())
                .placeholder(R.drawable.profile_cover_2070)
                .error(R.drawable.profile_cover_2070)
                .into(binding.imgUser1);
        Glide.with(this)
                .load(guest.getImage())
                .apply(MainApplication.requestOptions)
                .circleCrop()
                .into(binding.imgUser2);

        binding.tvName.setText(guest.getName());
        binding.tvUserId.setText("ID: " + guest.getUniqueId());
        binding.tvAge.setText("Age " + guest.getAge());
        binding.tvCountry.setText(safe(guest.getCountry()));
        binding.tvBio.setText(TextUtils.isEmpty(guest.getBio()) ? getString(R.string.no_data_text) : guest.getBio());
        binding.tvBio.setVisibility(TextUtils.isEmpty(guest.getBio()) ? View.GONE : View.VISIBLE);
        binding.tvFollowing.setText(String.valueOf(guest.getFollowers()));
        binding.tvFollowrs.setText(String.valueOf(guest.getPost()));
        if (guest.getLevel() != null) {
            binding.tvLevel.setText(guest.getLevel().getName());
        }

        binding.layType.setVisibility(guest.isAgency() ? View.VISIBLE : View.GONE);
        binding.layHostType.setVisibility(guest.isHost() ? View.VISIBLE : View.GONE);
        binding.layVIPType.setVisibility(guest.isVIP() ? View.VISIBLE : View.GONE);
        binding.layCoinType.setVisibility(guest.isCoinSeller() ? View.VISIBLE : View.GONE);
        binding.tvType.setText(R.string.agency);
        binding.tvHostType.setText(R.string.creator);
        binding.tvCoinType.setText(R.string.coin_seller);
        updateBlockButtonState();
    }

    private void getBadges() {
        RetrofitBuilder.create().getBadges(userId)
                .enqueue(new Callback<>() {
                    @Override
                    public void onResponse(@NonNull Call<TagsResponse> call,
                                           @NonNull Response<TagsResponse> response) {

                        if (response.isSuccessful() && response.body() != null) {

                            TagsResponse res = response.body();

                            if (res.isStatus() && res.getTags() != null && !res.getTags().isEmpty()) {

                                // Set Layout Manager if not set
                                binding.rvAssignedTag.setLayoutManager(
                                        new LinearLayoutManager(MyBadgesActivity.this,
                                                LinearLayoutManager.HORIZONTAL,
                                                false)
                                );

                                // Set adapter
                                TagsAdapter adapter =
                                        new TagsAdapter(MyBadgesActivity.this, res.getTags());

                                binding.rvAssignedTag.setAdapter(adapter);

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



    private void setUserData() {
        user = sessionManager.getUser();

        Glide.with(getApplicationContext())
                .load(TextUtils.isEmpty(user.getCoverImage()) ? R.drawable.profile_cover_2070 : user.getCoverImage())
                .placeholder(R.drawable.profile_cover_2070)
                .error(R.drawable.profile_cover_2070)
                .into(binding.imgUser1);
        Glide.with(getApplicationContext()).load(user.getImage()).into(binding.imgUser2);
        binding.tvName.setText(user.getName());
        binding.tvAge.setText("Age " + user.getAge());
        binding.tvLevel.setText(user.getLevel().getName());
        binding.tvUserId.setText("ID: " + user.getUniqueId());
        binding.tvFollowing.setText(String.valueOf(user.getFollowers()));
        binding.tvFollowrs.setText(String.valueOf(user.getPost()));
        binding.tvCountry.setText(safe(user.getCountry()));
        binding.tvBio.setText(TextUtils.isEmpty(user.getBio()) ? getString(R.string.no_data_text) : user.getBio());
        binding.tvBio.setVisibility(TextUtils.isEmpty(user.getBio()) ? View.GONE : View.VISIBLE);
        binding.layHostType.setVisibility(View.GONE);
        binding.layType.setVisibility(View.GONE);
        binding.layCoinType.setVisibility(View.GONE);
        binding.linearLayout.setVisibility(View.GONE);
        binding.btnBlockProfile.setVisibility(View.GONE);

        if (sessionManager.getUser().isIsVIP()) {
            binding.layVIPType.setVisibility(View.VISIBLE);
            binding.ivVIPType.setImageResource(R.drawable.crown);
        } else {
            binding.layVIPType.setVisibility(View.GONE);
        }

    }

    private void updateFollowButtonState() {
        boolean selected = isFollow;
        binding.lytFollowUnfollow.setBackgroundResource(selected ? R.drawable.bg_audio_profile_action_primary : R.drawable.bg_profile_follow_outline_blue);
        binding.tvFollowStatus.setText(selected ? getString(R.string.following) : getString(R.string.follow));
        binding.tvFollowStatus.setTextColor(ContextCompat.getColor(this, selected ? android.R.color.white : R.color.tintColor));
        binding.ivFollow.setImageResource(selected ? R.drawable.icon_following : R.drawable.icon_follow);
        binding.ivFollow.setColorFilter(ContextCompat.getColor(this, selected ? android.R.color.white : R.color.tintColor));
    }

    private void updateBlockButtonState() {
        if (!Objects.equals(status, "1")) {
            binding.btnBlockProfile.setVisibility(View.GONE);
            return;
        }
        binding.btnBlockProfile.setVisibility(View.VISIBLE);
        binding.tvBlockStatus.setText(isBlocked ? R.string.unblock : R.string.block);
    }

    private void toggleFollowStatus() {
        String targetGuestId = getTargetGuestId();
        if (!Objects.equals(status, "1") || TextUtils.isEmpty(targetGuestId)) {
            Toast.makeText(this, "User id missing", Toast.LENGTH_SHORT).show();
            return;
        }
        binding.lytFollowUnfollow.setEnabled(false);
        boolean shouldFollow = !isFollow;
        userApiCall.followUnfollowUser(shouldFollow, targetGuestId, "", new UserApiCall.OnFollowUnfollowListener() {
            @Override
            public void onFollowSuccess() {
                isFollow = true;
                if (userDummy != null) {
                    userDummy.setFollow(true);
                    userDummy.setFollowers(userDummy.getFollowers() + 1);
                    binding.tvFollowing.setText(String.valueOf(userDummy.getFollowers()));
                }
                updateFollowButtonState();
                binding.lytFollowUnfollow.setEnabled(true);
                Toast.makeText(MyBadgesActivity.this, R.string.following, Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onUnfollowSuccess() {
                isFollow = false;
                if (userDummy != null) {
                    userDummy.setFollow(false);
                    userDummy.setFollowers(Math.max(0, userDummy.getFollowers() - 1));
                    binding.tvFollowing.setText(String.valueOf(userDummy.getFollowers()));
                }
                updateFollowButtonState();
                binding.lytFollowUnfollow.setEnabled(true);
                Toast.makeText(MyBadgesActivity.this, R.string.follow, Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onFail() {
                binding.lytFollowUnfollow.setEnabled(true);
                Toast.makeText(MyBadgesActivity.this, "Follow failed", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void toggleBlockStatus() {
        String targetGuestId = getTargetGuestId();
        if (!Objects.equals(status, "1") || TextUtils.isEmpty(targetGuestId)) {
            Toast.makeText(this, "User id missing", Toast.LENGTH_SHORT).show();
            return;
        }
        binding.btnBlockProfile.setEnabled(false);
        userApiCall.blockUnblock(targetGuestId, new UserApiCall.OnBlockUnblockListener() {
            @Override
            public void onBlockSuccess() {
                isBlocked = true;
                updateBlockButtonState();
                binding.btnBlockProfile.setEnabled(true);
                Toast.makeText(MyBadgesActivity.this, R.string.blocked_successfully, Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onUnblockSuccess() {
                isBlocked = false;
                updateBlockButtonState();
                binding.btnBlockProfile.setEnabled(true);
                Toast.makeText(MyBadgesActivity.this, R.string.unblocked_successfully, Toast.LENGTH_SHORT).show();
            }
        });
    }

    private String getTargetGuestId() {
        if (userDummy != null && !TextUtils.isEmpty(userDummy.getId())) {
            return userDummy.getId();
        }
        if (!TextUtils.isEmpty(userIds)) {
            return userIds;
        }
        if (userDummy != null && !TextUtils.isEmpty(userDummy.getUserId())) {
            return userDummy.getUserId();
        }
        return null;
    }

    private void getUserFrames() {

        RetrofitBuilder.create().getSagaList(userId).enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<MySvgaPurchaseModel> call, @NonNull Response<MySvgaPurchaseModel> response) {
                if (response.code() == 200 && response.body() != null) {
                    if (response.body().isStatus() && response.body().getData() != null && !response.body().getData().isEmpty()) {
                        List<MySvgaPurchaseModel.Data> filteredList = new ArrayList<>();
                        for (MySvgaPurchaseModel.Data item : response.body().getData()) {
                            if (item != null && item.getFrame() != null) {
                                filteredList.add(item);
                            }
                        }
                        if (!filteredList.isEmpty()) {
                            binding.noData1.setVisibility(View.GONE);
                            binding.framesRecycler.setAdapter(new MyFrameAdapter(filteredList, MyBadgesActivity.this, details -> {
                                //  showBadgeDialogBox(details);
                            }));
                        } else {
                            binding.noData1.setVisibility(View.VISIBLE);
                        }
                    } else {
                        binding.noData1.setVisibility(View.VISIBLE);
                    }
                }
            }

            @Override
            public void onFailure(@NonNull Call<MySvgaPurchaseModel> call, @NonNull Throwable t) {
                t.printStackTrace();
                binding.noData1.setVisibility(View.VISIBLE);
            }
        });
    }

    private void getUserBadges() {
        RetrofitBuilder.create().getUserBadges(userId).enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<BadgeResponse> call, @NonNull Response<BadgeResponse> response) {
                if (response.code() == 200 && response.body() != null) {
                    if (response.body().isStatus() && !response.body().getBadges().isEmpty()) {
                        binding.noData.setVisibility(View.GONE);
                        binding.badgeRecycler.setAdapter(new BadgesAdapter(response.body().getBadges(), MyBadgesActivity.this, detail -> {

                            showBadgeDialogBox(detail);

                        }));
                    } else {
                        binding.noData.setVisibility(View.VISIBLE);
                    }
                }
            }

            @Override
            public void onFailure(@NonNull Call<BadgeResponse> call, @NonNull Throwable t) {
                t.printStackTrace();
                binding.noData.setVisibility(View.VISIBLE);
            }
        });
    }


    private void showBadgeDialogBox(BadgeResponse.BadgeData detail) {

        final Dialog dialog = new Dialog(this);
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE);
        dialog.setCancelable(true);
        dialog.setContentView(R.layout.show_badge_dialog_box);
        Window window = dialog.getWindow();
        assert window != null;
        window.setLayout(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT);
        dialog.getWindow().setBackgroundDrawable(new ColorDrawable(getResources().getColor(R.color.cardColor2)));
        dialog.show();

        TextView badgeTitleTv = dialog.findViewById(R.id.badgeTitleTv);
        TextView created = dialog.findViewById(R.id.created);
        TextView description = dialog.findViewById(R.id.description);
        ImageView badgeImageview = dialog.findViewById(R.id.badgeImageview);

        if (detail.getId() != null) {
            badgeTitleTv.setText(detail.getBadge().getName());
            created.setText(detail.getAssignedAt());
            description.setText(detail.getBadge().getDescription());
        }
        if (detail.getBadge().getImage() != null) {
            Glide.with(badgeImageview.getContext()).load(detail.getBadge().getImage()).into(badgeImageview);
        }

    }

    private String safe(String value) {
        return value == null ? "" : value;
    }

    private void openCoverPhotoImagePicker() {
        Intent intent = new Intent(Intent.ACTION_PICK);
        intent.setType("image/*");
        startActivityForResult(intent, PICK_COVER_IMAGE);
    }

    private void openProfilePhotoImagePicker() {
        Intent intent = new Intent(Intent.ACTION_PICK);
        intent.setType("image/*");
        startActivityForResult(intent, PICK_PROFILE_IMAGE);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (resultCode == RESULT_OK && data != null && data.getData() != null) {
            android.net.Uri imageUri = data.getData();
            if (requestCode == PICK_COVER_IMAGE) {
                // Update cover photo in UI immediately
                Glide.with(this)
                        .load(imageUri)
                        .placeholder(R.drawable.profile_cover_2070)
                        .error(R.drawable.profile_cover_2070)
                        .into(binding.imgUser1);
                
                // Upload to server
                uploadCoverPhoto(imageUri);
            } else if (requestCode == PICK_PROFILE_IMAGE) {
                // Update profile photo in UI immediately
                Glide.with(this)
                        .load(imageUri)
                        .apply(MainApplication.requestOptions)
                        .circleCrop()
                        .into(binding.imgUser2);
                
                // Upload to server
                uploadProfilePhoto(imageUri);
            }
        }
    }

    private void uploadProfilePhoto(android.net.Uri imageUri) {
        // Show loading
        if (customDialogClass != null && !customDialogClass.isShowing()) {
            customDialogClass.show();
        }

        // Copy URI to internal storage
        String profilePhotoPath = copyUriToInternalStorage(imageUri, ".jpg");
        if (profilePhotoPath == null) {
            if (customDialogClass != null) customDialogClass.dismiss();
            Toast.makeText(this, "Failed to process image", Toast.LENGTH_SHORT).show();
            return;
        }

        // Prepare request
        HashMap<String, RequestBody> map = new HashMap<>();
        map.put("userId", RequestBody.create(okhttp3.MediaType.parse("text/plain"), sessionManager.getUser().getId()));
        map.put("name", RequestBody.create(okhttp3.MediaType.parse("text/plain"), sessionManager.getUser().getName()));
        map.put("username", RequestBody.create(okhttp3.MediaType.parse("text/plain"), sessionManager.getUser().getUniqueId()));
        map.put("bio", RequestBody.create(okhttp3.MediaType.parse("text/plain"), sessionManager.getUser().getBio() != null ? sessionManager.getUser().getBio() : ""));
        map.put("gender", RequestBody.create(okhttp3.MediaType.parse("text/plain"), sessionManager.getUser().getGender()));
        map.put("age", RequestBody.create(okhttp3.MediaType.parse("text/plain"), String.valueOf(sessionManager.getUser().getAge())));

        // Prepare profile image file
        MultipartBody.Part profileImage = prepareFilePart("image", profilePhotoPath);
        MultipartBody.Part coverImage = null; // Not updating cover photo

        // Upload to server
        RetrofitBuilder.create().updateUser(map, profileImage, coverImage).enqueue(new Callback<UserRoot>() {
            @Override
            public void onResponse(@NonNull Call<UserRoot> call, @NonNull Response<UserRoot> response) {
                if (customDialogClass != null) customDialogClass.dismiss();

                if (response.isSuccessful() && response.body() != null) {
                    UserRoot userRoot = response.body();
                    if (userRoot.isStatus()) {
                        // Update session
                        sessionManager.saveUser(userRoot.getUser());
                        Toast.makeText(MyBadgesActivity.this, "Profile photo updated successfully", Toast.LENGTH_SHORT).show();
                    } else {
                        Toast.makeText(MyBadgesActivity.this, "Update failed: " + userRoot.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(MyBadgesActivity.this, "Update failed", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(@NonNull Call<UserRoot> call, @NonNull Throwable t) {
                if (customDialogClass != null) customDialogClass.dismiss();
                Toast.makeText(MyBadgesActivity.this, "Network error", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void uploadCoverPhoto(android.net.Uri imageUri) {
        // Show loading
        if (customDialogClass != null && !customDialogClass.isShowing()) {
            customDialogClass.show();
        }

        // Copy URI to internal storage
        String coverPhotoPath = copyUriToInternalStorage(imageUri, ".jpg");
        if (coverPhotoPath == null) {
            if (customDialogClass != null) customDialogClass.dismiss();
            Toast.makeText(this, "Failed to process image", Toast.LENGTH_SHORT).show();
            return;
        }

        // Prepare request
        HashMap<String, RequestBody> map = new HashMap<>();
        map.put("userId", RequestBody.create(okhttp3.MediaType.parse("text/plain"), sessionManager.getUser().getId()));
        map.put("name", RequestBody.create(okhttp3.MediaType.parse("text/plain"), sessionManager.getUser().getName()));
        map.put("username", RequestBody.create(okhttp3.MediaType.parse("text/plain"), sessionManager.getUser().getUniqueId()));
        map.put("bio", RequestBody.create(okhttp3.MediaType.parse("text/plain"), sessionManager.getUser().getBio() != null ? sessionManager.getUser().getBio() : ""));
        map.put("gender", RequestBody.create(okhttp3.MediaType.parse("text/plain"), sessionManager.getUser().getGender()));
        map.put("age", RequestBody.create(okhttp3.MediaType.parse("text/plain"), String.valueOf(sessionManager.getUser().getAge())));

        // Prepare cover image file
        MultipartBody.Part coverImage = prepareFilePart("coverImage", coverPhotoPath);
        MultipartBody.Part profileImage = null; // Not updating profile image

        // Upload to server
        RetrofitBuilder.create().updateUser(map, profileImage, coverImage).enqueue(new Callback<UserRoot>() {
            @Override
            public void onResponse(@NonNull Call<UserRoot> call, @NonNull Response<UserRoot> response) {
                if (customDialogClass != null) customDialogClass.dismiss();

                if (response.isSuccessful() && response.body() != null) {
                    UserRoot userRoot = response.body();
                    if (userRoot.isStatus()) {
                        // Update session
                        sessionManager.saveUser(userRoot.getUser());
                        Toast.makeText(MyBadgesActivity.this, "Cover photo updated successfully", Toast.LENGTH_SHORT).show();
                    } else {
                        Toast.makeText(MyBadgesActivity.this, "Update failed: " + userRoot.getMessage(), Toast.LENGTH_SHORT).show();
                    }
                } else {
                    Toast.makeText(MyBadgesActivity.this, "Update failed", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(@NonNull Call<UserRoot> call, @NonNull Throwable t) {
                if (customDialogClass != null) customDialogClass.dismiss();
                Toast.makeText(MyBadgesActivity.this, "Network error", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private MultipartBody.Part prepareFilePart(String partName, String filePath) {
        if (filePath == null || filePath.isEmpty()) return null;
        java.io.File file = new java.io.File(filePath);
        RequestBody requestFile = RequestBody.create(okhttp3.MediaType.parse("multipart/form-data"), file);
        return MultipartBody.Part.createFormData(partName, file.getName(), requestFile);
    }

    private String copyUriToInternalStorage(android.net.Uri uri, String extension) {
        try {
            java.io.File outFile = new java.io.File(getCacheDir(), "cover_" + System.currentTimeMillis() + extension);
            try (java.io.InputStream in = getContentResolver().openInputStream(uri);
                 java.io.OutputStream out = new java.io.FileOutputStream(outFile)) {
                byte[] buffer = new byte[4096];
                int bytesRead;
                while ((bytesRead = in.read(buffer)) != -1) {
                    out.write(buffer, 0, bytesRead);
                }
            }
            return outFile.getAbsolutePath();
        } catch (Exception e) {
            android.util.Log.e("MyBadgesActivity", "File copy failed", e);
            return null;
        }
    }

    private static class GiftPreviewItem {
        private final String image;
        private final String title;
        private final double coin;
        private final int playCount;
        private final int winCount;
        private final double lossCoins;

        private GiftPreviewItem(String image, String title, double coin, int playCount, int winCount, double lossCoins) {
            this.image = image;
            this.title = title;
            this.coin = coin;
            this.playCount = playCount;
            this.winCount = winCount;
            this.lossCoins = lossCoins;
        }
    }

    private class GiftPreviewAdapter extends RecyclerView.Adapter<GiftPreviewAdapter.GiftPreviewHolder> {
        private final List<GiftPreviewItem> items = new ArrayList<>();

        @NonNull
        @Override
        public GiftPreviewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
            View view = getLayoutInflater().inflate(R.layout.item_audio_profile_collectible, parent, false);
            return new GiftPreviewHolder(view);
        }

        @Override
        public void onBindViewHolder(@NonNull GiftPreviewHolder holder, int position) {
            GiftPreviewItem item = items.get(position);
            holder.tvItemName.setText(safe(item.title));
            Glide.with(MyBadgesActivity.this)
                    .load(item.image)
                    .placeholder(R.drawable.gift_placeholder)
                    .error(R.drawable.gift_placeholder)
                    .into(holder.imgItem);

            // Play count badge
            if (item.playCount > 0) {
                holder.tvCount.setVisibility(View.VISIBLE);
                holder.tvCount.setText("x" + item.playCount);
            } else {
                holder.tvCount.setVisibility(View.GONE);
            }

            // Coin value
            if (item.coin > 0) {
                holder.layCoin.setVisibility(View.VISIBLE);
                holder.tvCoin.setText(String.valueOf((int) item.coin));
            } else {
                holder.layCoin.setVisibility(View.GONE);
            }

            // Win count
            if (item.winCount > 0) {
                holder.layWin.setVisibility(View.VISIBLE);
                holder.tvWin.setText("Win x" + item.winCount);
            } else {
                holder.layWin.setVisibility(View.GONE);
            }

            // Loss amount
            if (item.lossCoins > 0) {
                holder.layLoss.setVisibility(View.VISIBLE);
                holder.tvLoss.setText("Loss: " + (int) item.lossCoins);
            } else {
                holder.layLoss.setVisibility(View.GONE);
            }
        }

        @Override
        public int getItemCount() {
            return items.size();
        }

        private void submitList(List<GiftPreviewItem> newItems) {
            items.clear();
            if (newItems != null) {
                items.addAll(newItems);
            }
            notifyDataSetChanged();
        }

        class GiftPreviewHolder extends RecyclerView.ViewHolder {
            ImageView imgItem;
            TextView tvItemName, tvCount, tvCoin, tvWin, tvLoss;
            LinearLayout layCoin, layWin, layLoss;

            GiftPreviewHolder(@NonNull View itemView) {
                super(itemView);
                imgItem = itemView.findViewById(R.id.imgItem);
                tvItemName = itemView.findViewById(R.id.tvItemName);
                tvCount = itemView.findViewById(R.id.tvCount);
                tvCoin = itemView.findViewById(R.id.tvCoin);
                tvWin = itemView.findViewById(R.id.tvWin);
                tvLoss = itemView.findViewById(R.id.tvLoss);
                layCoin = itemView.findViewById(R.id.layCoin);
                layWin = itemView.findViewById(R.id.layWin);
                layLoss = itemView.findViewById(R.id.layLoss);
            }
        }
    }

    public class ProfileViewModel extends ViewModel {
        public ObservableBoolean isLoading = new ObservableBoolean(true);
    }
}
