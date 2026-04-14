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

public class AddedMusicAdapter extends RecyclerView.Adapter<AddedMusicAdapter.MusicViewHolder> {

    private List<MusicModel> addedMusicList;
    private OnMusicActionListener listener;
    private String currentPlayingMusicId = "";
    private boolean isPaused = false;

    public interface OnMusicActionListener {
        void onPlayClick(MusicModel music, int position);
        void onRemoveClick(MusicModel music, int position);
    }

    public AddedMusicAdapter(OnMusicActionListener listener) {
        this.addedMusicList = new ArrayList<>();
        this.listener = listener;
    }

    public void setAddedMusicList(List<MusicModel> list) {
        this.addedMusicList = list;
        notifyDataSetChanged();
    }

    public void addMusic(MusicModel music) {
        if (!addedMusicList.contains(music)) {
            addedMusicList.add(music);
            notifyItemInserted(addedMusicList.size() - 1);
        }
    }

    public void removeMusic(MusicModel music) {
        int position = addedMusicList.indexOf(music);
        if (position != -1) {
            addedMusicList.remove(position);
            notifyItemRemoved(position);
        }
    }

    public void setCurrentPlayingMusic(String musicId) {
        this.currentPlayingMusicId = musicId;
        this.isPaused = false;
        notifyDataSetChanged();
    }
    
    public void setMusicPaused(boolean paused) {
        this.isPaused = paused;
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public MusicViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_added_music, parent, false);
        return new MusicViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull MusicViewHolder holder, int position) {
        MusicModel music = addedMusicList.get(position);
        holder.bind(music, position);
    }

    @Override
    public int getItemCount() {
        return addedMusicList.size();
    }

    class MusicViewHolder extends RecyclerView.ViewHolder {
        TextView tvMusicName, tvMusicDuration;
        ImageView btnPlay, btnRemove;

        public MusicViewHolder(@NonNull View itemView) {
            super(itemView);
            tvMusicName = itemView.findViewById(R.id.tvMusicName);
            tvMusicDuration = itemView.findViewById(R.id.tvMusicDuration);
            btnPlay = itemView.findViewById(R.id.btnPlay);
            btnRemove = itemView.findViewById(R.id.btnRemove);
        }

        public void bind(MusicModel music, int position) {
            tvMusicName.setText(music.getName());
            tvMusicDuration.setText(music.getDuration());

            // Set play/pause icon based on playing status
            if (music.getId().equals(currentPlayingMusicId) && !isPaused) {
                btnPlay.setImageResource(R.drawable.ic_pause);
            } else {
                btnPlay.setImageResource(R.drawable.ic_play);
            }

            btnPlay.setOnClickListener(v -> {
                if (listener != null) {
                    listener.onPlayClick(music, position);
                }
            });

            btnRemove.setOnClickListener(v -> {
                if (listener != null) {
                    listener.onRemoveClick(music, position);
                }
            });
        }
    }
}
