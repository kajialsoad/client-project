package com.live.luplive.live.adapter;

import android.content.Context;
import android.graphics.drawable.Drawable;
import android.text.TextUtils;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.DataSource;
import com.bumptech.glide.load.engine.GlideException;
import com.bumptech.glide.RequestBuilder;
import com.bumptech.glide.request.RequestListener;
import com.bumptech.glide.request.target.Target;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.databinding.ItemEmojiGridBinding;
import com.live.luplive.live.model.GiftRoot;
import com.live.luplive.live.utils.OnEmojiSelectLister;

import java.util.ArrayList;
import java.util.List;

public class EmojiGridAdapter extends RecyclerView.Adapter<EmojiGridAdapter.EmojiViewHolder> {

    private static final String TAG = "EmojiGridAdapter";
    private Context context;
    private OnEmojiSelectLister onEmojiSelectLister;
    public final List<GiftRoot.GiftItem> giftRootDummies = new ArrayList<>();

    public OnEmojiSelectLister getOnEmojiSelectLister() {
        return onEmojiSelectLister;
    }

    public void setOnEmojiSelectLister(OnEmojiSelectLister onEmojiSelectLister) {
        this.onEmojiSelectLister = onEmojiSelectLister;
    }

    @NonNull
    @Override
    public EmojiViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        context = parent.getContext();
        LayoutInflater inflater = LayoutInflater.from(context);
        ItemEmojiGridBinding binding = ItemEmojiGridBinding.inflate(inflater, parent, false);
        return new EmojiViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull EmojiViewHolder holder, int position) {
        holder.setData(position);
    }

    @Override
    public int getItemCount() {
        return giftRootDummies.size();
    }

    /**
     * Safely adds data, clearing any previous data.
     */
    public void addData(List<?> newGifts) {
        giftRootDummies.clear();
        if (newGifts != null) {
            for (Object obj : newGifts) {
                if (obj instanceof GiftRoot.GiftItem) {
                    giftRootDummies.add((GiftRoot.GiftItem) obj);
                }
            }
        }
        notifyDataSetChanged();
    }

    class EmojiViewHolder extends RecyclerView.ViewHolder {
        private final ItemEmojiGridBinding binding;

        EmojiViewHolder(ItemEmojiGridBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }

        void setData(int position) {
            if (position < 0 || position >= giftRootDummies.size()) return;

            GiftRoot.GiftItem gift = giftRootDummies.get(position);
            if (gift == null) return;

            binding.tvCoin.setText(RayziUtils.formatCoin(gift.getCoin()));
            Glide.with(context).clear(binding.imgEmoji);
            binding.imgEmoji.setImageResource(R.drawable.emoji_heart);

            try {
                String primaryUrl = buildAbsoluteUrl(resolvePrimaryPreviewPath(gift));
                String fallbackUrl = buildAbsoluteUrl(resolveFallbackPreviewPath(gift));

                if (!TextUtils.isEmpty(primaryUrl)) {
                    RequestBuilder<Drawable> requestBuilder = Glide.with(context)
                            .load(primaryUrl)
                            .placeholder(R.drawable.loadergif)
                            .error(R.drawable.emoji_heart)
                            .listener(createImageLoadListener(primaryUrl));

                    if (!TextUtils.isEmpty(fallbackUrl) && !TextUtils.equals(primaryUrl, fallbackUrl)) {
                        requestBuilder = requestBuilder.error(
                                Glide.with(context)
                                        .load(fallbackUrl)
                                        .placeholder(R.drawable.loadergif)
                                        .error(R.drawable.emoji_heart)
                                        .listener(createImageLoadListener(fallbackUrl))
                        );
                    }

                    requestBuilder.into(binding.imgEmoji);
                }
            } catch (Exception e) {
                Log.e(TAG, "Glide image load failed", e);
            }

            binding.getRoot().setOnClickListener(v -> {
                if (onEmojiSelectLister != null) {
                    onEmojiSelectLister.onEmojiSelect(binding, gift);
                } else {
                    Log.w(TAG, "onEmojiSelectLister is null. Emoji not handled.");
                }
            });
        }

        private RequestListener<Drawable> createImageLoadListener(String url) {
            return new RequestListener<Drawable>() {
                @Override
                public boolean onLoadFailed(@Nullable GlideException e, Object model, Target<Drawable> target, boolean isFirstResource) {
                    Log.d(TAG, "❌ Load failed: " + url, e);
                    return false;
                }

                @Override
                public boolean onResourceReady(Drawable resource, Object model, Target<Drawable> target, DataSource dataSource, boolean isFirstResource) {
                    Log.d(TAG, "✅ Loaded from: " + dataSource.name() + " -> " + url);
                    return false;
                }
            };
        }

        private String resolvePrimaryPreviewPath(GiftRoot.GiftItem gift) {
            return gift.getPreviewMediaPath();
        }

        private String resolveFallbackPreviewPath(GiftRoot.GiftItem gift) {
            if (isRenderableImagePath(gift.getImage()) && !TextUtils.equals(gift.getImage(), gift.getPreviewMediaPath())) {
                return gift.getImage();
            }
            if (isRenderableImagePath(gift.getSvgaImage()) && !TextUtils.equals(gift.getSvgaImage(), gift.getPreviewMediaPath())) {
                return gift.getSvgaImage();
            }
            return "";
        }

        private boolean isRenderableImagePath(String path) {
            if (TextUtils.isEmpty(path)) {
                return false;
            }
            String lowerCasePath = path.toLowerCase();
            return !lowerCasePath.endsWith(".svga");
        }

        private String buildAbsoluteUrl(String path) {
            if (TextUtils.isEmpty(path)) {
                return "";
            }
            path = path.replace("\\", "/");
            if (path.startsWith("http://") || path.startsWith("https://")) {
                return path;
            }
            return BuildConfig.BASE_URL + path;
        }
    }
}
