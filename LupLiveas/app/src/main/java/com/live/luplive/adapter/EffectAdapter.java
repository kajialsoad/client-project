package com.live.luplive.adapter;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;

import java.util.List;

public class EffectAdapter extends RecyclerView.Adapter<EffectAdapter.VH> {

    public interface OnEffectClick {
        void onClick(int position);
    }

    private final List<String> names;
    private final List<Integer> images;
    private final OnEffectClick listener;
    private final Context mContext;
    private int selected = 0;

    public EffectAdapter(Context mContext, List<String> names, List<Integer> images, OnEffectClick listener) {
        this.mContext = mContext;
        this.names = names;
        this.images = images;
        this.listener = listener;
    }

    @NonNull
    @Override
    public VH onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_effect, parent, false);
        return new VH(v);
    }

    @Override
    public void onBindViewHolder(@NonNull VH h, int pos) {
        h.tvName.setText(names.get(pos));

        int resId = images.get(pos) == null ? 0 : images.get(pos);
        if (resId != 0) {
            h.imgEffect.setImageResource(resId);
        } else {
            // "None" – optional placeholder or clear the image
            h.imgEffect.setImageDrawable(null);
        }

        // Simple selected state styling
        // h.itemView.setAlpha(pos == selected ? 1f : 0.5f);
        h.tvName.setTextColor(pos == selected ? ContextCompat.getColor(mContext, R.color.textColor) : ContextCompat.getColor(mContext, R.color.hintColor));

        h.itemView.setOnClickListener(v -> {
            int old = selected;
            selected = h.getBindingAdapterPosition();
            notifyItemChanged(old);
            notifyItemChanged(selected);
            if (listener != null) listener.onClick(selected);
        });
    }

    @Override
    public int getItemCount() {
        return names.size();
    }

    static class VH extends RecyclerView.ViewHolder {
        final ImageView imgEffect;
        final TextView tvEffectName, tvName;

        VH(@NonNull View itemView) {
            super(itemView);
            imgEffect = itemView.findViewById(R.id.imgEffect);
            tvEffectName = itemView.findViewById(R.id.tvEffectName);
            tvName = tvEffectName; // alias
        }
    }
}

