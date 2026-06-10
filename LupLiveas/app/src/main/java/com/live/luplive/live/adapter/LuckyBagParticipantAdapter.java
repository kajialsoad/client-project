package com.live.luplive.live.adapter;

import android.content.Context;
import android.text.TextUtils;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;
import androidx.recyclerview.widget.RecyclerView;
import com.bumptech.glide.Glide;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.databinding.ItemLuckyBagParticipantBinding;
import com.live.luplive.live.model.LuckyBagModels.ClaimItem;
import java.util.ArrayList;
import java.util.List;

public class LuckyBagParticipantAdapter extends RecyclerView.Adapter<LuckyBagParticipantAdapter.ViewHolder> {

    private final Context context;
    private final List<ClaimItem> list = new ArrayList<>();

    public LuckyBagParticipantAdapter(Context context) {
        this.context = context;
    }

    public void addData(List<ClaimItem> items) {
        if (items != null) {
            this.list.clear();
            this.list.addAll(items);
            notifyDataSetChanged();
        }
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemLuckyBagParticipantBinding binding = DataBindingUtil.inflate(
                LayoutInflater.from(context), R.layout.item_lucky_bag_participant, parent, false);
        return new ViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        ClaimItem item = list.get(position);
        holder.binding.tvParticipantName.setText(item.getName() != null ? item.getName() : "User_" + item.getUid());
        
        // Format timestamp cleanly
        if (!TextUtils.isEmpty(item.getCreatedAt())) {
            holder.binding.tvClaimTime.setText(item.getCreatedAt());
        } else {
            holder.binding.tvClaimTime.setText("");
        }

        holder.binding.tvRewardAmount.setText(String.valueOf(item.getCoins()));

        // Profile Picture
        Glide.with(context)
                .load(BuildConfig.BASE_URL + "user/profile?userId=" + item.getUserId()) // or fallback to standard profile placeholder
                .placeholder(R.drawable.profile_placeholder)
                .error(R.drawable.profile_placeholder)
                .into(holder.binding.ivParticipantAvatar);
    }

    @Override
    public int getItemCount() {
        return list.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        final ItemLuckyBagParticipantBinding binding;

        public ViewHolder(ItemLuckyBagParticipantBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }
    }
}
