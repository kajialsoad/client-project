package com.live.luplive.guestuser.activity;

import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.MyLoader;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityFollowersListBinding;
import com.live.luplive.databinding.ItemFollowersBinding;
import com.live.luplive.guestuser.adapter.FollowersUsersAdapter;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.modelclass.GuestUsersListRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.retrofit.UserApiCall;
import com.google.gson.JsonObject;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class FollowersListActivity extends BaseActivity {

    public static final String TAG = "FollowersListActivity";
    private ActivityFollowersListBinding binding;
    private final FollowersUsersAdapter adapter = new FollowersUsersAdapter();
    private int listType;
    private String userId;
    private int start = 0;
    private final MyLoader loader = new MyLoader();
    private final List<GuestProfileRoot.User> users = new ArrayList<>();
    private UserApiCall userApiCall;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_followers_list);
        binding.setMyLoder(loader);
        userApiCall = new UserApiCall(this);

        retrieveIntentData();
        setTitleBasedOnType();
        setupRecyclerView();
        setupSwipeListeners();

        if (userId != null && !userId.isEmpty()) {
            fetchUserList(false);
        }
    }

    private void retrieveIntentData() {
        Intent intent = getIntent();
        userId = intent.getStringExtra(Const.USERID);
        listType = intent.getIntExtra(Const.TYPE, 0);
    }

    private void setupRecyclerView() {
        adapter.setOnFollowClickListener(this::handleFollowClick);
        binding.rvFeed.setAdapter(adapter);
    }

    private void handleFollowClick(GuestProfileRoot.User user, ItemFollowersBinding itemBinding) {
        if (user == null || user.getUserId() == null) {
            return;
        }
        int index = findUserIndex(user.getUserId());
        if (index < 0) {
            return;
        }
        itemBinding.tvFollow.setEnabled(false);
        userApiCall.followUnfollowUser(!user.isFollow(), user.getUserId(), "", new UserApiCall.OnFollowUnfollowListener() {
            @Override
            public void onFollowSuccess() {
                updateUserFollowState(user.getUserId(), true);
                itemBinding.tvFollow.setEnabled(true);
            }

            @Override
            public void onUnfollowSuccess() {
                updateUserFollowState(user.getUserId(), false);
                itemBinding.tvFollow.setEnabled(true);
            }

            @Override
            public void onFail() {
                itemBinding.tvFollow.setEnabled(true);
            }
        });
    }

    private int findUserIndex(String userId) {
        for (int i = 0; i < users.size(); i++) {
            GuestProfileRoot.User listUser = users.get(i);
            if (listUser != null && userId.equals(listUser.getUserId())) {
                return i;
            }
        }
        return -1;
    }

    private void updateUserFollowState(String userId, boolean follow) {
        int index = findUserIndex(userId);
        if (index < 0) {
            return;
        }
        users.set(index, users.get(index).copyWithFollow(follow));
        adapter.submitList(new ArrayList<>(users));
    }

    private void setupSwipeListeners() {
        binding.swipeRefresh.setOnRefreshListener(refreshLayout -> fetchUserList(false));
        binding.swipeRefresh.setOnLoadMoreListener(refreshLayout -> fetchUserList(true));
    }

    private void fetchUserList(boolean isLoadMore) {
        if (userId == null || userId.isEmpty()) {
            Log.e(TAG, "fetchUserList: Invalid userId");
            return;
        }

        loader.noData.set(false);

        if (isLoadMore) {
            start += Const.LIMIT;
        } else {
            start = 0;
            users.clear();
            loader.isFirstTimeLoading.set(true);
        }

        JsonObject payload = new JsonObject();
        payload.addProperty("userId", userId);
        payload.addProperty("start", start);
        payload.addProperty("limit", Const.LIMIT);

        Call<GuestUsersListRoot> apiCall = (listType == 1)
                ? RetrofitBuilder.create().getFollowingList(payload)
                : RetrofitBuilder.create().getFollowersList(payload);

        apiCall.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<GuestUsersListRoot> call, Response<GuestUsersListRoot> response) {
                if (response.isSuccessful() && response.body() != null) {
                    GuestUsersListRoot result = response.body();

                    if (result.isStatus() && result.getUser() != null && !result.getUser().isEmpty()) {
                        if (isLoadMore) {
                            users.addAll(result.getUser());
                        } else {
                            users.clear();
                            users.addAll(result.getUser());
                        }
                        adapter.submitList(new ArrayList<>(users));
                        Log.d(TAG, "Fetched " + result.getUser().size() + " users.");
                    } else if (start == 0) {
                        loader.noData.set(true);
                        users.clear();
                        adapter.submitList(new ArrayList<>());
                        Log.d(TAG, "No users found for the given criteria.");
                    }
                } else {
                    Log.e(TAG, "fetchUserList: Error response - Code: " + response.code() + ", Message: " + response.message());
                    if (start == 0) {
                        loader.noData.set(true);
                        users.clear();
                        adapter.submitList(new ArrayList<>());
                    }
                }
                finalizeLoading();
            }

            @Override
            public void onFailure(Call<GuestUsersListRoot> call, Throwable t) {
                Log.e(TAG, "fetchUserList: Network failure - " + t.getLocalizedMessage(), t);
                finalizeLoading();
            }
        });
    }

    private void setTitleBasedOnType() {
        if (listType == 2) {
            binding.tvTitle.setText(getString(R.string.my_followers));
        } else if (listType == 1) {
            binding.tvTitle.setText(getString(R.string.my_following));
        }
    }

    private void finalizeLoading() {
        loader.isFirstTimeLoading.set(false);
        loader.noData.set(loader.noData.get() || adapter.getItemCount() == 0);
        binding.swipeRefresh.finishRefresh();
        binding.swipeRefresh.finishLoadMore();
    }
}
