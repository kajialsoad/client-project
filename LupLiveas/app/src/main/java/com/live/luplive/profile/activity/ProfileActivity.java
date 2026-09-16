package com.live.luplive.profile.activity;

import android.annotation.SuppressLint;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;
import androidx.databinding.ObservableBoolean;
import androidx.lifecycle.ViewModel;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.LinearLayoutManager;

import com.bumptech.glide.Glide;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.SessionManager;
import com.live.luplive.TagsAdapter;
import com.live.luplive.TagsResponse;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.activity.BlockedUserListActivity;
import com.live.luplive.activity.EditProfileActivity;
import com.live.luplive.activity.HostRequestActivity;
import com.live.luplive.activity.MyBadgesActivity;
import com.live.luplive.adapter.ProfileAdapter;
import com.live.luplive.chat.activity.RandomMatchActivity;
import com.live.luplive.databinding.ActivityProfileBinding;
import com.live.luplive.guestuser.activity.FollowersListActivity;
import com.live.luplive.modelclass.BlockedUserListRoot;
import com.live.luplive.modelclass.ProfileRoot;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.profile.fragment.MyIncomeActivity;
import com.live.luplive.profile.fragment.MyWalletActivity;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.retrofit.UserApiCall;
import com.live.luplive.viewModel.ViewModelFactory;
import com.google.gson.Gson;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ProfileActivity extends BaseActivity {

    public static final String TAG = "ProfileActivity";
    private static final String ACTION_WALLET = "wallet";
    private static final String ACTION_MY_INCOME = "my_income";
    private static final String ACTION_SELLER_RECHARGE = "seller_recharge";
    private static final String ACTION_COUPLE_FRIENDSHIP = "couple_friendship";
    private static final String ACTION_COIN_SELLER = "coin_seller";
    private static final String ACTION_AGENCY = "agency";
    private static final String ACTION_HOST = "host";
    private static final String ACTION_HOST_MISSIONS = "host_missions";
    private static final String ACTION_HOST_SCHEDULE = "host_schedule";
    private static final String ACTION_BD = "bd";
    private static final String ACTION_RESELLER = "reseller";
    private static final String ACTION_COIN_SELLER_CENTER = "coin_seller_center";
    private static final String ACTION_SUB_ADMIN = "sub_admin";
    private static final String ACTION_COUNTRY_MANAGER = "country_manager";
    private static final String ACTION_USER_PANEL = "user_panel";
    private static final String ACTION_HOST_REQUEST = "host_request";
    private static final String ACTION_STORE = "store";
    private static final String ACTION_VERIFIED_ACCOUNT = "verified_account";
    private static final String ACTION_INVITE_FRIEND = "invite_friend";
    private static final String ACTION_DAILY_REWARDS = "daily_rewards";
    private static final String ACTION_MY_POST = "my_post";
    private static final String ACTION_MY_REELS = "my_reels";
    private static final String ACTION_LEVEL = "level";
    private static final String ACTION_SETTINGS = "settings";

    // Production portal roots. Stored values may be old dev/LAN addresses;
    // click handlers always rebuild their origin from these trusted roots.
    private static final String AGENCY_PORTAL_URL = "https://admin.luplive.com/phone-panel/";
    private static final String BD_PORTAL_URL = "https://admin.luplive.com/phone-panel/";
    private static final String RESELLER_PORTAL_URL = "https://admin.luplive.com/phone-panel/";
    private static final String COIN_SELLER_PORTAL_URL = "https://admin.luplive.com/phone-panel/";
    private static final String USER_PANEL_URL = "https://admin.luplive.com/phone-panel/";

    ActivityProfileBinding binding;
    private SessionManager sessionManager;
    private UserApiCall userApiCall;
    private UserRoot.User user;
    private ProfileViewModel viewModel;
    private boolean isFirstLoadDone = false;
    private List<ProfileRoot> hostVipList = new ArrayList<>();
    private List<ProfileRoot> myFeatureList = new ArrayList<>();

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_profile);
        getWindow().setStatusBarColor(Color.parseColor("#8D2BFF"));
        viewModel = new ViewModelProvider(this, new ViewModelFactory(new ProfileViewModel())).get(ProfileViewModel.class);
        binding.setViewModel(viewModel);

        sessionManager = new SessionManager(this);
        userApiCall = new UserApiCall(this);

        binding.imgUser2.setOnClickListener(v -> {
            Intent intent = new Intent(ProfileActivity.this, MyBadgesActivity.class);
            intent.putExtra("statusBtn", "2");
            startActivity(intent);
        });


        getUserBadges();

        initListeners();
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
                        if (isFinishing() || isDestroyed()) {
                            return;
                        }

                        if (response.isSuccessful() && response.body() != null) {

                            TagsResponse res = response.body();

                            if (res.isStatus() && res.getTags() != null && !res.getTags().isEmpty()) {

                                // Set Layout Manager if not set
                                binding.rvAssignedTag.setLayoutManager(
                                        new LinearLayoutManager(ProfileActivity.this,
                                                LinearLayoutManager.HORIZONTAL,
                                                false)
                                );

                                // Set adapter
                                TagsAdapter adapter =
                                        new TagsAdapter(ProfileActivity.this, res.getTags());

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
                    public void onFailure(@NonNull Call<TagsResponse> call,
                                          @NonNull Throwable throwable) {
                        if (isFinishing() || isDestroyed()) {
                            return;
                        }
                        binding.rvAssignedTag.setVisibility(View.GONE);
                    }
                });
    }



    @Override
    protected void onResume() {
        super.onResume();
        if (!isFirstLoadDone) {
            viewModel.isLoading.set(true);
            loadUserData(true);
            isFirstLoadDone = true;
        } else {
            loadUserData(false);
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
                if (response.isSuccessful() && response.body() != null) {
                    int totalBlocked = response.body().getTotal();
                    binding.tvBlock.setText(String.valueOf(totalBlocked));
                    Log.d(TAG, "Blocked users loaded: " + totalBlocked);
                } else {
                    Log.w(TAG, "Blocked users response failed: Code " + response.code() +
                            ", Message: " + response.message());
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
                if (isFinishing() || isDestroyed()) {
                    return;
                }
                user = userData;
                sessionManager.saveUser(user);
                updateUI();
                if (showShimmer) {
                    viewModel.isLoading.set(false);
                }
            }

            @Override
            public void onUserStatusFailed(String message) {
                Log.e("ProfileActivity", "Failed to get user data: " + message);
                if (showShimmer) {
                    viewModel.isLoading.set(false);
                }
            }
        });
    }

    @SuppressLint("SetTextI18n")
    private void updateUI() {
        if (user == null || isFinishing() || isDestroyed()) return;

        setupRecyclerView();

        String avatarFrame = user.getAvatarFrameImage();
        if (avatarFrame == null || avatarFrame.isEmpty()) {
            binding.imgUser.setVisibility(View.GONE);
            binding.layImg.setVisibility(View.VISIBLE);
            binding.profileBorder.setVisibility(View.VISIBLE);
        } else {
            binding.imgUser.setVisibility(View.VISIBLE);
            binding.layImg.setVisibility(View.GONE);
            binding.profileBorder.setVisibility(View.GONE);
        }

        if (!isFinishing() && !isDestroyed()) {
            Glide.with(this).load(user.getImage()).placeholder(R.drawable.profile_placeholder).into(binding.imgUser2);
        }

        binding.imgUser.setUserImage(user.getImage(), user.getAvatarFrameImage());

        binding.imgUser.setCouplePartner(null);
        com.live.luplive.utils.CoupleFrameResolver.resolve(
                user.getId(),
                user.getAvatarFrameImage(),
                partnerImage -> {
                    if (!isFinishing() && !isDestroyed()) {
                        binding.imgUser.setCouplePartner(partnerImage);
                    }
                });

        binding.tvName.setText(user.getName() != null ? user.getName() : "");
        binding.tvAge.setText(String.valueOf(user.getAge()));
        binding.tvFollowrs.setText(String.valueOf(user.getFollowers()));
        if (user.getLevel() != null && user.getLevel().getName() != null) {
            binding.tvLevel.setText(user.getLevel().getName());
        } else {
            binding.tvLevel.setText("");
        }
        binding.tvFollowing.setText(String.valueOf(user.getFollowing()));
        binding.tvUserId.setText(user.getUniqueId() != null ? getString(R.string.id) + user.getUniqueId() : "");

        binding.tvUserId.setVisibility(user.getUniqueId() != null ? View.VISIBLE : View.GONE);
        binding.copy.setVisibility(user.getUniqueId() != null ? View.VISIBLE : View.GONE);

        String gender = user.getGender() != null ? user.getGender() : "";
        Drawable genderIcon = ContextCompat.getDrawable(this,
                gender.equalsIgnoreCase(Const.MALE) ? R.drawable.ic_male : R.drawable.ic_female);

        binding.tvAge.setCompoundDrawablesRelativeWithIntrinsicBounds(genderIcon, null, null, null);

        updateHeaderDynamicSections();
        setupRoleIndicators();
    }

    private void updateHeaderDynamicSections() {
        binding.lytMetaInfo.setVisibility(View.VISIBLE);
        boolean hasRoleBadge = hasAnyAssignedRolePanel()
                || (sessionManager.getUser() != null && sessionManager.getUser().isIsVIP());
        binding.lytRoleBadge.setVisibility(hasRoleBadge ? View.VISIBLE : View.GONE);
    }

    private void setupRecyclerView() {
        binding.rvHostVip.setLayoutManager(new LinearLayoutManager(this));
        binding.rvMyFeatures.setLayoutManager(new LinearLayoutManager(this));

        hostVipList = getHostVipFeatures();
        myFeatureList = getMyFeatureList();

        binding.rvHostVip.setAdapter(new ProfileAdapter(hostVipList, this::handleFeatureClick));
        binding.rvMyFeatures.setAdapter(new ProfileAdapter(myFeatureList, this::handleFeatureClick));
        binding.rvHostVip.setVisibility(hostVipList.isEmpty() ? View.GONE : View.VISIBLE);
        binding.rvMyFeatures.setVisibility(myFeatureList.isEmpty() ? View.GONE : View.VISIBLE);
    }

    private boolean isUsableLogin(String url) {
        return url != null
                && !url.trim().isEmpty()
                && !url.equalsIgnoreCase("null")
                && !url.toLowerCase().contains("invalid");
    }

    /** Role center is visible only when the live flag and login URL both exist. */
    private boolean hasAgencyAccess() {
        return user != null && user.isAgency() && isUsableLogin(user.getAgencyLoginString());
    }

    private boolean hasHostAccess() {
        return user != null && user.isHost();
    }

    private boolean hasBdAccess() {
        return user != null && user.isBD() && isUsableLogin(user.getBdLoginString());
    }

    private boolean hasResellerAccess() {
        return user != null && user.isReseller() && isUsableLogin(user.getResellerLoginString());
    }

    private boolean hasCoinSellerAccess() {
        return user != null && user.isCoinSeller() && isUsableLogin(user.getCoinSellerLoginString());
    }

    private boolean hasSubAdminAccess() {
        return user != null && user.isSubAdmin() && isUsableLogin(user.getSubAdminLoginString());
    }

    private boolean hasCountryManagerAccess() {
        return user != null && user.isCountryManager() && isUsableLogin(user.getCountryManagerLoginString());
    }

    private boolean hasAnyAssignedRolePanel() {
        return hasAgencyAccess()
                || hasHostAccess()
                || hasBdAccess()
                || hasResellerAccess()
                || hasCoinSellerAccess()
                || hasSubAdminAccess()
                || hasCountryManagerAccess();
    }

    private List<ProfileRoot> getHostVipFeatures() {
        List<ProfileRoot> list = new ArrayList<>();
        if (user == null) return list;

        if (isDemoVersion) {
            list.add(new ProfileRoot(R.drawable.ic_agency_center, getString(R.string.demo_agency_center), ACTION_AGENCY));
            list.add(new ProfileRoot(R.drawable.ic_host_center, getString(R.string.demo_host_center_text), ACTION_HOST));
            list.add(new ProfileRoot(R.drawable.host_request, getString(R.string.host_missions), ACTION_HOST_MISSIONS));
            list.add(new ProfileRoot(R.drawable.host_request, getString(R.string.host_live_schedule), ACTION_HOST_SCHEDULE));
            list.add(new ProfileRoot(R.drawable.ic_host_request, getString(R.string.host_request), ACTION_HOST_REQUEST));
        } else {
            // Strict RBAC: only assigned + active seats. Users with no seat
            // see User Panel only — never BD / Agency / CM / Sub Admin links.
            if (hasAgencyAccess()) {
                list.add(new ProfileRoot(R.drawable.agency, getString(R.string.agency_center_text), ACTION_AGENCY));
            }

            if (hasHostAccess()) {
                list.add(new ProfileRoot(R.drawable.host_request, getString(R.string.host_center), ACTION_HOST));
                list.add(new ProfileRoot(R.drawable.host_request, getString(R.string.host_missions), ACTION_HOST_MISSIONS));
                list.add(new ProfileRoot(R.drawable.host_request, getString(R.string.host_live_schedule), ACTION_HOST_SCHEDULE));
            }

            if (hasBdAccess()) {
                list.add(new ProfileRoot(R.drawable.ic_agency_center, getString(R.string.bd_center_text), ACTION_BD));
            }

            if (hasResellerAccess()) {
                list.add(new ProfileRoot(R.drawable.ic_d_seller_badge, getString(R.string.direct_seller_center_text), ACTION_RESELLER));
            }

            if (hasCoinSellerAccess()) {
                list.add(new ProfileRoot(R.drawable.ic_coin_sellers, getString(R.string.coin_seller_center_text), ACTION_COIN_SELLER_CENTER));
            }

            if (hasSubAdminAccess()) {
                list.add(new ProfileRoot(R.drawable.ic_agency_center, getString(R.string.sub_admin_center_text), ACTION_SUB_ADMIN));
            }

            if (hasCountryManagerAccess()) {
                list.add(new ProfileRoot(R.drawable.ic_agency_badge, getString(R.string.cm_center_text), ACTION_COUNTRY_MANAGER));
            }

            list.add(new ProfileRoot(R.drawable.ic_user_levels, getString(R.string.user_panel_text), ACTION_USER_PANEL));

            if (!hasAgencyAccess() && !hasHostAccess()) {
                list.add(new ProfileRoot(R.drawable.host_request, getString(R.string.host_request), ACTION_HOST_REQUEST));
            }
        }

        list.add(new ProfileRoot(R.drawable.vip, getString(R.string.become_vip), "become_vip"));

        return list;
    }


    private List<ProfileRoot> getMyFeatureList() {
        List<ProfileRoot> list = new ArrayList<>();
        if (user == null) return list;

        list.add(new ProfileRoot(R.drawable.icon_coin, getString(R.string.my_income_menu), ACTION_MY_INCOME));

        if (isDemoVersion) {
            list.add(new ProfileRoot(R.drawable.ic_coin_sellers, getString(R.string.offline_recharge), ACTION_SELLER_RECHARGE));
        } else if (user.isCoinSeller()) {
            list.add(new ProfileRoot(R.drawable.ic_coin_sellers, getString(R.string.offline_recharge), ACTION_SELLER_RECHARGE));
        }

        list.add(new ProfileRoot(R.drawable.heart_on, getString(R.string.couple_friendship), ACTION_COUPLE_FRIENDSHIP));
        list.add(new ProfileRoot(R.drawable.ic_my_post1s, getString(R.string.my_posts), ACTION_MY_POST));
        list.add(new ProfileRoot(R.drawable.ic_stores, getString(R.string.store), ACTION_STORE));
        list.add(new ProfileRoot(R.drawable.ic_free_coins, getString(R.string.free_coins), ACTION_INVITE_FRIEND));
        list.add(new ProfileRoot(R.drawable.ic_free_coins, getString(R.string.daily_rewards), ACTION_DAILY_REWARDS));
        list.add(new ProfileRoot(R.drawable.ic_user_levels, getString(R.string.user_level), ACTION_LEVEL));
        list.add(new ProfileRoot(R.drawable.host_request, "KYC Verification", "kyc_verification"));
        list.add(new ProfileRoot(R.drawable.settingnew, getString(R.string.settings), ACTION_SETTINGS));

        return list;
    }


    private void handleFeatureClick(String type) {
        if (user == null) {
            Toast.makeText(this, R.string.user_data_is_not_available, Toast.LENGTH_SHORT).show();
            return;
        }

        if (ACTION_AGENCY.equals(type)) {
            if (!hasAgencyAccess()) {
                Toast.makeText(this, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                return;
            }
            openWebCenter(
                    buildRolePortalUrl(user.getAgencyLoginString(), user.getId(), "agency"),
                    getString(R.string.agency_menu),
                    AGENCY_PORTAL_URL
            );
        } else if (ACTION_HOST.equals(type)) {
            if (!hasHostAccess()) {
                Toast.makeText(this, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                return;
            }
            openWebCenter(
                    hostPortalUrl(),
                    getString(R.string.host_center),
                    USER_PANEL_URL
            );
        } else if (ACTION_HOST_MISSIONS.equals(type)) {
            if (!hasHostAccess()) {
                Toast.makeText(this, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                return;
            }
            startActivity(new Intent(ProfileActivity.this, HostMissionsActivity.class));
        } else if (ACTION_HOST_SCHEDULE.equals(type)) {
            if (!hasHostAccess()) {
                Toast.makeText(this, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                return;
            }
            startActivity(new Intent(ProfileActivity.this, HostLiveScheduleActivity.class));
        } else if (ACTION_BD.equals(type)) {
            if (!hasBdAccess()) {
                Toast.makeText(this, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                return;
            }
            openWebCenter(
                    buildRolePortalUrl(user.getBdLoginString(), user.getId(), "bd"),
                    getString(R.string.bd_center_text),
                    BD_PORTAL_URL
            );
        } else if (ACTION_RESELLER.equals(type)) {
            if (!hasResellerAccess()) {
                Toast.makeText(this, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                return;
            }
            openWebCenter(
                    buildRolePortalUrl(user.getResellerLoginString(), user.getId(), "direct_seller"),
                    getString(R.string.direct_seller_center_text),
                    RESELLER_PORTAL_URL
            );
        } else if (ACTION_COIN_SELLER_CENTER.equals(type)) {
            if (!hasCoinSellerAccess()) {
                Toast.makeText(this, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                return;
            }
            openWebCenter(
                    buildRolePortalUrl(user.getCoinSellerLoginString(), user.getId(), "coinseller"),
                    getString(R.string.coin_seller_center_text),
                    COIN_SELLER_PORTAL_URL
            );
        } else if (ACTION_SUB_ADMIN.equals(type)) {
            if (!hasSubAdminAccess()) {
                Toast.makeText(this, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                return;
            }
            openWebCenter(
                    buildRolePortalUrl(user.getSubAdminLoginString(), user.getId(), "sub_admin"),
                    getString(R.string.sub_admin_center_text),
                    USER_PANEL_URL
            );
        } else if (ACTION_COUNTRY_MANAGER.equals(type)) {
            if (!hasCountryManagerAccess()) {
                Toast.makeText(this, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                return;
            }
            openWebCenter(
                    buildRolePortalUrl(user.getCountryManagerLoginString(), user.getId(), "country_manager"),
                    getString(R.string.cm_center_text),
                    USER_PANEL_URL
            );
        } else if (ACTION_USER_PANEL.equals(type)) {
            openWebCenter(
                    buildRolePortalUrl(null, user.getId(), "user"),
                    getString(R.string.user_panel_text),
                    USER_PANEL_URL
            );
        } else if (ACTION_WALLET.equals(type)) {
            startActivity(new Intent(this, MyWalletActivity.class));
        } else if (ACTION_MY_INCOME.equals(type)) {
            startActivity(new Intent(this, MyIncomeActivity.class));
        } else if (ACTION_SELLER_RECHARGE.equals(type)) {
            startActivity(new Intent(this, SellerOfflineRechargeActivity.class));
        } else if (ACTION_COUPLE_FRIENDSHIP.equals(type)) {
            startActivity(new Intent(this, CoupleFriendshipActivity.class));
        } else if (ACTION_COIN_SELLER.equals(type)) {
            startActivity(new Intent(this, CoinSellerListActivity.class));
        } else if (ACTION_MY_POST.equals(type)) {
            startActivity(new Intent(this, MyPostsActivity.class).putExtra(Const.DATA, new Gson().toJson(user)));
        } else if (ACTION_MY_REELS.equals(type)) {
            startActivity(new Intent(this, MyRelitesActivity.class).putExtra(Const.DATA, new Gson().toJson(user)));
        } else if (ACTION_HOST_REQUEST.equals(type)) {
            startActivity(new Intent(this, HostRequestActivity.class));
        } else if (ACTION_STORE.equals(type)) {
            startActivity(new Intent(this, StoreActivity.class));
        } else if (ACTION_INVITE_FRIEND.equals(type)) {
            startActivity(new Intent(this, com.live.luplive.share.InviteReferralActivity.class));
        } else if (ACTION_DAILY_REWARDS.equals(type)) {
            startActivity(new Intent(ProfileActivity.this, DailyRewardActivity.class));
        } else if ("become_vip".equals(type)) {
            startActivity(new Intent(this, VipPlanActivity.class));
        } else if ("achievements".equals(type)) {
            Intent intent = new Intent(ProfileActivity.this, MyWalletActivity.class);
            intent.putExtra("statusBtn", "2");
            startActivity(intent);
        } else if (ACTION_LEVEL.equals(type)) {
            startActivity(new Intent(this, MyLevelListActivity.class));
        } else if (ACTION_SETTINGS.equals(type)) {
            startActivity(new Intent(ProfileActivity.this, SettingActivity.class));
        } else if (ACTION_VERIFIED_ACCOUNT.equals(type) || "kyc_verification".equals(type)) {
            try {
                startActivity(new Intent(ProfileActivity.this, KycSubmitActivity.class));
            } catch (Exception e) {
                Toast.makeText(this, R.string.something_went_wrong_text, Toast.LENGTH_SHORT).show();
            }
        }
    }

    private String hostPortalUrl() {
        if (user == null) return "";
        return buildRolePortalUrl(user.getHostLoginString(), user.getId(), "host");
    }

    private String extractQueryId(String raw) {
        if (raw == null || raw.trim().isEmpty()) return "";
        try {
            android.net.Uri uri = android.net.Uri.parse(raw);
            String id = uri.getQueryParameter("id");
            return id != null ? id : "";
        } catch (Exception ignored) {
            return "";
        }
    }

    private String buildRolePortalUrl(String rawLoginString, String userId, String role) {
        String targetId = extractQueryId(rawLoginString);
        if (targetId == null || targetId.isEmpty()) {
            targetId = userId;
        }
        if (targetId == null || targetId.isEmpty()) {
            return "";
        }
        return USER_PANEL_URL + "?id=" + targetId + "&role=" + role;
    }

    private void openWebCenter(String url, String title) {
        openWebCenter(url, title, null);
    }

    /**
     * Opens a role portal using a trusted production origin. This makes portal
     * links resilient to records created while a developer used a LAN URL such
     * as http://192.168.0.100:5002/?id=..., while retaining its path and ID.
     */
    private void openWebCenter(String url, String title, String trustedPortalBase) {
        String safeUrl = normalizePortalUrl(url, trustedPortalBase);
        if (safeUrl != null && !safeUrl.trim().isEmpty()
                && !safeUrl.equalsIgnoreCase("null")
                && !safeUrl.toLowerCase().contains("invalid")) {
            WebActivity.open(this, title, safeUrl, false);
        } else {
            Toast.makeText(this, R.string.link_not_available, Toast.LENGTH_SHORT).show();
        }
    }

    private String normalizePortalUrl(String storedUrl, String trustedPortalBase) {
        if (storedUrl == null || storedUrl.trim().isEmpty()
                || storedUrl.equalsIgnoreCase("null")) {
            return "";
        }

        String trimmed = storedUrl.trim();
        if (trustedPortalBase == null || trustedPortalBase.trim().isEmpty()) {
            return trimmed;
        }

        try {
            Uri stored = Uri.parse(trimmed);
            Uri trustedBase = Uri.parse(trustedPortalBase);

            String storedQuery = stored.getEncodedQuery();
            if (storedQuery != null && !storedQuery.isEmpty()) {
                return trustedBase.buildUpon()
                        .encodedQuery(storedQuery)
                        .build()
                        .toString();
            }
            return trimmed;
        } catch (Exception ignored) {
            return trimmed;
        }
    }

    private void setupRoleIndicators() {
        // Prefer BD badge over Agency when the user holds a BD seat — avoids
        // the profile looking like an Agency account after Sub Admin → BD assign.
        boolean showBd = hasBdAccess();
        boolean showAgency = hasAgencyAccess() && !showBd;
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
        binding.tvHostType.setVisibility(user != null && user.isHost() ? View.VISIBLE : View.GONE);
        binding.tvVIPType.setVisibility(user != null && user.isIsVIP() ? View.VISIBLE : View.GONE);
        binding.tvCoinType.setVisibility(user != null && user.isCoinSeller() ? View.VISIBLE : View.GONE);
        if (user != null && user.isCoinSeller()) {
            binding.tvCoinType.getLayoutParams().width = getResources().getDimensionPixelSize(R.dimen.badge_d_seller_width);
            binding.tvCoinType.getLayoutParams().height = getResources().getDimensionPixelSize(R.dimen.badge_d_seller_height);
            binding.tvCoinType.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_d_seller_badge, 0, 0, 0);
            binding.tvCoinType.setText(R.string.coin_seller);
            binding.tvCoinType.setBackgroundResource(R.drawable.bg_d_seller_hd);
        }
    }


    private void initListeners() {
        binding.ivBack.setOnClickListener(v -> onBackPressed());
        binding.btnSetting.setOnClickListener(v -> startActivity(new Intent(this, SettingActivity.class)));
        binding.btnEditProfile.setOnClickListener(v -> startActivity(new Intent(this, EditProfileActivity.class)));
        binding.tvLevel.setOnClickListener(v -> startActivity(new Intent(this, MyLevelListActivity.class)));
        binding.mypofile.setOnClickListener(v -> startActivity(new Intent(this, MyBadgesActivity.class)));
        binding.layWallet.setOnClickListener(v -> startActivity(new Intent(this, MyWalletActivity.class)));
        binding.lytBlock.setOnClickListener(v -> startActivity(new Intent(this, BlockedUserListActivity.class)));

        binding.lytFollowers.setOnClickListener(v -> {
            if (user != null) {
                startActivity(new Intent(this, FollowersListActivity.class)
                        .putExtra(Const.TYPE, 2)
                        .putExtra(Const.USERID, user.getId()));
            }
        });

        binding.lytFollowing.setOnClickListener(v -> {
            if (user != null) {
                startActivity(new Intent(this, FollowersListActivity.class)
                        .putExtra(Const.TYPE, 1)
                        .putExtra(Const.USERID, user.getId()));
            }
        });

        binding.copy.setOnClickListener(v -> {
            if (user != null && user.getUniqueId() != null) {
                ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                ClipData clip = ClipData.newPlainText("", user.getUniqueId());
                clipboard.setPrimaryClip(clip);
                Toast.makeText(this, R.string.copied_successfully, Toast.LENGTH_SHORT).show();
            }
        });
    }


    public static class ProfileViewModel extends ViewModel {
        public final ObservableBoolean isLoading = new ObservableBoolean(true);
    }
}
