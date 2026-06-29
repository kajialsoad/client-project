package com.live.luplive.live.bottomsheet;


import android.content.Context;
import android.util.Log;
import android.view.LayoutInflater;
import android.widget.FrameLayout;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.engine.DiskCacheStrategy;
import com.live.luplive.R;
import com.live.luplive.databinding.BottomSheetReactionsBinding;
import com.live.luplive.live.adapter.ReactionGridAdapter;
import com.live.luplive.live.model.ReactionRoot;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;

import java.util.List;

public class BottomSheetReactions {

    private static final String TAG = "BottomSheetReactions";

    private final BottomSheetDialog bottomSheetDialog;
    private final BottomSheetReactionsBinding binding;
    private final ReactionGridAdapter reactionGridAdapter;

    private OnReactionClickListener onReactionClickListener;

    public BottomSheetReactions(@NonNull Context context) {
        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);

        if (bottomSheetDialog.getWindow() != null) {
            bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        binding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.bottom_sheet_reactions, null, false);
        bottomSheetDialog.setContentView(binding.getRoot());

        bottomSheetDialog.setOnShowListener(dialog -> {
            BottomSheetDialog d = (BottomSheetDialog) dialog;
            FrameLayout bottomSheet = d.findViewById(com.google.android.material.R.id.design_bottom_sheet);
            if (bottomSheet != null) {
                BottomSheetBehavior<FrameLayout> behavior = BottomSheetBehavior.from(bottomSheet);
                behavior.setState(BottomSheetBehavior.STATE_EXPANDED);
            } else {
                Log.w(TAG, "Bottom sheet FrameLayout is null!");
            }
        });

        reactionGridAdapter = new ReactionGridAdapter();
        binding.rvEmoji.setAdapter(reactionGridAdapter);

        binding.btnClose.setOnClickListener(v -> bottomSheetDialog.dismiss());

        reactionGridAdapter.setOnReactionClickListener(reaction -> {
            if (onReactionClickListener != null && reaction != null) {
                onReactionClickListener.onReactionClick(reaction);
            }
            if (bottomSheetDialog.isShowing()) {
                bottomSheetDialog.dismiss();
            }
        });
    }

    public void setOnReactionClickListener(OnReactionClickListener listener) {
        this.onReactionClickListener = listener;
    }

    public OnReactionClickListener getOnReactionClickListener() {
        return onReactionClickListener;
    }

    public void loadData(List<ReactionRoot.DataItem> data) {
        if (data == null) {
            Log.w(TAG, "loadData called with null data list.");
            return;
        }
        preloadImages(data);
        reactionGridAdapter.submitList(data);

    }

    public void show() {
        if (!bottomSheetDialog.isShowing()) {
            bottomSheetDialog.show();
        } else {
            Log.d(TAG, "BottomSheetDialog already showing.");
        }
    }

    public interface OnReactionClickListener {
        void onReactionClick(@NonNull ReactionRoot.DataItem reaction);
    }

    private void preloadImages(List<ReactionRoot.DataItem> data) {
        for (ReactionRoot.DataItem item : data) {
            String imageUrl = item.getImage();
            if (imageUrl != null && !imageUrl.isEmpty()) {
                // Preload each image into the cache
                Glide.with(binding.getRoot().getContext())
                        .load(imageUrl)
                        // Cache only the original source bytes. Reaction images are animated WebP,
                        // which Glide decodes to AnimatedImageDrawable; there is no resource encoder
                        // for that type, so DiskCacheStrategy.ALL/RESOURCE throws
                        // NoResultEncoderAvailableException. DATA caches the raw bytes (what we want
                        // for a preload) and re-decodes on demand without an encoder.
                        .diskCacheStrategy(DiskCacheStrategy.DATA)
                        .preload();  // Preload the image into the cache
            }
        }
    }
}

