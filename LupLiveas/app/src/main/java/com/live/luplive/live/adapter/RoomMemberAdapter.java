package com.live.luplive.live.adapter;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.live.luplive.MainApplication;
import com.live.luplive.R;

import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

public class RoomMemberAdapter extends RecyclerView.Adapter<RoomMemberAdapter.ViewHolder> {

    private final Context context;
    private final List<MemberItem> members = new ArrayList<>();
    private OnMemberClickListener listener;
    private String hostUserId;

    public interface OnMemberClickListener {
        void onMemberClick(String userId);
    }

    public RoomMemberAdapter(Context context) {
        this.context = context;
    }

    public void setOnMemberClickListener(OnMemberClickListener listener) {
        this.listener = listener;
    }

    public void setHostUserId(String hostUserId) {
        this.hostUserId = hostUserId;
    }

    public void setData(List<MemberItem> data) {
        members.clear();
        if (data != null) {
            members.addAll(data);
        }
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_room_member, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        MemberItem item = members.get(position);

        holder.tvMemberName.setText(item.name != null ? item.name : "User");
        holder.tvMemberId.setText(item.uniqueId != null ? "ID: " + item.uniqueId : "");

        // Load profile image
        if (item.image != null && !item.image.isEmpty()) {
            Glide.with(context)
                    .load(item.image)
                    .apply(MainApplication.requestOptions)
                    .circleCrop()
                    .into(holder.ivMemberImage);
        }

        // Show role badge
        if (hostUserId != null && hostUserId.equalsIgnoreCase(item.userId)) {
            holder.tvMemberBadge.setVisibility(View.VISIBLE);
            holder.tvMemberBadge.setText("Room Owner");
            holder.tvMemberBadge.setBackgroundResource(R.drawable.bg_host_badge);
        } else if (item.role != null && !item.role.isEmpty()) {
            holder.tvMemberBadge.setVisibility(View.VISIBLE);
            if ("admin".equalsIgnoreCase(item.role)) {
                holder.tvMemberBadge.setText("Admin");
                holder.tvMemberBadge.setBackgroundResource(R.drawable.bg_set_admin_btn);
            } else if ("owner".equalsIgnoreCase(item.role)) {
                holder.tvMemberBadge.setText("Room Owner");
                holder.tvMemberBadge.setBackgroundResource(R.drawable.bg_host_badge);
            } else {
                holder.tvMemberBadge.setText(item.role);
            }
        } else {
            holder.tvMemberBadge.setVisibility(View.GONE);
        }

        // Level badge
        if (item.level > 0) {
            holder.layoutMemberLevel.setVisibility(View.VISIBLE);
            holder.tvMemberLevel.setText("Lv." + item.level);
        } else {
            holder.layoutMemberLevel.setVisibility(View.GONE);
        }

        holder.itemView.setOnClickListener(v -> {
            if (listener != null && item.userId != null) {
                listener.onMemberClick(item.userId);
            }
        });
    }

    @Override
    public int getItemCount() {
        return members.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        ImageView ivMemberImage;
        TextView tvMemberName;
        TextView tvMemberBadge;
        TextView tvMemberId;
        LinearLayout layoutMemberLevel;
        TextView tvMemberLevel;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            ivMemberImage = itemView.findViewById(R.id.ivMemberImage);
            tvMemberName = itemView.findViewById(R.id.tvMemberName);
            tvMemberBadge = itemView.findViewById(R.id.tvMemberBadge);
            tvMemberId = itemView.findViewById(R.id.tvMemberId);
            layoutMemberLevel = itemView.findViewById(R.id.layoutMemberLevel);
            tvMemberLevel = itemView.findViewById(R.id.tvMemberLevel);
        }
    }

    /**
     * Data class for member list items
     */
    public static class MemberItem {
        public String userId;
        public String name;
        public String image;
        public String uniqueId;
        public String role; // "owner", "admin", or null for regular member
        public int level;

        public MemberItem(String userId, String name, String image, String uniqueId, String role, int level) {
            this.userId = userId;
            this.name = name;
            this.image = image;
            this.uniqueId = uniqueId;
            this.role = role;
            this.level = level;
        }

        public static MemberItem fromJson(JSONObject json, String role) {
            return new MemberItem(
                    json.optString("_id", json.optString("userId", "")),
                    json.optString("name", "User"),
                    json.optString("image", ""),
                    json.optString("uniqueId", ""),
                    role,
                    json.optInt("level", 0)
            );
        }
    }
}
