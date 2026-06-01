package com.live.luplive.profile.adapter;

import android.text.TextUtils;
import android.graphics.drawable.Drawable;
import android.view.LayoutInflater;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;

import com.bumptech.glide.Glide;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.ItemAvatarListBinding;
import com.live.luplive.profile.modelclass.SvgaListRoot;

public class AvatarListAdapter extends ListAdapter<SvgaListRoot.DataItem, AvatarListAdapter.SvgaViewHolder> {

    private final SessionManager sessionManager;
    private OnAvatarClickListener onAvatarClickListener;

    public AvatarListAdapter(SessionManager sessionManager, OnAvatarClickListener listener) {
        super(DIFF_CALLBACK);
        this.sessionManager = sessionManager;
        this.onAvatarClickListener = listener;
    }

    public void setOnAvatarClickListener(OnAvatarClickListener listener) {
        this.onAvatarClickListener = listener;
    }

    @NonNull
    @Override
    public SvgaViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemAvatarListBinding binding = ItemAvatarListBinding.inflate(LayoutInflater.from(parent.getContext()), parent, false);
        return new SvgaViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull SvgaViewHolder holder, int position) {
        holder.bind(getItem(position));
    }

    class SvgaViewHolder extends androidx.recyclerview.widget.RecyclerView.ViewHolder {
        private final ItemAvatarListBinding binding;

        public SvgaViewHolder(@NonNull ItemAvatarListBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }

        public void bind(SvgaListRoot.DataItem svgaItem) {
            if (svgaItem == null) return;

            binding.svgaName.setText(svgaItem.getName());
            binding.priceDiamonds.setText(RayziUtils.formatCoin(svgaItem.getDiamond()));
            String validationTag = svgaItem.getValidationTag();
            binding.validationTag.setText(TextUtils.isEmpty(validationTag) ? "" : " /" + validationTag);

            if (sessionManager != null && sessionManager.getUser() != null) {
                Glide.with(binding.getRoot().getContext())
                        .load(sessionManager.getUser().getImage())
                        .circleCrop()
                        .into(binding.userImage);
            }

            Glide.with(binding.getRoot().getContext())
                    .load(buildAbsoluteUrl(svgaItem.getImage()))
                    .into(binding.avatarFrame);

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
                    for (int i = 0; i < getCurrentList().size(); i++) {
                        SvgaListRoot.DataItem item = getCurrentList().get(i);
                        if (item.isIsSelected()) {
                            item.setSelected(false);
                        }
                    }
                }
                onAvatarClickListener.onAvatarClick(svgaItem, binding);
            });
        }

        private String buildAbsoluteUrl(String path) {
            if (TextUtils.isEmpty(path)) {
                return "";
            }
            String normalized = path.replace("\\", "/");
            if (normalized.startsWith("http://") || normalized.startsWith("https://")) {
                return normalized;
            }
            String base = BuildConfig.BASE_URL != null ? BuildConfig.BASE_URL.trim() : "";
            if (base.endsWith("/")) {
                base = base.substring(0, base.length() - 1);
            }
            if (normalized.startsWith("/")) {
                normalized = normalized.substring(1);
            }
            return base + "/" + normalized;
        }
    }

    public interface OnAvatarClickListener {
        void onAvatarClick(SvgaListRoot.DataItem svgaItem, ItemAvatarListBinding binding);
    }

    private static final DiffUtil.ItemCallback<SvgaListRoot.DataItem> DIFF_CALLBACK =
            new DiffUtil.ItemCallback<SvgaListRoot.DataItem>() {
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
