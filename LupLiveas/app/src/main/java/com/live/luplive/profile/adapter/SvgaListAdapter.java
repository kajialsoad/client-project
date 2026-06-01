package com.live.luplive.profile.adapter;

import android.content.Context;
import android.graphics.drawable.Drawable;
import android.text.TextUtils;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.ItemSvgaListBinding;
import com.live.luplive.profile.modelclass.SvgaListRoot;
import com.live.luplive.utils.RelationMediaRenderer;

public class SvgaListAdapter extends ListAdapter<SvgaListRoot.DataItem, SvgaListAdapter.SvgaViewHolder> {
    private static final String TAG = "SvgaListAdapter";

    private Context context;
    private SessionManager sessionManager;
    private onSvgaClickListener onSvgaClickListener;

    public SvgaListAdapter() {
        super(DIFF_CALLBACK);
    }

    public void setOnSvgaClickListener(SvgaListAdapter.onSvgaClickListener onSvgaClickListener) {
        this.onSvgaClickListener = onSvgaClickListener;
    }

    @NonNull
    @Override
    public SvgaViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        context = parent.getContext();
        sessionManager = new SessionManager(context);
        View view = LayoutInflater.from(context).inflate(R.layout.item_svga_list, parent, false);
        return new SvgaViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull SvgaViewHolder holder, int position) {
        holder.setData(getItem(position));
    }

    public class SvgaViewHolder extends RecyclerView.ViewHolder {
        ItemSvgaListBinding binding;

        public SvgaViewHolder(@NonNull View itemView) {
            super(itemView);
            binding = ItemSvgaListBinding.bind(itemView);
        }

        public void setData(SvgaListRoot.DataItem svgaItem) {
            binding.svgaName.setText(svgaItem.getName());
            binding.priceDiamonds.setText(RayziUtils.formatCoin(svgaItem.getDiamond()));
            String validationTag = svgaItem.getValidationTag();
            binding.validationTag.setText(TextUtils.isEmpty(validationTag) ? "" : " /" + validationTag);

            String thumb = !TextUtils.isEmpty(svgaItem.getThumbnail()) ? svgaItem.getThumbnail() : svgaItem.getImage();
            if (TextUtils.isEmpty(thumb)) {
                RelationMediaRenderer.clear(binding.svgImage);
                binding.svgImage.setImageResource(R.drawable.bg_placeholder_defult);
            } else {
                RelationMediaRenderer.render(context, binding.svgImage, thumb, R.drawable.bg_placeholder_defult);
            }

            Log.d(TAG, "setData: isPurchase=" + svgaItem.isIsPurchase() + ", isSelected=" + svgaItem.isIsSelected());

            if (svgaItem.isRewardOwned() && !svgaItem.isRewardActive()) {
                String rewardStatusLabel = !TextUtils.isEmpty(svgaItem.getRewardStatusLabel()) ? svgaItem.getRewardStatusLabel() : "Expired";
                binding.btnPurchase.setText(rewardStatusLabel);
                binding.btnPurchase.setBackground(ContextCompat.getDrawable(binding.getRoot().getContext(), R.drawable.bg_btn_purchase_store));
                binding.btnPurchase.setCompoundDrawablesWithIntrinsicBounds(null, null, null, null);
                binding.btnPurchase.setTextColor(ContextCompat.getColor(binding.getRoot().getContext(), R.color.white));
                binding.btnPurchase.setEnabled(false);
            } else if (svgaItem.isIsPurchase()) {
                if (svgaItem.isIsSelected()) {
                    binding.btnPurchase.setText(R.string.unequip);
                    binding.btnPurchase.setBackground(ContextCompat.getDrawable(binding.getRoot().getContext(), R.drawable.selected_btn_bg));
                    Drawable endDrawable = ContextCompat.getDrawable(binding.getRoot().getContext(), R.drawable.icon_selected);
                    binding.btnPurchase.setCompoundDrawablesWithIntrinsicBounds(null, null, endDrawable, null);
                    binding.btnPurchase.setTextColor(android.graphics.Color.parseColor("#FF5757"));
                } else {
                    binding.btnPurchase.setText(R.string.equip);
                    binding.btnPurchase.setBackground(ContextCompat.getDrawable(binding.getRoot().getContext(), R.drawable.btn_bg_outline_primary));
                    binding.btnPurchase.setCompoundDrawablesWithIntrinsicBounds(null, null, null, null);
                    binding.btnPurchase.setTextColor(android.graphics.Color.parseColor("#00B3FF"));
                }
            } else {
                if (svgaItem.getDiamond() > 0) {
                    binding.btnPurchase.setText(R.string.purchase);
                } else {
                    binding.btnPurchase.setText(R.string.unlock_now);
                }
                binding.btnPurchase.setBackground(ContextCompat.getDrawable(binding.getRoot().getContext(), R.drawable.bg_btn_purchase_store));
                Drawable startDrawable = ContextCompat.getDrawable(binding.getRoot().getContext(), R.drawable.ic_lock_purchase);
                binding.btnPurchase.setCompoundDrawablesWithIntrinsicBounds(startDrawable, null, null, null);
                binding.btnPurchase.setTextColor(ContextCompat.getColor(binding.getRoot().getContext(), R.color.white));
                binding.btnPurchase.setEnabled(true);
            }

            binding.btnPurchase.setOnClickListener(v -> {
                if (svgaItem.isRewardOwned() && !svgaItem.isRewardActive()) {
                    return;
                }
                if (svgaItem.isIsPurchase() && !svgaItem.isIsSelected()) {
                    for (SvgaListRoot.DataItem item : getCurrentList()) {
                        item.setSelected(false);
                    }
                }
                if (onSvgaClickListener != null)
                    onSvgaClickListener.onPurchaseClick(svgaItem, binding);
            });

            binding.svgImage.setOnClickListener(v -> {
                if (onSvgaClickListener != null)
                    onSvgaClickListener.onSvgaClick(svgaItem);
            });

            binding.svgaPreviewBtn.setOnClickListener(v -> {
                if (onSvgaClickListener != null)
                    onSvgaClickListener.onSvgaClick(svgaItem);
            });
        }
    }

    public interface onSvgaClickListener {
        void onPurchaseClick(SvgaListRoot.DataItem svgaItem, ItemSvgaListBinding binding);
        void onSvgaClick(SvgaListRoot.DataItem svgaItem);
    }

    private static final DiffUtil.ItemCallback<SvgaListRoot.DataItem> DIFF_CALLBACK =
            new DiffUtil.ItemCallback<>() {
                @Override
                public boolean areItemsTheSame(@NonNull SvgaListRoot.DataItem oldItem, @NonNull SvgaListRoot.DataItem newItem) {
                    return oldItem.getId().equals(newItem.getId());
                }

                @Override
                public boolean areContentsTheSame(@NonNull SvgaListRoot.DataItem oldItem, @NonNull SvgaListRoot.DataItem newItem) {
                    return oldItem.equals(newItem);
                }
            };
}
