package com.live.luplive.live.adapter

import android.animation.AnimatorSet
import android.animation.ObjectAnimator
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ImageView
import android.widget.TextView
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.RecyclerView
import com.live.luplive.R

data class MusicEffect(val name: String, val iconRes: Int)

class MusicEffectAdapter(
    private val onEffectSelected: (MusicEffect?) -> Unit
) : RecyclerView.Adapter<MusicEffectAdapter.EffectViewHolder>() {

    private var selectedEffectName: String? = null

    val effects = listOf(
        MusicEffect("None",       R.drawable.icon_none),
        MusicEffect("Reverb",     R.drawable.ic_effects),
        MusicEffect("Concert",    R.drawable.ic_effect),
        MusicEffect("KTV",        R.drawable.ic_music),
        MusicEffect("Ethereal",   R.drawable.icon_music_note),
        MusicEffect("Hall",       R.drawable.icon_pause_music),
    )

    fun setSelectedEffect(name: String?) {
        val oldName = selectedEffectName
        selectedEffectName = name
        effects.forEachIndexed { i, e ->
            if (e.name == oldName || e.name == name) notifyItemChanged(i)
        }
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): EffectViewHolder {
        val view = LayoutInflater.from(parent.context)
            .inflate(R.layout.item_music_effect, parent, false)
        return EffectViewHolder(view)
    }

    override fun onBindViewHolder(holder: EffectViewHolder, position: Int) {
        holder.bind(effects[position])
    }

    override fun getItemCount() = effects.size

    inner class EffectViewHolder(itemView: View) : RecyclerView.ViewHolder(itemView) {
        private val tvName: TextView = itemView.findViewById(R.id.tvEffectName)
        private val ivIcon: ImageView = itemView.findViewById(R.id.ivEffectIcon)
        private val container: View = itemView.findViewById(R.id.effectContainer)

        fun bind(effect: MusicEffect) {
            tvName.text = effect.name
            ivIcon.setImageResource(effect.iconRes)

            val isSelected = effect.name == selectedEffectName
            if (isSelected) {
                container.setBackgroundResource(R.drawable.bg_effect_selected)
                ivIcon.setColorFilter(ContextCompat.getColor(itemView.context, R.color.tintColor))
                tvName.setTextColor(ContextCompat.getColor(itemView.context, R.color.tintColor))
            } else {
                container.setBackgroundResource(R.drawable.bg_effect_unselected)
                ivIcon.clearColorFilter()
                tvName.setTextColor(ContextCompat.getColor(itemView.context, android.R.color.white))
            }

            container.setOnClickListener {
                animateSelectEffect(container)
                onEffectSelected(if (isSelected) null else effect)
            }
        }

        private fun animateSelectEffect(view: View) {
            val scaleX = ObjectAnimator.ofFloat(view, "scaleX", 1f, 0.88f, 1f)
            val scaleY = ObjectAnimator.ofFloat(view, "scaleY", 1f, 0.88f, 1f)
            AnimatorSet().apply {
                playTogether(scaleX, scaleY)
                duration = 200
                start()
            }
        }
    }
}
