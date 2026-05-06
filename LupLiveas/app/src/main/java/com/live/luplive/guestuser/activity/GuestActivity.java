package com.live.luplive.guestuser.activity;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.TextView;
import android.widget.Toast;

import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModelProvider;

import com.bumptech.glide.Glide;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.SessionManager;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.chat.activity.ChatActivity;
import com.live.luplive.chat.activity.FakeChatActivity;
import com.live.luplive.databinding.ActivityGuestBinding;
import com.live.luplive.guestuser.adapter.GuestUserProfileViewPagerAdapter;
import com.live.luplive.guestuser.model.GuestViewModel;
import com.live.luplive.guestuser.utils.GuestViewModelFactory;
import com.live.luplive.guestuser.utils.UserRepository;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.UserApiCall;
import com.google.android.material.tabs.TabLayout;
import com.google.gson.Gson;

public class GuestActivity extends BaseActivity {
    public static final String TAG = "GuestActivity";

    private ActivityGuestBinding binding;
    private GuestViewModel viewModel;
    private String userId;
    private GuestProfileRoot.User user;
    private boolean previousBlockState = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_guest);

        setupViewModel();
        initIntentData();
        observeViewModel();
        initListeners();
    }

    private void initTabLayout() {
        binding.viewPager.setAdapter(new GuestUserProfileViewPagerAdapter(getSupportFragmentManager(), user));
        binding.tabLayout.setupWithViewPager(binding.viewPager);
        binding.tabLayout.addOnTabSelectedListener(new TabLayout.OnTabSelectedListener() {
            @Override
            public void onTabSelected(TabLayout.Tab tab) {

                View v = tab.getCustomView();
                if (v != null) {
                    TextView tv = v.findViewById(R.id.tvTab);
                    tv.setTextColor(ContextCompat.getColor(GuestActivity.this, R.color.white));

                    View indicator = v.findViewById(R.id.indicator);
                    indicator.setVisibility(View.VISIBLE);

                }

            }

            @Override
            public void onTabUnselected(TabLayout.Tab tab) {
                View v = tab.getCustomView();
                if (v != null) {
                    TextView tv = v.findViewById(R.id.tvTab);
                    tv.setTextColor(ContextCompat.getColor(GuestActivity.this, R.color.lightGray1));

                    View indicator = v.findViewById(R.id.indicator);
                    indicator.setVisibility(View.INVISIBLE);
                }
            }

            @Override
            public void onTabReselected(TabLayout.Tab tab) {
            }
        });
        setTab(new String[]{getString(R.string.posts), getString(R.string.relites)});
    }

    private void setTab(String[] tab) {
        binding.tabLayout.setTabGravity(TabLayout.GRAVITY_FILL);
        binding.tabLayout.removeAllTabs();
        for (int i = 0; i < tab.length; i++) {
            binding.tabLayout.addTab(binding.tabLayout.newTab().setCustomView(createCustomView(i, tab[i])));
        }

    }

    private View createCustomView(int i, String s) {

        View v = LayoutInflater.from(GuestActivity.this).inflate(R.layout.custom_tabhorizontol2, null);
        TextView tv = v.findViewById(R.id.tvTab);
        tv.setText(s);
        tv.setTextColor(ContextCompat.getColor(GuestActivity.this, R.color.white));
        View indicator = v.findViewById(R.id.indicator);
        if (i == 0) {
            indicator.setVisibility(View.VISIBLE);
        } else {
            indicator.setVisibility(View.GONE);
        }
        return v;

    }

    private void setupViewModel() {
        UserRepository repository = new UserRepository(new UserApiCall(this));
        GuestViewModelFactory factory = new GuestViewModelFactory(repository);
        viewModel = new ViewModelProvider(this, factory).get(GuestViewModel.class);
    }

    private void initIntentData() {
        userId = getIntent().getStringExtra(Const.USERID);
        if (userId != null && !userId.isEmpty()) {
            binding.layMain.setVisibility(View.GONE);
            binding.shimmer.setVisibility(View.VISIBLE);
            binding.shimmer.startShimmer();

            viewModel.fetchGuestProfile(userId);
        } else {
            Toast.makeText(this, getString(R.string.invalid_user_id), Toast.LENGTH_SHORT).show();
            finish();
        }
    }

    private void observeViewModel() {
        viewModel.getUser().observe(this, user -> {
            if (user != null) {
                binding.shimmer.stopShimmer();
                binding.shimmer.setVisibility(View.GONE);
                binding.layMain.setVisibility(View.VISIBLE);

                boolean wasBlocked = previousBlockState;
                previousBlockState = user.isBlock(); // Update for next check

                this.user = user;
                populateUserDetails(user);
                initTabLayout();

                if (!wasBlocked && user.isBlock()) {
                    Toast.makeText(this, getString(R.string.user_has_been_blocked), Toast.LENGTH_SHORT).show();
                    finish();
                }
            }
        });

        viewModel.getError().observe(this, errorMsg -> {
            if (errorMsg != null) {
                binding.shimmer.stopShimmer();
                binding.shimmer.setVisibility(View.GONE);
                binding.layMain.setVisibility(View.VISIBLE);

                Toast.makeText(this, errorMsg, Toast.LENGTH_SHORT).show();
            }
        });

        viewModel.getFollowLoading().observe(this, isLoading -> {
            binding.pdFollow.setVisibility(isLoading ? View.VISIBLE : View.GONE);
            binding.tvFollowStatus.setVisibility(isLoading ? View.GONE : View.VISIBLE);
        });

        viewModel.getBlockLoading().observe(this, isLoading -> {
            binding.pdBlock.setVisibility(isLoading ? View.VISIBLE : View.GONE);
            binding.tvBlock.setVisibility(isLoading ? View.GONE : View.VISIBLE);
        });
    }

    private void populateUserDetails(GuestProfileRoot.User user) {
        binding.tvTitle.setText(user.getName());
        binding.tvName.setText(user.getName());
        binding.tvAge.setText(String.valueOf(user.getAge()));
        if (user.getUniqueId() != null) {
            binding.tvUserName.setText("ID: " + user.getUniqueId());
            binding.layoutUsername.setVisibility(View.VISIBLE);
        } else {
            binding.layoutUsername.setVisibility(View.GONE);
        }
        binding.tvFollowers.setText(String.valueOf(user.getFollowers()));
        binding.tvFollowing.setText(String.valueOf(user.getFollowing()));
        if (!user.getBio().isEmpty()) {
            binding.tvBio.setText(user.getBio());
        } else {
            binding.tvBio.setText("");
        }
        binding.tvCountry.setText(user.getCountry());
        if (user.getLevel() != null && user.getLevel().getName() != null) {
            binding.tvLevel.setText(user.getLevel().getName());
        }

        binding.tvType.setVisibility(user.isAgency() ? View.VISIBLE : View.GONE);
        if (user.isAgency()) {
            binding.tvType.getLayoutParams().width = getResources().getDimensionPixelSize(R.dimen.badge_agency_width);
            binding.tvType.getLayoutParams().height = getResources().getDimensionPixelSize(R.dimen.badge_agency_height);
            binding.tvType.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_agency_badge, 0, 0, 0);
            binding.tvType.setText(R.string.agency);
            binding.tvType.setBackgroundResource(R.drawable.bg_agency_hd);
        }

        binding.tvHostType.setVisibility(user.isHost() ? View.VISIBLE : View.GONE);

        binding.tvVIPType.setVisibility(user.isIsVIP() ? View.VISIBLE : View.GONE);

        binding.tvCoinType.setVisibility(user.isCoinSeller() ? View.VISIBLE : View.GONE);
        if (user.isCoinSeller()) {
            binding.tvCoinType.getLayoutParams().width = getResources().getDimensionPixelSize(R.dimen.badge_d_seller_width);
            binding.tvCoinType.getLayoutParams().height = getResources().getDimensionPixelSize(R.dimen.badge_d_seller_height);
            binding.tvCoinType.setCompoundDrawablesWithIntrinsicBounds(R.drawable.ic_d_seller_badge, 0, 0, 0);
            binding.tvCoinType.setText(R.string.coin_seller);
            binding.tvCoinType.setBackgroundResource(R.drawable.bg_d_seller_hd);
        }

        if (!isFinishing() && !isDestroyed()) {
            Glide.with(this).load(user.getImage()).placeholder(R.drawable.profile_placeholder).into(binding.imgUser2);
        }

        binding.imgUser.setUserImage(user.getImage(), user.getAvatarFrameImage(), 40);

        binding.tvFollowStatus.setText(user.isFollow() ? getString(R.string.following) : getString(R.string.follow));

        binding.tvFollowStatus.setCompoundDrawablesRelativeWithIntrinsicBounds(
                user.isFollow() ? R.drawable.ic_following_fill : R.drawable.icon_follow_fill,
                0,
                0,
                0
        );

        binding.lytFollowUnfollow.setBackgroundResource(user.isFollow()
                ? R.drawable.bg_following
                : R.drawable.bg_follow);

        binding.tvBlock.setText(user.isBlock() ? getString(R.string.unblock) : getString(R.string.block));
        binding.lytBlockUnblock.setBackgroundResource(user.isBlock()
                ? R.drawable.bg_unfollow
                : R.drawable.bg_follow);

        SessionManager sessionManager = new SessionManager(this);
        UserRoot.User currentUser = sessionManager.getUser();
        String currentUserId = currentUser != null ? currentUser.getId() : "";
        String currentUserUniqueId = currentUser != null ? currentUser.getUniqueId() : "";
        
        String targetId = (user.getId() != null && !user.getId().isEmpty()) ? user.getId() : user.getUserId();
        String targetUniqueId = user.getUniqueId();

        Log.d(TAG, "populateUserDetails: currentUserId=" + currentUserId);
        Log.d(TAG, "populateUserDetails: currentUserUniqueId=" + currentUserUniqueId);
        Log.d(TAG, "populateUserDetails: intent userId=" + userId);
        Log.d(TAG, "populateUserDetails: targetId=" + targetId);
        Log.d(TAG, "populateUserDetails: targetUniqueId=" + targetUniqueId);

        boolean isSelf = false;
        if (currentUser != null) {
            isSelf = currentUserId.equalsIgnoreCase(userId) 
                    || currentUserId.equalsIgnoreCase(targetId)
                    || (targetUniqueId != null && !targetUniqueId.isEmpty() && targetUniqueId.equalsIgnoreCase(currentUserUniqueId));
        }

        // DEBUG TOAST - Remove after verification
        Toast.makeText(this, "isSelf: " + isSelf + "\nTarget ID: " + targetId + "\nMy ID: " + currentUserId, Toast.LENGTH_LONG).show();

        if (isSelf) {
            Log.d(TAG, "populateUserDetails: isSelf=true, hiding action buttons");
            binding.lytActionButtons.setVisibility(View.GONE);
        } else {
            Log.d(TAG, "populateUserDetails: isSelf=false, showing action buttons");
            binding.lytActionButtons.setVisibility(View.VISIBLE);
        }
    }

    private void initListeners() {

        binding.lytFollowUnfollow.setOnClickListener(v -> {
            if (user != null) {
                boolean shouldFollow = !user.isFollow();
                viewModel.followUnfollowUser(shouldFollow, user.getUserId());
            } else {
                Toast.makeText(this, getString(R.string.user_data_is_not_available), Toast.LENGTH_SHORT).show();
            }
        });

        binding.lytBlockUnblock.setOnClickListener(v -> {
            if (user != null) {
                viewModel.blockUnblockUser(user.getUserId());
            } else {
                Log.d(TAG, "initListeners: User data is not available");
            }
        });

        binding.tvMessages.setOnClickListener(v -> {
            if (user != null) {
                Intent chatIntent;
                if (user.isFake()) {
                    chatIntent = new Intent(this, FakeChatActivity.class);
                    chatIntent.putExtra(Const.CHATROOM, new Gson().toJson(user));
                    Log.d(TAG, "tvMessages clicked : ==> " + new Gson().toJson(user));
                }else {
                    chatIntent = new Intent(this, ChatActivity.class);
                    chatIntent.putExtra(Const.USER, new Gson().toJson(user));
                }
                startActivity(chatIntent);
            }
        });

        binding.copy.setOnClickListener(v -> {
            ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            if (clipboard != null) {
                ClipData clip = ClipData.newPlainText("User ID", user.getUniqueId());
                clipboard.setPrimaryClip(clip);
                Toast.makeText(this, getString(R.string.copied_successfully), Toast.LENGTH_SHORT).show();
            }
        });

        binding.lytFollowing.setOnClickListener(v -> openFollowersList(1));
        binding.lytFollowers.setOnClickListener(v -> openFollowersList(2));
    }

    private void openFollowersList(int type) {
        Intent intent = new Intent(this, FollowersListActivity.class);
        intent.putExtra(Const.TYPE, type);
        intent.putExtra(Const.USERID, userId);
        startActivity(intent);
    }
}
