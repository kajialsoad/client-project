package com.live.luplive.adapter;

import android.view.LayoutInflater;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.databinding.ItemRvprofileBinding;
import com.live.luplive.modelclass.ProfileRoot;

import java.util.List;

public class ProfileAdapter extends ListAdapter<ProfileRoot, ProfileAdapter.MyViewHolder> {

    private OnItemClickListener onItemClickListener;

    public ProfileAdapter() {
        super(DIFF_CALLBACK);
    }

    public ProfileAdapter(@NonNull List<ProfileRoot> list, @NonNull OnItemClickListener listener) {
        super(DIFF_CALLBACK);
        submitList(list);
        this.onItemClickListener = listener;
    }

    private static final DiffUtil.ItemCallback<ProfileRoot> DIFF_CALLBACK = new DiffUtil.ItemCallback<>() {
        @Override
        public boolean areItemsTheSame(@NonNull ProfileRoot oldItem, @NonNull ProfileRoot newItem) {
            return oldItem.getGetText().equals(newItem.getGetText())
                    && oldItem.getGetImages() == newItem.getGetImages();
        }

        @Override
        public boolean areContentsTheSame(@NonNull ProfileRoot oldItem, @NonNull ProfileRoot newItem) {
            return oldItem.equals(newItem);
        }
    };

    @NonNull
    @Override
    public MyViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        LayoutInflater inflater = LayoutInflater.from(parent.getContext());
        ItemRvprofileBinding binding = ItemRvprofileBinding.inflate(inflater, parent, false);
        return new MyViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull MyViewHolder holder, int position) {
        ProfileRoot item = getItem(position);
        holder.bind(item);
    }

    class MyViewHolder extends RecyclerView.ViewHolder {
        private final ItemRvprofileBinding binding;

        MyViewHolder(ItemRvprofileBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }

        void bind(ProfileRoot item) {
            binding.ivAgency.setImageResource(item.getGetImages());
            binding.tvAgency.setText(item.getGetText());

            itemView.setOnClickListener(v -> {
                if (onItemClickListener != null) {
                    onItemClickListener.onClick(item.getGetText());
                }
            });
        }
    }

    public interface OnItemClickListener {
        void onClick(String type);
    }
}
