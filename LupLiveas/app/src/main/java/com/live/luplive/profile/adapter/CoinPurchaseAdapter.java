package com.live.luplive.profile.adapter;

import android.annotation.SuppressLint;
import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.SessionManager;
import com.live.luplive.databinding.ItemPurchaseCoinBinding;
import com.live.luplive.profile.modelclass.DiamondPlanRoot;

public class CoinPurchaseAdapter extends ListAdapter<DiamondPlanRoot.DiamondPlanItem, CoinPurchaseAdapter.CoinViewHolder> {

    private final OnBuyCoinClickListener onBuyCoinClickListener;

    public CoinPurchaseAdapter(@NonNull OnBuyCoinClickListener onBuyCoinClickListener) {
        super(DIFF_CALLBACK);
        this.onBuyCoinClickListener = onBuyCoinClickListener;
    }

    @NonNull
    @Override
    public CoinViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        LayoutInflater inflater = LayoutInflater.from(parent.getContext());
        ItemPurchaseCoinBinding binding = ItemPurchaseCoinBinding.inflate(inflater, parent, false);
        return new CoinViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull CoinViewHolder holder, int position) {
        holder.bind(getItem(position));
    }

    static final DiffUtil.ItemCallback<DiamondPlanRoot.DiamondPlanItem> DIFF_CALLBACK =
            new DiffUtil.ItemCallback<>() {
                @Override
                public boolean areItemsTheSame(@NonNull DiamondPlanRoot.DiamondPlanItem oldItem, @NonNull DiamondPlanRoot.DiamondPlanItem newItem) {
                    return oldItem.getId().equals(newItem.getId());
                }

                @Override
                public boolean areContentsTheSame(@NonNull DiamondPlanRoot.DiamondPlanItem oldItem, @NonNull DiamondPlanRoot.DiamondPlanItem newItem) {
                    return oldItem.equals(newItem);
                }
            };

    public interface OnBuyCoinClickListener {
        void onBuyClick(DiamondPlanRoot.DiamondPlanItem plan);
    }

    public class CoinViewHolder extends RecyclerView.ViewHolder {
        private final ItemPurchaseCoinBinding binding;

        public CoinViewHolder(@NonNull ItemPurchaseCoinBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }

        @SuppressLint("SetTextI18n")
        public void bind(DiamondPlanRoot.DiamondPlanItem plan) {
            if (plan == null) return;

            Context context = binding.getRoot().getContext();
            SessionManager sessionManager = new SessionManager(context);

            String currencySymbol = sessionManager.getSetting().getCurrency().getSymbol() + " ";
            String price = String.valueOf(plan.getDollar());

            binding.tvCoin.setText(String.valueOf(plan.getDiamonds()));
            binding.tvAmount.setText(currencySymbol + price);

            if (plan.getTag() != null && !plan.getTag().trim().isEmpty()) {
                binding.layTag.setVisibility(View.VISIBLE);
                binding.tvTag.setText(plan.getTag());
            } else {
                binding.layTag.setVisibility(View.GONE);
            }

            binding.getRoot().setOnClickListener(v -> {
                if (getBindingAdapterPosition() != RecyclerView.NO_POSITION) {
                    onBuyCoinClickListener.onBuyClick(plan);
                }
            });
        }
    }
}

