package com.live.luplive.live.adapter

import android.animation.ObjectAnimator
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.view.animation.AccelerateDecelerateInterpolator
import android.widget.ImageView
import android.widget.TextView
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.RecyclerView
import com.live.luplive.R
import com.live.luplive.live.model.MusicModel

class MusicPlaylistAdapter(
    private val onTrackClick: (MusicModel) -> Unit
) : RecyclerView.Adapter<MusicPlaylistAdapter.TrackViewHolder>() {

    private val tracks = mutableListOf<MusicModel>()
    private var activeTrackId: String? = null

    fun submitList(list: List<MusicModel>) {
        tracks.clear()
        tracks.addAll(list)
        notifyDataSetChanged()
    }

    fun setActiveTrack(id: String?) {
        val oldId = activeTrackId
        activeTrackId = id
        // Refresh old and new active items
        tracks.forEachIndexed { index, music ->
            if (music.getId() == oldId || music.getId() == id) {
                notifyItemChanged(index)
            }
        }
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): TrackViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_playlist_track, parent, false)
        return TrackViewHolder(view)
    }

    override fun onBindViewHolder(holder: TrackViewHolder, position: Int) {
        holder.bind(tracks[position])
    }

    override fun getItemCount() = tracks.size

    inner class TrackViewHolder(itemView: View) : RecyclerView.ViewHolder(itemView) {
        private val tvTitle: TextView = itemView.findViewById(R.id.tvTrackTitle)
        private val tvDuration: TextView = itemView.findViewById(R.id.tvTrackDuration)
        private val btnPlay: ImageView = itemView.findViewById(R.id.btnTrackPlay)

        fun bind(music: MusicModel) {
            tvTitle.text = music.getName()
            tvDuration.text = music.getDuration()

            val isActive = music.getId() == activeTrackId
            val cyanColor = android.graphics.Color.parseColor("#03DAC6")
            val darkColor = android.graphics.Color.parseColor("#333333")
            val greyColor = android.graphics.Color.parseColor("#888888")

            if (isActive) {
                btnPlay.setImageResource(R.drawable.ic_effect) // Use some equalizer icon or keep play icon tinted
                btnPlay.setColorFilter(cyanColor)
                tvTitle.setTextColor(cyanColor)
            } else {
                btnPlay.setImageResource(R.drawable.ic_play)
                btnPlay.setColorFilter(greyColor)
                tvTitle.setTextColor(darkColor)
            }

            btnPlay.setOnClickListener {
                animateButton(it)
                onTrackClick(music)
            }
            itemView.setOnClickListener {
                onTrackClick(music)
            }
        }

        private fun animateButton(view: View) {
            view.animate()
                .scaleX(0.85f).scaleY(0.85f).setDuration(80)
                .withEndAction {
                    view.animate().scaleX(1f).scaleY(1f).setDuration(80).start()
                }.start()
        }
    }
}
