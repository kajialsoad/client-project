package com.live.luplive.live.adapter;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

public class RoomRewardMilestoneAdapter extends RecyclerView.Adapter<RoomRewardMilestoneAdapter.ViewHolder> {

    private final Context context;
    private final List<Milestone> milestones = new ArrayList<>();
    private Set<Long> claimedMilestones;
    private long currentTotalCoins;
    private OnClaimListener claimListener;

    public interface OnClaimListener {
        void onClaim(long milestoneAmount, int rewardAmount);
    }

    public RoomRewardMilestoneAdapter(Context context) {
        this.context = context;
        // Default milestones
        milestones.add(new Milestone(10000, 200));
        milestones.add(new Milestone(20000, 300));
        milestones.add(new Milestone(50000, 500));
        milestones.add(new Milestone(100000, 1000));
        milestones.add(new Milestone(200000, 2000));
        milestones.add(new Milestone(500000, 5000));
        milestones.add(new Milestone(1000000, 10000));
        milestones.add(new Milestone(2000000, 20000));
        milestones.add(new Milestone(5000000, 50000));
        milestones.add(new Milestone(10000000, 100000));
    }

    public void setClaimListener(OnClaimListener listener) {
        this.claimListener = listener;
    }

    public void setClaimedMilestones(Set<Long> claimed) {
        this.claimedMilestones = claimed;
        notifyDataSetChanged();
    }

    public void setCurrentTotalCoins(long totalCoins) {
        this.currentTotalCoins = totalCoins;
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_room_reward_milestone, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        Milestone milestone = milestones.get(position);

        holder.tvMilestoneAmount.setText(formatCoin(milestone.amount));
        holder.tvMilestoneReward.setText(formatCoin(milestone.reward));

        boolean isClaimed = claimedMilestones != null && claimedMilestones.contains(milestone.amount);
        boolean canClaim = currentTotalCoins >= milestone.amount && !isClaimed;

        if (isClaimed) {
            // Already claimed - show checkmark/claimed state
            holder.ivMilestoneClaim.setAlpha(0.4f);
            holder.tvMilestoneAmount.setAlpha(0.5f);
            holder.tvMilestoneReward.setAlpha(0.5f);
            holder.ivMilestoneClaim.setOnClickListener(v ->
                    Toast.makeText(context, "Already claimed!", Toast.LENGTH_SHORT).show());
        } else if (canClaim) {
            // Can claim - highlight
            holder.ivMilestoneClaim.setAlpha(1.0f);
            holder.tvMilestoneAmount.setAlpha(1.0f);
            holder.tvMilestoneReward.setAlpha(1.0f);
            holder.ivMilestoneClaim.setOnClickListener(v -> {
                if (claimListener != null) {
                    claimListener.onClaim(milestone.amount, milestone.reward);
                }
            });
        } else {
            // Not yet reached - gray out
            holder.ivMilestoneClaim.setAlpha(0.3f);
            holder.tvMilestoneAmount.setAlpha(0.6f);
            holder.tvMilestoneReward.setAlpha(0.6f);
            holder.ivMilestoneClaim.setOnClickListener(v ->
                    Toast.makeText(context, "Need " + formatCoin(milestone.amount) + " coins to unlock", Toast.LENGTH_SHORT).show());
        }
    }

    @Override
    public int getItemCount() {
        return milestones.size();
    }

    private String formatCoin(long amount) {
        if (amount >= 1000000) {
            return (amount / 1000000) + "M";
        } else if (amount >= 1000) {
            return (amount / 1000) + "K";
        }
        return String.valueOf(amount);
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvMilestoneAmount;
        TextView tvMilestoneReward;
        ImageView ivMilestoneClaim;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            tvMilestoneAmount = itemView.findViewById(R.id.tvMilestoneAmount);
            tvMilestoneReward = itemView.findViewById(R.id.tvMilestoneReward);
            ivMilestoneClaim = itemView.findViewById(R.id.ivMilestoneClaim);
        }
    }

    public static class Milestone {
        public long amount;  // coins needed
        public int reward;   // reward coins

        public Milestone(long amount, int reward) {
            this.amount = amount;
            this.reward = reward;
        }
    }
}
