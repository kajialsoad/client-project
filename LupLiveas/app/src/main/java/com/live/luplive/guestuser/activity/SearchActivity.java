package com.live.luplive.guestuser.activity;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.View;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModelProvider;

import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivitySearchBinding;
import com.live.luplive.databinding.ItemSearchUsersBinding;
import com.live.luplive.guestuser.adapter.SearchUserAdapter;
import com.live.luplive.guestuser.model.SearchViewModel;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.UserApiCall;
import com.live.luplive.viewModel.ViewModelFactory;

public class SearchActivity extends BaseActivity {

    private ActivitySearchBinding binding;
    private SearchViewModel viewModel;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        binding = DataBindingUtil.setContentView(this, R.layout.activity_search);
        getWindow().setStatusBarColor(Color.parseColor("#2F0A44"));
        viewModel = new ViewModelProvider(this, new ViewModelFactory(new SearchViewModel(sessionManager))).get(SearchViewModel.class);
        binding.setViewModel(viewModel);

        binding.rvMessage.setAdapter(viewModel.searchUserAdapter);

        setupListeners();
    }

    @Override
    protected void onResume() {
        super.onResume();
        viewModel.searchUser(false);
    }

    @Override
    public void onBackPressed() {
        super.onBackPressed();
        doTransition(Const.UP_TO_BOTTOM);
    }

    private void setupListeners() {

        binding.swipeRefresh.setOnRefreshListener(refreshLayout -> viewModel.searchUser(false));
        binding.swipeRefresh.setOnLoadMoreListener(refreshLayout -> viewModel.searchUser(true));

        binding.etSearch.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {
            }

            @Override
            public void afterTextChanged(Editable s) {
            }

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                viewModel.keyword = s.toString();
                if (viewModel.keyword.isEmpty()) {
//                    loadSearchHistoryIfAvailable();
                    viewModel.searchUser(false);
                } else {
                    binding.rvMessage.setAdapter(viewModel.searchUserAdapter);
                    viewModel.searchUser(false);
                }
            }
        });

        viewModel.isLoadCompleted.observe(this, isCompleted -> {
            if (isCompleted) {
                binding.swipeRefresh.finishRefresh();
                binding.swipeRefresh.finishLoadMore();
                viewModel.isFirstTimeLoading.set(false);

            }
        });

        viewModel.searchUserAdapter.setOnUserClickListener(new SearchUserAdapter.OnUserClickListener() {
            @Override
            public void onFollowClick(@NonNull GuestProfileRoot.User user, @NonNull ItemSearchUsersBinding itemBinding, int position) {
                if (user.getUserId() == null) return;

                itemBinding.pd.setVisibility(View.VISIBLE);
                itemBinding.tvFollow.setVisibility(View.GONE);

                userApiCall.followUnfollowUser(!user.isFollow(), user.getUserId(), "", new UserApiCall.OnFollowUnfollowListener() {
                    @Override
                    public void onFollowSuccess() {
                        user.setFollow(true);
                        viewModel.searchUserAdapter.notifyItemChanged(position, user);
                        itemBinding.tvFollow.setVisibility(View.VISIBLE);
                    }

                    @Override
                    public void onUnfollowSuccess() {
                        user.setFollow(false);
                        viewModel.searchUserAdapter.notifyItemChanged(position, user);
                        itemBinding.tvFollow.setVisibility(View.VISIBLE);
                    }

                    @Override
                    public void onFail() {
                        toggleFollowUI(itemBinding);
                    }
                });
            }

            @Override
            public void onUserClick(@NonNull GuestProfileRoot.User user, @NonNull ItemSearchUsersBinding binding, int position) {
                if (user.getUserId() != null) {
                    sessionManager.addToSearchHistory(user);
                    startActivity(new Intent(SearchActivity.this, GuestActivity.class).putExtra(Const.USERID, user.getUserId()));
                }
            }
        });
    }

    private void toggleFollowUI(ItemSearchUsersBinding binding) {
        binding.tvFollow.setVisibility(View.VISIBLE);
        binding.pd.setVisibility(View.GONE);
    }
}

