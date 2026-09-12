package com.live.luplive.profile.adapter;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.live.luplive.R;
import com.live.luplive.databinding.ItemCoinSellerBinding;
import com.live.luplive.profile.modelclass.CoinSellerRoot;

public class CoinSellerListAdapter extends ListAdapter<CoinSellerRoot.CoinSellerItem, CoinSellerListAdapter.CoinSellerViewHolder> {

    private OnCoinSellerClickListener onCoinSellerClickListener;

    public CoinSellerListAdapter() {
        super(DIFF_CALLBACK);
    }

    public void setOnCoinPlanClickListener(OnCoinSellerClickListener listener) {
        this.onCoinSellerClickListener = listener;
    }

    @NonNull
    @Override
    public CoinSellerViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemCoinSellerBinding binding = ItemCoinSellerBinding.inflate(
                LayoutInflater.from(parent.getContext()),
                parent,
                false
        );
        return new CoinSellerViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull CoinSellerViewHolder holder, int position) {
        holder.bind(getItem(position));
    }

    public static final DiffUtil.ItemCallback<CoinSellerRoot.CoinSellerItem> DIFF_CALLBACK =
            new DiffUtil.ItemCallback<>() {
                @Override
                public boolean areItemsTheSame(@NonNull CoinSellerRoot.CoinSellerItem oldItem, @NonNull CoinSellerRoot.CoinSellerItem newItem) {
                    return (oldItem.getId() != null && oldItem.getId().equals(newItem.getId())) ||
                            (oldItem.getUniqueId() != null && oldItem.getUniqueId().equals(newItem.getUniqueId()));
                }

                @Override
                public boolean areContentsTheSame(@NonNull CoinSellerRoot.CoinSellerItem oldItem, @NonNull CoinSellerRoot.CoinSellerItem newItem) {
                    return oldItem.equals(newItem);
                }
            };

    public interface OnCoinSellerClickListener {
        void onCoinSellerClick(@NonNull CoinSellerRoot.CoinSellerItem item);
    }

    class CoinSellerViewHolder extends RecyclerView.ViewHolder {
        private final ItemCoinSellerBinding binding;

        CoinSellerViewHolder(ItemCoinSellerBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }

        void bind(CoinSellerRoot.CoinSellerItem item) {
            if (item == null) return;
            Context context = binding.getRoot().getContext();

            // Name + Flag
            String flag = item.getCountryFlag();
            String nameText = (item.getName() != null ? item.getName() : context.getString(R.string.unknown)) +
                    (flag != null && !flag.isEmpty() ? " " + flag : "");
            binding.nameCoinSeller.setText(nameText);

            // Verified Badge
            binding.ivVerifiedBadge.setVisibility(item.isVerified() ? View.VISIBLE : View.GONE);

            // Unique ID
            String uniqueId = item.getUniqueId();
            binding.tvSellerId.setText(uniqueId.isEmpty()
                    ? context.getString(R.string.seller_id_unavailable)
                    : String.format("ID: %s", uniqueId));

            // 3 Columns GMV & Balance
            binding.tv7DaysGmv.setText(item.getGmv7Days());
            binding.tvTotalGmv.setText(item.getGmvTotal());
            binding.tvAccountBalance.setText(item.getAccountBalance());

            // Badges
            binding.tvCoinVolume.setText(item.getCoinVolume());
            binding.tvOrderCount.setText(item.getOrderCount());
            binding.tvSuccessRate.setText(item.getSuccessRate());

            // WhatsApp Info
            String mobile = item.getMobileNo();
            if (mobile != null && !mobile.isEmpty()) {
                binding.tvWhatsappNumber.setText(String.format("WhatsApp: %s", mobile));
            } else {
                binding.tvWhatsappNumber.setText(context.getString(R.string.whatsapp_number_unavailable));
            }

            // Image
            if (item.getImage() != null && !item.getImage().isEmpty()) {
                Glide.with(context)
                        .load(item.getImage())
                        .placeholder(R.drawable.img1)
                        .error(R.drawable.img1)
                        .into(binding.profileCoinSeller);
            } else {
                binding.profileCoinSeller.setImageResource(R.drawable.img1);
            }

            // Send message button action
            binding.btnSendMessage.setOnClickListener(v -> {
                if (onCoinSellerClickListener != null) {
                    onCoinSellerClickListener.onCoinSellerClick(item);
                }
            });

            binding.getRoot().setOnClickListener(v -> {
                if (onCoinSellerClickListener != null) {
                    onCoinSellerClickListener.onCoinSellerClick(item);
                }
            });
        }
    }
}
