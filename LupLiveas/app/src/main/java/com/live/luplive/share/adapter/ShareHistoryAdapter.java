package com.live.luplive.share.adapter;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;
import com.live.luplive.share.model.ShareHistoryRoot.ShareHistoryItem;

import java.util.ArrayList;
import java.util.List;

public class ShareHistoryAdapter extends RecyclerView.Adapter<ShareHistoryAdapter.ViewHolder> {

    private final List<ShareHistoryItem> list = new ArrayList<>();

    public void setData(List<ShareHistoryItem> data) {
        list.clear();
        if (data != null) {
            list.addAll(data);
        }
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_share_history, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        ShareHistoryItem item = list.get(position);
        holder.tvShareDate.setText(item.getDate());
        holder.tvShareTo.setText(item.getSharedTo());
        holder.tvShareContent.setText(item.getContent());
        holder.tvShareStatus.setText(item.getStatus());
    }

    @Override
    public int getItemCount() {
        return list.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvShareDate;
        TextView tvShareTo;
        TextView tvShareContent;
        TextView tvShareStatus;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            tvShareDate = itemView.findViewById(R.id.tvShareDate);
            tvShareTo = itemView.findViewById(R.id.tvShareTo);
            tvShareContent = itemView.findViewById(R.id.tvShareContent);
            tvShareStatus = itemView.findViewById(R.id.tvShareStatus);
        }
    }
}
