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
import com.google.android.material.button.MaterialButton;
import com.live.luplive.R;
import com.live.luplive.share.model.RoomMemberShare;

import java.util.ArrayList;
import java.util.List;

public class RoomMembersShareAdapter extends RecyclerView.Adapter<RoomMembersShareAdapter.ViewHolder> {

    private final Context context;
    private final List<RoomMemberShare> list = new ArrayList<>();
    private final OnMemberSendListener listener;

    public interface OnMemberSendListener {
        void onSendClick(RoomMemberShare member);
    }

    public RoomMembersShareAdapter(Context context, OnMemberSendListener listener) {
        this.context = context;
        this.listener = listener;
    }

    public void setData(List<RoomMemberShare> data) {
        this.list.clear();
        if (data != null) this.list.addAll(data);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_share_room_member, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        RoomMemberShare member = list.get(position);
        holder.tvMemberName.setText(member.getName());
        holder.tvMemberStatus.setText(member.isOnline() ? "Online" : "Offline");

        Glide.with(context)
                .load(member.getImage())
                .placeholder(R.drawable.profile_placeholder)
                .error(R.drawable.profile_placeholder)
                .circleCrop()
                .into(holder.imgMemberAvatar);

        holder.viewMemberOnlineDot.setVisibility(member.isOnline() ? View.VISIBLE : View.GONE);

        holder.btnSendMember.setOnClickListener(v -> {
            if (listener != null) listener.onSendClick(member);
        });
    }

    @Override
    public int getItemCount() {
        return list.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        ImageView imgMemberAvatar;
        View viewMemberOnlineDot;
        TextView tvMemberName;
        TextView tvMemberStatus;
        MaterialButton btnSendMember;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            imgMemberAvatar = itemView.findViewById(R.id.imgMemberAvatar);
            viewMemberOnlineDot = itemView.findViewById(R.id.viewMemberOnlineDot);
            tvMemberName = itemView.findViewById(R.id.tvMemberName);
            tvMemberStatus = itemView.findViewById(R.id.tvMemberStatus);
            btnSendMember = itemView.findViewById(R.id.btnSendMember);
        }
    }
}
