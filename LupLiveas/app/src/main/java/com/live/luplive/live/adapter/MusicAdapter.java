package com.live.luplive.live.adapter;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;
import com.live.luplive.live.model.MusicModel;

import java.util.ArrayList;
import java.util.List;

public class MusicAdapter extends RecyclerView.Adapter<MusicAdapter.MusicViewHolder> {

    private List<MusicModel> musicList;
    private List<MusicModel> musicListFull;
    private OnMusicClickListener listener;

    public interface OnMusicClickListener {
        void onMusicClick(MusicModel music, int position);
    }

    public MusicAdapter(OnMusicClickListener listener) {
        this.musicList = new ArrayList<>();
        this.musicListFull = new ArrayList<>();
        this.listener = listener;
    }

    public void setMusicList(List<MusicModel> list) {
        this.musicList = list;
        this.musicListFull = new ArrayList<>(list);
        notifyDataSetChanged();
    }

    public void filter(String query) {
        musicList.clear();
        if (query.isEmpty()) {
            musicList.addAll(musicListFull);
        } else {
            String filterPattern = query.toLowerCase().trim();
            for (MusicModel music : musicListFull) {
                if (music.getName().toLowerCase().contains(filterPattern)) {
                    musicList.add(music);
                }
            }
        }
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public MusicViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_music, parent, false);
        return new MusicViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull MusicViewHolder holder, int position) {
        MusicModel music = musicList.get(position);
        holder.bind(music, position);
    }

    @Override
    public int getItemCount() {
        return musicList.size();
    }

    class MusicViewHolder extends RecyclerView.ViewHolder {
        TextView tvMusicName, tvMusicDuration;
        ImageView btnAddRemove;

        public MusicViewHolder(@NonNull View itemView) {
            super(itemView);
            tvMusicName = itemView.findViewById(R.id.tvMusicName);
            tvMusicDuration = itemView.findViewById(R.id.tvMusicDuration);
            btnAddRemove = itemView.findViewById(R.id.btnAddRemove);
        }

        public void bind(MusicModel music, int position) {
            tvMusicName.setText(music.getName());
            tvMusicDuration.setText(music.getDuration());

            // Set icon based on added status
            if (music.isAdded()) {
                btnAddRemove.setImageResource(R.drawable.ic_remove);
            } else {
                btnAddRemove.setImageResource(R.drawable.ic_add);
            }

            btnAddRemove.setOnClickListener(v -> {
                int pos = getAdapterPosition();
                if (pos != RecyclerView.NO_ID) handleMusicClick(music, pos);
            });

            itemView.setOnClickListener(v -> {
                int pos = getAdapterPosition();
                if (pos != RecyclerView.NO_ID) handleMusicClick(music, pos);
            });
        }
        
        private void handleMusicClick(MusicModel music, int adapterPosition) {
            if (listener != null) {
                listener.onMusicClick(music, adapterPosition);
            }
            // ✅ Only notify the clicked item - do NOT reset other items
            notifyItemChanged(adapterPosition);
        }
    }
}
