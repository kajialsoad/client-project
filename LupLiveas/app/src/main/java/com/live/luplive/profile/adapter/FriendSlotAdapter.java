package com.live.luplive.profile.adapter;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.CompoundButton;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Button;
import android.text.TextUtils;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;
import com.live.luplive.utils.UserProfileImageView;

import java.util.ArrayList;
import java.util.List;

public class FriendSlotAdapter extends RecyclerView.Adapter<FriendSlotAdapter.FriendSlotViewHolder> {

    public interface Listener {
        void onFriendSelected(FriendSlotItem item);
        void onFriendUnbind(FriendSlotItem item);
    }

    public static class FriendSlotItem {
        public final int slotIndex;
        public final String selfName;
        public final String selfImage;
        public final String selfFrame;
        public final String name;
        public final String image;
        public final String frame;
        public final String meta;
        public final String partnerUserId;
        public final String bindingId;
        public final String selectedLevelId;
        public final boolean isSelected;

        public FriendSlotItem(
                int slotIndex,
                String selfName,
                String selfImage,
                String selfFrame,
                String name,
                String image,
                String frame,
                String meta,
                String partnerUserId,
                String bindingId,
                String selectedLevelId,
                boolean isSelected
        ) {
            this.slotIndex = slotIndex;
            this.selfName = selfName;
            this.selfImage = selfImage;
            this.selfFrame = selfFrame;
            this.name = name;
            this.image = image;
            this.frame = frame;
            this.meta = meta;
            this.partnerUserId = partnerUserId;
            this.bindingId = bindingId;
            this.selectedLevelId = selectedLevelId;
            this.isSelected = isSelected;
        }
    }

    private final Listener listener;
    private final List<FriendSlotItem> items = new ArrayList<>();

    public FriendSlotAdapter(Listener listener) {
        this.listener = listener;
    }

    public void submitList(List<FriendSlotItem> newItems) {
        items.clear();
        if (newItems != null) {
            items.addAll(newItems);
        }
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public FriendSlotViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_friend_slot, parent, false);
        return new FriendSlotViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull FriendSlotViewHolder holder, int position) {
        FriendSlotItem item = items.get(position);
        holder.avatarSelfView.setUserImage(item.selfImage, item.selfFrame);
        holder.tvSelfName.setText(item.selfName == null || item.selfName.isEmpty() ? "You" : item.selfName);
        holder.avatarView.setUserImage(item.image, item.frame);
        holder.tvName.setText(item.name == null || item.name.isEmpty() ? "Friend" : item.name);
        if (TextUtils.isEmpty(item.meta)) {
            holder.tvMeta.setVisibility(View.GONE);
            holder.tvMeta.setText("");
        } else {
            holder.tvMeta.setVisibility(View.VISIBLE);
            holder.tvMeta.setText(item.meta);
        }
        holder.cbSelectPair.setOnCheckedChangeListener(null);
        holder.cbSelectPair.setChecked(item.isSelected);
        holder.cbSelectPair.setOnCheckedChangeListener((buttonView, isChecked) -> {
            if (listener != null && isChecked) {
                listener.onFriendSelected(item);
            }
        });
        holder.btnUnbindPair.setEnabled(!TextUtils.isEmpty(item.partnerUserId));
        holder.btnUnbindPair.setAlpha(TextUtils.isEmpty(item.partnerUserId) ? 0.5f : 1f);
        holder.btnUnbindPair.setOnClickListener(v -> {
            if (listener != null) {
                listener.onFriendUnbind(item);
            }
        });
        holder.itemView.setOnClickListener(null);
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static class FriendSlotViewHolder extends RecyclerView.ViewHolder {
        private final UserProfileImageView avatarSelfView;
        private final UserProfileImageView avatarView;
        private final ImageView ivConnector;
        private final TextView tvSelfName;
        private final TextView tvName;
        private final TextView tvMeta;
        private final CompoundButton cbSelectPair;
        private final Button btnUnbindPair;

        public FriendSlotViewHolder(@NonNull View itemView) {
            super(itemView);
            avatarSelfView = itemView.findViewById(R.id.avatarSelfView);
            avatarView = itemView.findViewById(R.id.avatarView);
            ivConnector = itemView.findViewById(R.id.ivConnector);
            tvSelfName = itemView.findViewById(R.id.tvSelfName);
            tvName = itemView.findViewById(R.id.tvName);
            tvMeta = itemView.findViewById(R.id.tvMeta);
            cbSelectPair = itemView.findViewById(R.id.cbSelectPair);
            btnUnbindPair = itemView.findViewById(R.id.btnUnbindPair);
        }
    }
}
