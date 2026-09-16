package com.live.luplive.fragments;

import android.annotation.SuppressLint;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.core.view.WindowInsetsControllerCompat;

import com.bumptech.glide.Glide;
import com.live.luplive.R;
import com.live.luplive.TagsAdapter;
import com.live.luplive.TagsResponse;
import com.live.luplive.activity.BlockedUserListActivity;
import com.live.luplive.activity.EditProfileActivity;
import com.live.luplive.activity.MyBadgesActivity;
import com.live.luplive.adapter.ProfileAdapter;
import com.live.luplive.databinding.ActivityProfileBinding;
import com.live.luplive.guestuser.activity.FollowersListActivity;
import com.live.luplive.modelclass.BlockedUserListRoot;
import com.live.luplive.modelclass.ProfileRoot;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.profile.RolePortalHelper;
import com.live.luplive.profile.activity.MyLevelListActivity;
import com.live.luplive.profile.activity.ProfileActivity;
import com.live.luplive.profile.activity.ProfileViewModel;
import com.live.luplive.profile.activity.SettingActivity;
import com.live.luplive.profile.fragment.MyWalletActivity;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.retrofit.UserApiCall;
import com.live.luplive.viewModel.ViewModelFactory;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ProfileFragment extends BaseFragment {

    public static final String TAG = "ProfileFragment";

    private ActivityProfileBinding binding;
    private UserApiCall userApiCall;
    private UserRoot.User user;
    private ProfileActivity.ProfileViewModel viewModel;
    private boolean isFirstLoadDone = false;
    private List<ProfileRoot> hostVipList = new ArrayList<>();
    private List<ProfileRoot> myFeatureList = new ArrayList<>();
    private boolean isDemoVersion = false;

    public ProfileFragment() {
    }

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        binding = DataBindingUtil.inflate(inflater, R.layout.activity_profile, container, false);
        return binding.getRoot();
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        super.onViewCreated(view, savedInstanceState);

        viewModel = new ViewModelProvider(this, new ViewModelFactory(new ProfileActivity.ProfileViewModel())).get(ProfileActivity.ProfileViewModel.class);
        binding.setViewModel(viewModel);

        userApiCall = new UserApiCall(requireContext());

        // Hide back button on the main tab page
        binding.ivBack.setVisibility(View.GONE);

        // Add bottom padding to NestedScrollView to prevent content from going under the bottom navigation bar
        float density = getResources().getDisplayMetrics().density;
        int bottomNavHeight = (int) (95 * density);
        binding.nestedScroll.setPadding(0, 0, 0, bottomNavHeight);

        binding.imgUser2.setOnClickListener(v -> {
            Intent intent = new Intent(requireContext(), MyBadgesActivity.class);
            intent.putExtra("statusBtn", "2");
            startActivity(intent);
        });

        getUserBadges();
        initListeners();

        if (requireActivity() instanceof com.live.luplive.activity.BaseActivity) {
            isDemoVersion = ((com.live.luplive.activity.BaseActivity) requireActivity()).isDemoVersion;
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        if (getActivity() != null && getActivity().getWindow() != null) {
            getActivity().getWindow().setStatusBarColor(Color.TRANSPARENT);
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.M) {
                new WindowInsetsControllerCompat(getActivity().getWindow(), getActivity().getWindow().getDecorView()).setAppearanceLightStatusBars(false);
            }
            View mainLayout = getActivity().findViewById(R.id.mainLayout);
            if (mainLayout != null) {
                mainLayout.setBackgroundColor(Color.TRANSPARENT);
            }
        }
        if (!isFirstLoadDone) {
            viewModel.isLoading.set(true);
            loadUserData(true);
            isFirstLoadDone = true;
        } else {
            loadUserData(false);
        }
    }

    @Override
    public void onPause() {
        super.onPause();
        if (getActivity() != null && getActivity().getWindow() != null) {
            getActivity().getWindow().setStatusBarColor(Color.WHITE);
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.M) {
                new WindowInsetsControllerCompat(getActivity().getWindow(), getActivity().getWindow().getDecorView()).setAppearanceLightStatusBars(true);
            }
            View mainLayout = getActivity().findViewById(R.id.mainLayout);
            if (mainLayout != null) {
                mainLayout.setBackgroundColor(Color.WHITE);
            }
        }
    }

    private void loadUserData(boolean showShimmer) {
        if (showShimmer) {
            viewModel.isLoading.set(true);
        }

        String userId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : null;
        RetrofitBuilder.create().getBlockUser(userId).enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<BlockedUserListRoot> call, Response<BlockedUserListRoot> response) {
                if (response.isSuccessful() && response.body() != null && getContext() != null) {
                    int totalBlocked = response.body().getTotal();
                    binding.tvBlock.setText(String.valueOf(totalBlocked));
                    Log.d(TAG, "Blocked users loaded: " + totalBlocked);
                }
            }

            @Override
            public void onFailure(Call<BlockedUserListRoot> call, Throwable throwable) {
                Log.e(TAG, "Failed to load blocked users", throwable);
            }
        });

        userApiCall.getUser(new UserApiCall.OnUserApiListener() {
            @Override
            public void onUserGot(UserRoot.User userData) {
                if (getContext() == null) return;
                user = userData;
                sessionManager.saveUser(user);
                updateUI();
                if (showShimmer) {
                    viewModel.isLoading.set(false);
                }
            }

            @Override
            public void onUserStatusFailed(String message) {
                Log.e(TAG, "Failed to get user data: " + message);
                if (showShimmer && getContext() != null) {
                    viewModel.isLoading.set(false);
                }
            }
        });
    }

    @SuppressLint("SetTextI18n")
    private void updateUI() {
        if (user == null || getContext() == null || !isAdded()) return;

        setupRecyclerView();

        if (user.getAvatarFrameImage() == null || user.getAvatarFrameImage().isEmpty()) {
            binding.imgUser.setVisibility(View.GONE);
            binding.layImg.setVisibility(View.VISIBLE);
            binding.profileBorder.setVisibility(View.VISIBLE);
        } else {
            binding.imgUser.setVisibility(View.VISIBLE);
            binding.layImg.setVisibility(View.GONE);
            binding.profileBorder.setVisibility(View.GONE);
        }

        Glide.with(this).load(user.getImage()).placeholder(R.drawable.profile_placeholder).into(binding.imgUser2);

        binding.imgUser.setUserImage(user.getImage(), user.getAvatarFrameImage());
        binding.imgUser.setCouplePartner(null);
        com.live.luplive.utils.CoupleFrameResolver.resolve(
                user.getId(),
                user.getAvatarFrameImage(),
                partnerImage -> {
                    if (isAdded() && getContext() != null) {
                        binding.imgUser.setCouplePartner(partnerImage);
                    }
                });

        binding.tvName.setText(user.getName());
        binding.tvAge.setText(String.valueOf(user.getAge()));
        binding.tvFollowrs.setText(String.valueOf(user.getFollowers()));
        if (user.getLevel() != null && user.getLevel().getName() != null) {
            binding.tvLevel.setText(user.getLevel().getName());
        }
        binding.tvFollowing.setText(String.valueOf(user.getFollowing()));
        binding.tvUserId.setText(user.getUniqueId() != null ? getString(R.string.id) + user.getUniqueId() : "");
        binding.tvUserId.setVisibility(user.getUniqueId() != null ? View.VISIBLE : View.GONE);
        binding.copy.setVisibility(user.getUniqueId() != null ? View.VISIBLE : View.GONE);

        Drawable genderIcon = ContextCompat.getDrawable(requireContext(),
                (user.getGender() != null && user.getGender().equalsIgnoreCase(Const.MALE))
                        ? R.drawable.ic_male : R.drawable.ic_female);

        binding.tvAge.setCompoundDrawablesRelativeWithIntrinsicBounds(genderIcon, null, null, null);

        updateHeaderDynamicSections();
        setupRoleIndicators();
    }

    private void updateHeaderDynamicSections() {
        binding.lytMetaInfo.setVisibility(View.VISIBLE);
        UserRoot.User current = user != null ? user : sessionManager.getUser();
        boolean hasLevel = current != null && current.getLevel() != null
                && current.getLevel().getName() != null && !current.getLevel().getName().isEmpty();
        binding.lytRoleBadge.setVisibility(
                hasLevel || RolePortalHelper.hasAnyRoleBadge(current) ? View.VISIBLE : View.GONE);
    }

    private void setupRecyclerView() {
        binding.rvHostVip.setLayoutManager(new LinearLayoutManager(requireContext()));
        binding.rvMyFeatures.setLayoutManager(new LinearLayoutManager(requireContext()));

        hostVipList = RolePortalHelper.hostVipFeatures(requireContext(), user, isDemoVersion);
        myFeatureList = RolePortalHelper.myFeatureList(requireContext(), user, isDemoVersion);

        binding.rvHostVip.setAdapter(new ProfileAdapter(hostVipList, this::handleFeatureClick));
        binding.rvMyFeatures.setAdapter(new ProfileAdapter(myFeatureList, this::handleFeatureClick));
        binding.rvHostVip.setVisibility(hostVipList.isEmpty() ? View.GONE : View.VISIBLE);
        binding.rvMyFeatures.setVisibility(myFeatureList.isEmpty() ? View.GONE : View.VISIBLE);
    }

    private void handleFeatureClick(String type) {
        RolePortalHelper.handleFeatureClick(requireContext(), user, type);
    }

    private void setupRoleIndicators() {
        UserRoot.User current = user != null ? user : sessionManager.getUser();
        if (current == null || getContext() == null) {
            return;
        }

        boolean showBd = RolePortalHelper.hasBdAccess(current);
        boolean showAgency = RolePortalHelper.hasAgencyAccess(current) && !showBd;
        binding.tvType.setVisibility(showBd || showAgency ? View.VISIBLE : View.GONE);
        if (showBd) {
            binding.tvType.getLayoutParams().width = getResources().getDimensionPixelSize(R.dimen.badge_agency_width);
            binding.tvType.getLayoutParams().height = getResources().getDimensionPixelSize(R.dimen.badge_agency_height);
            binding.tvType.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_agency_badge, 0, 0, 0);
            binding.tvType.setText(R.string.bd_center_text);
            binding.tvType.setBackgroundResource(R.drawable.bg_agency_hd);
        } else if (showAgency) {
            binding.tvType.getLayoutParams().width = getResources().getDimensionPixelSize(R.dimen.badge_agency_width);
            binding.tvType.getLayoutParams().height = getResources().getDimensionPixelSize(R.dimen.badge_agency_height);
            binding.tvType.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_agency_badge, 0, 0, 0);
            binding.tvType.setText(R.string.agency);
            binding.tvType.setBackgroundResource(R.drawable.bg_agency_hd);
        }
        binding.tvHostType.setVisibility(current.isHost() ? View.VISIBLE : View.GONE);
        binding.tvVIPType.setVisibility(current.isIsVIP() ? View.VISIBLE : View.GONE);
        binding.tvCoinType.setVisibility(current.isCoinSeller() ? View.VISIBLE : View.GONE);
        if (current.isCoinSeller()) {
            binding.tvCoinType.getLayoutParams().width = getResources().getDimensionPixelSize(R.dimen.badge_d_seller_width);
            binding.tvCoinType.getLayoutParams().height = getResources().getDimensionPixelSize(R.dimen.badge_d_seller_height);
            binding.tvCoinType.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_d_seller_badge, 0, 0, 0);
            binding.tvCoinType.setText(R.string.coin_seller);
            binding.tvCoinType.setBackgroundResource(R.drawable.bg_d_seller_hd);
        }
    }

    private void initListeners() {
        binding.btnSetting.setOnClickListener(v -> startActivity(new Intent(requireContext(), SettingActivity.class)));
        binding.btnEditProfile.setOnClickListener(v -> startActivity(new Intent(requireContext(), EditProfileActivity.class)));
        binding.tvLevel.setOnClickListener(v -> startActivity(new Intent(requireContext(), MyLevelListActivity.class)));
        binding.mypofile.setOnClickListener(v -> startActivity(new Intent(requireContext(), MyBadgesActivity.class)));
        binding.layWallet.setOnClickListener(v -> startActivity(new Intent(requireContext(), MyWalletActivity.class)));
        binding.lytBlock.setOnClickListener(v -> startActivity(new Intent(requireContext(), BlockedUserListActivity.class)));

        binding.lytFollowers.setOnClickListener(v -> {
            if (user != null) {
                startActivity(new Intent(requireContext(), FollowersListActivity.class)
                        .putExtra(Const.TYPE, 2)
                        .putExtra(Const.USERID, user.getId()));
            }
        });

        binding.lytFollowing.setOnClickListener(v -> {
            if (user != null) {
                startActivity(new Intent(requireContext(), FollowersListActivity.class)
                        .putExtra(Const.TYPE, 1)
                        .putExtra(Const.USERID, user.getId()));
            }
        });

        binding.copy.setOnClickListener(v -> {
            if (user != null && user.getUniqueId() != null) {
                ClipboardManager clipboard = (ClipboardManager) requireContext().getSystemService(Context.CLIPBOARD_SERVICE);
                ClipData clip = ClipData.newPlainText("", user.getUniqueId());
                clipboard.setPrimaryClip(clip);
                Toast.makeText(requireContext(), R.string.copied_successfully, Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void getUserBadges() {
        if (sessionManager.getUser() == null || sessionManager.getUser().getUniqueId() == null) {
            return;
        }
        RetrofitBuilder.create().getBadges(sessionManager.getUser().getUniqueId())
                .enqueue(new Callback<>() {
                    @Override
                    public void onResponse(@NonNull Call<TagsResponse> call,
                                           @NonNull Response<TagsResponse> response) {
                        if (getContext() == null) {
                            return;
                        }
                        if (response.isSuccessful() && response.body() != null) {
                            TagsResponse res = response.body();
                            if (res.isStatus() && res.getTags() != null && !res.getTags().isEmpty()) {
                                binding.rvAssignedTag.setLayoutManager(
                                        new LinearLayoutManager(requireContext(),
                                                LinearLayoutManager.HORIZONTAL,
                                                false)
                                );
                                TagsAdapter adapter = new TagsAdapter(requireContext(), res.getTags());
                                binding.rvAssignedTag.setAdapter(adapter);
                                binding.rvAssignedTag.setVisibility(View.VISIBLE);
                            } else {
                                binding.rvAssignedTag.setVisibility(View.GONE);
                            }
                        } else {
                            binding.rvAssignedTag.setVisibility(View.GONE);
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<TagsResponse> call, @NonNull Throwable throwable) {
                        if (getContext() == null) {
                            return;
                        }
                        binding.rvAssignedTag.setVisibility(View.GONE);
                    }
                });
    }
}
