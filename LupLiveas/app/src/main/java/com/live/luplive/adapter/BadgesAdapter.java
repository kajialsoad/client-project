package com.live.luplive.adapter;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;


import com.bumptech.glide.Glide;
import com.live.luplive.databinding.UserBadgesBinding;
import com.live.luplive.modelclass.BadgeResponse;

import java.util.List;

public class BadgesAdapter extends RecyclerView.Adapter<BadgesAdapter.Holder> {

    List<BadgeResponse.BadgeData> list;
    Context context;
    Callback callback;

    public BadgesAdapter(List<BadgeResponse.BadgeData> list, Context context, Callback callback) {
        this.list = list;
        this.context = context;
        this.callback = callback;
    }

    public interface Callback {
        void openBadge(BadgeResponse.BadgeData detail);
    }

    @NonNull
    @Override
    public Holder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        UserBadgesBinding binding = UserBadgesBinding.inflate(LayoutInflater.from(parent.getContext()), parent, false);
        return new Holder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull Holder holder, int position) {
        if (list != null && list.size() != 0) {
            if (list.get(position).getBadge() != null) {
                holder.binding.badgesName.setText(list.get(position).getBadge().getName());

                Glide.with(context).load(list.get(position).getBadge().getImage()).into(holder.binding.imageviewData);



                holder.itemView.setOnClickListener(view -> callback.openBadge(list.get(position)));
            }
        }
    }

    @Override
    public int getItemCount() {
        return (list != null ? list.size() : 0);
    }

    public static class Holder extends RecyclerView.ViewHolder {
        private final UserBadgesBinding binding;

        public Holder(@NonNull UserBadgesBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }
    }
}
