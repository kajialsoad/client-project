package com.live.luplive.profile.activity;

import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.TextUtils;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.inputmethod.EditorInfo;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AlertDialog;
import androidx.databinding.DataBindingUtil;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.gson.JsonObject;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityCpInvitationBinding;
import com.live.luplive.databinding.ItemCpInviteUserBinding;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.modelclass.GuestUsersListRoot;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.profile.modelclass.RelationshipRoot;
import com.live.luplive.profile.modelclass.SettingRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class CpInvitationActivity extends BaseActivity {

    private static final long REQUEST_REFRESH_INTERVAL_MS = 5000L;

    private ActivityCpInvitationBinding binding;
    private String relationType = "cp";
    private int slotIndex = 1;
    private CpInviteAdapter recommendAdapter;
    private CpInviteAdapter receivedAdapter;
    private Call<GuestUsersListRoot> searchCall;
    private Call<SettingRoot> settingCall;
    private Call<UserRoot> userRefreshCall;
    private Call<RelationshipRoot> sentRequestsCall;
    private Call<RelationshipRoot> receivedRequestsCall;
    private Call<RelationshipRoot> inviteActionCall;
    private Call<RelationshipRoot> respondActionCall;
    private final Handler requestRefreshHandler = new Handler(Looper.getMainLooper());
    private final Runnable requestRefreshRunnable = new Runnable() {
        @Override
        public void run() {
            refreshInviteContext(true, null);
            requestRefreshHandler.postDelayed(this, REQUEST_REFRESH_INTERVAL_MS);
        }
    };

    private final List<GuestProfileRoot.User> recommendUsers = new ArrayList<>();
    private final List<RelationshipRoot.RequestItem> sentRequests = new ArrayList<>();
    private final List<RelationshipRoot.RequestItem> receivedRequests = new ArrayList<>();
    private String currentSearchKeyword = "";
    private boolean isActionInProgress = false;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_cp_invitation);
        getWindow().setStatusBarColor(Color.parseColor("#7A0A45"));

        if (getIntent() != null) {
            if (getIntent().hasExtra("relation_type")) {
                relationType = getIntent().getStringExtra("relation_type");
            }
            if (getIntent().hasExtra("slot_index")) {
                slotIndex = getIntent().getIntExtra("slot_index", 1);
            }
        }

        initUi();
        setupLists();
        setupListeners();
        switchTab(true);
        loadRecommendUsers("");
        refreshInviteContext(true, null);
    }

    @Override
    protected void onResume() {
        super.onResume();
        refreshInviteContext(true, null);
        requestRefreshHandler.removeCallbacks(requestRefreshRunnable);
        requestRefreshHandler.postDelayed(requestRefreshRunnable, REQUEST_REFRESH_INTERVAL_MS);
    }

    @Override
    protected void onPause() {
        super.onPause();
        requestRefreshHandler.removeCallbacks(requestRefreshRunnable);
    }

    @Override
    protected void onDestroy() {
        cancelCall(searchCall);
        cancelCall(settingCall);
        cancelCall(userRefreshCall);
        cancelCall(sentRequestsCall);
        cancelCall(receivedRequestsCall);
        cancelCall(inviteActionCall);
        cancelCall(respondActionCall);
        super.onDestroy();
    }

    private void cancelCall(@Nullable Call<?> call) {
        if (call != null) {
            call.cancel();
        }
    }

    private void initUi() {
        if ("friend".equalsIgnoreCase(relationType)) {
            binding.tvTitle.setText("Friendship Invitation");
            binding.rootLayout.setBackgroundResource(R.drawable.bg_friend_page_gradient);
            binding.tabContainer.setBackgroundResource(R.drawable.bg_tab_container_friend);
            binding.tabRecommend.setBackgroundResource(R.drawable.bg_friend_active_tab);
            getWindow().setStatusBarColor(Color.parseColor("#D86000"));
        } else {
            binding.tvTitle.setText("CP Invitation");
            binding.rootLayout.setBackgroundResource(R.drawable.bg_cp_page_gradient);
            binding.tabContainer.setBackgroundResource(R.drawable.bg_tab_container_cp);
            binding.tabRecommend.setBackgroundResource(R.drawable.bg_cp_active_tab);
            getWindow().setStatusBarColor(Color.parseColor("#7A0A45"));
        }
        binding.tvBadgeCount.setText("0");
    }

    private void setupLists() {
        binding.rvRecommend.setLayoutManager(new LinearLayoutManager(this));
        recommendAdapter = new CpInviteAdapter(false);
        binding.rvRecommend.setAdapter(recommendAdapter);

        binding.rvReceived.setLayoutManager(new LinearLayoutManager(this));
        receivedAdapter = new CpInviteAdapter(true);
        binding.rvReceived.setAdapter(receivedAdapter);
    }

    private void setupListeners() {
        binding.btnBack.setOnClickListener(v -> finish());
        binding.tabRecommend.setOnClickListener(v -> switchTab(true));
        binding.tabReceived.setOnClickListener(v -> switchTab(false));
        binding.btnSearch.setOnClickListener(v -> performSearch());
        binding.etSearchId.setOnEditorActionListener((v, actionId, event) -> {
            if (actionId == EditorInfo.IME_ACTION_SEARCH) {
                performSearch();
                return true;
            }
            return false;
        });
    }

    private void switchTab(boolean isRecommend) {
        if ("friend".equalsIgnoreCase(relationType)) {
            binding.tabRecommend.setBackgroundResource(isRecommend ? R.drawable.bg_friend_active_tab : R.drawable.bg_tab_inactive);
            binding.tabReceived.setBackgroundResource(!isRecommend ? R.drawable.bg_friend_active_tab : R.drawable.bg_tab_inactive);
            binding.tvTabRecommendText.setTextColor(isRecommend ? Color.parseColor("#E65100") : Color.parseColor("#B3FFFFFF"));
            binding.tvTabReceivedText.setTextColor(!isRecommend ? Color.parseColor("#E65100") : Color.parseColor("#B3FFFFFF"));
        } else {
            binding.tabRecommend.setBackgroundResource(isRecommend ? R.drawable.bg_cp_active_tab : R.drawable.bg_tab_inactive);
            binding.tabReceived.setBackgroundResource(!isRecommend ? R.drawable.bg_cp_active_tab : R.drawable.bg_tab_inactive);
            binding.tvTabRecommendText.setTextColor(isRecommend ? Color.parseColor("#B01267") : Color.parseColor("#B3FFFFFF"));
            binding.tvTabReceivedText.setTextColor(!isRecommend ? Color.parseColor("#B01267") : Color.parseColor("#B3FFFFFF"));
        }

        binding.rvRecommend.setVisibility(isRecommend ? View.VISIBLE : View.GONE);
        binding.rvReceived.setVisibility(isRecommend ? View.GONE : View.VISIBLE);
        updateEmptyState(isRecommend);
    }

    private void updateEmptyState(boolean isRecommend) {
        if (isRecommend) {
            if (recommendAdapter.getItemCount() == 0) {
                binding.layoutEmptyState.setVisibility(View.VISIBLE);
                binding.tvEmptyMessage.setText(TextUtils.isEmpty(currentSearchKeyword) ? "No sent requests or users found" : "No users found");
            } else {
                binding.layoutEmptyState.setVisibility(View.GONE);
            }
        } else {
            if (receivedAdapter.getItemCount() == 0) {
                binding.layoutEmptyState.setVisibility(View.VISIBLE);
                binding.tvEmptyMessage.setText("No pending invitations");
            } else {
                binding.layoutEmptyState.setVisibility(View.GONE);
            }
        }
    }

    private void performSearch() {
        currentSearchKeyword = binding.etSearchId.getText().toString().trim();
        loadRecommendUsers(currentSearchKeyword);
        switchTab(true);
    }

    private void loadRecommendUsers(String keyword) {
        currentSearchKeyword = keyword == null ? "" : keyword.trim();
        cancelCall(searchCall);

        binding.progressBar.setVisibility(View.VISIBLE);
        if (binding.rvRecommend.getVisibility() == View.VISIBLE) {
            binding.layoutEmptyState.setVisibility(View.GONE);
        }

        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("userId", getCurrentUserId());
        jsonObject.addProperty("value", currentSearchKeyword);
        jsonObject.addProperty("start", 0);
        jsonObject.addProperty("limit", Const.LIMIT);

        searchCall = RetrofitBuilder.create().searchUser(jsonObject);
        searchCall.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<GuestUsersListRoot> call, Response<GuestUsersListRoot> response) {
                binding.progressBar.setVisibility(View.GONE);
                recommendUsers.clear();
                if (response.isSuccessful() && response.body() != null && response.body().isStatus() && response.body().getUser() != null) {
                    recommendUsers.addAll(response.body().getUser());
                }
                renderRecommendItems();
            }

            @Override
            public void onFailure(Call<GuestUsersListRoot> call, Throwable t) {
                binding.progressBar.setVisibility(View.GONE);
                if (!call.isCanceled()) {
                    recommendUsers.clear();
                    renderRecommendItems();
                }
            }
        });
    }

    private void refreshInviteContext(boolean silent, @Nullable Runnable onComplete) {
        fetchLatestSetting(silent, () -> fetchLatestUser(silent, () -> {
            fetchSentRequests(silent);
            fetchReceivedRequests(silent, onComplete);
        }));
    }

    private void fetchLatestSetting(boolean silent, @Nullable Runnable onComplete) {
        cancelCall(settingCall);
        settingCall = RetrofitBuilder.create().getSettings();
        settingCall.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<SettingRoot> call, Response<SettingRoot> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus() && response.body().getSetting() != null) {
                    sessionManager.saveSetting(response.body().getSetting());
                } else if (!silent) {
                    Toast.makeText(CpInvitationActivity.this, "Failed to refresh invite settings", Toast.LENGTH_SHORT).show();
                }
                runIfPresent(onComplete);
            }

            @Override
            public void onFailure(Call<SettingRoot> call, Throwable t) {
                if (!call.isCanceled() && !silent) {
                    Toast.makeText(CpInvitationActivity.this, "Failed to refresh invite settings", Toast.LENGTH_SHORT).show();
                }
                runIfPresent(onComplete);
            }
        });
    }

    private void fetchLatestUser(boolean silent, @Nullable Runnable onComplete) {
        if (TextUtils.isEmpty(getCurrentUserId())) {
            runIfPresent(onComplete);
            return;
        }

        cancelCall(userRefreshCall);
        userRefreshCall = RetrofitBuilder.create().getUser(getCurrentUserId());
        userRefreshCall.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<UserRoot> call, Response<UserRoot> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus() && response.body().getUser() != null) {
                    sessionManager.saveUser(response.body().getUser());
                } else if (!silent) {
                    Toast.makeText(CpInvitationActivity.this, "Failed to refresh current balance", Toast.LENGTH_SHORT).show();
                }
                runIfPresent(onComplete);
            }

            @Override
            public void onFailure(Call<UserRoot> call, Throwable t) {
                if (!call.isCanceled() && !silent) {
                    Toast.makeText(CpInvitationActivity.this, "Failed to refresh current balance", Toast.LENGTH_SHORT).show();
                }
                runIfPresent(onComplete);
            }
        });
    }

    private void fetchSentRequests(boolean silent) {
        if (TextUtils.isEmpty(getCurrentUserId())) {
            return;
        }

        cancelCall(sentRequestsCall);
        sentRequestsCall = RetrofitBuilder.create().getRelationshipRequests(getCurrentUserId(), relationType, "sent");
        sentRequestsCall.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<RelationshipRoot> call, Response<RelationshipRoot> response) {
                sentRequests.clear();
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    sentRequests.addAll(response.body().getRequests());
                } else if (!silent) {
                    Toast.makeText(CpInvitationActivity.this, "Failed to load sent requests", Toast.LENGTH_SHORT).show();
                }
                renderRecommendItems();
            }

            @Override
            public void onFailure(Call<RelationshipRoot> call, Throwable t) {
                if (!call.isCanceled() && !silent) {
                    Toast.makeText(CpInvitationActivity.this, "Failed to load sent requests", Toast.LENGTH_SHORT).show();
                }
                renderRecommendItems();
            }
        });
    }

    private void fetchReceivedRequests(boolean silent, @Nullable Runnable onComplete) {
        if (TextUtils.isEmpty(getCurrentUserId())) {
            runIfPresent(onComplete);
            return;
        }

        cancelCall(receivedRequestsCall);
        receivedRequestsCall = RetrofitBuilder.create().getRelationshipRequests(getCurrentUserId(), relationType, "inbox");
        receivedRequestsCall.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<RelationshipRoot> call, Response<RelationshipRoot> response) {
                receivedRequests.clear();
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    for (RelationshipRoot.RequestItem requestItem : response.body().getRequests()) {
                        if (requestItem != null) {
                            receivedRequests.add(requestItem);
                        }
                    }
                } else if (!silent) {
                    Toast.makeText(CpInvitationActivity.this, "Failed to load received requests", Toast.LENGTH_SHORT).show();
                }
                renderReceivedItems();
                runIfPresent(onComplete);
            }

            @Override
            public void onFailure(Call<RelationshipRoot> call, Throwable t) {
                if (!call.isCanceled() && !silent) {
                    Toast.makeText(CpInvitationActivity.this, "Failed to load received requests", Toast.LENGTH_SHORT).show();
                }
                renderReceivedItems();
                runIfPresent(onComplete);
            }
        });
    }

    private void renderRecommendItems() {
        List<InviteUiItem> items = new ArrayList<>();
        Set<String> addedUserIds = new HashSet<>();

        for (RelationshipRoot.RequestItem requestItem : sentRequests) {
            if (requestItem == null || requestItem.getTargetUser() == null) {
                continue;
            }
            if (!matchesSearch(requestItem.getTargetUser())) {
                continue;
            }

            InviteUiItem item = new InviteUiItem();
            item.user = toGuestUser(requestItem.getTargetUser());
            item.request = requestItem;
            item.isReceivedTab = false;
            items.add(item);
            addedUserIds.add(item.user.getId());
        }

        for (GuestProfileRoot.User user : recommendUsers) {
            if (user == null || TextUtils.isEmpty(user.getId()) || addedUserIds.contains(user.getId())) {
                continue;
            }

            InviteUiItem item = new InviteUiItem();
            item.user = user;
            item.request = findLatestSentRequestForUser(user.getId());
            item.isReceivedTab = false;
            items.add(item);
        }

        recommendAdapter.submitList(items);
        updateEmptyState(binding.rvRecommend.getVisibility() == View.VISIBLE);
    }

    private void renderReceivedItems() {
        List<InviteUiItem> items = new ArrayList<>();
        for (RelationshipRoot.RequestItem requestItem : receivedRequests) {
            if (requestItem == null || requestItem.getInviterUser() == null) {
                continue;
            }

            InviteUiItem item = new InviteUiItem();
            item.user = toGuestUser(requestItem.getInviterUser());
            item.request = requestItem;
            item.isReceivedTab = true;
            items.add(item);
        }

        receivedAdapter.submitList(items);
        binding.tvBadgeCount.setText(String.valueOf(items.size()));
        updateEmptyState(binding.rvRecommend.getVisibility() == View.VISIBLE);
    }

    private boolean matchesSearch(RelationshipRoot.UserItem userItem) {
        if (userItem == null || TextUtils.isEmpty(currentSearchKeyword)) {
            return true;
        }

        String keyword = currentSearchKeyword.toLowerCase(Locale.US);
        return valueOrEmpty(userItem.getName()).toLowerCase(Locale.US).contains(keyword)
                || valueOrEmpty(userItem.getUniqueId()).toLowerCase(Locale.US).contains(keyword)
                || valueOrEmpty(userItem.getUserId()).toLowerCase(Locale.US).contains(keyword)
                || valueOrEmpty(userItem.getUsername()).toLowerCase(Locale.US).contains(keyword);
    }

    @Nullable
    private RelationshipRoot.RequestItem findLatestSentRequestForUser(String targetUserId) {
        for (RelationshipRoot.RequestItem requestItem : sentRequests) {
            if (requestItem != null && requestItem.getTargetUser() != null
                    && TextUtils.equals(targetUserId, requestItem.getTargetUser().getId())) {
                return requestItem;
            }
        }
        return null;
    }

    private GuestProfileRoot.User toGuestUser(@NonNull RelationshipRoot.UserItem userItem) {
        GuestProfileRoot.User user = new GuestProfileRoot.User();
        user.setId(userItem.getId());
        user.setUserId(userItem.getUserId());
        user.setName(userItem.getName());
        user.setUsername(userItem.getUsername());
        user.setUniqueId(userItem.getUniqueId());
        user.setImage(userItem.getImage());
        user.setAvatarFrameImage(userItem.getAvatarFrameImage());
        return user;
    }

    private void refreshInviteContextForAction(GuestProfileRoot.User targetUser) {
        if (isActionInProgress) {
            return;
        }

        if (customDialogClass != null) {
            customDialogClass.show();
        }

        refreshInviteContext(false, () -> {
            dismissLoadingDialog();
            choosePaymentTypeAndSendInvite(targetUser);
        });
    }

    private void choosePaymentTypeAndSendInvite(GuestProfileRoot.User targetUser) {
        SettingRoot.Setting setting = sessionManager != null ? sessionManager.getSetting() : null;
        if (setting == null) {
            sendInviteRequest(targetUser, "diamond");
            return;
        }

        boolean isCp = "cp".equalsIgnoreCase(relationType);
        int coinCost = isCp ? setting.getCpInviteCoin() : setting.getFriendInviteCoin();
        int diamondCost = isCp ? setting.getCpInviteDiamond() : setting.getFriendInviteDiamond();
        double userCoin = sessionManager.getUser() != null ? sessionManager.getUser().getRCoin() : 0;
        double userDiamond = sessionManager.getUser() != null ? sessionManager.getUser().getDiamond() : 0;

        if (coinCost <= 0 && diamondCost <= 0) {
            sendInviteRequest(targetUser, "diamond");
            return;
        }

        String message = "Request accept হলে inviter-এর balance থেকে admin-defined cost deduct হবে.\n\n"
                + (coinCost > 0 ? "\uD83D\uDCB0 Coin: " + coinCost + " (Current: " + formatBalance(userCoin) + ")\n" : "")
                + (diamondCost > 0 ? "\uD83D\uDC8E Diamond: " + diamondCost + " (Current: " + formatBalance(userDiamond) + ")" : "");

        AlertDialog.Builder builder = new AlertDialog.Builder(this)
                .setTitle("Select Payment Method")
                .setMessage(message)
                .setNegativeButton("Cancel", null);

        if (coinCost > 0) {
            builder.setPositiveButton("Use Coin", (dialog, which) -> sendInviteRequest(targetUser, "coin"));
        }

        if (diamondCost > 0) {
            builder.setNeutralButton("Use Diamond", (dialog, which) -> sendInviteRequest(targetUser, "diamond"));
        }

        builder.show();
    }

    private void sendInviteRequest(GuestProfileRoot.User targetUser, String paymentType) {
        if (TextUtils.isEmpty(getCurrentUserId()) || targetUser == null || TextUtils.isEmpty(targetUser.getId())) {
            Toast.makeText(this, "User data is not available", Toast.LENGTH_SHORT).show();
            return;
        }

        if (isActionInProgress) {
            return;
        }

        isActionInProgress = true;
        if (customDialogClass != null) {
            customDialogClass.show();
        }

        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("userId", getCurrentUserId());
        jsonObject.addProperty("targetUserId", targetUser.getId());
        jsonObject.addProperty("relationType", relationType);
        jsonObject.addProperty("paymentType", paymentType);
        jsonObject.addProperty("slotIndex", slotIndex);

        cancelCall(inviteActionCall);
        inviteActionCall = RetrofitBuilder.create().sendRelationshipInvite(jsonObject);
        inviteActionCall.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<RelationshipRoot> call, Response<RelationshipRoot> response) {
                isActionInProgress = false;
                dismissLoadingDialog();

                if (response.isSuccessful() && response.body() != null) {
                    RelationshipRoot result = response.body();
                    Toast.makeText(CpInvitationActivity.this, getResponseMessage(result, "Invite request update failed"), Toast.LENGTH_SHORT).show();
                    if (result.isStatus()) {
                        refreshInviteContext(true, null);
                    }
                } else {
                    Toast.makeText(CpInvitationActivity.this, "Failed to send invite request", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<RelationshipRoot> call, Throwable t) {
                isActionInProgress = false;
                dismissLoadingDialog();
                if (!call.isCanceled()) {
                    Toast.makeText(CpInvitationActivity.this, "Failed to send invite request", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    private void respondToRequest(RelationshipRoot.RequestItem requestItem, String action) {
        if (requestItem == null || TextUtils.isEmpty(requestItem.getId()) || TextUtils.isEmpty(getCurrentUserId())) {
            return;
        }

        if (isActionInProgress) {
            return;
        }

        isActionInProgress = true;
        if (customDialogClass != null) {
            customDialogClass.show();
        }

        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("userId", getCurrentUserId());
        jsonObject.addProperty("requestId", requestItem.getId());
        jsonObject.addProperty("action", action);

        cancelCall(respondActionCall);
        respondActionCall = RetrofitBuilder.create().respondRelationshipInvite(jsonObject);
        respondActionCall.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<RelationshipRoot> call, Response<RelationshipRoot> response) {
                isActionInProgress = false;
                dismissLoadingDialog();

                if (response.isSuccessful() && response.body() != null) {
                    RelationshipRoot result = response.body();
                    Toast.makeText(CpInvitationActivity.this, getResponseMessage(result, "Request update failed"), Toast.LENGTH_SHORT).show();
                    if (result.isStatus()) {
                        refreshInviteContext(true, null);
                    }
                } else {
                    Toast.makeText(CpInvitationActivity.this, "Request update failed", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<RelationshipRoot> call, Throwable t) {
                isActionInProgress = false;
                dismissLoadingDialog();
                if (!call.isCanceled()) {
                    Toast.makeText(CpInvitationActivity.this, "Request update failed", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    private void dismissLoadingDialog() {
        if (customDialogClass != null && customDialogClass.isShowing()) {
            customDialogClass.dismiss();
        }
    }

    private void runIfPresent(@Nullable Runnable onComplete) {
        if (onComplete != null) {
            onComplete.run();
        }
    }

    private String getCurrentUserId() {
        return (sessionManager != null && sessionManager.getUser() != null) ? valueOrEmpty(sessionManager.getUser().getId()) : "";
    }

    private String getResponseMessage(@Nullable RelationshipRoot result, String fallback) {
        if (result != null && !TextUtils.isEmpty(result.getMessage())) {
            return result.getMessage();
        }
        return fallback;
    }

    private String valueOrEmpty(@Nullable String value) {
        return value == null ? "" : value;
    }

    private String formatBalance(double balance) {
        if (balance == Math.rint(balance)) {
            return String.valueOf((long) balance);
        }
        return String.format(Locale.US, "%.2f", balance);
    }

    private String toDisplayId(GuestProfileRoot.User user) {
        if (user == null) {
            return "";
        }
        return !TextUtils.isEmpty(user.getUniqueId()) ? user.getUniqueId() : valueOrEmpty(user.getUserId());
    }

    private static class InviteUiItem {
        private GuestProfileRoot.User user;
        private RelationshipRoot.RequestItem request;
        private boolean isReceivedTab;
    }

    private class CpInviteAdapter extends RecyclerView.Adapter<CpInviteAdapter.ViewHolder> {

        private List<InviteUiItem> list = new ArrayList<>();
        private final boolean isReceivedTab;

        CpInviteAdapter(boolean isReceivedTab) {
            this.isReceivedTab = isReceivedTab;
        }

        void submitList(List<InviteUiItem> newList) {
            this.list = newList != null ? newList : new ArrayList<>();
            notifyDataSetChanged();
        }

        @NonNull
        @Override
        public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
            ItemCpInviteUserBinding itemBinding = DataBindingUtil.inflate(
                    LayoutInflater.from(parent.getContext()),
                    R.layout.item_cp_invite_user,
                    parent,
                    false
            );
            return new ViewHolder(itemBinding);
        }

        @Override
        public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
            holder.bind(list.get(position));
        }

        @Override
        public int getItemCount() {
            return list.size();
        }

        class ViewHolder extends RecyclerView.ViewHolder {
            private final ItemCpInviteUserBinding itemBinding;

            ViewHolder(ItemCpInviteUserBinding binding) {
                super(binding.getRoot());
                this.itemBinding = binding;
            }

            void bind(InviteUiItem item) {
                GuestProfileRoot.User user = item.user;
                RelationshipRoot.RequestItem requestItem = item.request;

                itemBinding.tvName.setText(user != null ? user.getName() : "");
                itemBinding.tvUsername.setText("ID: " + toDisplayId(user));
                itemBinding.ivAvatar.setUserImage(user != null ? user.getImage() : "", user != null ? user.getAvatarFrameImage() : "");
                itemBinding.tvStatus.setVisibility(View.GONE);
                itemBinding.btnSecondaryAction.setVisibility(View.GONE);
                itemBinding.btnSecondaryAction.setOnClickListener(null);
                itemBinding.btnAction.setOnClickListener(null);
                itemBinding.btnAction.setEnabled(true);

                if (isReceivedTab) {
                    itemBinding.tvStatus.setVisibility(View.VISIBLE);
                    String statusText = requestItem != null ? valueOrEmpty(requestItem.getStatus()) : "";
                    String normalizedStatus = statusText.toLowerCase(Locale.US);
                    if (TextUtils.isEmpty(statusText)) {
                        statusText = "pending";
                        normalizedStatus = "pending";
                    }

                    if ("pending".equals(normalizedStatus)) {
                        itemBinding.tvStatus.setText("Incoming request");
                        itemBinding.btnAction.setText("Accept");
                        itemBinding.btnAction.setBackgroundResource(R.drawable.bg_accept_btn);
                        itemBinding.btnAction.setOnClickListener(v -> respondToRequest(requestItem, "accept"));

                        itemBinding.btnSecondaryAction.setVisibility(View.VISIBLE);
                        itemBinding.btnSecondaryAction.setText("Reject");
                        itemBinding.btnSecondaryAction.setOnClickListener(v -> respondToRequest(requestItem, "reject"));
                    } else {
                        itemBinding.tvStatus.setText("Request: " + statusText.substring(0, 1).toUpperCase(Locale.US) + statusText.substring(1));
                        itemBinding.btnAction.setEnabled(false);
                        itemBinding.btnSecondaryAction.setVisibility(View.GONE);

                        if ("accepted".equals(normalizedStatus)) {
                            itemBinding.btnAction.setText("Accepted");
                            itemBinding.btnAction.setBackgroundResource(R.drawable.bg_accept_btn);
                        } else if ("rejected".equals(normalizedStatus)) {
                            itemBinding.btnAction.setText("Rejected");
                            itemBinding.btnAction.setBackgroundResource(R.drawable.bg_tab_inactive);
                        } else if ("expired".equals(normalizedStatus)) {
                            itemBinding.btnAction.setText("Expired");
                            itemBinding.btnAction.setBackgroundResource(R.drawable.bg_tab_inactive);
                        } else {
                            itemBinding.btnAction.setText(statusText);
                            itemBinding.btnAction.setBackgroundResource(R.drawable.bg_tab_inactive);
                        }
                    }
                    return;
                }

                if (requestItem != null) {
                    itemBinding.tvStatus.setVisibility(View.VISIBLE);
                    String statusText = valueOrEmpty(requestItem.getStatus());
                    itemBinding.tvStatus.setText("Request: " + statusText.substring(0, 1).toUpperCase(Locale.US) + statusText.substring(1));

                    if (requestItem.canSendNewInvite()) {
                        itemBinding.btnAction.setText("Invite");
                        itemBinding.btnAction.setBackgroundResource(R.drawable.bg_invite_btn);
                        itemBinding.btnAction.setOnClickListener(v -> refreshInviteContextForAction(user));
                        return;
                    }

                    if ("pending".equalsIgnoreCase(requestItem.getStatus())) {
                        itemBinding.btnAction.setText("Pending");
                        itemBinding.btnAction.setBackgroundResource(R.drawable.bg_tab_inactive);
                        itemBinding.btnAction.setEnabled(false);
                    } else if ("accepted".equalsIgnoreCase(requestItem.getStatus())) {
                        itemBinding.btnAction.setText("Accepted");
                        itemBinding.btnAction.setBackgroundResource(R.drawable.bg_accept_btn);
                        itemBinding.btnAction.setEnabled(false);
                    } else if ("rejected".equalsIgnoreCase(requestItem.getStatus())) {
                        itemBinding.btnAction.setText("Rejected");
                        itemBinding.btnAction.setBackgroundResource(R.drawable.bg_tab_inactive);
                        itemBinding.btnAction.setEnabled(false);
                    } else if ("expired".equalsIgnoreCase(requestItem.getStatus())) {
                        itemBinding.btnAction.setText("Expired");
                        itemBinding.btnAction.setBackgroundResource(R.drawable.bg_tab_inactive);
                        itemBinding.btnAction.setEnabled(false);
                    } else {
                        itemBinding.btnAction.setText(statusText);
                        itemBinding.btnAction.setBackgroundResource(R.drawable.bg_tab_inactive);
                        itemBinding.btnAction.setEnabled(false);
                    }
                } else {
                    itemBinding.btnAction.setText("Invite");
                    itemBinding.btnAction.setBackgroundResource(R.drawable.bg_invite_btn);
                    itemBinding.btnAction.setOnClickListener(v -> refreshInviteContextForAction(user));
                }
            }
        }
    }
}
