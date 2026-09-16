package com.live.luplive.live.adapter;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.util.TypedValue;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.ItemSeatBinding;
import com.live.luplive.live.model.PkAudioLiveUserRoot;

import java.util.ArrayList;
import java.util.List;

import io.agora.rtc2.IRtcEngineEventHandler;

public class SeatAdapter extends RecyclerView.Adapter<SeatAdapter.SeatHolder> {

    private static final String TAG = "SeatAdapter";
    private Context context;
    private List<PkAudioLiveUserRoot.UsersItem.SeatItem> seatList = new ArrayList<>();
    private SessionManager sessionManager;
    private onSeatClick onSeatClick;
    private int currentSeatCount;

    // userId -> couple partner profile image URL (only for users with an equipped CP/couple frame)
    private final java.util.Map<String, String> couplePartnerImages = new java.util.HashMap<>();
    
    // Admin permission management
    private com.live.luplive.live.model.AdminPermissionManager adminPermissionManager;
    private String currentRoomId;
    private String hostUserId;

    public SeatAdapter(Context context, SessionManager sessionManager) {
        this.context = context;
        this.sessionManager = sessionManager;
    }

    public void setOnSeatClick(onSeatClick onSeatClick) {
        this.onSeatClick = onSeatClick;
    }

    /**
     * Update the couple-partner avatars to show inside CP frames.
     * Keyed by the seat user id; value is the partner's profile image URL.
     * No-ops when the data is unchanged so we don't trigger needless rebinds
     * (which would flicker seat images and disrupt entry/speaking animations).
     */
    public void setCouplePartnerImages(java.util.Map<String, String> map) {
        java.util.Map<String, String> incoming = (map != null) ? map : new java.util.HashMap<>();
        if (couplePartnerImages.equals(incoming)) {
            return;
        }
        couplePartnerImages.clear();
        couplePartnerImages.putAll(incoming);
        notifyDataSetChanged();
    }
    
    /**
     * Set admin permission manager for badge display
     */
    public void setAdminPermissionManager(com.live.luplive.live.model.AdminPermissionManager manager, String roomId, String hostId) {
        this.adminPermissionManager = manager;
        this.currentRoomId = roomId;
        this.hostUserId = hostId;
        Log.d(TAG, "setAdminPermissionManager: roomId=" + roomId + " hostId=" + hostId);
        notifyDataSetChanged(); // Refresh all seats to show badges
    }

    @NonNull
    @Override
    public SeatHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemSeatBinding binding = ItemSeatBinding.inflate(LayoutInflater.from(parent.getContext()), parent, false);
        return new SeatHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull SeatHolder holder, int position) {
        PkAudioLiveUserRoot.UsersItem.SeatItem seatItem = seatList.get(position);

        Log.d(TAG, "onBindViewHolder: seatItem.isMute() " + seatItem.isMute());

        applySeatSizing(holder.binding);

        // Set the seat image
        setImage(seatItem, holder.binding);

        // Handle mute visibility
        holder.binding.ivMute.setVisibility(seatItem.isMute() == 1 || seatItem.isMute() == 2 ? View.VISIBLE : View.GONE);

        // Set the seat name
        holder.binding.nameCount.setText(getNameText(seatItem));
        RayziUtils.marqueeText(holder.binding.nameCount);

        // ✅ Handle Host/Admin badge display
        displayRoleBadge(seatItem, holder.binding);

        // Handle speaking animation
        handleSpeakingAnimation(seatItem, holder.binding);

        // Set click listeners
        holder.binding.image.setOnClickListener(view -> {
            onSeatClick.OnClickSeat(seatItem, position);
        });

        // Handle item animation
        if (seatItem.isAnimate()) {
            startAnimation(holder.binding);
        } else {
            stopAnimation(holder.binding);
        }
    }

    @Override
    public int getItemCount() {
        return seatList.size();
    }


    public void onAudioVolumeIndication(IRtcEngineEventHandler.AudioVolumeInfo[] speakers) {
        for (IRtcEngineEventHandler.AudioVolumeInfo info : speakers) {
            for (int i = 0; i < seatList.size(); i++) {
                if (seatList.get(i).isReserved() && info.uid == seatList.get(i).getAgoraUid()) {
                    Log.d(TAG, "onAudioVolumeIndication: INADAPTER " + info.uid + "  user:pos " + i + "agoraUID " + seatList.get(i).getAgoraUid());
                    seatList.get(i).setAnimate(true);
                    notifyItemChanged(i);
                }
            }
        }
    }

    public void onAudioVolumeIndicationSingle(IRtcEngineEventHandler.AudioVolumeInfo info) {

        for (int i = 0; i < seatList.size(); i++) {
            if (seatList.get(i).isReserved() && info.uid == seatList.get(i).getAgoraUid()) {
                Log.d(TAG, "onAudioVolumeIndication: INADAPTER " + info.uid + "  user:pos " + i + "agoraUID " + seatList.get(i).getAgoraUid());
                seatList.get(i).setAnimate(true);
                notifyItemChanged(i);
            }
        }

    }

    public void setReaction(int uid, String reactionUrl) {
        for (int i = 0; i < seatList.size(); i++) {
            PkAudioLiveUserRoot.UsersItem.SeatItem seatItem = seatList.get(i);
            if (uid == seatItem.getAgoraUid()) {
                if (seatItem.getReactionQueue() == null) {
                    seatItem.setReactionQueue(new java.util.LinkedList<>());
                }
                if (seatItem.isReactionRunning()) {
                    seatItem.getReactionQueue().add(reactionUrl);
                    return;
                }
                seatItem.setReactionImage(reactionUrl);
                seatItem.setReactionRunning(true);


                notifyItemChanged(i);
                int finalI = i;
                new Handler(Looper.getMainLooper()).postDelayed(() -> {
                    seatItem.setReactionRunning(false);
                    notifyItemChanged(finalI);
                    if (!seatItem.getReactionQueue().isEmpty()) {
                        String nextReaction = seatItem.getReactionQueue().poll();
                        setReaction(uid, nextReaction);
                    }
                }, 7000);
                break;
            }
        }
    }

    // Set reaction by position (for host on seat with agoraUid=0)
    public void setReactionByPosition(int position, String reactionUrl) {
        if (position >= 0 && position < seatList.size()) {
            PkAudioLiveUserRoot.UsersItem.SeatItem seatItem = seatList.get(position);
            if (seatItem.getReactionQueue() == null) {
                seatItem.setReactionQueue(new java.util.LinkedList<>());
            }
            if (seatItem.isReactionRunning()) {
                seatItem.getReactionQueue().add(reactionUrl);
                return;
            }
            seatItem.setReactionImage(reactionUrl);
            seatItem.setReactionRunning(true);

            notifyItemChanged(position);
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                seatItem.setReactionRunning(false);
                notifyItemChanged(position);
                if (!seatItem.getReactionQueue().isEmpty()) {
                    String nextReaction = seatItem.getReactionQueue().poll();
                    setReactionByPosition(position, nextReaction);
                }
            }, 7000);
        }
    }

    private void setImage(PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, ItemSeatBinding binding) {
        Log.d(TAG, "setImage: " + seatItem.toString());

        binding.avatarFrameImage.setVisibility(View.VISIBLE);

        int imageSize = dpToPx(getAvatarSizeDp());
        
        ViewGroup.LayoutParams userImageParams = binding.userImage.getLayoutParams();
        userImageParams.width = imageSize;
        userImageParams.height = imageSize;
        binding.userImage.setLayoutParams(userImageParams);
        
        ViewGroup.LayoutParams frameParams = binding.avatarFrameImage.getLayoutParams();
        frameParams.width = imageSize;
        frameParams.height = imageSize;
        binding.avatarFrameImage.setLayoutParams(frameParams);
        
        // Also resize background and mute icons
        ViewGroup.LayoutParams bgParams = binding.ivSeatBg.getLayoutParams();
        bgParams.width = imageSize;
        bgParams.height = imageSize;
        binding.ivSeatBg.setLayoutParams(bgParams);
        
        ViewGroup.LayoutParams muteSeatParams = binding.muteMicSeat.getLayoutParams();
        muteSeatParams.width = imageSize;
        muteSeatParams.height = imageSize;
        binding.muteMicSeat.setLayoutParams(muteSeatParams);
        
        // Optimal padding (12dp) for proper spacing between profile image and frame border
        // This matches the host seat appearance - not too tight, not too loose
        int paddingDp = currentSeatCount >= 20 ? 8 : (currentSeatCount >= 16 ? 10 : 12);
        int paddingPx = (int) (paddingDp * context.getResources().getDisplayMetrics().density);
        if (seatItem.getAvatarFrame() != null && !seatItem.getAvatarFrame().isEmpty()) {
            binding.userImage.setPadding(paddingPx, paddingPx, paddingPx, paddingPx);
        } else {
            binding.userImage.setPadding(0, 0, 0, 0);
        }

        if (seatItem.isReserved()) {
            binding.userImage.setVisibility(View.VISIBLE);
            binding.ivSeatIcon.setVisibility(View.GONE);
            Glide.with(context).load(seatItem.getImage()).circleCrop().placeholder(R.drawable.profile_placeholder).into(binding.userImage);
            Glide.with(context).load(BuildConfig.BASE_URL + seatItem.getAvatarFrame()).into(binding.avatarFrameImage);
            binding.ivMute.setVisibility(View.GONE);
        } else if (!seatItem.isReserved() && !seatItem.isLock()) {
            binding.userImage.setVisibility(View.GONE);
            binding.avatarFrameImage.setVisibility(View.GONE);
            binding.ivMute.setVisibility(View.GONE);
            binding.ivSeatBg.setVisibility(View.VISIBLE);
            Glide.with(context).load(R.drawable.ring).into(binding.ivSeatBg);
            binding.ivSeatIcon.setVisibility(View.VISIBLE);
            Glide.with(context).load(R.drawable.paw).into(binding.ivSeatIcon);
        } else if (seatItem.isLock()) {
            binding.userImage.setVisibility(View.GONE);
            binding.avatarFrameImage.setVisibility(View.GONE);
            binding.ivMute.setVisibility(View.GONE);
            binding.ivSeatBg.setVisibility(View.VISIBLE);
            Glide.with(context).load(R.drawable.ring).into(binding.ivSeatBg);
            binding.ivSeatIcon.setVisibility(View.VISIBLE);
            Glide.with(context).load(R.drawable.lock).into(binding.ivSeatIcon);
        }

        if (!seatItem.isReserved() && (seatItem.isMute() == 1 || seatItem.isMute() == 2)) {
            binding.ivMute.setVisibility(View.VISIBLE);
            binding.muteMicSeat.setVisibility(View.VISIBLE);
        }

        if (seatItem.isReserved() && (seatItem.getAvatarFrame() == null || seatItem.getAvatarFrame().isEmpty())) {
            binding.ivSeatBg.setVisibility(View.VISIBLE);
            Glide.with(context).load(R.drawable.profile_round_bg).into(binding.ivSeatBg);
        } else if (seatItem.isReserved()) {
            binding.ivSeatBg.setVisibility(View.GONE);
        }

        if (seatItem.isReactionRunning()) {
            Glide.with(context).load(seatItem.getReactionImage()).into(binding.imgHostReaction);
        } else {
            binding.imgHostReaction.setImageDrawable(null);
        }

        bindCouplePartnerInset(seatItem, binding, imageSize);
    }

    /**
     * Shows the couple partner's avatar inside the small ring of a CP (couple) frame.
     * Only renders when the seated user has an equipped couple frame and an active
     * couple partner resolved by {@link com.live.luplive.live.utils.AudioRoomCoupleController}.
     */
    private void bindCouplePartnerInset(PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, ItemSeatBinding binding, int imageSize) {
        String partnerImage = (seatItem.isReserved() && seatItem.getUserId() != null)
                ? couplePartnerImages.get(seatItem.getUserId())
                : null;

        boolean hasFrame = seatItem.getAvatarFrame() != null && !seatItem.getAvatarFrame().isEmpty();

        if (partnerImage == null || partnerImage.isEmpty() || !hasFrame) {
            binding.ivCouplePartner.setVisibility(View.GONE);
            Glide.with(context).clear(binding.ivCouplePartner);
            return;
        }

        // Size the inset to fit the small ring of the frame (bottom-left corner).
        int insetSize = Math.max(dpToPx(16), Math.round(imageSize * 0.30f));
        int margin = Math.round(imageSize * 0.12f);

        ViewGroup.LayoutParams lp = binding.ivCouplePartner.getLayoutParams();
        lp.width = insetSize;
        lp.height = insetSize;
        if (lp instanceof ViewGroup.MarginLayoutParams) {
            ViewGroup.MarginLayoutParams mlp = (ViewGroup.MarginLayoutParams) lp;
            mlp.leftMargin = margin;
            mlp.bottomMargin = margin;
        }
        binding.ivCouplePartner.setLayoutParams(lp);
        binding.ivCouplePartner.setVisibility(View.VISIBLE);
        Glide.with(context)
                .load(partnerImage)
                .circleCrop()
                .placeholder(R.drawable.profile_placeholder)
                .into(binding.ivCouplePartner);
    }

    private void handleSpeakingAnimation(PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, ItemSeatBinding binding) {
        if (seatItem.isIsSpeaking() && seatItem.getUserId() != null && seatItem.getUserId().equalsIgnoreCase(sessionManager.getUser().getId())) {
            binding.animationView1.setVisibility(View.VISIBLE);
            new Handler().postDelayed(() -> binding.animationView1.setVisibility(View.GONE), 3000);
        }
    }

    private void startAnimation(ItemSeatBinding binding) {
        binding.animationView1.setVisibility(View.VISIBLE);
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            binding.animationView1.setVisibility(View.GONE);
        }, 1500);
    }

    private void stopAnimation(ItemSeatBinding binding) {
        binding.animationView1.setVisibility(View.GONE);
    }

    public String getNameText(PkAudioLiveUserRoot.UsersItem.SeatItem seatItem) {
        return seatItem.isReserved() ? seatItem.getName() : String.valueOf(seatItem.getPosition() + 1);
    }

    public void addData(List<PkAudioLiveUserRoot.UsersItem.SeatItem> seat) {
        if (seat == null || seat.isEmpty()) {
            return;
        }
        int startPosition = seatList.size();
        seatList.addAll(seat);
        currentSeatCount = seatList.size();
        notifyItemRangeInserted(startPosition, seat.size());
    }

    public void updateData(List<PkAudioLiveUserRoot.UsersItem.SeatItem> seat) {
        seatList.clear();
        if (seat != null) {
            seatList.addAll(seat);
        }
        currentSeatCount = seatList.size();
        checkMuteValues();
        notifyDataSetChanged();
    }

    public void clear() {
        seatList.clear();
        notifyDataSetChanged();
    }

    public List<PkAudioLiveUserRoot.UsersItem.SeatItem> getList() {
        return seatList;
    }

    public class SeatHolder extends RecyclerView.ViewHolder {
        ItemSeatBinding binding;

        public SeatHolder(ItemSeatBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }
    }

    public void checkMuteValues() {
        for (int i = 0; i < seatList.size(); i++) {
            PkAudioLiveUserRoot.UsersItem.SeatItem seatItem = seatList.get(i);
            Log.d(TAG, "Position: " + i + " | isMute: " + seatItem.isMute());
        }
    }
    
    /**
     * Display Host/Admin role badge on seat
     */
    private void displayRoleBadge(PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, ItemSeatBinding binding) {
        if (!seatItem.isReserved() || seatItem.getUserId() == null || seatItem.getUserId().isEmpty()) {
            // Empty seat - hide badge
            binding.tvAdminBadge.setVisibility(View.GONE);
            return;
        }
        
        if (adminPermissionManager == null || currentRoomId == null || hostUserId == null) {
            // No admin manager - hide badge
            binding.tvAdminBadge.setVisibility(View.GONE);
            return;
        }
        
        String userId = seatItem.getUserId();
        
        // Check if user is Host
        if (userId.equals(hostUserId)) {
            binding.tvAdminBadge.setText("Host");
            binding.tvAdminBadge.setBackgroundResource(R.drawable.bg_host_badge);
            binding.tvAdminBadge.setVisibility(View.VISIBLE);
            Log.d(TAG, "displayRoleBadge: Showing HOST badge for " + userId);
        }
        // Check if user is Admin
        else if (adminPermissionManager.isAdmin(currentRoomId, userId)) {
            binding.tvAdminBadge.setText("Admin");
            binding.tvAdminBadge.setBackgroundResource(R.drawable.bg_set_admin_btn);
            binding.tvAdminBadge.setVisibility(View.VISIBLE);
            Log.d(TAG, "displayRoleBadge: Showing ADMIN badge for " + userId);
        }
        // Regular member
        else {
            binding.tvAdminBadge.setVisibility(View.GONE);
            Log.d(TAG, "displayRoleBadge: Hiding badge for regular member " + userId);
        }
    }

    private void applySeatSizing(ItemSeatBinding binding) {
        int seatHeight = dpToPx(getSeatHeightDp());
        int micIconSize = dpToPx(currentSeatCount >= 20 ? 14 : (currentSeatCount >= 16 ? 16 : 18));
        float nameTextSp = currentSeatCount >= 20 ? 10f : (currentSeatCount >= 16 ? 11f : 12f);
        float badgeTextSp = currentSeatCount >= 20 ? 7f : 8f;

        ViewGroup.LayoutParams seatParams = binding.laySeat.getLayoutParams();
        seatParams.height = seatHeight;
        binding.laySeat.setLayoutParams(seatParams);

        ViewGroup.LayoutParams animationParams = binding.animationView1.getLayoutParams();
        animationParams.width = seatHeight;
        animationParams.height = seatHeight;
        binding.animationView1.setLayoutParams(animationParams);

        ViewGroup.LayoutParams muteParams = binding.ivMute.getLayoutParams();
        muteParams.width = micIconSize;
        muteParams.height = micIconSize;
        binding.ivMute.setLayoutParams(muteParams);

        binding.nameCount.setTextSize(TypedValue.COMPLEX_UNIT_SP, nameTextSp);
        binding.tvAdminBadge.setTextSize(TypedValue.COMPLEX_UNIT_SP, badgeTextSp);
    }

    private int getSeatHeightDp() {
        if (currentSeatCount >= 20) {
            return 72;
        }
        if (currentSeatCount >= 16) {
            return 84;
        }
        return 100;
    }

    private int getAvatarSizeDp() {
        if (currentSeatCount >= 20) {
            return 54;
        }
        if (currentSeatCount >= 16) {
            return 64;
        }
        return 75;
    }

    private int dpToPx(int dp) {
        return (int) (dp * context.getResources().getDisplayMetrics().density);
    }


    public interface onSeatClick {
        void OnClickSeat(PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, int position);


    }
}
