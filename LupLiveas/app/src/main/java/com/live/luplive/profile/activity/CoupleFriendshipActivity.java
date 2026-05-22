package com.live.luplive.profile.activity;

import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.text.TextUtils;
import android.view.View;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AlertDialog;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityCoupleFriendshipBinding;
import java.util.ArrayList;
import java.util.List;

public class CoupleFriendshipActivity extends BaseActivity {

    private ActivityCoupleFriendshipBinding binding;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_couple_friendship);
        getWindow().setStatusBarColor(Color.parseColor("#7A0A45"));

        initListeners();
        switchTab(true);
    }

    @Override
    protected void onResume() {
        super.onResume();
        updateUi();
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
}
