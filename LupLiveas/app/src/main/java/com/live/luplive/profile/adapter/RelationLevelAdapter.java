package com.live.luplive.profile.adapter;

import android.content.Context;
import android.graphics.Color;
import android.graphics.Typeface;
import android.view.LayoutInflater;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;
import com.live.luplive.databinding.ItemRelationLevelBinding;
import com.live.luplive.profile.modelclass.RelationLevelRoot;
import com.live.luplive.utils.RelationMediaRenderer;

import java.util.ArrayList;
import java.util.List;

public class RelationLevelAdapter extends RecyclerView.Adapter<RelationLevelAdapter.ViewHolder> {

    public interface OnLevelClickListener {
        void onLevelClick(int position, RelationLevelRoot.RelationLevelItem item);
    }

    private final Context context;
    private final List<RelationLevelRoot.RelationLevelItem> levels = new ArrayList<>();
    private final OnLevelClickListener listener;
    private int selectedIndex = -1;

    public RelationLevelAdapter(Context context, OnLevelClickListener listener) {
        this.context = context;
        this.listener = listener;
    }

    public void submitList(List<RelationLevelRoot.RelationLevelItem> newLevels, int newSelectedIndex) {
        this.levels.clear();
        if (newLevels != null) {
            this.levels.addAll(newLevels);
        }
        this.selectedIndex = newSelectedIndex;
        notifyDataSetChanged();
    }

    public void setSelectedIndex(int index) {
        if (this.selectedIndex == index) return;
        int oldIndex = this.selectedIndex;
        this.selectedIndex = index;
        if (oldIndex >= 0 && oldIndex < levels.size()) {
            notifyItemChanged(oldIndex);
        }
        if (selectedIndex >= 0 && selectedIndex < levels.size()) {
            notifyItemChanged(selectedIndex);
        }
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemRelationLevelBinding binding = ItemRelationLevelBinding.inflate(
                LayoutInflater.from(parent.getContext()), parent, false);
        return new ViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        holder.bind(levels.get(position), position == selectedIndex);
    }

    @Override
    public int getItemCount() {
        return levels.size();
    }

    class ViewHolder extends RecyclerView.ViewHolder {
        private final ItemRelationLevelBinding binding;

        ViewHolder(ItemRelationLevelBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }

        void bind(RelationLevelRoot.RelationLevelItem item, boolean isSelected) {
            binding.tvRelationGemName.setText(item.getName());

            RelationMediaRenderer.render(context, binding.ivRelationGem, item.getImage(), R.drawable.bg_media_transparent, false);

            if (isSelected) {
                binding.ivRelationGem.animate().scaleX(1.15f).scaleY(1.15f).alpha(1.0f).setDuration(200).start();
                binding.tvRelationGemName.setTextColor(Color.parseColor("#FFF5B0"));
                binding.tvRelationGemName.setTypeface(null, Typeface.BOLD);
            } else {
                binding.ivRelationGem.animate().scaleX(1.0f).scaleY(1.0f).alpha(0.6f).setDuration(200).start();
                binding.tvRelationGemName.setTextColor(Color.parseColor("#E6FFFFFF"));
                binding.tvRelationGemName.setTypeface(null, Typeface.NORMAL);
            }

            itemView.setOnClickListener(v -> {
                int pos = getAdapterPosition();
                if (pos != RecyclerView.NO_POSITION && listener != null) {
                    listener.onLevelClick(pos, levels.get(pos));
                }
            });
        }
    }
}
