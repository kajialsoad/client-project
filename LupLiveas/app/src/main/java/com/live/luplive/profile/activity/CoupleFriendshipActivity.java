package com.live.luplive.profile.activity;

import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.TextUtils;
import android.view.View;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AlertDialog;
import androidx.databinding.DataBindingUtil;
import androidx.recyclerview.widget.LinearLayoutManager;

import com.google.gson.Gson;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityCoupleFriendshipBinding;
import com.live.luplive.profile.adapter.FriendPrivilegeAdapter;
import com.live.luplive.profile.adapter.FriendSlotAdapter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;

import android.widget.TextView;
import com.live.luplive.profile.modelclass.RelationLevelRoot;
import com.live.luplive.profile.modelclass.RelationshipRoot;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.utils.RelationMediaRenderer;
import com.live.luplive.utils.Urls;
import com.opensource.svgaplayer.SVGAImageView;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class CoupleFriendshipActivity extends BaseActivity {

    private static final boolean SHOW_RELATION_MEDIA = false;
    private static final String RELATION_CACHE_PREF = "RelationLevelCache";
    private static final String KEY_CP_LEVELS_CACHE = "cp_levels_cache";
    private static final String KEY_FRIEND_LEVELS_CACHE = "friend_levels_cache";
    private static final String KEY_FRIEND_SLOT_STORAGE_SIZE = "friend_slot_storage_size";
    private static final String RELATIONSHIP_PREFS = "RelationshipPrefs";
    private static final String KEY_CP_PURCHASED = "cp_purchased";
    private static final String KEY_FRIEND_PURCHASED = "friend_purchased";
    private static final String KEY_CP_PARTNER_ID = "cp_partner_id";
    private static final Gson GSON = new Gson();

    private ActivityCoupleFriendshipBinding binding;

    private View[] cpGemButtons;
    private SVGAImageView[] cpGemImages;
    private TextView[] cpGemNames;

    private View[] friendGemButtons;
    private SVGAImageView[] friendGemImages;
    private TextView[] friendGemNames;
    private FriendPrivilegeAdapter cpPrivilegeAdapter;
    private FriendPrivilegeAdapter friendPrivilegeAdapter;
    private FriendSlotAdapter friendSlotAdapter;

    private List<RelationLevelRoot.RelationLevelItem> cpLevels = new ArrayList<>();
    private List<RelationLevelRoot.RelationLevelItem> friendLevels = new ArrayList<>();

    private int selectedCpIndex = -1;
    private int selectedFriendIndex = -1;
    private String selectedCpLevelId = null;
    private String selectedFriendLevelId = null;
    private String selectedFriendBindingId = null;
    private String cpLevelsSignature = "";
    private String friendLevelsSignature = "";
    private String renderedCpLevelSignature = "";
    private String renderedFriendLevelSignature = "";
    private RelationshipRoot currentRelationshipSummary;
    private Call<RelationshipRoot> relationshipSummaryCall;
    private Call<RelationshipRoot> relationshipUnbindCall;
    private final Handler relationRefreshHandler = new Handler(Looper.getMainLooper());
    private final Runnable relationRefreshRunnable = new Runnable() {
        @Override
        public void run() {
            fetchRelationLevels(true);
            fetchRelationshipSummary(true);
            relationRefreshHandler.postDelayed(this, 5000);
        }
    };

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_couple_friendship);
        getWindow().setStatusBarColor(Color.parseColor("#7A0A45"));

        if (!SHOW_RELATION_MEDIA) {
            binding.layoutCpCoupleBoxContainer.setVisibility(View.GONE);
            RelationMediaRenderer.clear(binding.ivCpCoupleBoxPreview);
            binding.ivCpCoupleBoxPreview.setVisibility(View.GONE);
            binding.tvCpCoupleBoxFallback.setVisibility(View.GONE);
            RelationMediaRenderer.clear(binding.ivFriendIconPreview);
            binding.ivFriendIconPreview.setVisibility(View.GONE);
        }

        initGemViews();
        initListeners();
        migrateLegacyPurchaseFlags();
        loadCachedRelationLevels();
        switchTab(true);
        fetchRelationLevels(false);
        fetchRelationshipSummary(false);
    }

    @Override
    protected void onResume() {
        super.onResume();
        updateUi();
        fetchRelationLevels(true);
        fetchRelationshipSummary(true);
        relationRefreshHandler.removeCallbacks(relationRefreshRunnable);
        relationRefreshHandler.postDelayed(relationRefreshRunnable, 5000);
    }

    @Override
    protected void onPause() {
        super.onPause();
        relationRefreshHandler.removeCallbacks(relationRefreshRunnable);
    }

    @Override
    protected void onDestroy() {
        if (relationshipSummaryCall != null) {
            relationshipSummaryCall.cancel();
        }
        if (relationshipUnbindCall != null) {
            relationshipUnbindCall.cancel();
        }
        super.onDestroy();
    }

    private void initListeners() {
        binding.btnBack.setOnClickListener(v -> finish());
        binding.btnRules.setOnClickListener(v -> showRulesDialog());
        binding.tabCp.setOnClickListener(v -> switchTab(true));
        binding.tabFriend.setOnClickListener(v -> switchTab(false));
    }

    private void showRulesDialog() {
        new AlertDialog.Builder(this)
                .setTitle("Relationship Rules")
                .setMessage("1. How to Become CP: Tap 'Invite' on your partner's profile and confirm.\n\n"
                        + "2. Scaling Levels: Send gifts to increase intimacy. CP levels grow together.\n\n"
                        + "3. Unbinding: You can cancel the relationship from settings. Associated rewards will be removed.\n\n"
                        + "4. Unlockable Perks: Higher levels give access to cinematic entry effects, custom frames, and medals.")
                .setPositiveButton("Close", null)
                .show();
    }

    private void fetchRelationshipSummary(boolean silent) {
        if (sessionManager == null || sessionManager.getUser() == null || TextUtils.isEmpty(sessionManager.getUser().getId())) {
            return;
        }

        if (relationshipSummaryCall != null) {
            relationshipSummaryCall.cancel();
        }

        relationshipSummaryCall = RetrofitBuilder.create().getRelationshipSummary(sessionManager.getUser().getId());
        relationshipSummaryCall.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<RelationshipRoot> call, Response<RelationshipRoot> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    currentRelationshipSummary = response.body();
                    syncCpSelectionToProgress();
                    syncFriendSelectionToProgress();
                    syncRelationshipSummaryToPrefs(response.body());
                    updateUi();
                    if (!cpLevels.isEmpty()) {
                        bindCpGemsAndSelection();
                    }
                    if (!friendLevels.isEmpty()) {
                        bindFriendGemsAndSelection();
                    }
                } else if (!silent) {
                    Toast.makeText(CoupleFriendshipActivity.this, "Failed to load relationship data", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<RelationshipRoot> call, Throwable t) {
                if (!call.isCanceled() && !silent) {
                    Toast.makeText(CoupleFriendshipActivity.this, "Failed to load relationship data", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    private void syncRelationshipSummaryToPrefs(RelationshipRoot summary) {
        SharedPreferences.Editor editor = getSharedPreferences(RELATIONSHIP_PREFS, MODE_PRIVATE).edit();

        editor.remove("cp_active");
        editor.remove("cp_partner_name");
        editor.remove("cp_partner_image");
        editor.remove("cp_partner_frame");
        editor.remove(KEY_CP_PARTNER_ID);

        RelationshipRoot.BindingItem cpBinding = summary != null ? summary.getCpBinding() : null;
        if (cpBinding != null && cpBinding.getPartnerUser() != null) {
            editor.putBoolean("cp_active", true);
            editor.putString("cp_partner_name", valueOrEmpty(cpBinding.getPartnerUser().getName()));
            editor.putString("cp_partner_image", valueOrEmpty(cpBinding.getPartnerUser().getImage()));
            editor.putString("cp_partner_frame", valueOrEmpty(cpBinding.getPartnerUser().getAvatarFrameImage()));
            editor.putString(KEY_CP_PARTNER_ID, valueOrEmpty(cpBinding.getPartnerUser().getId()));
        }

        List<RelationshipRoot.BindingItem> friendBindings = summary != null ? summary.getFriendBindings() : new ArrayList<>();
        int previousStorageSize = getSharedPreferences(RELATIONSHIP_PREFS, MODE_PRIVATE).getInt(KEY_FRIEND_SLOT_STORAGE_SIZE, 0);
        int slotsToClear = Math.max(previousStorageSize, Math.max(friendBindings.size(), 10));
        for (int i = 1; i <= slotsToClear; i++) {
            editor.remove("friend_active_" + i);
            editor.remove("friend_partner_id_" + i);
            editor.remove("friend_partner_name_" + i);
            editor.remove("friend_partner_image_" + i);
            editor.remove("friend_partner_frame_" + i);
        }

        int slot = 1;
        for (RelationshipRoot.BindingItem bindingItem : friendBindings) {
            if (bindingItem == null || bindingItem.getPartnerUser() == null) {
                continue;
            }

            editor.putBoolean("friend_active_" + slot, true);
            editor.putString("friend_partner_id_" + slot, valueOrEmpty(bindingItem.getPartnerUser().getId()));
            editor.putString("friend_partner_name_" + slot, valueOrEmpty(bindingItem.getPartnerUser().getName()));
            editor.putString("friend_partner_image_" + slot, valueOrEmpty(bindingItem.getPartnerUser().getImage()));
            editor.putString("friend_partner_frame_" + slot, valueOrEmpty(bindingItem.getPartnerUser().getAvatarFrameImage()));
            slot++;
        }

        editor.putInt(KEY_FRIEND_SLOT_STORAGE_SIZE, Math.max(getAllowedFriendSlots(), slot - 1));
        editor.apply();
    }

    private void syncCpSelectionToProgress() {
        RelationshipRoot.CpProgress cpProgress = currentRelationshipSummary != null ? currentRelationshipSummary.getCpProgress() : null;
        if (cpProgress != null && !TextUtils.isEmpty(cpProgress.getUnlockedLevelId())) {
            selectedCpLevelId = cpProgress.getUnlockedLevelId();
        }
    }

    private void syncFriendSelectionToProgress() {
        RelationshipRoot.BindingItem selectedBinding = getSelectedFriendBinding();
        if (selectedBinding == null) {
            selectedFriendBindingId = null;
            return;
        }

        selectedFriendBindingId = valueOrEmpty(selectedBinding.getId());
        RelationshipRoot.FriendProgress friendProgress = selectedBinding.getFriendProgress();
        if (friendProgress != null) {
            if (!TextUtils.isEmpty(friendProgress.getUnlockedLevelId())) {
                selectedFriendLevelId = friendProgress.getUnlockedLevelId();
            } else if (!TextUtils.isEmpty(friendProgress.getCurrentLevelId())) {
                selectedFriendLevelId = friendProgress.getCurrentLevelId();
            }
        }
    }

    private RelationshipRoot.BindingItem getSelectedFriendBinding() {
        List<RelationshipRoot.BindingItem> bindings = currentRelationshipSummary != null ? currentRelationshipSummary.getFriendBindings() : new ArrayList<>();
        if (bindings.isEmpty()) {
            return null;
        }

        if (!TextUtils.isEmpty(selectedFriendBindingId)) {
            for (RelationshipRoot.BindingItem item : bindings) {
                if (item != null && TextUtils.equals(selectedFriendBindingId, item.getId())) {
                    return item;
                }
            }
        }

        for (RelationshipRoot.BindingItem item : bindings) {
            if (item != null) {
                return item;
            }
        }
        return null;
    }

    private void updateUi() {
        String userName = getString(R.string.dummy_name);
        String userImage = null;
        String avatarFrame = null;

        if (sessionManager != null && sessionManager.getUser() != null) {
            if (!TextUtils.isEmpty(sessionManager.getUser().getName())) {
                userName = sessionManager.getUser().getName();
            }
            userImage = sessionManager.getUser().getImage();
            avatarFrame = sessionManager.getUser().getAvatarFrameImage();
        }

        // Set User Profile Images (Left side)
        binding.avatarCpLeft.setUserImage(userImage, avatarFrame);
        binding.avatarCpLeftBottom.setUserImage(userImage, avatarFrame);
        
        // Hide Friend Top Avatars completely
        binding.avatarFriendLeft.setVisibility(View.GONE);
        binding.avatarFriendRight.setVisibility(View.GONE);
        binding.btnInviteFriendRight.setVisibility(View.GONE);

        // Load relationship states from SharedPreferences
        SharedPreferences sp = getSharedPreferences("RelationshipPrefs", MODE_PRIVATE);
        boolean cpActive = sp.getBoolean("cp_active", false);

        // --- CP STATE MANAGER ---
        if (cpActive) {
            String cpPartnerName = sp.getString("cp_partner_name", "Partner");
            String cpPartnerImage = sp.getString("cp_partner_image", "");
            String cpPartnerFrame = sp.getString("cp_partner_frame", "");
            RelationshipRoot.CpProgress cpProgress = currentRelationshipSummary != null ? currentRelationshipSummary.getCpProgress() : null;

            binding.avatarCpRight.setUserImage(cpPartnerImage, cpPartnerFrame);
            binding.avatarCpRightBottom.setUserImage(cpPartnerImage, cpPartnerFrame);

            binding.btnInviteCpRight.setVisibility(View.GONE);
            binding.avatarCpRight.setVisibility(View.VISIBLE);
            binding.btnInviteCpRightBottom.setVisibility(View.GONE);
            binding.avatarCpRightBottom.setVisibility(View.VISIBLE);

            binding.tvCpHeroName.setText(userName + " & " + cpPartnerName);
            binding.tvCpStatus.setText("Intimacy: " + (cpProgress != null ? cpProgress.getTotalDiamond() : 0));

            binding.btnInviteCp.setText("Unbind");
            binding.btnInviteCp.setOnClickListener(v -> unbindRelationship(true));
        } else {
            binding.btnInviteCpRight.setVisibility(View.VISIBLE);
            binding.avatarCpRight.setVisibility(View.GONE);
            binding.btnInviteCpRightBottom.setVisibility(View.VISIBLE);
            binding.avatarCpRightBottom.setVisibility(View.GONE);

            binding.tvCpHeroName.setText(userName);
            binding.tvCpStatus.setText("You don't have CP yet");

            binding.btnInviteCp.setText(R.string.invite);
            binding.btnInviteCp.setOnClickListener(v -> openInviteFlow("cp"));
            binding.btnInviteCpRight.setOnClickListener(v -> openInviteFlow("cp"));
        }

        // --- FRIEND STATE MANAGER ---
        updateFriendSlots();
    }

    private void compactFriendSlots() {
        SharedPreferences sp = getSharedPreferences(RELATIONSHIP_PREFS, MODE_PRIVATE);
        int maxFriendSlots = getAllowedFriendSlots();
        int previousStorageSize = sp.getInt(KEY_FRIEND_SLOT_STORAGE_SIZE, 0);
        List<String> ids = new ArrayList<>();
        List<String> names = new ArrayList<>();
        List<String> images = new ArrayList<>();
        List<String> frames = new ArrayList<>();

        for (int i = 1; i <= Math.max(maxFriendSlots, previousStorageSize); i++) {
            if (sp.getBoolean("friend_active_" + i, false)) {
                ids.add(sp.getString("friend_partner_id_" + i, ""));
                names.add(sp.getString("friend_partner_name_" + i, ""));
                images.add(sp.getString("friend_partner_image_" + i, ""));
                frames.add(sp.getString("friend_partner_frame_" + i, ""));
            }
        }

        SharedPreferences.Editor editor = sp.edit();
        for (int i = 1; i <= Math.max(maxFriendSlots, previousStorageSize); i++) {
            editor.remove("friend_active_" + i);
            editor.remove("friend_partner_id_" + i);
            editor.remove("friend_partner_name_" + i);
            editor.remove("friend_partner_image_" + i);
            editor.remove("friend_partner_frame_" + i);
            editor.remove("friend_purchased_" + i);
        }

        int allowedSavedSlots = Math.min(names.size(), Math.max(maxFriendSlots, 0));
        for (int i = 0; i < allowedSavedSlots; i++) {
            int slot = i + 1;
            editor.putBoolean("friend_active_" + slot, true);
            editor.putString("friend_partner_id_" + slot, ids.get(i));
            editor.putString("friend_partner_name_" + slot, names.get(i));
            editor.putString("friend_partner_image_" + slot, images.get(i));
            editor.putString("friend_partner_frame_" + slot, frames.get(i));
        }
        editor.putInt(KEY_FRIEND_SLOT_STORAGE_SIZE, Math.max(maxFriendSlots, 0));
        editor.apply();
    }

    private void updateFriendSlots() {
        compactFriendSlots();

        SharedPreferences sp = getSharedPreferences(RELATIONSHIP_PREFS, MODE_PRIVATE);
        int maxFriendSlots = getAllowedFriendSlots();
        int activeFriendsCount = 0;
        List<FriendSlotAdapter.FriendSlotItem> slotItems = new ArrayList<>();
        List<RelationshipRoot.BindingItem> summaryBindings = currentRelationshipSummary != null ? currentRelationshipSummary.getFriendBindings() : new ArrayList<>();
        String userName = getString(R.string.dummy_name);
        String userImage = null;
        String avatarFrame = null;

        if (sessionManager != null && sessionManager.getUser() != null) {
            if (!TextUtils.isEmpty(sessionManager.getUser().getName())) {
                userName = sessionManager.getUser().getName();
            }
            userImage = sessionManager.getUser().getImage();
            avatarFrame = sessionManager.getUser().getAvatarFrameImage();
        }

        if (!summaryBindings.isEmpty()) {
            activeFriendsCount = summaryBindings.size();
            for (RelationshipRoot.BindingItem bindingItem : summaryBindings) {
                if (bindingItem == null || bindingItem.getPartnerUser() == null) {
                    continue;
                }
                RelationshipRoot.FriendProgress progress = bindingItem.getFriendProgress();
                slotItems.add(new FriendSlotAdapter.FriendSlotItem(
                        bindingItem.getSlotIndex(),
                        userName,
                        userImage,
                        avatarFrame,
                        valueOrEmpty(bindingItem.getPartnerUser().getName()),
                        valueOrEmpty(bindingItem.getPartnerUser().getImage()),
                        valueOrEmpty(bindingItem.getPartnerUser().getAvatarFrameImage()),
                        buildFriendSlotMeta(bindingItem),
                        valueOrEmpty(bindingItem.getPartnerUser().getId()),
                        valueOrEmpty(bindingItem.getId()),
                        resolveFriendSelectedLevelId(progress),
                        TextUtils.equals(selectedFriendBindingId, valueOrEmpty(bindingItem.getId()))
                ));
            }
        } else {
            for (int i = 1; i <= maxFriendSlots; i++) {
                if (sp.getBoolean("friend_active_" + i, false)) {
                    activeFriendsCount++;
                }
            }

            for (int i = 1; i <= activeFriendsCount; i++) {
                if (sp.getBoolean("friend_active_" + i, false)) {
                    slotItems.add(new FriendSlotAdapter.FriendSlotItem(
                            i,
                            userName,
                            userImage,
                            avatarFrame,
                            sp.getString("friend_partner_name_" + i, "Friend"),
                            sp.getString("friend_partner_image_" + i, ""),
                            sp.getString("friend_partner_frame_" + i, ""),
                            "",
                            sp.getString("friend_partner_id_" + i, ""),
                            "",
                            "",
                            false
                    ));
                }
            }
        }

        friendSlotAdapter.submitList(slotItems);
        binding.tvFriendAddHeader.setText("Friend " + activeFriendsCount + "/" + maxFriendSlots);
        binding.tvFriendAddedHeader.setText("Friend " + activeFriendsCount + "/" + maxFriendSlots);
        boolean canAddMoreFriends = activeFriendsCount < maxFriendSlots;
        binding.layoutFriendAddSection.setVisibility(canAddMoreFriends ? View.VISIBLE : View.GONE);
        if (canAddMoreFriends) {
            final int nextSlotIndex = activeFriendsCount + 1;
            binding.btnFriendAddInvite.setOnClickListener(v -> openInviteFlow("friend", nextSlotIndex));
            binding.tvFriendAddInviteLabel.setOnClickListener(v -> openInviteFlow("friend", nextSlotIndex));
        } else {
            binding.btnFriendAddInvite.setOnClickListener(null);
            binding.tvFriendAddInviteLabel.setOnClickListener(null);
        }
        boolean hasFriendRows = !slotItems.isEmpty();
        binding.layoutFriendAddedSection.setVisibility(hasFriendRows ? View.VISIBLE : View.GONE);
        binding.rvFriendSlots.setVisibility(hasFriendRows ? View.VISIBLE : View.GONE);
        binding.tvFriendGoldTitle.setText("Friend " + activeFriendsCount + "/" + maxFriendSlots);
    }

    private int getAllowedFriendSlots() {
        if (friendLevels == null || friendLevels.isEmpty()) {
            return 0;
        }

        RelationLevelRoot.RelationLevelItem currentLevel;
        if (selectedFriendIndex >= 0 && selectedFriendIndex < friendLevels.size()) {
            currentLevel = friendLevels.get(selectedFriendIndex);
        } else {
            currentLevel = friendLevels.get(0);
        }

        int configuredSlots = currentLevel.getFriendSlots();
        if (configuredSlots > 0) {
            return configuredSlots;
        }
        return friendLevels.size();
    }

    private void showFriendUnbindDialog(String partnerUserId, String name) {
        new AlertDialog.Builder(this)
                .setTitle("Unbind Friend")
                .setMessage("Are you sure you want to unbind " + name + "?")
                .setPositiveButton("Yes", (dialog, which) -> performRelationshipUnbind("friend", partnerUserId))
                .setNegativeButton("No", null)
                .show();
    }

    private void switchTab(boolean isCp) {
        if (isCp) {
            getWindow().setStatusBarColor(Color.parseColor("#7A0A45"));
            binding.rootLayout.setBackgroundResource(R.drawable.bg_cp_page_gradient);
            binding.tabContainer.setBackgroundResource(R.drawable.bg_tab_container_cp);
            binding.tabCp.setBackgroundResource(R.drawable.bg_cp_active_tab);
            binding.tabFriend.setBackgroundResource(R.drawable.bg_tab_inactive);
            binding.tvTabCpText.setTextColor(Color.parseColor("#B01267"));
            binding.tvTabFriendText.setTextColor(Color.parseColor("#E6FFFFFF"));
            binding.layoutCpCard.setVisibility(View.VISIBLE);
            binding.layoutFriendCard.setVisibility(View.GONE);
        } else {
            getWindow().setStatusBarColor(Color.parseColor("#D86000"));
            binding.rootLayout.setBackgroundResource(R.drawable.bg_friend_page_gradient);
            binding.tabContainer.setBackgroundResource(R.drawable.bg_tab_container_friend);
            binding.tabFriend.setBackgroundResource(R.drawable.bg_friend_active_tab);
            binding.tabCp.setBackgroundResource(R.drawable.bg_tab_inactive);
            binding.tvTabFriendText.setTextColor(Color.parseColor("#E65100"));
            binding.tvTabCpText.setTextColor(Color.parseColor("#E6FFFFFF"));
            binding.layoutCpCard.setVisibility(View.GONE);
            binding.layoutFriendCard.setVisibility(View.VISIBLE);
        }
        updateUi();
    }

    private void openInviteFlow(String type) {
        openInviteFlow(type, 1);
    }

    private void openInviteFlow(String type, int slotIndex) {
        if (sessionManager == null || sessionManager.getUser() == null) {
            Toast.makeText(this, R.string.user_data_is_not_available, Toast.LENGTH_SHORT).show();
            return;
        }
        Intent intent = new Intent(this, CpInvitationActivity.class);
        intent.putExtra("relation_type", type);
        intent.putExtra("slot_index", slotIndex);
        startActivity(intent);
    }

    private void unbindRelationship(boolean isCp) {
        new AlertDialog.Builder(this)
                .setTitle(isCp ? "Unbind CP" : "Unbind Friend")
                .setMessage("Are you sure you want to unbind this relationship?")
                .setPositiveButton("Yes", (dialog, which) -> {
                    SharedPreferences sp = getSharedPreferences(RELATIONSHIP_PREFS, MODE_PRIVATE);
                    performRelationshipUnbind(isCp ? "cp" : "friend", isCp ? sp.getString(KEY_CP_PARTNER_ID, "") : "");
                })
                .setNegativeButton("No", null)
                .show();
    }

    private void performRelationshipUnbind(String type, String partnerUserId) {
        if (sessionManager == null || sessionManager.getUser() == null || TextUtils.isEmpty(sessionManager.getUser().getId())) {
            Toast.makeText(this, R.string.user_data_is_not_available, Toast.LENGTH_SHORT).show();
            return;
        }

        if (relationshipUnbindCall != null) {
            relationshipUnbindCall.cancel();
        }

        if (customDialogClass != null) {
            customDialogClass.show();
        }

        relationshipUnbindCall = RetrofitBuilder.create().unbindRelationship(sessionManager.getUser().getId(), type, partnerUserId);
        relationshipUnbindCall.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<RelationshipRoot> call, Response<RelationshipRoot> response) {
                if (customDialogClass != null && customDialogClass.isShowing()) {
                    customDialogClass.dismiss();
                }

                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    currentRelationshipSummary = response.body();
                    syncCpSelectionToProgress();
                    syncFriendSelectionToProgress();
                    syncRelationshipSummaryToPrefs(response.body());
                    if (!cpLevels.isEmpty()) {
                        bindCpGemsAndSelection();
                    }
                    if (!friendLevels.isEmpty()) {
                        bindFriendGemsAndSelection();
                    }
                    updateUi();
                    Toast.makeText(CoupleFriendshipActivity.this, response.body().getMessage(), Toast.LENGTH_SHORT).show();
                } else {
                    String message = response.body() != null && !TextUtils.isEmpty(response.body().getMessage())
                            ? response.body().getMessage()
                            : "Failed to unbind relationship";
                    Toast.makeText(CoupleFriendshipActivity.this, message, Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<RelationshipRoot> call, Throwable t) {
                if (customDialogClass != null && customDialogClass.isShowing()) {
                    customDialogClass.dismiss();
                }

                if (!call.isCanceled()) {
                    Toast.makeText(CoupleFriendshipActivity.this, "Failed to unbind relationship", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    private void initGemViews() {
        cpGemButtons = new View[] {
                binding.btnCpGem1, binding.btnCpGem2, binding.btnCpGem3,
                binding.btnCpGem4, binding.btnCpGem5, binding.btnCpGem6
        };
        cpGemImages = new SVGAImageView[] {
                binding.ivCpGem1, binding.ivCpGem2, binding.ivCpGem3,
                binding.ivCpGem4, binding.ivCpGem5, binding.ivCpGem6
        };
        cpGemNames = new TextView[] {
                binding.tvCpGemName1, binding.tvCpGemName2, binding.tvCpGemName3,
                binding.tvCpGemName4, binding.tvCpGemName5, binding.tvCpGemName6
        };

        friendGemButtons = new View[] {
                binding.btnFriendGem1, binding.btnFriendGem2, binding.btnFriendGem3,
                binding.btnFriendGem4, binding.btnFriendGem5, binding.btnFriendGem6
        };
        friendGemImages = new SVGAImageView[] {
                binding.ivFriendGem1, binding.ivFriendGem2, binding.ivFriendGem3,
                binding.ivFriendGem4, binding.ivFriendGem5, binding.ivFriendGem6
        };
        friendGemNames = new TextView[] {
                binding.tvFriendGemName1, binding.tvFriendGemName2, binding.tvFriendGemName3,
                binding.tvFriendGemName4, binding.tvFriendGemName5, binding.tvFriendGemName6
        };

        cpPrivilegeAdapter = new FriendPrivilegeAdapter(this);
        binding.rvCpPrivileges.setLayoutManager(new LinearLayoutManager(this));
        binding.rvCpPrivileges.setAdapter(cpPrivilegeAdapter);

        friendPrivilegeAdapter = new FriendPrivilegeAdapter(this);
        binding.rvFriendPrivileges.setLayoutManager(new LinearLayoutManager(this));
        binding.rvFriendPrivileges.setAdapter(friendPrivilegeAdapter);

        binding.rvFriendSlots.setLayoutManager(new LinearLayoutManager(this));
        friendSlotAdapter = new FriendSlotAdapter(new FriendSlotAdapter.Listener() {
            @Override
            public void onFriendSelected(FriendSlotAdapter.FriendSlotItem item) {
                if (item == null || TextUtils.isEmpty(item.bindingId)) {
                    return;
                }
                selectFriendBinding(item.bindingId, item.selectedLevelId);
            }

            @Override
            public void onFriendUnbind(FriendSlotAdapter.FriendSlotItem item) {
                if (item == null || TextUtils.isEmpty(item.partnerUserId)) {
                    return;
                }
                showFriendUnbindDialog(item.partnerUserId, item.name);
            }
        });
        binding.rvFriendSlots.setAdapter(friendSlotAdapter);
    }

    private void migrateLegacyPurchaseFlags() {
        SharedPreferences sp = getSharedPreferences(RELATIONSHIP_PREFS, MODE_PRIVATE);
        if (sp.getBoolean(KEY_FRIEND_PURCHASED, false)) {
            return;
        }

        int previousStorageSize = sp.getInt(KEY_FRIEND_SLOT_STORAGE_SIZE, 0);
        int friendSlotsToCheck = Math.max(Math.max(previousStorageSize, getAllowedFriendSlots()), 10);
        for (int i = 1; i <= friendSlotsToCheck; i++) {
            if (sp.getBoolean("friend_purchased_" + i, false)) {
                sp.edit().putBoolean(KEY_FRIEND_PURCHASED, true).apply();
                return;
            }
        }
    }

    private void fetchRelationLevels(boolean silent) {
        // Fetch Couple Levels
        RetrofitBuilder.create().getRelationLevels("couple").enqueue(new Callback<RelationLevelRoot>() {
            @Override
            public void onResponse(Call<RelationLevelRoot> call, Response<RelationLevelRoot> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    List<RelationLevelRoot.RelationLevelItem> newLevels = response.body().getData();
                    if (newLevels == null) {
                        newLevels = new ArrayList<>();
                    }
                    cacheRelationLevels(KEY_CP_LEVELS_CACHE, newLevels);
                    applyCpLevels(newLevels);
                } else {
                    if (!silent) {
                        Toast.makeText(CoupleFriendshipActivity.this, "Failed to load couple levels", Toast.LENGTH_SHORT).show();
                    }
                }
            }

            @Override
            public void onFailure(Call<RelationLevelRoot> call, Throwable t) {
                if (!silent) {
                    Toast.makeText(CoupleFriendshipActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
                }
            }
        });

        // Fetch Friend Levels
        RetrofitBuilder.create().getRelationLevels("friend").enqueue(new Callback<RelationLevelRoot>() {
            @Override
            public void onResponse(Call<RelationLevelRoot> call, Response<RelationLevelRoot> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    List<RelationLevelRoot.RelationLevelItem> newLevels = response.body().getData();
                    if (newLevels == null) {
                        newLevels = new ArrayList<>();
                    }
                    cacheRelationLevels(KEY_FRIEND_LEVELS_CACHE, newLevels);
                    applyFriendLevels(newLevels);
                } else {
                    if (!silent) {
                        Toast.makeText(CoupleFriendshipActivity.this, "Failed to load friend levels", Toast.LENGTH_SHORT).show();
                    }
                }
            }

            @Override
            public void onFailure(Call<RelationLevelRoot> call, Throwable t) {
                if (!silent) {
                    Toast.makeText(CoupleFriendshipActivity.this, "Network error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    private void loadCachedRelationLevels() {
        applyCpLevels(readCachedRelationLevels(KEY_CP_LEVELS_CACHE));
        applyFriendLevels(readCachedRelationLevels(KEY_FRIEND_LEVELS_CACHE));
    }

    private void cacheRelationLevels(String key, List<RelationLevelRoot.RelationLevelItem> levels) {
        getSharedPreferences(RELATION_CACHE_PREF, MODE_PRIVATE)
                .edit()
                .putString(key, GSON.toJson(levels))
                .apply();
    }

    private List<RelationLevelRoot.RelationLevelItem> readCachedRelationLevels(String key) {
        String cachedJson = getSharedPreferences(RELATION_CACHE_PREF, MODE_PRIVATE).getString(key, "");
        if (TextUtils.isEmpty(cachedJson)) {
            return new ArrayList<>();
        }

        try {
            RelationLevelRoot.RelationLevelItem[] items = GSON.fromJson(cachedJson, RelationLevelRoot.RelationLevelItem[].class);
            List<RelationLevelRoot.RelationLevelItem> levels = new ArrayList<>();
            if (items != null) {
                for (RelationLevelRoot.RelationLevelItem item : items) {
                    levels.add(item);
                }
            }
            return levels;
        } catch (Exception ignored) {
            return new ArrayList<>();
        }
    }

    private void applyCpLevels(List<RelationLevelRoot.RelationLevelItem> newLevels) {
        String newSignature = buildLevelsSignature(newLevels);
        if (TextUtils.equals(cpLevelsSignature, newSignature)) {
            return;
        }

        cpLevelsSignature = newSignature;
        cpLevels = newLevels;
        syncCpSelectionToProgress();
        bindCpGemsAndSelection();
    }

    private void applyFriendLevels(List<RelationLevelRoot.RelationLevelItem> newLevels) {
        String newSignature = buildLevelsSignature(newLevels);
        if (TextUtils.equals(friendLevelsSignature, newSignature)) {
            return;
        }

        friendLevelsSignature = newSignature;
        friendLevels = newLevels;
        syncFriendSelectionToProgress();
        bindFriendGemsAndSelection();
        updateFriendSlots();
    }

    private void bindCpGems() {
        for (int i = 0; i < cpGemButtons.length; i++) {
            if (i < cpLevels.size()) {
                RelationLevelRoot.RelationLevelItem item = cpLevels.get(i);
                cpGemButtons[i].setVisibility(View.VISIBLE);
                cpGemNames[i].setText(item.getName());
                
                RelationMediaRenderer.render(this, cpGemImages[i], item.getImage(), R.drawable.bg_media_transparent);

                final int index = i;
                cpGemButtons[i].setOnClickListener(v -> selectCpLevel(index));
            } else {
                cpGemButtons[i].setVisibility(View.GONE);
            }
        }
    }

    private void bindFriendGems() {
        for (int i = 0; i < friendGemButtons.length; i++) {
            if (i < friendLevels.size()) {
                RelationLevelRoot.RelationLevelItem item = friendLevels.get(i);
                friendGemButtons[i].setVisibility(View.VISIBLE);
                friendGemNames[i].setText(item.getName());
                
                RelationMediaRenderer.render(this, friendGemImages[i], item.getImage(), R.drawable.bg_media_transparent);

                final int index = i;
                friendGemButtons[i].setOnClickListener(v -> selectFriendLevel(index));
            } else {
                friendGemButtons[i].setVisibility(View.GONE);
            }
        }

    }

    private void bindCpGemsAndSelection() {
        bindCpGems();

        if (cpLevels.isEmpty()) {
            selectedCpIndex = -1;
            selectedCpLevelId = null;
            renderedCpLevelSignature = "";
            cpPrivilegeAdapter.submitList(new ArrayList<>());
            binding.layoutCpGiftsContainer.setVisibility(View.GONE);
            binding.rvCpPrivileges.setVisibility(View.GONE);
            binding.layoutCpProgressSection.setVisibility(View.GONE);
            RelationMediaRenderer.clear(binding.ivCpLevelBadge);
            RelationMediaRenderer.clear(binding.ivCpCoupleBoxPreview);
            binding.ivCpCoupleBoxPreview.setVisibility(View.GONE);
            binding.tvCpCoupleBoxFallback.setVisibility(View.VISIBLE);
            return;
        }

        selectedCpIndex = resolveSelectedIndex(cpLevels, selectedCpLevelId, selectedCpIndex);
        selectCpLevel(selectedCpIndex);
    }

    private void bindFriendGemsAndSelection() {
        bindFriendGems();

        if (friendLevels.isEmpty()) {
            selectedFriendIndex = -1;
            selectedFriendLevelId = null;
            renderedFriendLevelSignature = "";
            friendPrivilegeAdapter.submitList(new ArrayList<>());
            binding.rvFriendPrivileges.setVisibility(View.GONE);
            RelationMediaRenderer.clear(binding.ivFriendIconPreview);
            binding.ivFriendIconPreview.setVisibility(View.GONE);
            updateFriendSlots();
            return;
        }

        selectedFriendIndex = resolveSelectedIndex(friendLevels, selectedFriendLevelId, selectedFriendIndex);
        selectFriendLevel(selectedFriendIndex);
    }

    private void selectCpLevel(int index) {
        if (index < 0 || index >= cpLevels.size()) return;
        selectedCpIndex = index;
        selectedCpLevelId = cpLevels.get(index).getId();
        
        // Apply selection micro-animations and style updates
        for (int i = 0; i < cpGemButtons.length; i++) {
            if (i == index) {
                // Highlighted active state
                cpGemImages[i].animate().scaleX(1.15f).scaleY(1.15f).alpha(1.0f).setDuration(200).start();
                cpGemNames[i].setTextColor(Color.parseColor("#FFF5B0"));
                cpGemNames[i].setTypeface(null, android.graphics.Typeface.BOLD);
            } else {
                // Normal inactive state
                cpGemImages[i].animate().scaleX(1.0f).scaleY(1.0f).alpha(0.6f).setDuration(200).start();
                cpGemNames[i].setTextColor(Color.parseColor("#E6FFFFFF"));
                cpGemNames[i].setTypeface(null, android.graphics.Typeface.NORMAL);
            }
        }

        // Bind gifts to CP privileges
        RelationLevelRoot.RelationLevelItem selectedLevel = cpLevels.get(index);
        renderCpPerks(selectedLevel);
    }

    private void renderCpPerks(RelationLevelRoot.RelationLevelItem level) {
        RelationshipRoot.CpProgress cpProgress = currentRelationshipSummary != null ? currentRelationshipSummary.getCpProgress() : null;
        String levelSignature = buildLevelSignature(level)
                + "|cp=" + (cpProgress != null ? cpProgress.getTotalDiamond() + ":" + cpProgress.getUnlockedLevelId() + ":" + cpProgress.getProgressCurrent() : "none");
        if (TextUtils.equals(renderedCpLevelSignature, levelSignature)) {
            return;
        }
        renderedCpLevelSignature = levelSignature;

        binding.layoutCpProgressSection.setVisibility(View.VISIBLE);
        if (cpLevels != null && !cpLevels.isEmpty() && selectedCpIndex >= 0) {
            float progressWeight;
            if (cpProgress != null) {
                progressWeight = (float) cpProgress.getProgressPercent();
            } else {
                progressWeight = calculateTargetProgressPercent(selectedCpIndex + 1, level.getTarget());
            }

            android.widget.LinearLayout.LayoutParams params =
                    (android.widget.LinearLayout.LayoutParams) binding.viewCpProgressFill.getLayoutParams();
            params.weight = progressWeight;
            binding.viewCpProgressFill.setLayoutParams(params);

            if (cpProgress != null) {
                String leftLabel = cpProgress.getCompletedLevelIndex() >= 0 && cpProgress.getCompletedLevelIndex() < cpLevels.size()
                        ? cpLevels.get(cpProgress.getCompletedLevelIndex()).getName()
                        : level.getName();
                binding.tvCpProgressLvLeft.setText(leftLabel);
                binding.tvCpProgressLvRight.setText(cpProgress.isMaxLevelReached() ? "Max" : valueOrEmpty(cpProgress.getUnlockedLevelName()));
                int targetValue = cpProgress.isMaxLevelReached() ? Math.max(cpProgress.getCurrentLevelTarget(), cpProgress.getNextLevelTarget()) : cpProgress.getNextLevelTarget();
                binding.tvCpProgressCenter.setText(cpProgress.getProgressCurrent() + "/" + targetValue);
                binding.tvCpSelectedTarget.setText("Target: " + targetValue);
            } else {
                binding.tvCpProgressLvLeft.setText(level.getName());
                if (selectedCpIndex < cpLevels.size() - 1) {
                    binding.tvCpProgressLvRight.setText(cpLevels.get(selectedCpIndex + 1).getName());
                } else {
                    binding.tvCpProgressLvRight.setText("Max");
                }
                binding.tvCpProgressCenter.setText((selectedCpIndex + 1) + "/" + level.getTarget());
                binding.tvCpSelectedTarget.setText("Target: " + level.getTarget());
            }
            binding.tvCpSelectedValidity.setText("Validity: " + level.getValidity() + " Days");
        }

        RelationMediaRenderer.render(this, binding.ivCpLevelBadge, level.getImage(), R.drawable.ic_level1);

        if (!SHOW_RELATION_MEDIA) {
            RelationMediaRenderer.clear(binding.ivCpCoupleBoxPreview);
            binding.ivCpCoupleBoxPreview.setVisibility(View.GONE);
            binding.tvCpCoupleBoxFallback.setVisibility(View.GONE);
        } else if (!TextUtils.isEmpty(level.getCoupleBox())) {
            binding.ivCpCoupleBoxPreview.setVisibility(View.VISIBLE);
            binding.tvCpCoupleBoxFallback.setVisibility(View.GONE);
            RelationMediaRenderer.render(this, binding.ivCpCoupleBoxPreview, level.getCoupleBox(), R.drawable.bg_cp_heart_card);
        } else {
            RelationMediaRenderer.clear(binding.ivCpCoupleBoxPreview);
            binding.ivCpCoupleBoxPreview.setVisibility(View.GONE);
            binding.tvCpCoupleBoxFallback.setVisibility(View.VISIBLE);
        }

        List<FriendPrivilegeAdapter.PrivilegeItem> privilegeItems = buildPrivilegeItems(level);
        cpPrivilegeAdapter.submitList(privilegeItems);
        binding.layoutCpGiftsContainer.setVisibility(View.VISIBLE);
        binding.rvCpPrivileges.setVisibility(privilegeItems.isEmpty() ? View.GONE : View.VISIBLE);
    }

    private void selectFriendLevel(int index) {
        if (index < 0 || index >= friendLevels.size()) return;
        selectedFriendIndex = index;
        selectedFriendLevelId = friendLevels.get(index).getId();

        // Apply selection micro-animations and style updates
        for (int i = 0; i < friendGemButtons.length; i++) {
            if (i == index) {
                // Highlighted active state
                friendGemImages[i].animate().scaleX(1.15f).scaleY(1.15f).alpha(1.0f).setDuration(200).start();
                friendGemNames[i].setTextColor(Color.parseColor("#FFF5B0"));
                friendGemNames[i].setTypeface(null, android.graphics.Typeface.BOLD);
            } else {
                // Normal inactive state
                friendGemImages[i].animate().scaleX(1.0f).scaleY(1.0f).alpha(0.6f).setDuration(200).start();
                friendGemNames[i].setTextColor(Color.parseColor("#E6FFFFFF"));
                friendGemNames[i].setTypeface(null, android.graphics.Typeface.NORMAL);
            }
        }

        // Bind gifts to Friend privileges
        RelationLevelRoot.RelationLevelItem selectedLevel = friendLevels.get(index);
        renderFriendPerks(selectedLevel);
        updateFriendSlots();
    }

    private void selectFriendBinding(String bindingId, String levelId) {
        if (TextUtils.isEmpty(bindingId)) {
            return;
        }

        selectedFriendBindingId = bindingId;
        selectedFriendLevelId = !TextUtils.isEmpty(levelId) ? levelId : selectedFriendLevelId;
        renderedFriendLevelSignature = "";
        bindFriendGemsAndSelection();
        updateFriendSlots();
    }

    private void renderFriendPerks(RelationLevelRoot.RelationLevelItem level) {
        RelationshipRoot.BindingItem selectedBinding = getSelectedFriendBinding();
        RelationshipRoot.FriendProgress friendProgress = selectedBinding != null ? selectedBinding.getFriendProgress() : null;
        String levelSignature = buildLevelSignature(level)
                + "|binding=" + (selectedBinding != null ? valueOrEmpty(selectedBinding.getId()) : "none")
                + "|progress=" + (friendProgress != null
                ? friendProgress.getUnlockedLevelId() + ":" + friendProgress.getProgressCurrent() + ":" + friendProgress.getCurrentLevelTarget()
                : "none");
        if (TextUtils.equals(renderedFriendLevelSignature, levelSignature)) {
            return;
        }
        renderedFriendLevelSignature = levelSignature;

        binding.layoutFriendProgressSection.setVisibility(View.VISIBLE);

        // Update Friendship Card Level progress bar and labels dynamically
        if (friendLevels != null && !friendLevels.isEmpty() && selectedFriendIndex >= 0) {
            float progressWeight = friendProgress != null
                    ? (float) friendProgress.getProgressPercent()
                    : calculateTargetProgressPercent(selectedFriendIndex + 1, level.getTarget());

            android.widget.LinearLayout.LayoutParams params = (android.widget.LinearLayout.LayoutParams) binding.viewFriendProgressFill.getLayoutParams();
            params.weight = progressWeight;
            binding.viewFriendProgressFill.setLayoutParams(params);

            if (friendProgress != null) {
                String currentLevelName = !TextUtils.isEmpty(friendProgress.getCurrentLevelName())
                        ? friendProgress.getCurrentLevelName()
                        : level.getName();
                binding.tvFriendProgressLvLeft.setText(currentLevelName);
                if (friendProgress.isMaxLevelReached()) {
                    binding.tvFriendProgressLvRight.setText("Max");
                } else if (friendProgress.getCurrentLevelIndex() >= 0 && friendProgress.getCurrentLevelIndex() < friendLevels.size() - 1) {
                    binding.tvFriendProgressLvRight.setText(friendLevels.get(friendProgress.getCurrentLevelIndex() + 1).getName());
                } else {
                    binding.tvFriendProgressLvRight.setText("Next");
                }
                binding.tvFriendProgressCenter.setText(friendProgress.getProgressCurrent() + "/" + friendProgress.getCurrentLevelTarget());
                binding.tvFriendSelectedTarget.setText("Target: " + friendProgress.getCurrentLevelTarget() + " | EXP: " + friendProgress.getTotalDiamond());
                binding.tvFriendSelectedValidity.setText("Validity: " + friendProgress.getCurrentLevelValidityDays()
                        + " Days | " + humanizeValidityResetMode(friendProgress.getCurrentLevelValidityResetMode()));
            } else if (selectedFriendIndex < friendLevels.size() - 1) {
                binding.tvFriendProgressLvLeft.setText(level.getName());
                binding.tvFriendProgressLvRight.setText(friendLevels.get(selectedFriendIndex + 1).getName());
                binding.tvFriendProgressCenter.setText((selectedFriendIndex + 1) + "/" + level.getTarget());
                binding.tvFriendSelectedTarget.setText("Target: " + level.getTarget());
                binding.tvFriendSelectedValidity.setText("Validity: " + level.getValidity() + " Days");
            } else {
                binding.tvFriendProgressLvLeft.setText(level.getName());
                binding.tvFriendProgressLvRight.setText("Max");
                binding.tvFriendProgressCenter.setText((selectedFriendIndex + 1) + "/" + level.getTarget());
                binding.tvFriendSelectedTarget.setText("Target: " + level.getTarget());
                binding.tvFriendSelectedValidity.setText("Validity: " + level.getValidity() + " Days");
            }
        }

        if (!SHOW_RELATION_MEDIA) {
            RelationMediaRenderer.clear(binding.ivFriendIconPreview);
            binding.ivFriendIconPreview.setVisibility(View.GONE);
        } else if (!TextUtils.isEmpty(level.getFriendIcon())) {
            binding.ivFriendIconPreview.setVisibility(View.VISIBLE);
            RelationMediaRenderer.render(this, binding.ivFriendIconPreview, level.getFriendIcon(), R.drawable.bg_media_transparent);
        } else {
            RelationMediaRenderer.clear(binding.ivFriendIconPreview);
            binding.ivFriendIconPreview.setVisibility(View.GONE);
        }

        List<FriendPrivilegeAdapter.PrivilegeItem> privilegeItems = buildPrivilegeItems(level);
        friendPrivilegeAdapter.submitList(privilegeItems);
        binding.rvFriendPrivileges.setVisibility(privilegeItems.isEmpty() ? View.GONE : View.VISIBLE);
    }

    private List<FriendPrivilegeAdapter.PrivilegeItem> buildPrivilegeItems(RelationLevelRoot.RelationLevelItem level) {
        List<FriendPrivilegeAdapter.PrivilegeItem> privilegeItems = new ArrayList<>();
        Map<String, List<String>> groupedPrivileges = new LinkedHashMap<>();
        Map<String, LinkedHashSet<String>> groupedValidities = new LinkedHashMap<>();

        if (level != null && level.getGifts() != null) {
            for (RelationLevelRoot.GiftItem gift : level.getGifts()) {
                if (gift == null || TextUtils.isEmpty(gift.getImage()) || TextUtils.isEmpty(gift.getType())) {
                    continue;
                }

                String title = gift.getType().trim();
                if (TextUtils.isEmpty(title)) continue;

                List<String> mediaList = groupedPrivileges.get(title);
                if (mediaList == null) {
                    mediaList = new ArrayList<>();
                    groupedPrivileges.put(title, mediaList);
                }
                mediaList.add(gift.getImage());

                LinkedHashSet<String> validitySet = groupedValidities.get(title);
                if (validitySet == null) {
                    validitySet = new LinkedHashSet<>();
                    groupedValidities.put(title, validitySet);
                }
                String validity = formatGiftValidity(gift.getValidity());
                if (!TextUtils.isEmpty(validity)) {
                    validitySet.add(validity);
                }
            }
        }

        for (Map.Entry<String, List<String>> entry : groupedPrivileges.entrySet()) {
            privilegeItems.add(new FriendPrivilegeAdapter.PrivilegeItem(
                    entry.getKey(),
                    entry.getValue(),
                    buildPrivilegeValidityLabel(groupedValidities.get(entry.getKey()))
            ));
        }

        return privilegeItems;
    }

    private int resolveSelectedIndex(List<RelationLevelRoot.RelationLevelItem> levels, String selectedId, int fallbackIndex) {
        if (!TextUtils.isEmpty(selectedId)) {
            for (int i = 0; i < levels.size(); i++) {
                if (TextUtils.equals(selectedId, levels.get(i).getId())) {
                    return i;
                }
            }
        }

        if (fallbackIndex >= 0 && fallbackIndex < levels.size()) {
            return fallbackIndex;
        }
        return 0;
    }

    private String buildFriendSlotMeta(RelationshipRoot.BindingItem bindingItem) {
        if (bindingItem == null || bindingItem.getFriendProgress() == null) {
            return "";
        }

        RelationshipRoot.FriendProgress progress = bindingItem.getFriendProgress();
        String levelName = !TextUtils.isEmpty(progress.getCurrentLevelName())
                ? progress.getCurrentLevelName()
                : (!TextUtils.isEmpty(progress.getUnlockedLevelName()) ? progress.getUnlockedLevelName() : "Level");
        return levelName + " | " + progress.getProgressCurrent() + "/" + progress.getCurrentLevelTarget();
    }

    private String resolveFriendSelectedLevelId(RelationshipRoot.FriendProgress progress) {
        if (progress == null) {
            return "";
        }
        if (!TextUtils.isEmpty(progress.getUnlockedLevelId())) {
            return progress.getUnlockedLevelId();
        }
        return valueOrEmpty(progress.getCurrentLevelId());
    }

    private String humanizeValidityResetMode(String mode) {
        if (TextUtils.equals("restart_level", mode)) {
            return "Restart Same Level";
        }
        if (TextUtils.equals("restart_from_level_1", mode)) {
            return "Restart From Lv.1";
        }
        return "Keep Progress";
    }

    private String formatGiftValidity(String validityValue) {
        String trimmed = valueOrEmpty(validityValue).trim();
        if (TextUtils.isEmpty(trimmed) || TextUtils.equals("0", trimmed)) {
            return "";
        }
        return trimmed + " Days";
    }

    private String buildPrivilegeValidityLabel(LinkedHashSet<String> validities) {
        if (validities == null || validities.isEmpty()) {
            return "";
        }
        return "Gift Validity: " + TextUtils.join(", ", validities);
    }

    private String buildLevelsSignature(List<RelationLevelRoot.RelationLevelItem> levels) {
        StringBuilder builder = new StringBuilder();
        if (levels == null) {
            return "";
        }

        for (RelationLevelRoot.RelationLevelItem level : levels) {
            builder.append(buildLevelSignature(level)).append("||");
        }
        return builder.toString();
    }

    private String buildLevelSignature(RelationLevelRoot.RelationLevelItem level) {
        if (level == null) {
            return "";
        }

        StringBuilder builder = new StringBuilder();
        builder.append(valueOrEmpty(level.getId())).append('|');
        builder.append(valueOrEmpty(level.getName())).append('|');
        builder.append(level.getTarget()).append('|');
        builder.append(level.getValidity()).append('|');
        builder.append(valueOrEmpty(level.getValidityResetMode())).append('|');
        builder.append(valueOrEmpty(level.getImage())).append('|');
        builder.append(valueOrEmpty(level.getCoupleBox())).append('|');
        builder.append(valueOrEmpty(level.getFriendIcon())).append('|');
        builder.append(level.getFriendSlots()).append('|');

        if (level.getGifts() != null) {
            for (RelationLevelRoot.GiftItem gift : level.getGifts()) {
                if (gift == null) continue;
                builder.append(valueOrEmpty(gift.getType())).append(':');
                builder.append(valueOrEmpty(gift.getImage())).append(':');
                builder.append(valueOrEmpty(gift.getValidity())).append(';');
            }
        }

        return builder.toString();
    }

    private float calculateTargetProgressPercent(int currentValue, int targetValue) {
        if (currentValue <= 0 || targetValue <= 0) {
            return 0f;
        }

        float percent = ((float) currentValue / (float) targetValue) * 100f;
        if (percent > 100f) {
            percent = 100f;
        }
        if (percent > 0f && percent < 1f) {
            percent = 1f;
        }
        return percent;
    }

    private String valueOrEmpty(String value) {
        return value == null ? "" : value;
    }
}
