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
import com.live.luplive.share.model.SuggestedFriend;

import java.util.ArrayList;
import java.util.List;

public class SuggestedFriendsAdapter extends RecyclerView.Adapter<SuggestedFriendsAdapter.ViewHolder> {

    private final Context context;
    private final List<SuggestedFriend> list = new ArrayList<>();
    private final OnFriendClickListener listener;

    public interface OnFriendClickListener {
        void onFriendClick(SuggestedFriend friend);
    }

    public SuggestedFriendsAdapter(Context context, OnFriendClickListener listener) {
        this.context = context;
        this.listener = listener;
    }

    public void setData(List<SuggestedFriend> data) {
        this.list.clear();
        if (data != null) this.list.addAll(data);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_share_suggested_friend, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        SuggestedFriend friend = list.get(position);
        holder.tvName.setText(friend.getName());

        Glide.with(context)
                .load(friend.getImage())
                .placeholder(R.drawable.profile_placeholder)
                .error(R.drawable.profile_placeholder)
                .circleCrop()
                .into(holder.imgAvatar);

        holder.viewOnlineDot.setVisibility(friend.isOnline() ? View.VISIBLE : View.GONE);

        holder.itemView.setOnClickListener(v -> {
            if (listener != null) listener.onFriendClick(friend);
        });
    }

    @Override
    public int getItemCount() {
        return list.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        ImageView imgAvatar;
        View viewOnlineDot;
        TextView tvName;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            imgAvatar = itemView.findViewById(R.id.imgAvatar);
            viewOnlineDot = itemView.findViewById(R.id.viewOnlineDot);
            tvName = itemView.findViewById(R.id.tvName);
        }
    }
}
