package com.live.luplive.live.adapter;

import android.content.Context;
import android.graphics.Color;
import androidx.core.content.ContextCompat;
import android.text.TextUtils;
import android.view.LayoutInflater;
import android.view.ViewGroup;
import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;
import androidx.recyclerview.widget.RecyclerView;
import com.live.luplive.R;
import com.live.luplive.databinding.ItemLuckyBagHistoryBinding;
import com.live.luplive.live.model.LuckyBagModels.HistoryItem;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.TimeZone;

public class LuckyBagHistoryAdapter extends RecyclerView.Adapter<LuckyBagHistoryAdapter.ViewHolder> {

    public interface OnItemClickListener {
        void onItemClick(HistoryItem item);
    }

    private final Context context;
    private final List<HistoryItem> list = new ArrayList<>();
    private final boolean isSentTab;
    private OnItemClickListener listener;

    public LuckyBagHistoryAdapter(Context context, boolean isSentTab) {
        this.context = context;
        this.isSentTab = isSentTab;
    }

    public void setOnItemClickListener(OnItemClickListener listener) {
        this.listener = listener;
    }

    public void setData(List<HistoryItem> items) {
        list.clear();
        if (items != null) {
            list.addAll(items);
        }
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemLuckyBagHistoryBinding binding = DataBindingUtil.inflate(
                LayoutInflater.from(context), R.layout.item_lucky_bag_history, parent, false);
        return new ViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        HistoryItem item = list.get(position);
        ItemLuckyBagHistoryBinding binding = holder.binding;

        if (isSentTab) {
            binding.tvTitle.setText("Sent " + item.getTotalValue() + " coins");
            binding.tvSubtitle.setText(
                    (TextUtils.isEmpty(item.getRoomName()) ? "Audio Room" : item.getRoomName())
                            + " · " + item.getClaimedCount() + "/" + item.getRecipientsCount() + " claimed");
            binding.tvCoins.setText(String.valueOf(item.getTotalValue()));
        } else {
            binding.tvTitle.setText("Won from " + (TextUtils.isEmpty(item.getCreatorName()) ? "User" : item.getCreatorName()));
            binding.tvSubtitle.setText(TextUtils.isEmpty(item.getRoomName()) ? "Audio Room" : item.getRoomName());
            binding.tvCoins.setText(String.valueOf(item.getCoins()));
        }

        binding.tvTime.setText(formatDate(item.getCreatedAt()));

        String status = item.getStatus() != null ? item.getStatus() : "";
        if ("Active".equalsIgnoreCase(status)) {
            binding.tvSubtitle.setTextColor(Color.parseColor("#FFFF5A3F"));
        } else {
            binding.tvSubtitle.setTextColor(ContextCompat.getColor(context, R.color.graylight));
        }

        binding.getRoot().setOnClickListener(v -> {
            if (listener != null && !TextUtils.isEmpty(item.getLuckyBagId())) {
                listener.onItemClick(item);
            }
        });
    }

    @Override
    public int getItemCount() {
        return list.size();
    }

    private String formatDate(String raw) {
        if (TextUtils.isEmpty(raw)) return "";
        try {
            SimpleDateFormat parser = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US);
            parser.setTimeZone(TimeZone.getTimeZone("UTC"));
            Date date = parser.parse(raw);
            if (date == null) {
                parser = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US);
                parser.setTimeZone(TimeZone.getTimeZone("UTC"));
                date = parser.parse(raw);
            }
            if (date == null) return raw;
            SimpleDateFormat out = new SimpleDateFormat("dd/MM HH:mm", Locale.getDefault());
            return out.format(date);
        } catch (Exception e) {
            return raw.length() > 16 ? raw.substring(0, 16).replace("T", " ") : raw;
        }
    }

    static class ViewHolder extends RecyclerView.ViewHolder {
        final ItemLuckyBagHistoryBinding binding;

        ViewHolder(ItemLuckyBagHistoryBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }
    }
}
