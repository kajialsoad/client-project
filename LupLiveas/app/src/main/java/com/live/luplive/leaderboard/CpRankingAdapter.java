package com.live.luplive.leaderboard;

import android.content.Context;
import android.graphics.Color;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;
import com.live.luplive.utils.UserProfileImageView;

import java.util.List;

public class CpRankingAdapter extends RecyclerView.Adapter<CpRankingAdapter.ViewHolder> {

    public static class CpPairItem {
        public final int rank;
        public final String user1Name;
        public final String user2Name;
        public final String starCount;
        public final String avatarUrl1;
        public final String avatarUrl2;

        public CpPairItem(int rank, String user1Name, String user2Name, String starCount,
                          String avatarUrl1, String avatarUrl2) {
            this.rank = rank;
            this.user1Name = user1Name;
            this.user2Name = user2Name;
            this.starCount = starCount;
            this.avatarUrl1 = avatarUrl1;
            this.avatarUrl2 = avatarUrl2;
        }
    }

    private final Context context;
    private final List<CpPairItem> items;
    private boolean isCpMode = true;

    public CpRankingAdapter(Context context, List<CpPairItem> items) {
        this.context = context;
        this.items = items;
    }

    public void setCpMode(boolean isCpMode) {
        this.isCpMode = isCpMode;
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context)
                .inflate(R.layout.item_cp_ranking_pair, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        CpPairItem item = items.get(position);

        // Rank badge
        String badgeText = item.rank <= 3 ? "TOP" + item.rank : "TOP" + item.rank;
        holder.tvRankBadge.setText(badgeText);

        // Badge style by rank
        switch (item.rank) {
            case 1:
                holder.tvRankBadge.setTextColor(Color.parseColor("#1A1400"));
                holder.tvRankBadge.setBackgroundResource(R.drawable.bg_cp_ranking_badge_top1);
                break;
            case 2:
                holder.tvRankBadge.setTextColor(Color.WHITE);
                holder.tvRankBadge.setBackgroundResource(R.drawable.bg_cp_ranking_badge_top2);
                break;
            case 3:
                holder.tvRankBadge.setTextColor(Color.WHITE);
                holder.tvRankBadge.setBackgroundResource(R.drawable.bg_cp_ranking_badge_top3);
                break;
            default:
                holder.tvRankBadge.setTextColor(Color.parseColor("#FF8E9CA3"));
                holder.tvRankBadge.setBackground(null);
                break;
        }

        holder.tvUser1Name.setText(item.user1Name);
        holder.tvUser2Name.setText(item.user2Name);
        holder.tvStarCount.setText("❤ " + item.starCount);

        if (holder.ivAvatar1 != null) {
            holder.ivAvatar1.setUserImage(item.avatarUrl1, null);
        }
        if (holder.ivAvatar2 != null) {
            holder.ivAvatar2.setUserImage(item.avatarUrl2, null);
        }

        // Show/hide couple frame overlay
        if (holder.ivCoupleFrame != null) {
            holder.ivCoupleFrame.setVisibility(isCpMode ? View.VISIBLE : View.GONE);
        }
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvRankBadge;
        UserProfileImageView ivAvatar1;
        UserProfileImageView ivAvatar2;
        ImageView ivCoupleFrame;
        TextView tvUser1Name;
        TextView tvUser2Name;
        TextView tvStarCount;

        ViewHolder(@NonNull View itemView) {
            super(itemView);
            tvRankBadge  = itemView.findViewById(R.id.tvRankBadge);
            ivAvatar1    = itemView.findViewById(R.id.ivAvatar1);
            ivAvatar2    = itemView.findViewById(R.id.ivAvatar2);
            ivCoupleFrame = itemView.findViewById(R.id.ivCoupleFrame);
            tvUser1Name  = itemView.findViewById(R.id.tvUser1Name);
            tvUser2Name  = itemView.findViewById(R.id.tvUser2Name);
            tvStarCount  = itemView.findViewById(R.id.tvStarCount);
        }
    }
}
