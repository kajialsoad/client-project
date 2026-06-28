package com.live.luplive.utils;

import android.app.Activity;
import android.content.Context;
import android.graphics.drawable.Drawable;
import android.util.AttributeSet;
import android.util.Log;
import android.view.LayoutInflater;
import android.widget.RelativeLayout;

import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.DataSource;
import com.bumptech.glide.load.engine.GlideException;
import com.bumptech.glide.request.RequestListener;
import com.bumptech.glide.request.target.Target;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.databinding.ItemUserprofileImageviewBinding;

public class UserProfileImageView extends RelativeLayout {

    ItemUserprofileImageviewBinding binding;
    
    // Standard padding for consistent frame size across all pages (matches audio room host seat)
    private static final int STANDARD_FRAME_PADDING = 20;

    public UserProfileImageView(Context context) {
        super(context);
        init();
    }

    public UserProfileImageView(Context context, AttributeSet attrs) {
        super(context, attrs);
        init(attrs);
    }


    public UserProfileImageView(Context context, AttributeSet attrs, int defStyleAttr) {
        super(context, attrs, defStyleAttr);
        init(attrs);
    }

    public UserProfileImageView(Context context, AttributeSet attrs, int defStyleAttr, int defStyleRes) {
        super(context, attrs, defStyleAttr, defStyleRes);
        init(attrs);
    }

    private void init(AttributeSet attrs) {
        binding = DataBindingUtil.inflate(LayoutInflater.from(getContext()), R.layout.item_userprofile_imageview, null, false);
        binding.imguser.setBackground(ContextCompat.getDrawable(getContext(), R.drawable.profile_round_bg));
        addView(binding.getRoot(), new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT));
    }

    private void init() {
        binding = DataBindingUtil.inflate(LayoutInflater.from(getContext()), R.layout.item_userprofile_imageview, null, false);
        addView(binding.getRoot(), new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT));
    }

    /**
     * Sets user profile image with avatar frame using standard padding
     * @param profileImage URL of the profile image
     * @param avatarFrame URL of the avatar frame
     */
    public void setUserImage(String profileImage, String avatarFrame) {
        setUserImage(profileImage, avatarFrame, STANDARD_FRAME_PADDING);
    }

    /**
     * Sets user profile image with avatar frame using custom padding
     * @param profileImage URL of the profile image
     * @param avatarFrame URL of the avatar frame
     * @param padding Custom padding value (use standard method for consistency)
     * @deprecated Use setUserImage(String, String) for consistent frame sizing
     */
    private boolean canLoadImages() {
        Context ctx = getContext();
        if (ctx instanceof Activity) {
            Activity activity = (Activity) ctx;
            return !activity.isDestroyed() && !activity.isFinishing();
        }
        return ctx != null;
    }

    @Deprecated
    public void setUserImage(String profileImage, String avatarFrame, int padding) {
        if (binding == null || !canLoadImages()) {
            return;
        }
        if (profileImage != null && !profileImage.isEmpty()) {
            Glide.with(this).load(profileImage).placeholder(R.drawable.profile_placeholder).circleCrop().into(binding.imguser);
        }
        if (avatarFrame != null && !avatarFrame.isEmpty()) {
            binding.imgvip.setVisibility(VISIBLE);
            binding.imguser.setPadding(padding, padding, padding, padding);
            binding.imguser.setBackground(ContextCompat.getDrawable(getContext(), R.color.transparent));

            Glide.with(this)
                        .load(BuildConfig.BASE_URL + avatarFrame)
                        .listener(new RequestListener<Drawable>() {
                            @Override
                            public boolean onLoadFailed(@Nullable GlideException e, Object model, Target<Drawable> target, boolean isFirstResource) {
                                Log.d("Glide", "❌ Load failed: " + profileImage);
                                binding.imgvip.setVisibility(GONE);
                                return false;
                            }

                            @Override
                            public boolean onResourceReady(Drawable resource, Object model, Target<Drawable> target, DataSource dataSource, boolean isFirstResource) {
                                Log.d("Glide", "✅ Loaded from: " + dataSource.name()); // MEMORY, DISK, or REMOTE
                                return false;
                            }
                        })
                        .into(binding.imgvip);

        } else {
            binding.imgvip.setVisibility(GONE);
            binding.imguser.setPadding(1, 1, 1, 1);
            binding.imguser.setBackground(ContextCompat.getDrawable(getContext(), R.drawable.profile_round_bg));
        }
    }

    /**
     * Shows the couple partner's avatar inside the small ring of a CP (couple) frame.
     * Pass null/empty to hide it.
     *
     * @param partnerImage URL of the couple partner's profile image
     */
    public void setCouplePartner(String partnerImage) {
        if (binding == null) {
            return;
        }
        if (partnerImage == null || partnerImage.isEmpty() || !canLoadImages()) {
            binding.ivCouplePartner.setVisibility(GONE);
            try {
                Glide.with(this).clear(binding.ivCouplePartner);
            } catch (Exception ignored) {
            }
            return;
        }

        binding.ivCouplePartner.post(() -> {
            int frameSize = binding.imgvip.getWidth();
            if (frameSize > 0) {
                int insetSize = Math.max(dpToPx(16), Math.round(frameSize * 0.30f));
                int margin = Math.round(frameSize * 0.12f);
                RelativeLayout.LayoutParams lp = (RelativeLayout.LayoutParams) binding.ivCouplePartner.getLayoutParams();
                lp.width = insetSize;
                lp.height = insetSize;
                lp.leftMargin = margin;
                lp.bottomMargin = margin;
                binding.ivCouplePartner.setLayoutParams(lp);
            }
            binding.ivCouplePartner.setVisibility(VISIBLE);
            Glide.with(this)
                    .load(partnerImage)
                    .circleCrop()
                    .placeholder(R.drawable.profile_placeholder)
                    .into(binding.ivCouplePartner);
        });
    }

    private int dpToPx(int dp) {
        return (int) (dp * getResources().getDisplayMetrics().density);
    }
}
