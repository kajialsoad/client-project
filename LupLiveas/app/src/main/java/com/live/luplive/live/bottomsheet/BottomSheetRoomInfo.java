package com.live.luplive.live.bottomsheet;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.live.adapter.RoomMemberAdapter;
import com.live.luplive.live.model.AdminPermissionManager;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.socket.MySocketManager;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;

import io.socket.client.Socket;
import io.socket.emitter.Emitter;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.function.Consumer;
import java.util.function.Supplier;

/**
 * BottomSheet that shows Room Info when the room icon is clicked.
 * Two tabs: "Room Details" (level, rewards) and "Member" (owner, admins, members).
 */
public class BottomSheetRoomInfo {

    private static final String TAG = "BottomSheetRoomInfo";

    private final BottomSheetDialog bottomSheetDialog;
    private final Context context;
    private final PkAudioLiveUserRoot.UsersItem host;
    private final boolean isOwner;
    private final AdminPermissionManager adminPermissionManager;
    private final SessionManager sessionManager;

    // Views
    private TextView tabRoomDetails, tabMember;
    private LinearLayout layoutRoomDetails, layoutMemberList;
    private TextView tvRoomLevel, tvRoomExp;
    private ProgressBar progressRoomLevel;
    private ImageView ivRoomLevelIcon;
    private RecyclerView rvAdminList, rvMemberList;
    private TextView tvAdminCount, tvMemberCount;
    private RoomMemberAdapter adminAdapter, memberAdapter;

    // Room data
    private long roomTotalCoins = 0;
    private int roomLevel = 0;
    private JSONArray latestAdminPermissions;
    private final Runnable onRoomSettingsClick;
    private final Consumer<String> onMemberProfileClick;
    private final Supplier<Set<String>> activeLiveUserIdsProvider;
    private final Emitter.Listener memberJoinedListener = this::handleMemberJoinedEvent;
    private final Emitter.Listener memberLeftListener = this::handleMemberLeftEvent;
    private final Handler refreshHandler = new Handler(Looper.getMainLooper());
    private final Runnable refreshRoomInfoRunnable = this::requestRoomInfo;

    public BottomSheetRoomInfo(Activity activity,
                                PkAudioLiveUserRoot.UsersItem host,
                                boolean isOwner,
                                AdminPermissionManager adminPermissionManager,
                                SessionManager sessionManager) {
        this(activity, host, isOwner, adminPermissionManager, sessionManager, null, null, null);
    }

    public BottomSheetRoomInfo(Activity activity,
                                PkAudioLiveUserRoot.UsersItem host,
                                boolean isOwner,
                                AdminPermissionManager adminPermissionManager,
                                SessionManager sessionManager,
                                Runnable onRoomSettingsClick) {
        this(activity, host, isOwner, adminPermissionManager, sessionManager, onRoomSettingsClick, null, null);
    }

    public BottomSheetRoomInfo(Activity activity,
                                PkAudioLiveUserRoot.UsersItem host,
                                boolean isOwner,
                                AdminPermissionManager adminPermissionManager,
                                SessionManager sessionManager,
                                Runnable onRoomSettingsClick,
                                Consumer<String> onMemberProfileClick) {
        this(activity, host, isOwner, adminPermissionManager, sessionManager, onRoomSettingsClick, onMemberProfileClick, null);
    }

    public BottomSheetRoomInfo(Activity activity,
                                PkAudioLiveUserRoot.UsersItem host,
                                boolean isOwner,
                                AdminPermissionManager adminPermissionManager,
                                SessionManager sessionManager,
                                Runnable onRoomSettingsClick,
                                Consumer<String> onMemberProfileClick,
                                Supplier<Set<String>> activeLiveUserIdsProvider) {
        this.context = activity;
        this.host = host;
        this.isOwner = isOwner;
        this.adminPermissionManager = adminPermissionManager;
        this.sessionManager = sessionManager;
        this.onRoomSettingsClick = onRoomSettingsClick;
        this.onMemberProfileClick = onMemberProfileClick;
        this.activeLiveUserIdsProvider = activeLiveUserIdsProvider;

        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        bottomSheetDialog.setOnShowListener(dialog -> {
            BottomSheetDialog d = (BottomSheetDialog) dialog;
            FrameLayout bottomSheet = d.findViewById(com.google.android.material.R.id.design_bottom_sheet);
            if (bottomSheet != null) {
                BottomSheetBehavior.from(bottomSheet).setState(BottomSheetBehavior.STATE_EXPANDED);
                BottomSheetBehavior.from(bottomSheet).setSkipCollapsed(true);
            }
        });

        View rootView = LayoutInflater.from(context).inflate(R.layout.bottom_sheet_room_info, null, false);
        bottomSheetDialog.setContentView(rootView);

        initViews(rootView);
        setupHeader(rootView);
        setupTabs();
        setupRoomDetails();
        setupMemberList();
        switchTab(false); // Default to Member tab initially
        requestRoomInfo();
        registerMemberSocketListeners();

        bottomSheetDialog.setOnDismissListener(dialog -> unregisterMemberSocketListeners());
        bottomSheetDialog.show();
    }

    private void registerMemberSocketListeners() {
        Socket socket = MySocketManager.getInstance().getSocket();
        socket.off("newRoomMember", memberJoinedListener);
        socket.on("newRoomMember", memberJoinedListener);
        socket.off("memberJoined", memberJoinedListener);
        socket.on("memberJoined", memberJoinedListener);
        socket.off("roomMemberLeft", memberLeftListener);
        socket.on("roomMemberLeft", memberLeftListener);
        socket.off("memberLeft", memberLeftListener);
        socket.on("memberLeft", memberLeftListener);
    }

    private void unregisterMemberSocketListeners() {
        Socket socket = MySocketManager.getInstance().getSocket();
        socket.off("newRoomMember", memberJoinedListener);
        socket.off("memberJoined", memberJoinedListener);
        socket.off("roomMemberLeft", memberLeftListener);
        socket.off("memberLeft", memberLeftListener);
    }

    private void handleMemberJoinedEvent(Object[] args) {
        if (args == null || args.length == 0 || host == null) return;
        try {
            JSONObject data = (JSONObject) args[0];
            String roomId = data.optString("liveStreamingId", "");
            if (!roomId.equals(host.getLiveStreamingId())) return;
            if (context instanceof Activity) {
                ((Activity) context).runOnUiThread(this::scheduleRoomInfoRefresh);
            }
        } catch (Exception e) {
            Log.e(TAG, "Error in member joined listener", e);
        }
    }

    private void handleMemberLeftEvent(Object[] args) {
        handleMemberJoinedEvent(args);
    }

    private void initViews(View root) {
        tabRoomDetails = root.findViewById(R.id.tabRoomDetails);
        tabMember = root.findViewById(R.id.tabMember);
        layoutRoomDetails = root.findViewById(R.id.layoutRoomDetails);
        layoutMemberList = root.findViewById(R.id.layoutMemberList);
        tvRoomLevel = root.findViewById(R.id.tvRoomLevel);
        tvRoomExp = root.findViewById(R.id.tvRoomExp);
        progressRoomLevel = root.findViewById(R.id.progressRoomLevel);
        ivRoomLevelIcon = root.findViewById(R.id.ivRoomLevelIcon);
        rvAdminList = root.findViewById(R.id.rvAdminList);
        rvMemberList = root.findViewById(R.id.rvMemberList);
        tvAdminCount = root.findViewById(R.id.tvAdminCount);
        tvMemberCount = root.findViewById(R.id.tvMemberCount);

        // Close button
        root.findViewById(R.id.ivCloseRoomInfo).setOnClickListener(v -> bottomSheetDialog.dismiss());
    }

    private void setupHeader(View root) {
        // Room Image
        ImageView ivRoomImage = root.findViewById(R.id.ivRoomImage);
        if (host.getRoomImage() != null && !host.getRoomImage().isEmpty()) {
            Glide.with(context)
                    .load(host.getRoomImage())
                    .apply(MainApplication.requestOptions)
                    .circleCrop()
                    .into(ivRoomImage);
        }

        // Room Name
        TextView tvRoomName = root.findViewById(R.id.tvRoomInfoName);
        tvRoomName.setText(host.getRoomName() != null ? host.getRoomName() : "Room");

        // Room ID
        TextView tvRoomId = root.findViewById(R.id.tvRoomInfoId);
        String roomId = host.getUniqueId() != null ? host.getUniqueId() : host.getLiveStreamingId();
        tvRoomId.setText("ID : " + roomId);

        // Copy Room ID
        root.findViewById(R.id.ivCopyRoomId).setOnClickListener(v -> {
            ClipboardManager clipboard = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
            ClipData clip = ClipData.newPlainText("Room ID", roomId);
            clipboard.setPrimaryClip(clip);
            Toast.makeText(context, "Room ID copied!", Toast.LENGTH_SHORT).show();
        });

        // Settings icon - only visible for Room Owner
        ImageView ivSettings = root.findViewById(R.id.ivRoomSettings);
        if (isOwner) {
            ivSettings.setVisibility(View.VISIBLE);
            ivSettings.setOnClickListener(v -> {
                bottomSheetDialog.dismiss();
                if (onRoomSettingsClick != null) {
                    onRoomSettingsClick.run();
                } else {
                    Toast.makeText(context, "Room settings are not available here.", Toast.LENGTH_SHORT).show();
                }
            });
        } else {
            ivSettings.setVisibility(View.GONE);
        }
    }

    private void setupTabs() {
        tabRoomDetails.setOnClickListener(v -> switchTab(true));
        tabMember.setOnClickListener(v -> switchTab(false));
    }

    private void switchTab(boolean showDetails) {
        if (showDetails) {
            tabRoomDetails.setBackgroundResource(R.drawable.bg_room_tab_selected);
            tabRoomDetails.setTextColor(0xFF1A1A2E);
            tabMember.setBackgroundResource(R.drawable.bg_room_tab_unselected);
            tabMember.setTextColor(0xFF888888);
            layoutRoomDetails.setVisibility(View.VISIBLE);
            layoutMemberList.setVisibility(View.GONE);
        } else {
            tabMember.setBackgroundResource(R.drawable.bg_room_tab_selected);
            tabMember.setTextColor(0xFF1A1A2E);
            tabRoomDetails.setBackgroundResource(R.drawable.bg_room_tab_unselected);
            tabRoomDetails.setTextColor(0xFF888888);
            layoutRoomDetails.setVisibility(View.GONE);
            layoutMemberList.setVisibility(View.VISIBLE);
        }
    }

    private void setupRoomDetails() {
        // Claim Rewards button
        View btnClaimRewards = layoutRoomDetails.findViewById(R.id.btnClaimRewards);
        View layoutRewardCard = layoutRoomDetails.findViewById(R.id.layoutRoomRewardCard);

        if (isOwner) {
            layoutRewardCard.setVisibility(View.VISIBLE);
            btnClaimRewards.setOnClickListener(v -> {
                bottomSheetDialog.dismiss();
                // Open Room Reward page
                if (context instanceof Activity) {
                    new BottomSheetRoomReward(
                            (Activity) context,
                            host,
                            roomTotalCoins,
                            sessionManager
                    );
                }
            });
        } else {
            // Non-owners can still see room level but not claim rewards
            layoutRewardCard.setVisibility(View.VISIBLE);
            btnClaimRewards.setVisibility(View.GONE);
        }
    }

    private void setupMemberList() {
        // Admin list
        adminAdapter = new RoomMemberAdapter(context);
        rvAdminList.setLayoutManager(new LinearLayoutManager(context));
        rvAdminList.setAdapter(adminAdapter);

        // Member list
        memberAdapter = new RoomMemberAdapter(context);
        rvMemberList.setLayoutManager(new LinearLayoutManager(context));
        rvMemberList.setAdapter(memberAdapter);

        String hostUserId = host != null ? host.getLiveUserId() : null;
        adminAdapter.setHostUserId(hostUserId);
        memberAdapter.setHostUserId(hostUserId);

        RoomMemberAdapter.OnMemberClickListener clickListener = userId -> openMemberProfile(userId);
        adminAdapter.setOnMemberClickListener(clickListener);
        memberAdapter.setOnMemberClickListener(clickListener);

        applyActiveLiveUsersToAdapters();

        // Setup Owner section
        setupOwnerSection();
    }

    private void setupOwnerSection() {
        View root = bottomSheetDialog.findViewById(R.id.layoutOwnerItem);
        if (root == null) return;

        ImageView ivOwnerImage = bottomSheetDialog.findViewById(R.id.ivOwnerImage);
        TextView tvOwnerName = bottomSheetDialog.findViewById(R.id.tvOwnerName);
        TextView tvOwnerId = bottomSheetDialog.findViewById(R.id.tvOwnerId);

        if (host.getImage() != null) {
            Glide.with(context)
                    .load(host.getImage())
                    .apply(MainApplication.requestOptions)
                    .circleCrop()
                    .into(ivOwnerImage);
        }
        tvOwnerName.setText(host.getName() != null ? host.getName() : "Host");
        String ownerUniqueId = host.getRoomOwnerUniqueId();
        if (ownerUniqueId == null || ownerUniqueId.isEmpty()) {
            ownerUniqueId = host.getUniqueId();
        }
        tvOwnerId.setText("ID: " + (ownerUniqueId != null ? ownerUniqueId : ""));

        root.setOnClickListener(v -> {
            if (host.getLiveUserId() != null) {
                openMemberProfile(host.getLiveUserId());
            }
        });
    }

    private void openMemberProfile(String userId) {
        if (userId == null || userId.isEmpty() || onMemberProfileClick == null) {
            return;
        }
        bottomSheetDialog.dismiss();
        onMemberProfileClick.accept(userId);
    }

    private void applyActiveLiveUsersToAdapters() {
        Set<String> activeIds = activeLiveUserIdsProvider != null
                ? activeLiveUserIdsProvider.get()
                : Collections.emptySet();
        adminAdapter.setActiveLiveUserIds(activeIds);
        memberAdapter.setActiveLiveUserIds(activeIds);
    }

    private void scheduleRoomInfoRefresh() {
        refreshHandler.removeCallbacks(refreshRoomInfoRunnable);
        refreshHandler.postDelayed(refreshRoomInfoRunnable, 600);
    }

    /**
     * Request room info from the server via socket
     */
    private void requestRoomInfo() {
        if (host == null || host.getLiveStreamingId() == null) return;

        try {
            JSONObject data = new JSONObject();
            data.put("liveStreamingId", host.getLiveStreamingId());
            MySocketManager.getInstance().getSocket().emit("getRoomInfo", data, (io.socket.client.Ack) args -> {
                if (args.length > 0 && args[0] instanceof JSONObject) {
                    JSONObject response = (JSONObject) args[0];
                    if (context instanceof Activity) {
                        ((Activity) context).runOnUiThread(() -> handleRoomInfoResponse(response));
                    }
                }
            });
        } catch (JSONException e) {
            Log.e(TAG, "Error requesting room info", e);
        }

        // Also build member list from what we already know (adminPermissions)
        buildMemberListFromLocal();
    }

    private void handleRoomInfoResponse(JSONObject response) {
        if (response != null) {
            Log.d(TAG, "handleRoomInfoResponse: members="
                    + response.optJSONArray("members") + ", admins="
                    + response.optJSONArray("adminPermissions"));
        }
        try {
            if (response.has("roomTotalCoins")) {
                roomTotalCoins = response.optLong("roomTotalCoins", 0);
            }
            if (response.has("roomLevel")) {
                roomLevel = response.optInt("roomLevel", 0);
            }

            // Update Room Level UI
            tvRoomLevel.setText("Level " + roomLevel);

            // Dynamic per-level icon uploaded from admin panel. Falls back to the
            // bundled static icon when no icon is configured for this level.
            if (ivRoomLevelIcon != null) {
                String levelIcon = response.optString("roomLevelIcon", "");
                if (levelIcon != null && !levelIcon.isEmpty()) {
                    Glide.with(context)
                            .load(levelIcon)
                            .placeholder(R.drawable.ic_level1)
                            .error(R.drawable.ic_level1)
                            .into(ivRoomLevelIcon);
                } else {
                    ivRoomLevelIcon.setImageResource(R.drawable.ic_level1);
                }
            }

            // Calculate progress to next level using dynamic thresholds from server response
            long currentLevelCoins = response.optLong("currentLevelCoins", 0);
            long nextLevelCoins = response.isNull("nextLevelCoins") ? -1 : response.optLong("nextLevelCoins", -1);

            int nextLevel = roomLevel + 1;
            int progress = 100;
            String expText = "";

            if (nextLevelCoins != -1) {
                long expInLevel = roomTotalCoins - currentLevelCoins;
                long expNeeded = nextLevelCoins - currentLevelCoins;
                progress = expNeeded > 0 ? (int) ((expInLevel * 100) / expNeeded) : 100;
                expText = "Exp: " + formatCoin(roomTotalCoins) + " / " + formatCoin(nextLevelCoins) + "  Lv " + nextLevel;
            } else {
                progress = 100;
                expText = "Exp: " + formatCoin(roomTotalCoins) + " (Max Level)";
            }

            progressRoomLevel.setProgress(Math.max(0, Math.min(100, progress)));
            tvRoomExp.setText(expText);

            // Update member list from response
            if (response.has("members")) {
                latestAdminPermissions = response.optJSONArray("adminPermissions");
                updateMemberList(response.optJSONArray("members"), latestAdminPermissions);
            }

        } catch (Exception e) {
            Log.e(TAG, "Error handling room info response", e);
        }
    }

    /**
     * Build member list from locally available data (adminPermissionManager)
     */
    private void buildMemberListFromLocal() {
        if (adminPermissionManager == null || host == null) return;

        List<RoomMemberAdapter.MemberItem> admins = new ArrayList<>();
        Set<String> adminIds = adminPermissionManager.getAdminUserIds(host.getLiveStreamingId());

        if (adminIds != null) {
            for (String adminId : adminIds) {
                admins.add(new RoomMemberAdapter.MemberItem(
                        adminId, "Admin", null, "", "admin", 0, false, false, false
                ));
            }
        }

        tvAdminCount.setText("(" + admins.size() + ")");
        adminAdapter.setData(admins);
        applyActiveLiveUsersToAdapters();
    }

    private void updateMemberList(JSONArray membersArray, JSONArray adminPermsArray) {
        if (membersArray == null) return;

        // Build admin ID set
        List<String> adminIds = new ArrayList<>();
        if (adminPermsArray != null) {
            for (int i = 0; i < adminPermsArray.length(); i++) {
                JSONObject adminPerm = adminPermsArray.optJSONObject(i);
                if (adminPerm != null) {
                    String adminId = adminPerm.optString("userId", "");
                    if (adminId.isEmpty()) {
                        adminId = String.valueOf(adminPerm.opt("userId"));
                    }
                    if (!adminId.isEmpty() && !"null".equals(adminId)) {
                        adminIds.add(adminId);
                    }
                }
            }
        }

        List<RoomMemberAdapter.MemberItem> admins = new ArrayList<>();
        List<RoomMemberAdapter.MemberItem> members = new ArrayList<>();

        for (int i = 0; i < membersArray.length(); i++) {
            JSONObject memberObj = membersArray.optJSONObject(i);
            if (memberObj == null) continue;

            String memberId = memberObj.optString("_id", "");
            if (memberId.isEmpty()) {
                memberId = String.valueOf(memberObj.opt("userId"));
            }

            // Skip the owner
            if (memberId.equals(host.getLiveUserId())) continue;

            if (adminIds.contains(memberId)) {
                admins.add(RoomMemberAdapter.MemberItem.fromJson(memberObj, "admin"));
            } else {
                members.add(RoomMemberAdapter.MemberItem.fromJson(memberObj, null));
            }
        }

        tvAdminCount.setText("(" + admins.size() + ")");
        tvMemberCount.setText("(" + members.size() + ")");
        adminAdapter.setData(admins);
        memberAdapter.setData(members);
        applyActiveLiveUsersToAdapters();
    }

    private String formatCoin(long amount) {
        if (amount >= 1000000) {
            return String.format("%.1fM", amount / 1000000.0);
        } else if (amount >= 1000) {
            return String.format("%.0fK", amount / 1000.0);
        }
        return String.valueOf(amount);
    }

    public void dismiss() {
        unregisterMemberSocketListeners();
        refreshHandler.removeCallbacks(refreshRoomInfoRunnable);
        if (bottomSheetDialog != null && bottomSheetDialog.isShowing()) {
            bottomSheetDialog.dismiss();
        }
    }
}
