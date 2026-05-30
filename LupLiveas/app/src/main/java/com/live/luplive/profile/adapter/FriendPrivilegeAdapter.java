package com.live.luplive.profile.adapter;

import android.content.Context;
import android.text.TextUtils;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.ViewGroup;
import android.widget.LinearLayout;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;
import com.live.luplive.databinding.ItemFriendPrivilegeBinding;
import com.live.luplive.utils.RelationMediaRenderer;
import com.live.luplive.utils.Urls;
import com.opensource.svgaplayer.SVGAImageView;

import java.util.ArrayList;
import java.util.List;

public class FriendPrivilegeAdapter extends RecyclerView.Adapter<FriendPrivilegeAdapter.PrivilegeViewHolder> {

    private final Context context;
    private final List<PrivilegeItem> items = new ArrayList<>();

    public FriendPrivilegeAdapter(Context context) {
        this.context = context;
    }

    public void submitList(List<PrivilegeItem> newItems) {
        items.clear();
        if (newItems != null) {
            items.addAll(newItems);
        }
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public PrivilegeViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        LayoutInflater inflater = LayoutInflater.from(parent.getContext());
        ItemFriendPrivilegeBinding binding = ItemFriendPrivilegeBinding.inflate(inflater, parent, false);
        return new PrivilegeViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull PrivilegeViewHolder holder, int position) {
        holder.bind(items.get(position));
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    class PrivilegeViewHolder extends RecyclerView.ViewHolder {
        private final ItemFriendPrivilegeBinding binding;

        PrivilegeViewHolder(ItemFriendPrivilegeBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }

        void bind(PrivilegeItem item) {
            binding.tvPrivilegeTitle.setText(item.title);
            if (TextUtils.isEmpty(item.validityLabel)) {
                binding.tvPrivilegeValidity.setVisibility(android.view.View.GONE);
                binding.tvPrivilegeValidity.setText("");
            } else {
                binding.tvPrivilegeValidity.setVisibility(android.view.View.VISIBLE);
                binding.tvPrivilegeValidity.setText(item.validityLabel);
            }
            binding.layoutPreviewContainer.removeAllViews();

            boolean isBroadcast = equalsType(item.title, "Broadcast");
            boolean isBackground = equalsType(item.title, "Friend Background");
            boolean isGift = equalsType(item.title, "Gift");
            boolean isEmoji = equalsType(item.title, "Friend Emoji");
            boolean isSpecialIcon = equalsType(item.title, "Special Icon");
            boolean isFrame = equalsType(item.title, "Frame");
            int itemWidth = getItemWidth(item, isBroadcast, isBackground, isGift, isEmoji, isSpecialIcon, isFrame);
            int itemHeight = getItemHeight(item, isBroadcast, isBackground, isGift, isEmoji, isSpecialIcon, isFrame);
            int gap = (isBroadcast || isBackground || isSpecialIcon) ? dp(14) : dp(12);

            binding.layoutPreviewContainer.setGravity(Gravity.CENTER);

            List<String> mediaPaths = item.mediaPaths != null ? item.mediaPaths : new ArrayList<>();
            for (int i = 0; i < mediaPaths.size(); i++) {
                String mediaPath = mediaPaths.get(i);

                SVGAImageView imageView = new SVGAImageView(context);
                LinearLayout.LayoutParams params = new LinearLayout.LayoutParams(itemWidth, itemHeight);
                if (i > 0) {
                    params.setMarginStart(gap);
                }
                imageView.setLayoutParams(params);
                imageView.setScaleType(android.widget.ImageView.ScaleType.FIT_CENTER);
                imageView.setBackgroundResource(R.drawable.bg_media_transparent);
                imageView.setPadding(dp(2), dp(2), dp(2), dp(2));
                binding.layoutPreviewContainer.addView(imageView);

                RelationMediaRenderer.render(
                        context,
                        imageView,
                        Urls.toAbsolute(mediaPath),
                        R.drawable.bg_media_transparent
                );
            }
        }

        private boolean equalsType(String title, String expected) {
            return title != null && title.trim().equalsIgnoreCase(expected);
        }

        private int getItemWidth(
                PrivilegeItem item,
                boolean isBroadcast,
                boolean isBackground,
                boolean isGift,
                boolean isEmoji,
                boolean isSpecialIcon,
                boolean isFrame
        ) {
            int count = item.mediaPaths == null ? 0 : item.mediaPaths.size();
            if (isBackground) {
                return count > 1 ? dp(116) : dp(160);
            }
            if (isBroadcast) {
                return count > 1 ? dp(96) : dp(132);
            }
            if (isSpecialIcon) {
                return count > 1 ? dp(94) : dp(140);
            }
            if (isGift) {
                return count > 1 ? dp(82) : dp(116);
            }
            if (isEmoji) {
                return count > 1 ? dp(82) : dp(110);
            }
            if (isFrame) {
                return count > 1 ? dp(88) : dp(120);
            }
            return count > 1 ? dp(78) : dp(100);
        }

        private int getItemHeight(
                PrivilegeItem item,
                boolean isBroadcast,
                boolean isBackground,
                boolean isGift,
                boolean isEmoji,
                boolean isSpecialIcon,
                boolean isFrame
        ) {
            int count = item.mediaPaths == null ? 0 : item.mediaPaths.size();
            if (isBackground) {
                return count > 1 ? dp(94) : dp(118);
            }
            if (isBroadcast) {
                return count > 1 ? dp(96) : dp(118);
            }
            if (isSpecialIcon) {
                return count > 1 ? dp(84) : dp(108);
            }
            if (isGift) {
                return count > 1 ? dp(82) : dp(104);
            }
            if (isEmoji) {
                return count > 1 ? dp(82) : dp(102);
            }
            if (isFrame) {
                return count > 1 ? dp(88) : dp(108);
            }
            return count > 1 ? dp(78) : dp(100);
        }

        private int dp(int value) {
            return (int) TypedValue.applyDimension(
                    TypedValue.COMPLEX_UNIT_DIP,
                    value,
                    binding.getRoot().getResources().getDisplayMetrics()
            );
        }
    }

    public static class PrivilegeItem {
        public final String title;
        public final List<String> mediaPaths;
        public final String validityLabel;

        public PrivilegeItem(String title, List<String> mediaPaths, String validityLabel) {
            this.title = title;
            this.mediaPaths = mediaPaths;
            this.validityLabel = validityLabel;
        }
    }
}
