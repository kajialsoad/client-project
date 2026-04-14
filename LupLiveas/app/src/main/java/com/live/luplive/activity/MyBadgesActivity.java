package com.live.luplive.activity;

import android.app.Dialog;
import android.content.Intent;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.databinding.ObservableBoolean;
import androidx.lifecycle.ViewModel;
import androidx.lifecycle.ViewModelProviders;
import androidx.recyclerview.widget.LinearLayoutManager;

import com.bumptech.glide.Glide;
import com.google.gson.Gson;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.TagsAdapter;
import com.live.luplive.TagsResponse;
import com.live.luplive.adapter.BadgesAdapter;
import com.live.luplive.adapter.MyFrameAdapter;
import com.live.luplive.chat.activity.ChatActivity;
import com.live.luplive.databinding.ActivityMyBadgesBinding;
import com.live.luplive.guestuser.activity.FollowersListActivity;
import com.live.luplive.modelclass.BadgeResponse;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.modelclass.GuestUsersListRoot;
import com.live.luplive.modelclass.MySvgaPurchaseModel;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.viewModel.ViewModelFactory;


import java.util.Objects;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class MyBadgesActivity extends BaseActivity {
    ActivityMyBadgesBinding binding;
    String uniqueId, status, userId, statusBtn, userIds;
    private UserRoot.User user;
    private ProfileViewModel viewModel;
    private Call<GuestUsersListRoot> call;
    GuestProfileRoot.User userDummy;
    boolean isFollow;

    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = ActivityMyBadgesBinding.inflate(getLayoutInflater());
        viewModel = ViewModelProviders.of(this, new ViewModelFactory(new ProfileViewModel()).createFor()).get(ProfileViewModel.class);

        user = sessionManager.getUser();


        userDummy = new GuestProfileRoot.User();


        setContentView(binding.getRoot());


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

            binding.tvUserId.setText(username);
            binding.tvName.setText(name);
            binding.tvAge.setText(age);
            binding.tvLevel.setText(level);
        } else {
            userId = sessionManager.getUser().getUniqueId();
            setUserData();
        }


        getUserBadges();
        getUserFrames();
        getBadges();

        binding.imgback.setOnClickListener(v -> getOnBackPressedDispatcher().onBackPressed());

        binding.lytFollowUnfollow.setOnClickListener(v -> startActivity(new Intent(this, FollowersListActivity.class).putExtra(Const.TYPE, 1).putExtra(Const.USERID, user.getId())));


        binding.tvMessages.setOnClickListener(view -> {

            startActivity(new Intent(this, ChatActivity.class).putExtra(Const.USER, new Gson().toJson(user)));

        });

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

        Glide.with(getApplicationContext()).load(user.getImage()).into(binding.imgUser2);
        binding.tvName.setText(user.getName());
        binding.tvAge.setText(String.valueOf(user.getAge()));
        binding.tvLevel.setText(user.getLevel().getName());
        binding.tvUserId.setText(getString(R.string.id) + user.getUniqueId());
        binding.tvFollowrs.setText(String.valueOf(user.getFollowers()));
        binding.tvFollowing.setText(String.valueOf(user.getFollowing()));

        if (sessionManager.getUser().isIsVIP()) {
            binding.layVIPType.setVisibility(View.VISIBLE);
            binding.ivVIPType.setImageResource(R.drawable.crown);
        } else {
            binding.layVIPType.setVisibility(View.GONE);
        }

    }

    private void getUserFrames() {

        RetrofitBuilder.create().getSagaList(userId).enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<MySvgaPurchaseModel> call, @NonNull Response<MySvgaPurchaseModel> response) {
                if (response.code() == 200 && response.body() != null) {
                    if (response.body().isStatus() && !response.body().getData().isEmpty()) {
                        binding.framesRecycler.setAdapter(new MyFrameAdapter(response.body().getData(), MyBadgesActivity.this, details -> {

                            //  showBadgeDialogBox(details);

                        }));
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

    public class ProfileViewModel extends ViewModel {
        public ObservableBoolean isLoading = new ObservableBoolean(true);
    }
}