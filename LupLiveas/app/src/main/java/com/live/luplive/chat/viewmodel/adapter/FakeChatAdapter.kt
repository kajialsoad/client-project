package com.live.luplive.chat.viewmodel.adapter

import android.util.Log
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.annotation.NonNull
import androidx.annotation.Nullable
import androidx.appcompat.widget.AppCompatImageView
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ListAdapter
import androidx.recyclerview.widget.RecyclerView
import com.bumptech.glide.Glide
import com.live.luplive.BuildConfig
import com.live.luplive.R
import com.live.luplive.chat.modelclass.ChatRootFake
import com.live.luplive.databinding.FakeItemChatBinding
import com.live.luplive.databinding.FakeItemChatGiftBinding
import com.live.luplive.databinding.FakeItemChatImageBinding
import java.util.ArrayList

class FakeChatAdapter : ListAdapter<ChatRootFake, RecyclerView.ViewHolder>(DIFF_CALLBACK) {

    private var onClickListener: OnClickListener? = null

    interface OnClickListener {
        fun onImageClick(position: Int, imageUrl: String?, mainImage: AppCompatImageView)
    }

    fun setOnClickListener(listener: OnClickListener) {
        this.onClickListener = listener
    }

    override fun getItemViewType(position: Int): Int {
        val item = getItem(position) ?: return VIEW_TYPE_TEXT
        val msg = item.message
        if (msg != null) {
            if (msg.startsWith("gift:") || msg.startsWith("gift_abs:")) return VIEW_TYPE_GIFT
            if (msg.startsWith("image:") || msg.startsWith("image_abs:")) return VIEW_TYPE_IMAGE
        }
        return VIEW_TYPE_TEXT
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): RecyclerView.ViewHolder {
        val inf = LayoutInflater.from(parent.context)
        return when (viewType) {
            VIEW_TYPE_GIFT -> GiftViewHolder(FakeItemChatGiftBinding.inflate(inf, parent, false))
            VIEW_TYPE_IMAGE -> ImageViewHolder(FakeItemChatImageBinding.inflate(inf, parent, false))
            else -> ChatTextViewHolder(FakeItemChatBinding.inflate(inf, parent, false))
        }
    }

    override fun onBindViewHolder(holder: RecyclerView.ViewHolder, position: Int) {
        val chat = getItem(position) ?: return
        when (getItemViewType(position)) {
            VIEW_TYPE_GIFT -> (holder as GiftViewHolder).bindGift(chat)
            VIEW_TYPE_IMAGE -> (holder as ImageViewHolder).bindImage(chat)
            else -> (holder as ChatTextViewHolder).bind(chat)
        }
    }

    fun addSingleMessage(msg: ChatRootFake, @Nullable commitCallback: Runnable?) {
        val newList = ArrayList(currentList)
        newList.add(msg)
        submitList(newList, commitCallback)
    }

    inner class ChatTextViewHolder(private val b: FakeItemChatBinding) : RecyclerView.ViewHolder(b.root) {
        fun bind(chat: ChatRootFake) {
            val message = chat.message ?: ""
            val avatar = chat.image ?: ""
            val avatarFrame = chat.avtarImage ?: ""

            b.tvText.text = message
            b.imgUser1.setUserImage(avatar, "", 10)
            b.imgUser2.setUserImage(avatar, avatarFrame, 10)

            val isSender = chat.flag == 1
            b.imgUser1.visibility = if (isSender) View.INVISIBLE else View.VISIBLE
            b.imgUser2.visibility = if (isSender) View.VISIBLE else View.INVISIBLE
            b.space1.visibility = if (isSender) View.VISIBLE else View.GONE
            b.space2.visibility = if (isSender) View.GONE else View.VISIBLE

            b.bubbleLayout.setBackgroundResource(
                if (isSender) R.drawable.bg_chat_bubble_sent else R.drawable.bg_chat_bubble_received
            )
            b.tvText.setTextColor(
                ContextCompat.getColor(
                    b.root.context,
                    if (isSender) R.color.white else R.color.chat_bubble_received_text
                )
            )

            // Setup time
            b.tvTime.text = "09:41 AM"
            b.tvTime.setTextColor(
                ContextCompat.getColor(
                    b.root.context,
                    if (isSender) R.color.chat_time_text_sent else R.color.chat_time_text_received
                )
            )
            b.ivReadStatus.visibility = if (isSender) View.VISIBLE else View.GONE
            b.ivReadStatus.setImageResource(R.drawable.ic_baseline_check_24)
            b.ivReadStatus.imageTintList = ContextCompat.getColorStateList(
                b.root.context,
                R.color.chat_time_text_sent
            )
        }
    }

    inner class ImageViewHolder(private val b: FakeItemChatImageBinding) : RecyclerView.ViewHolder(b.root) {
        fun bindImage(chat: ChatRootFake) {
            val avatar = chat.image ?: ""
            val avatarFrame = chat.avtarImage ?: ""
            val isSender = chat.flag == 1

            b.imgUser1.setUserImage(avatar, "", 10)
            b.imgUser2.setUserImage(avatar, avatarFrame, 10)
            b.imgUser1.visibility = if (isSender) View.INVISIBLE else View.VISIBLE
            b.imgUser2.visibility = if (isSender) View.VISIBLE else View.INVISIBLE
            b.space1.visibility = if (isSender) View.VISIBLE else View.GONE
            b.space2.visibility = if (isSender) View.GONE else View.VISIBLE

            val msg = chat.message ?: ""
            var loadUrl: String? = null
            if (msg.startsWith("image_abs:")) {
                loadUrl = msg.substring("image_abs:".length)
            } else if (msg.startsWith("image:")) {
                loadUrl = BuildConfig.BASE_URL + msg.substring("image:".length)
            }

            Glide.with(b.root)
                .load(loadUrl)
                .placeholder(R.drawable.gift_placeholder)
                .error(R.drawable.gift_placeholder)
                .into(b.mainImage)

            val tn = "chat_image_" + (loadUrl?.hashCode() ?: bindingAdapterPosition)
            ViewCompat.setTransitionName(b.mainImage, tn)

            val finalUrl = loadUrl
            b.mainImage.setOnClickListener {
                val pos = bindingAdapterPosition
                if (onClickListener != null && pos != RecyclerView.NO_POSITION) {
                    onClickListener!!.onImageClick(pos, finalUrl, b.mainImage)
                }
            }

            // Setup time underneath
            b.tvTime.text = "09:42 AM"
            b.tvTime.setTextColor(
                ContextCompat.getColor(
                    b.root.context,
                    if (isSender) R.color.chat_time_text_sent else R.color.chat_time_text_received
                )
            )
            b.ivReadStatus.visibility = if (isSender) View.VISIBLE else View.GONE
            b.ivReadStatus.setImageResource(R.drawable.ic_baseline_check_24)
            b.ivReadStatus.imageTintList = ContextCompat.getColorStateList(
                b.root.context,
                R.color.chat_time_text_sent
            )
        }
    }

    inner class GiftViewHolder(private val g: FakeItemChatGiftBinding) : RecyclerView.ViewHolder(g.root) {
        fun bindGift(chat: ChatRootFake) {
            val avatarUrl = chat.image ?: ""
            val avatarFrame = chat.avtarImage ?: ""

            g.imgUser1.setUserImage(avatarUrl, "", 10)
            g.imgUser2.setUserImage(avatarUrl, avatarFrame, 10)

            val isSender = chat.flag == 1
            g.imgUser1.visibility = if (isSender) View.INVISIBLE else View.VISIBLE
            g.imgUser2.visibility = if (isSender) View.VISIBLE else View.INVISIBLE
            g.space1.visibility = if (isSender) View.VISIBLE else View.GONE
            g.space2.visibility = if (isSender) View.GONE else View.VISIBLE

            g.giftNote.text = "🎁 " + (if (isSender) "You" else "Friend") + " sent a gift"

            val msg = chat.message ?: ""
            var loadUrl: String? = null
            if (msg.startsWith("gift_abs:")) {
                loadUrl = msg.substring("gift_abs:".length)
            } else if (msg.startsWith("gift:")) {
                loadUrl = BuildConfig.BASE_URL + msg.substring("gift:".length)
            }

            Log.d("FakeChatAdapter", "bindGift: $loadUrl")

            Glide.with(g.root)
                .load(loadUrl)
                .placeholder(R.drawable.gift_placeholder)
                .error(R.drawable.gift_placeholder)
                .centerCrop()
                .into(g.giftImage)
        }
    }

    companion object {
        private const val VIEW_TYPE_TEXT = 0
        private const val VIEW_TYPE_IMAGE = 1
        private const val VIEW_TYPE_GIFT = 4

        private val DIFF_CALLBACK = object : DiffUtil.ItemCallback<ChatRootFake>() {
            override fun areItemsTheSame(oldItem: ChatRootFake, newItem: ChatRootFake): Boolean {
                return oldItem == newItem
            }

            override fun areContentsTheSame(oldItem: ChatRootFake, newItem: ChatRootFake): Boolean {
                return oldItem == newItem
            }
        }
    }
}
