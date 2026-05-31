package com.live.luplive.live.adapter;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.view.LayoutInflater;
import android.view.ViewGroup;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.resource.drawable.DrawableTransitionOptions;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.databinding.ItemRecieveGiftBinding;
import com.live.luplive.live.model.GiftRoot;

import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

public class GiftReceiveAdapter extends RecyclerView.Adapter<GiftReceiveAdapter.GiftViewHolder> {

    private final Context context;
    private final List<GiftRoot.GiftItem> giftList = new ArrayList<>();
    private final Handler handler = new Handler(Looper.getMainLooper());

    public GiftReceiveAdapter(Context context) {
        this.context = context.getApplicationContext();
    }

    @NonNull
    @Override
    public GiftViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemRecieveGiftBinding binding = DataBindingUtil.inflate(
                LayoutInflater.from(parent.getContext()),
                R.layout.item_recieve_gift,
                parent,
                false);
        return new GiftViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull GiftViewHolder holder, int position) {
        GiftRoot.GiftItem giftItem = getGiftItemAt(position);
        if (giftItem == null) return;

        Animation animLtoR = AnimationUtils.loadAnimation(context, R.anim.anim_slide_left_to_right_gift);
        holder.binding.layoutGiftAni.startAnimation(animLtoR);
        holder.binding.layoutGiftAni.setVisibility(android.view.View.VISIBLE);

        holder.binding.name.setText(giftItem.getName() != null ? giftItem.getName() : "");

        String receiverNames = "";
        if (giftItem.getReceiverUserName() != null && !giftItem.getReceiverUserName().isEmpty()) {
            receiverNames = giftItem.getReceiverUserName().toString()
                    .replace("[", "")
                    .replace("]", "");
        }
        String notificationText = giftItem.getMessage();
        if (notificationText != null && !notificationText.trim().isEmpty()) {
            holder.binding.tvReceivername.setText(notificationText);
        } else if (giftItem.getCount() > 1) {
            holder.binding.tvReceivername.setText("sent x" + giftItem.getCount() + " gifts to " + receiverNames);
        } else {
            holder.binding.tvReceivername.setText(context.getString(R.string.send_a_gift_to) + " " + receiverNames);
        }

        // Load gift image with Glide
        try {
            String rawImage = giftItem.getPreviewMediaPath();
            String imageUrl = rawImage.startsWith("http://") || rawImage.startsWith("https://")
                    ? rawImage
                    : BuildConfig.BASE_URL + rawImage;
            if (imageUrl.endsWith(".gif")) {
                Glide.with(context)
                        .asGif()
                        .load(imageUrl)
                        .transition(DrawableTransitionOptions.withCrossFade())
                        .circleCrop()
                        .into(holder.binding.gift);
            } else {
                Glide.with(context)
                        .load(imageUrl)
                        .transition(DrawableTransitionOptions.withCrossFade())
                        .circleCrop()
                        .into(holder.binding.gift);
            }
        } catch (Exception e) {
            holder.binding.gift.setImageDrawable(null);
        }

        // Load gift count image
        try {
            int countImageRes = RayziUtils.getImageFromNumber(giftItem.getCount());
            if (countImageRes != 0) {
                Glide.with(context)
                        .load(countImageRes)
                        .into(holder.binding.imgGiftCount);
            } else {
                holder.binding.imgGiftCount.setImageDrawable(null);
            }
        } catch (Exception e) {
            holder.binding.imgGiftCount.setImageDrawable(null);
        }

        handler.postDelayed(() -> {
            if (holder.binding != null) {
                holder.binding.layoutGiftAni.clearAnimation();
                holder.binding.layoutGiftAni.setVisibility(android.view.View.GONE);
            }
        }, 4000);
    }

    @Override
    public int getItemCount() {
        return giftList.size();
    }

    private GiftRoot.GiftItem getGiftItemAt(int position) {
        if (position < 0 || position >= giftList.size()) return null;
        return giftList.get(position);
    }

    /**
     * Remove a gift item safely by reference equality or id equality if available.
     */
    public void remove(@NonNull GiftRoot.GiftItem gift) {
        if (gift == null || giftList.isEmpty()) return;
        int removeIndex = -1;
        for (int i = 0; i < giftList.size(); i++) {
            if (giftList.get(i) == gift) {
                removeIndex = i;
                break;
            }
        }
        if (removeIndex >= 0) {
            giftList.remove(removeIndex);
            notifyItemRemoved(removeIndex);
        }
    }

    /**
     * Add gift items safely and notify properly.
     */
    public void addData(@NonNull List<GiftRoot.GiftItem> gifts) {
        if (gifts == null || gifts.isEmpty()) return;
        int startPosition = giftList.size();
        giftList.addAll(gifts);
        notifyItemRangeInserted(startPosition, gifts.size());
    }

    public void addGift(@NonNull GiftRoot.GiftItem gift) {
        if (gift == null) return;
        giftList.add(0, gift);
        notifyItemInserted(0);
        if (giftList.size() > 4) {
            int lastIndex = giftList.size() - 1;
            giftList.remove(lastIndex);
            notifyItemRemoved(lastIndex);
        }
        handler.postDelayed(() -> remove(gift), 4000);
    }

    public void clear() {
        giftList.clear();
        notifyDataSetChanged();
    }

    static class GiftViewHolder extends RecyclerView.ViewHolder {
        final ItemRecieveGiftBinding binding;

        GiftViewHolder(@NonNull ItemRecieveGiftBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }
    }
}
