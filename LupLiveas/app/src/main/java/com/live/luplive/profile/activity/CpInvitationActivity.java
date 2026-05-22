package com.live.luplive.profile.activity;

import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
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
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import com.live.luplive.profile.modelclass.SettingRoot;

public class CpInvitationActivity extends BaseActivity {

    private ActivityCpInvitationBinding binding;
    private String relationType = "cp"; // "cp" or "friend"
    private int slotIndex = 1;
    private CpInviteAdapter recommendAdapter;
    private CpInviteAdapter receivedAdapter;
    private Call<GuestUsersListRoot> searchCall;
    private List<GuestProfileRoot.User> receivedList = new ArrayList<>();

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

        // Initialize Mock Received Invitations list
        GuestProfileRoot.User mockUser1 = new GuestProfileRoot.User();
        mockUser1.setName("Sheikh md khan");
        mockUser1.setUsername("sheikh_khan");
        mockUser1.setUserId("482910");
        mockUser1.setImage(""); // fallback to default icon
        
        GuestProfileRoot.User mockUser2 = new GuestProfileRoot.User();
        mockUser2.setName("Mia Malkova");
        mockUser2.setUsername("mia_malkova");
        mockUser2.setUserId("739281");
        mockUser2.setImage("");

        receivedList.add(mockUser1);
        receivedList.add(mockUser2);
        binding.tvBadgeCount.setText(String.valueOf(receivedList.size()));
    }

    private void setupLists() {
        binding.rvRecommend.setLayoutManager(new LinearLayoutManager(this));
        recommendAdapter = new CpInviteAdapter(false);
        binding.rvRecommend.setAdapter(recommendAdapter);

        binding.rvReceived.setLayoutManager(new LinearLayoutManager(this));
        receivedAdapter = new CpInviteAdapter(true);
        receivedAdapter.submitList(receivedList);
        binding.rvReceived.setAdapter(receivedAdapter);
    }

    private void setupListeners() {
        binding.btnBack.setOnClickListener(v -> finish());

        // Tab recommending click
        binding.tabRecommend.setOnClickListener(v -> switchTab(true));

        // Tab received click
        binding.tabReceived.setOnClickListener(v -> switchTab(false));

        // Search trigger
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

        if (isRecommend) {
            binding.rvRecommend.setVisibility(View.VISIBLE);
            binding.rvReceived.setVisibility(View.GONE);
            if (recommendAdapter.getItemCount() == 0) {
                binding.layoutEmptyState.setVisibility(View.VISIBLE);
                binding.tvEmptyMessage.setText("No users found");
            } else {
                binding.layoutEmptyState.setVisibility(View.GONE);
            }
        } else {
            binding.rvRecommend.setVisibility(View.GONE);
            binding.rvReceived.setVisibility(View.VISIBLE);
            if (receivedAdapter.getItemCount() == 0) {
                binding.layoutEmptyState.setVisibility(View.VISIBLE);
                binding.tvEmptyMessage.setText("No pending invitations");
            } else {
                binding.layoutEmptyState.setVisibility(View.GONE);
            }
        }
    }

    private void performSearch() {
        String keyword = binding.etSearchId.getText().toString().trim();
        if (TextUtils.isEmpty(keyword)) {
            Toast.makeText(this, "Please enter user ID to search", Toast.LENGTH_SHORT).show();
            return;
        }
        loadRecommendUsers(keyword);
    }

    private void loadRecommendUsers(String keyword) {
        if (searchCall != null) {
            searchCall.cancel();
        }

        binding.progressBar.setVisibility(View.VISIBLE);
        binding.layoutEmptyState.setVisibility(View.GONE);

        String currentUserId = (sessionManager != null && sessionManager.getUser() != null) ? sessionManager.getUser().getId() : "";

        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("userId", currentUserId);
        jsonObject.addProperty("value", keyword);
        jsonObject.addProperty("start", 0);
        jsonObject.addProperty("limit", Const.LIMIT);

        searchCall = RetrofitBuilder.create().searchUser(jsonObject);
        searchCall.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<GuestUsersListRoot> call, Response<GuestUsersListRoot> response) {
                binding.progressBar.setVisibility(View.GONE);
                if (response.isSuccessful() && response.body() != null) {
                    GuestUsersListRoot result = response.body();
                    List<GuestProfileRoot.User> users = result.getUser();
                    if (result.isStatus() && users != null && !users.isEmpty()) {
                        recommendAdapter.submitList(users);
                        binding.layoutEmptyState.setVisibility(View.GONE);
                    } else {
                        recommendAdapter.submitList(new ArrayList<>());
                        binding.layoutEmptyState.setVisibility(View.VISIBLE);
                        binding.tvEmptyMessage.setText("No users found");
                    }
                } else {
                    recommendAdapter.submitList(new ArrayList<>());
                    binding.layoutEmptyState.setVisibility(View.VISIBLE);
                    binding.tvEmptyMessage.setText("Search failed. Try again.");
                }
            }

            @Override
            public void onFailure(Call<GuestUsersListRoot> call, Throwable t) {
                binding.progressBar.setVisibility(View.GONE);
                if (!call.isCanceled()) {
                    recommendAdapter.submitList(new ArrayList<>());
                    binding.layoutEmptyState.setVisibility(View.VISIBLE);
                    binding.tvEmptyMessage.setText("Connection failed");
                }
            }
        });
    }

    private void handleInviteSent(GuestProfileRoot.User targetUser) {
        Toast.makeText(this, "Invitation sent to " + targetUser.getName() + " successfully!", Toast.LENGTH_SHORT).show();

        // Interactive simulation for test execution
        new AlertDialog.Builder(this)
                .setTitle("Simulation Option")
                .setMessage("For testing purposes, would you like " + targetUser.getName() + " to accept your invitation immediately?")
                .setPositiveButton("Accept Immediately", (dialog, which) -> {
                    bindRelationship(targetUser);
                })
                .setNegativeButton("Wait / Cancel", null)
                .show();
    }

    private void bindRelationship(GuestProfileRoot.User partner) {
        SharedPreferences.Editor editor = getSharedPreferences("RelationshipPrefs", MODE_PRIVATE).edit();
        if ("friend".equalsIgnoreCase(relationType)) {
            editor.putBoolean("friend_active_" + slotIndex, true);
            editor.putString("friend_partner_name_" + slotIndex, partner.getName());
            editor.putString("friend_partner_image_" + slotIndex, partner.getImage());
            editor.putString("friend_partner_frame_" + slotIndex, partner.getAvatarFrameImage());
        } else {
            editor.putBoolean("cp_active", true);
            editor.putString("cp_partner_name", partner.getName());
            editor.putString("cp_partner_image", partner.getImage());
            editor.putString("cp_partner_frame", partner.getAvatarFrameImage());
        }
        editor.apply();

        Toast.makeText(this, "Relationship bound successfully!", Toast.LENGTH_SHORT).show();
        finish();
    }

    /**
     * Checks whether the user needs to pay for this invite slot.
     * If payment is required, shows a dialog letting the user choose Coin or Diamond.
     * Otherwise proceeds directly to handleInviteSent.
     */
    private void checkAndProcessPayment(GuestProfileRoot.User targetUser) {
        SettingRoot.Setting setting = (sessionManager != null) ? sessionManager.getSetting() : null;
        if (setting == null) {
            // No settings loaded – skip payment
            handleInviteSent(targetUser);
            return;
        }

        boolean isCp = "cp".equalsIgnoreCase(relationType);
        int coinCost = isCp ? setting.getCpInviteCoin() : setting.getFriendInviteCoin();
        int diamondCost = isCp ? setting.getCpInviteDiamond() : setting.getFriendInviteDiamond();
        boolean payPerInvite = setting.isPayPerInvite();

        // If not payPerInvite, check if slot was already purchased
        if (!payPerInvite) {
            SharedPreferences sp = getSharedPreferences("RelationshipPrefs", MODE_PRIVATE);
            String purchaseKey = isCp ? "cp_purchased" : "friend_purchased_" + slotIndex;
            if (sp.getBoolean(purchaseKey, false)) {
                // Already paid for this slot – proceed
                handleInviteSent(targetUser);
                return;
            }
        }

        // If both costs are 0 – free invite
        if (coinCost <= 0 && diamondCost <= 0) {
            handleInviteSent(targetUser);
            return;
        }

        // Show payment selection dialog
        double userCoin = (sessionManager.getUser() != null) ? sessionManager.getUser().getRCoin() : 0;
        double userDiamond = (sessionManager.getUser() != null) ? sessionManager.getUser().getDiamond() : 0;

        String message = "Choose payment method to send invite:\n\n"
                + (coinCost > 0 ? "\uD83D\uDCB0 Coin: " + coinCost + "  (Balance: " + (int) userCoin + ")\n" : "")
                + (diamondCost > 0 ? "\uD83D\uDC8E Diamond: " + diamondCost + "  (Balance: " + (int) userDiamond + ")" : "");

        AlertDialog.Builder builder = new AlertDialog.Builder(this)
                .setTitle("Payment Required")
                .setMessage(message)
                .setNegativeButton("Cancel", null);

        if (coinCost > 0) {
            builder.setPositiveButton("Pay with Coin (" + coinCost + ")", (dialog, which) -> {
                if (userCoin < coinCost) {
                    Toast.makeText(this, "Insufficient Coin balance!", Toast.LENGTH_SHORT).show();
                    return;
                }
                // Deduct locally
                sessionManager.getUser().setrCoin(userCoin - coinCost);
                sessionManager.saveUser(sessionManager.getUser());
                savePurchaseFlag();
                handleInviteSent(targetUser);
            });
        }

        if (diamondCost > 0) {
            builder.setNeutralButton("Pay with Diamond (" + diamondCost + ")", (dialog, which) -> {
                if (userDiamond < diamondCost) {
                    Toast.makeText(this, "Insufficient Diamond balance!", Toast.LENGTH_SHORT).show();
                    return;
                }
                // Deduct locally
                sessionManager.getUser().setDiamond(userDiamond - diamondCost);
                sessionManager.saveUser(sessionManager.getUser());
                savePurchaseFlag();
                handleInviteSent(targetUser);
            });
        }

        builder.show();
    }

    /**
     * Saves a purchase flag so the user doesn't pay again for the same slot
     * (only relevant when payPerInvite is false).
     */
    private void savePurchaseFlag() {
        SettingRoot.Setting setting = (sessionManager != null) ? sessionManager.getSetting() : null;
        if (setting != null && setting.isPayPerInvite()) {
            return; // payPerInvite means no persistent flag
        }
        boolean isCp = "cp".equalsIgnoreCase(relationType);
        String purchaseKey = isCp ? "cp_purchased" : "friend_purchased_" + slotIndex;
        getSharedPreferences("RelationshipPrefs", MODE_PRIVATE)
                .edit()
                .putBoolean(purchaseKey, true)
                .apply();
    }

    // --- RECYCLERVIEW ADAPTER ---
    private class CpInviteAdapter extends RecyclerView.Adapter<CpInviteAdapter.ViewHolder> {

        private List<GuestProfileRoot.User> list = new ArrayList<>();
        private final boolean isReceivedTab;

        public CpInviteAdapter(boolean isReceivedTab) {
            this.isReceivedTab = isReceivedTab;
        }

        public void submitList(List<GuestProfileRoot.User> newList) {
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
            GuestProfileRoot.User user = list.get(position);
            holder.bind(user);
        }

        @Override
        public int getItemCount() {
            return list.size();
        }

        class ViewHolder extends RecyclerView.ViewHolder {
            private final ItemCpInviteUserBinding itemBinding;

            public ViewHolder(ItemCpInviteUserBinding binding) {
                super(binding.getRoot());
                this.itemBinding = binding;
            }

            public void bind(GuestProfileRoot.User user) {
                itemBinding.tvName.setText(user.getName());
                itemBinding.tvUsername.setText("ID: " + (TextUtils.isEmpty(user.getUniqueId()) ? user.getUserId() : user.getUniqueId()));
                itemBinding.ivAvatar.setUserImage(user.getImage(), user.getAvatarFrameImage());

                if (isReceivedTab) {
                    itemBinding.btnAction.setText("Accept");
                    itemBinding.btnAction.setBackgroundResource(R.drawable.bg_accept_btn);
                    itemBinding.btnAction.setOnClickListener(v -> {
                        // Accept invitation simulation
                        bindRelationship(user);
                        
                        // Remove from received list
                        receivedList.remove(user);
                        notifyDataSetChanged();
                        binding.tvBadgeCount.setText(String.valueOf(receivedList.size()));
                    });
                } else {
                    itemBinding.btnAction.setText("Invite");
                    itemBinding.btnAction.setBackgroundResource(R.drawable.bg_invite_btn);
                    itemBinding.btnAction.setOnClickListener(v -> checkAndProcessPayment(user));
                }
            }
        }
    }
}
