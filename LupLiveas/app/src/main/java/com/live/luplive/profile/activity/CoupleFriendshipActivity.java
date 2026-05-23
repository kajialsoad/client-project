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
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import android.widget.TextView;
import com.live.luplive.profile.modelclass.RelationLevelRoot;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.utils.RelationMediaRenderer;
import com.live.luplive.utils.Urls;
import com.opensource.svgaplayer.SVGAImageView;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class CoupleFriendshipActivity extends BaseActivity {

    private static final String RELATION_CACHE_PREF = "RelationLevelCache";
    private static final String KEY_CP_LEVELS_CACHE = "cp_levels_cache";
    private static final String KEY_FRIEND_LEVELS_CACHE = "friend_levels_cache";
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

    private List<RelationLevelRoot.RelationLevelItem> cpLevels = new ArrayList<>();
    private List<RelationLevelRoot.RelationLevelItem> friendLevels = new ArrayList<>();

    private int selectedCpIndex = -1;
    private int selectedFriendIndex = -1;
    private String selectedCpLevelId = null;
    private String selectedFriendLevelId = null;
    private String cpLevelsSignature = "";
    private String friendLevelsSignature = "";
    private String renderedCpLevelSignature = "";
    private String renderedFriendLevelSignature = "";
    private final Handler relationRefreshHandler = new Handler(Looper.getMainLooper());
    private final Runnable relationRefreshRunnable = new Runnable() {
        @Override
        public void run() {
            fetchRelationLevels(true);
            relationRefreshHandler.postDelayed(this, 5000);
        }
    };

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_couple_friendship);
        getWindow().setStatusBarColor(Color.parseColor("#7A0A45"));

        initGemViews();
        initListeners();
        loadCachedRelationLevels();
        switchTab(true);
        fetchRelationLevels(false);
    }

    @Override
    protected void onResume() {
        super.onResume();
        updateUi();
        fetchRelationLevels(true);
        relationRefreshHandler.removeCallbacks(relationRefreshRunnable);
        relationRefreshHandler.postDelayed(relationRefreshRunnable, 5000);
    }

    @Override
    protected void onPause() {
        super.onPause();
        relationRefreshHandler.removeCallbacks(relationRefreshRunnable);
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

            binding.avatarCpRight.setUserImage(cpPartnerImage, cpPartnerFrame);
            binding.avatarCpRightBottom.setUserImage(cpPartnerImage, cpPartnerFrame);

            binding.btnInviteCpRight.setVisibility(View.GONE);
            binding.avatarCpRight.setVisibility(View.VISIBLE);
            binding.btnInviteCpRightBottom.setVisibility(View.GONE);
            binding.avatarCpRightBottom.setVisibility(View.VISIBLE);

            binding.tvCpHeroName.setText(userName + " & " + cpPartnerName);
            binding.tvCpStatus.setText("Intimacy: 120");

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
        SharedPreferences sp = getSharedPreferences("RelationshipPrefs", MODE_PRIVATE);
        List<String> names = new ArrayList<>();
        List<String> images = new ArrayList<>();
        List<String> frames = new ArrayList<>();
        List<Boolean> purchased = new ArrayList<>();

        for (int i = 1; i <= 9; i++) {
            if (sp.getBoolean("friend_active_" + i, false)) {
                names.add(sp.getString("friend_partner_name_" + i, ""));
                images.add(sp.getString("friend_partner_image_" + i, ""));
                frames.add(sp.getString("friend_partner_frame_" + i, ""));
                purchased.add(sp.getBoolean("friend_purchased_" + i, false));
            }
        }

        SharedPreferences.Editor editor = sp.edit();
        for (int i = 1; i <= 9; i++) {
            editor.remove("friend_active_" + i);
            editor.remove("friend_partner_name_" + i);
            editor.remove("friend_partner_image_" + i);
            editor.remove("friend_partner_frame_" + i);
            editor.remove("friend_purchased_" + i);
        }

        for (int i = 0; i < names.size(); i++) {
            int slot = i + 1;
            editor.putBoolean("friend_active_" + slot, true);
            editor.putString("friend_partner_name_" + slot, names.get(i));
            editor.putString("friend_partner_image_" + slot, images.get(i));
            editor.putString("friend_partner_frame_" + slot, frames.get(i));
            if (purchased.get(i)) {
                editor.putBoolean("friend_purchased_" + slot, true);
            }
        }
        editor.apply();
    }

    private void updateFriendSlots() {
        compactFriendSlots();

        SharedPreferences sp = getSharedPreferences("RelationshipPrefs", MODE_PRIVATE);
        int activeFriendsCount = 0;

        for (int i = 1; i <= 9; i++) {
            if (sp.getBoolean("friend_active_" + i, false)) {
                activeFriendsCount++;
            }
        }

        for (int i = 1; i <= 9; i++) {
            final int slotIndex = i;
            View slotFrame = getSlotFrameBinding(i);
            View btnInvite = getInviteButtonBinding(i);
            com.live.luplive.utils.UserProfileImageView avatar = getAvatarBinding(i);
            androidx.appcompat.widget.AppCompatTextView tvName = getNameBinding(i);

            if (slotFrame == null || btnInvite == null || avatar == null || tvName == null) continue;

            if (activeFriendsCount == 0) {
                // When there are 0 friends, center the "+" invite button at Slot 5 (exact center of the 3x3 grid)
                if (i == 5) {
                    slotFrame.setVisibility(View.VISIBLE);
                    tvName.setVisibility(View.VISIBLE);

                    btnInvite.setVisibility(View.VISIBLE);
                    avatar.setVisibility(View.GONE);
                    tvName.setText("Invite");
                    
                    btnInvite.setOnClickListener(v -> openInviteFlow("friend", 1));
                } else {
                    slotFrame.setVisibility(View.INVISIBLE);
                    tvName.setVisibility(View.INVISIBLE);
                }
            } else {
                if (i <= activeFriendsCount) {
                    slotFrame.setVisibility(View.VISIBLE);
                    tvName.setVisibility(View.VISIBLE);
                    
                    String name = sp.getString("friend_partner_name_" + i, "Friend");
                    String image = sp.getString("friend_partner_image_" + i, "");
                    String frame = sp.getString("friend_partner_frame_" + i, "");

                    btnInvite.setVisibility(View.GONE);
                    avatar.setVisibility(View.VISIBLE);
                    avatar.setUserImage(image, frame);
                    tvName.setText(name);
                    
                    avatar.setOnClickListener(v -> showUnbindDialogForSlot(slotIndex, name));
                } else if (i == activeFriendsCount + 1) {
                    slotFrame.setVisibility(View.VISIBLE);
                    tvName.setVisibility(View.VISIBLE);

                    btnInvite.setVisibility(View.VISIBLE);
                    avatar.setVisibility(View.GONE);
                    tvName.setText("Invite");
                    
                    btnInvite.setOnClickListener(v -> openInviteFlow("friend", slotIndex));
                } else {
                    slotFrame.setVisibility(View.INVISIBLE);
                    tvName.setVisibility(View.INVISIBLE);
                }
            }
        }

        binding.tvFriendGoldTitle.setText("Friend " + activeFriendsCount + "/9");
    }

    private View getSlotFrameBinding(int i) {
        switch (i) {
            case 1: return binding.slotFrame1;
            case 2: return binding.slotFrame2;
            case 3: return binding.slotFrame3;
            case 4: return binding.slotFrame4;
            case 5: return binding.slotFrame5;
            case 6: return binding.slotFrame6;
            case 7: return binding.slotFrame7;
            case 8: return binding.slotFrame8;
            case 9: return binding.slotFrame9;
            default: return null;
        }
    }

    private View getInviteButtonBinding(int i) {
        switch (i) {
            case 1: return binding.btnInvite1;
            case 2: return binding.btnInvite2;
            case 3: return binding.btnInvite3;
            case 4: return binding.btnInvite4;
            case 5: return binding.btnInvite5;
            case 6: return binding.btnInvite6;
            case 7: return binding.btnInvite7;
            case 8: return binding.btnInvite8;
            case 9: return binding.btnInvite9;
            default: return null;
        }
    }

    private com.live.luplive.utils.UserProfileImageView getAvatarBinding(int i) {
        switch (i) {
            case 1: return binding.avatar1;
            case 2: return binding.avatar2;
            case 3: return binding.avatar3;
            case 4: return binding.avatar4;
            case 5: return binding.avatar5;
            case 6: return binding.avatar6;
            case 7: return binding.avatar7;
            case 8: return binding.avatar8;
            case 9: return binding.avatar9;
            default: return null;
        }
    }

    private androidx.appcompat.widget.AppCompatTextView getNameBinding(int i) {
        switch (i) {
            case 1: return binding.tvName1;
            case 2: return binding.tvName2;
            case 3: return binding.tvName3;
            case 4: return binding.tvName4;
            case 5: return binding.tvName5;
            case 6: return binding.tvName6;
            case 7: return binding.tvName7;
            case 8: return binding.tvName8;
            case 9: return binding.tvName9;
            default: return null;
        }
    }

    private void showUnbindDialogForSlot(int slotIndex, String name) {
        new AlertDialog.Builder(this)
                .setTitle("Unbind Friend")
                .setMessage("Are you sure you want to unbind " + name + "?")
                .setPositiveButton("Yes", (dialog, which) -> {
                    SharedPreferences.Editor editor = getSharedPreferences("RelationshipPrefs", MODE_PRIVATE).edit();
                    editor.remove("friend_active_" + slotIndex);
                    editor.remove("friend_partner_name_" + slotIndex);
                    editor.remove("friend_partner_image_" + slotIndex);
                    editor.remove("friend_partner_frame_" + slotIndex);
                    editor.remove("friend_purchased_" + slotIndex);
                    editor.apply();
                    Toast.makeText(this, "Friend unbound", Toast.LENGTH_SHORT).show();
                    updateUi();
                })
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
                    SharedPreferences.Editor editor = getSharedPreferences("RelationshipPrefs", MODE_PRIVATE).edit();
                    if (isCp) {
                        editor.remove("cp_active");
                        editor.remove("cp_partner_name");
                        editor.remove("cp_partner_image");
                        editor.remove("cp_partner_frame");
                        editor.remove("cp_purchased");
                    }
                    editor.apply();
                    Toast.makeText(this, "Relationship unbound", Toast.LENGTH_SHORT).show();
                    updateUi();
                })
                .setNegativeButton("No", null)
                .show();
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
        bindCpGemsAndSelection();
    }

    private void applyFriendLevels(List<RelationLevelRoot.RelationLevelItem> newLevels) {
        String newSignature = buildLevelsSignature(newLevels);
        if (TextUtils.equals(friendLevelsSignature, newSignature)) {
            return;
        }

        friendLevelsSignature = newSignature;
        friendLevels = newLevels;
        bindFriendGemsAndSelection();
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
        String levelSignature = buildLevelSignature(level);
        if (TextUtils.equals(renderedCpLevelSignature, levelSignature)) {
            return;
        }
        renderedCpLevelSignature = levelSignature;

        binding.layoutCpProgressSection.setVisibility(View.VISIBLE);
        if (cpLevels != null && !cpLevels.isEmpty() && selectedCpIndex >= 0) {
            float progressWeight = calculateTargetProgressPercent(selectedCpIndex + 1, level.getTarget());

            android.widget.LinearLayout.LayoutParams params =
                    (android.widget.LinearLayout.LayoutParams) binding.viewCpProgressFill.getLayoutParams();
            params.weight = progressWeight;
            binding.viewCpProgressFill.setLayoutParams(params);

            binding.tvCpProgressLvLeft.setText(level.getName());
            if (selectedCpIndex < cpLevels.size() - 1) {
                binding.tvCpProgressLvRight.setText(cpLevels.get(selectedCpIndex + 1).getName());
            } else {
                binding.tvCpProgressLvRight.setText("Max");
            }
            binding.tvCpProgressCenter.setText((selectedCpIndex + 1) + "/" + level.getTarget());
            binding.tvCpSelectedTarget.setText("Target: " + level.getTarget());
            binding.tvCpSelectedValidity.setText("Validity: " + level.getValidity() + " Days");
        }

        RelationMediaRenderer.render(this, binding.ivCpLevelBadge, level.getImage(), R.drawable.ic_level1);

        if (!TextUtils.isEmpty(level.getCoupleBox())) {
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
    }

    private void renderFriendPerks(RelationLevelRoot.RelationLevelItem level) {
        String levelSignature = buildLevelSignature(level);
        if (TextUtils.equals(renderedFriendLevelSignature, levelSignature)) {
            return;
        }
        renderedFriendLevelSignature = levelSignature;

        // Update Friendship Card Level progress bar and labels dynamically
        if (friendLevels != null && !friendLevels.isEmpty() && selectedFriendIndex >= 0) {
            float progressWeight = calculateTargetProgressPercent(selectedFriendIndex + 1, level.getTarget());

            android.widget.LinearLayout.LayoutParams params = (android.widget.LinearLayout.LayoutParams) binding.viewFriendProgressFill.getLayoutParams();
            params.weight = progressWeight;
            binding.viewFriendProgressFill.setLayoutParams(params);

            binding.tvFriendProgressLvLeft.setText(level.getName());
            if (selectedFriendIndex < friendLevels.size() - 1) {
                binding.tvFriendProgressLvRight.setText(friendLevels.get(selectedFriendIndex + 1).getName());
            } else {
                binding.tvFriendProgressLvRight.setText("Max");
            }
            binding.tvFriendProgressCenter.setText((selectedFriendIndex + 1) + "/" + level.getTarget());
            binding.tvFriendSelectedTarget.setText("Target: " + level.getTarget());
            binding.tvFriendSelectedValidity.setText("Validity: " + level.getValidity() + " Days");
        }

        if (!TextUtils.isEmpty(level.getFriendIcon())) {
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
            }
        }

        for (Map.Entry<String, List<String>> entry : groupedPrivileges.entrySet()) {
            privilegeItems.add(new FriendPrivilegeAdapter.PrivilegeItem(entry.getKey(), entry.getValue()));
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
        builder.append(valueOrEmpty(level.getImage())).append('|');
        builder.append(valueOrEmpty(level.getCoupleBox())).append('|');
        builder.append(valueOrEmpty(level.getFriendIcon())).append('|');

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
