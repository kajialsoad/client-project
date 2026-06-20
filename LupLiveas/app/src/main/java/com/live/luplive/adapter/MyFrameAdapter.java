package com.live.luplive.adapter;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;


import com.bumptech.glide.Glide;
import com.live.luplive.databinding.UserBadgesBinding;
import com.live.luplive.modelclass.MySvgaPurchaseModel;

import java.util.List;

public class MyFrameAdapter extends RecyclerView.Adapter<MyFrameAdapter.Holder> {

    List<MySvgaPurchaseModel.Data> list;
    Context context;
    Callback callback;

    public MyFrameAdapter(List<MySvgaPurchaseModel.Data> list, Context context, Callback callback) {
        this.list = list;
        this.context = context;
        this.callback = callback;
    }

    public interface Callback {
        void openBadge(MySvgaPurchaseModel.Data details);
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
            if (list.get(position).getFrame() != null) {
                holder.binding.badgesName.setText(list.get(position).getFrame().getName());

                String rawImage = list.get(position).getFrame().getImage();
                if (rawImage != null) {
                    String normalized = rawImage.replace("\\", "/");
                    String imageUrl = com.live.luplive.utils.Urls.toAbsolute(normalized);
                    if (imageUrl.toLowerCase().endsWith(".svga")) {
                        imageUrl = imageUrl.substring(0, imageUrl.length() - 5) + ".png";
                    }
                    Glide.with(context).load(imageUrl).into(holder.binding.imageviewData);
                }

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
