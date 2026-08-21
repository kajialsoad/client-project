package com.live.luplive.share.adapter;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.live.luplive.R;
import com.live.luplive.share.model.InviteSummaryRoot.RecentInviteItem;

import java.util.ArrayList;
import java.util.List;

public class RecentInvitesAdapter extends RecyclerView.Adapter<RecentInvitesAdapter.ViewHolder> {

    private final Context context;
    private final List<RecentInviteItem> list = new ArrayList<>();

    public RecentInvitesAdapter(Context context) {
        this.context = context;
    }

    public void setData(List<RecentInviteItem> data) {
        this.list.clear();
        if (data != null) this.list.addAll(data);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_recent_invite, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        RecentInviteItem item = list.get(position);
        holder.tvInviteeName.setText(item.getName());
        holder.tvInviteeTime.setText(item.getTimeAgo());
        holder.tvInviteeStatus.setText(item.getStatus());

        if ("Registered".equalsIgnoreCase(item.getStatus())) {
            holder.tvInviteeStatus.setBackgroundResource(R.drawable.bg_badge_registered);
            holder.tvInviteeStatus.setTextColor(0xFF22C55E);
        } else {
            holder.tvInviteeStatus.setBackgroundResource(R.drawable.bg_badge_pending);
            holder.tvInviteeStatus.setTextColor(0xFFEAB308);
        }

        Glide.with(context)
                .load(item.getImage())
                .placeholder(R.drawable.profile_placeholder)
                .error(R.drawable.profile_placeholder)
                .circleCrop()
                .into(holder.imgInviteeAvatar);
    }

    @Override
    public int getItemCount() {
        return list.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        ImageView imgInviteeAvatar;
        TextView tvInviteeName;
        TextView tvInviteeTime;
        TextView tvInviteeStatus;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            imgInviteeAvatar = itemView.findViewById(R.id.imgInviteeAvatar);
            tvInviteeName = itemView.findViewById(R.id.tvInviteeName);
            tvInviteeTime = itemView.findViewById(R.id.tvInviteeTime);
            tvInviteeStatus = itemView.findViewById(R.id.tvInviteeStatus);
        }
    }
}
