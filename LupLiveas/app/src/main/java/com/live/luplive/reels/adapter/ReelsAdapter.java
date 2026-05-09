package com.live.luplive.reels.adapter;

import android.util.Log;
import android.view.GestureDetector;
import android.view.LayoutInflater;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;
import com.live.luplive.databinding.ItemReelsBinding;
import com.live.luplive.reels.model.ReliteRoot;
import com.live.luplive.utils.like.LikeButton;
import com.live.luplive.utils.like.OnLikeListener;

public class ReelsAdapter extends ListAdapter<ReliteRoot.VideoItem, ReelsAdapter.ReelsViewHolder> {
    private int playAtPosition = RecyclerView.NO_POSITION;
    private OnReelsVideoAdapterListener listener;

    public ReelsAdapter() {
        super(DIFF_CALLBACK);
    }

    public void setListener(OnReelsVideoAdapterListener listener) {
        this.listener = listener;
    }


    public void playVideoAt(int newPosition) {
        if (playAtPosition == newPosition) return;

        int oldPosition = playAtPosition;
        playAtPosition = newPosition;

        if (oldPosition != RecyclerView.NO_POSITION) {
            notifyItemChanged(oldPosition);
        }
        notifyItemChanged(newPosition);
    }


    @Override
    public ReelsViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        LayoutInflater inflater = LayoutInflater.from(parent.getContext());
        ItemReelsBinding binding = ItemReelsBinding.inflate(inflater, parent, false);
        return new ReelsViewHolder(binding, this); // pass adapter reference
    }


    @Override
    public void onBindViewHolder(@NonNull ReelsViewHolder holder, int position) {
        holder.bind(getItem(position), position);
    }

    public static class ReelsViewHolder extends RecyclerView.ViewHolder {
        private final ItemReelsBinding binding;
        private final ReelsAdapter adapter;

        public ReelsViewHolder(ItemReelsBinding binding, ReelsAdapter adapter) {
            super(binding.getRoot());
            this.binding = binding;
            this.adapter = adapter;
        }

        public ItemReelsBinding getBinding() {
            return binding;
        }

        void bind(ReliteRoot.VideoItem reel, int position) {
            if (reel == null) return;

            // Use standard frame padding for consistency across all pages
            binding.imgUser.setUserImage(reel.getUserImage(), reel.getAvatarFrameImage());

            binding.imgSong.setUserImage(reel.getUserImage(), "");
            binding.tvUserName.setText(reel.getName());
            binding.tvDescription.setText(reel.getCaption());
            binding.tvLikeCount.setText(String.valueOf(reel.getLikeCount()));
            binding.tvCommentCount.setText(String.valueOf(reel.getComment()));
            binding.lytComments.setVisibility(reel.isAllowComment() ? View.VISIBLE : View.GONE);
            binding.likebtn.setLiked(reel.isLike());

            if (position == adapter.playAtPosition) {
                binding.buffering.setVisibility(View.VISIBLE);
                Animation animation = AnimationUtils.loadAnimation(binding.getRoot().getContext(), R.anim.slow_rotate);
                adapter.listener.onItemClick(binding, adapter.playAtPosition, 1);
                binding.lytSound.startAnimation(animation);
            }


            setupListeners(reel, position);
        }

        private void setupListeners(ReliteRoot.VideoItem reel, int position) {
            binding.tvLikeCount.setOnClickListener(v -> adapter.listener.onClickLikeList(reel));
            binding.tvCommentCount.setOnClickListener(v -> adapter.listener.onClickCommentList(reel, position));
            binding.imgShare.setOnClickListener(v -> adapter.listener.onClickShare(reel));
            binding.btnReport.setOnClickListener(v -> adapter.listener.onClickReport(reel));
            binding.imgUser.setOnClickListener(v -> adapter.listener.onClickUser(reel));
            binding.imgComment.setOnClickListener(v -> adapter.listener.onClickCommentList(reel, position));
            binding.tvDescription.setOnMentionClickListener((view, text) -> adapter.listener.onMentionClick(text.toString()));

            binding.likebtn.setOnLikeListener(new OnLikeListener() {
                @Override
                public void liked(LikeButton likeButton) {
                    adapter.listener.onClickLike(binding, position, reel);
                }

                @Override
                public void unLiked(LikeButton likeButton) {
                    adapter.listener.onClickLike(binding, position, reel);
                }
            });

            GestureDetector detector = new GestureDetector(binding.getRoot().getContext(),
                    new GestureDetector.SimpleOnGestureListener() {
                        @Override
                        public boolean onDown(MotionEvent e) {
                            Log.d("Gesture", "onDown");
                            return true;
                        }

                        @Override
                        public boolean onSingleTapConfirmed(MotionEvent e) {
                            Log.d("Gesture", "onSingleTapConfirmed");
                            adapter.listener.onItemClick(binding, position, 2);
                            return true;
                        }

                        @Override
                        public boolean onDoubleTap(MotionEvent e) {
                            Log.d("Gesture", "onDoubleTap");
                            adapter.listener.onDoubleClick(reel, e, binding);
                            return true;
                        }
                    });


            binding.playerView.setOnTouchListener((v, event) -> {
                Log.d("Touch", "Event: " + event.getAction());
                return detector.onTouchEvent(event);
            });


        }
    }

    public static final DiffUtil.ItemCallback<ReliteRoot.VideoItem> DIFF_CALLBACK = new DiffUtil.ItemCallback<ReliteRoot.VideoItem>() {
        @Override
        public boolean areItemsTheSame(@NonNull ReliteRoot.VideoItem oldItem, @NonNull ReliteRoot.VideoItem newItem) {
            return oldItem.getId().equals(newItem.getId());
        }

        @Override
        public boolean areContentsTheSame(@NonNull ReliteRoot.VideoItem oldItem, @NonNull ReliteRoot.VideoItem newItem) {
            return oldItem.getLikeCount() == newItem.getLikeCount()
                    && oldItem.getComment() == newItem.getComment()
                    && oldItem.isLike() == newItem.isLike()
                    && oldItem.getCaption().equals(newItem.getCaption())
                    && oldItem.getName().equals(newItem.getName())
                    && oldItem.getUserImage().equals(newItem.getUserImage())
                    && oldItem.getAvatarFrameImage().equals(newItem.getAvatarFrameImage())
                    && oldItem.isAllowComment() == newItem.isAllowComment();
        }
    };


    public interface OnReelsVideoAdapterListener {
        void onItemClick(ItemReelsBinding binding, int pos, int type);

        void onClickUser(ReliteRoot.VideoItem reel);

        void onClickShare(ReliteRoot.VideoItem reel);

        void onClickCommentList(ReliteRoot.VideoItem reel, int pos);

        void onClickLikeList(ReliteRoot.VideoItem reel);

        void onHashTagClick(String hashTag);

        void onMentionClick(String userName);

        void onDoubleClick(ReliteRoot.VideoItem reel, MotionEvent e, ItemReelsBinding binding);

        void onClickLike(ItemReelsBinding binding, int pos, ReliteRoot.VideoItem reel);

        void onClickReport(ReliteRoot.VideoItem reel);
    }

}
