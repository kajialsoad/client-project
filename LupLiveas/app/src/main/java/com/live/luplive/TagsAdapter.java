package com.live.luplive;


import android.content.Context;
import android.view.LayoutInflater;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.live.luplive.databinding.ItemRvAssignedTagBinding;

import java.util.List;

public class TagsAdapter extends RecyclerView.Adapter<TagsAdapter.ViewHolder> {

    private Context context;
    private List<TagsResponse.TagItem> list;

    public TagsAdapter(Context context, List<TagsResponse.TagItem> list) {
        this.context = context;
        this.list = list;
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {

        ItemRvAssignedTagBinding binding;

        public ViewHolder(ItemRvAssignedTagBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }
    }

    @NonNull
    @Override
    public TagsAdapter.ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemRvAssignedTagBinding binding = ItemRvAssignedTagBinding.inflate(
                LayoutInflater.from(parent.getContext()),
                parent,
                false
        );
        return new ViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull TagsAdapter.ViewHolder holder, int position) {

        TagsResponse.TagItem item = list.get(position);

        // Set name
        holder.binding.tvTagName.setText(item.getTag().getName());

        // Load image
        Glide.with(context)
                .load(item.getTag().getImage())
                .into(holder.binding.ivAgency);
    }

    @Override
    public int getItemCount() {
        return list.size();
    }
}

