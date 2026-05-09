package com.live.luplive.post.adapter;

import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.util.Log;
import android.view.GestureDetector;
import android.view.LayoutInflater;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.live.luplive.BuildConfig;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.bottomsheets.BottomSheetReport;
import com.live.luplive.bottomsheets.BottomSheetReportOption;
import com.live.luplive.databinding.ItemFeedBinding;
import com.live.luplive.guestuser.activity.GuestActivity;
import com.live.luplive.post.model.PostRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.utils.like.LikeButton;
import com.live.luplive.utils.like.OnLikeListener;

import java.util.ArrayList;
import java.util.List;

public class FeedAdapter extends ListAdapter<PostRoot.PostItem, FeedAdapter.FeedViewHolder> {

    private final Context context;
    private OnPostClickListener listener;

    public FeedAdapter(Context context) {
        super(DIFF_CALLBACK);
        this.context = context;
    }

    public void setOnPostClickListener(OnPostClickListener listener) {
        this.listener = listener;
    }

    @NonNull
    @Override
    public FeedViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        LayoutInflater inflater = LayoutInflater.from(parent.getContext());
        ItemFeedBinding binding = ItemFeedBinding.inflate(inflater, parent, false);
        return new FeedViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull FeedViewHolder holder, int position) {
        PostRoot.PostItem item = getItem(position);
        if (item != null) {
            holder.bind(item, position);
        }

//        Log.d("FeedAdapter", "Binding post: " + item.getId() + ", liked=" + item.isUserLiked() + ", count=" + item.getLikeCount());

    }

    @Override
    public void onBindViewHolder(@NonNull FeedViewHolder holder, int position, @NonNull List<Object> payloads) {
        if (!payloads.isEmpty() && payloads.contains("like_change")) {
            holder.updateLikeUI(getItem(position));
        } else {
            super.onBindViewHolder(holder, position, payloads);
        }
    }


    public void updateItem(int position, PostRoot.PostItem updatedItem) {
        List<PostRoot.PostItem> currentList = new ArrayList<>(getCurrentList());
        if (position >= 0 && position < currentList.size()) {
            currentList.set(position, updatedItem);
            submitList(currentList); // Optionally avoid this
            notifyItemChanged(position, "like_change");
        }
    }

    public interface OnPostClickListener {
        void onLikeClick(PostRoot.PostItem post, int position, ItemFeedBinding binding);
        void onCommentListClick(PostRoot.PostItem post);
        void onLikeListClick(PostRoot.PostItem post);
        void onShareClick(PostRoot.PostItem post);
        void onMentionClick(String userName);
    }

    class FeedViewHolder extends RecyclerView.ViewHolder {
        private final ItemFeedBinding binding;

        FeedViewHolder(ItemFeedBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }

        @SuppressLint("SetTextI18n")
        void bind(PostRoot.PostItem post, int position) {
            Glide.with(binding.getRoot())
                    .load(BuildConfig.BASE_URL + post.getPost())
                    .apply(MainApplication.requestOptionsFeed)
                    .placeholder(R.drawable.placeholder)
                    .into(binding.imagePost);

            GestureDetector gestureDetector = new GestureDetector(context, new GestureDetector.SimpleOnGestureListener() {
                @Override
                public boolean onDoubleTap(MotionEvent e) {
                    Log.d("DoubleTap", "Double tap detected on post: " + post.getId());
                    showHeartAnimation(binding);

                    if (!post.isUserLiked() && !post.isLikeInProgress()) {
                        if (listener != null) {
                            listener.onLikeClick(post, getAdapterPosition(), binding);
                        }
                    }
                    return true;
                }

            });

            binding.imagePost.setOnTouchListener((v, event) -> {
                gestureDetector.onTouchEvent(event);
                return false;
            });


            // Use standard frame padding for consistency across all pages
            binding.imgUser.setUserImage(post.getUserImage(), post.getAvatarFrameImage());
            binding.imgUser.setOnClickListener(v -> {
                Intent intent = new Intent(context, GuestActivity.class);
                intent.putExtra(Const.USERID, post.getUserId());
                context.startActivity(intent);
            });

            binding.tvCaption1.setText(post.getCaption());
            binding.tvCaption1.setVisibility(post.getCaption().isEmpty() ? View.GONE : View.VISIBLE);
            binding.tvLocation.setText(post.getLocation());
            binding.tvUserName.setText(post.getName());
            binding.tvTime.setText(post.getTime());
            binding.tvComments.setText(post.getComment() + " ");
            binding.tvLikes.setText(post.getLikeCount() + " ");
            binding.svgWebView.setVisibility(post.getLocation() == null ? View.GONE : View.VISIBLE);

            binding.tvCaption1.setHashtagEnabled(true);
            binding.tvCaption1.setMentionEnabled(true);
            binding.tvCaption1.setHashtagColor(ContextCompat.getColor(context, R.color.text_gray));
            binding.tvCaption1.setMentionColors(ContextCompat.getColorStateList(context, R.color.tintColor));

            float scale = BaseActivity.isRTL(context) ? -1f : 1f;
            binding.btnShare.setScaleX(scale);
            binding.imgMessage.setScaleX(scale);

            binding.likeButton.setLiked(post.isUserLiked());
            binding.lytComments.setVisibility(post.isAllowComment() ? View.VISIBLE : View.GONE);

            binding.lytComments.setOnClickListener(v -> {
                if (listener != null) listener.onCommentListClick(post);
            });

            binding.tvLikes.setOnClickListener(v -> {
                if (listener != null) listener.onLikeListClick(post);
            });

            binding.btnShare.setOnClickListener(new RayziUtils.DebouncedOnClickListener() {
                @Override
                public void onDebouncedClick(View v) {
                    if (listener != null) listener.onShareClick(post);
                }
            });

            binding.tvCaption1.setOnMentionClickListener((view, text) -> {
                if (listener != null) listener.onMentionClick(text.toString());
            });

            binding.btnReport.setOnClickListener(v -> onClickReport(post));

            binding.likeButton.setLiked(post.isUserLiked());
            binding.likeButton.setEnabled(!post.isLikeInProgress());
            binding.tvLikes.setText(post.getLikeCount() + " ");

            binding.likeButton.setOnLikeListener(new OnLikeListener() {
                @Override
                public void liked(LikeButton likeButton) {
                    listener.onLikeClick(post, position, binding);
                }

                @Override
                public void unLiked(LikeButton likeButton) {
                    listener.onLikeClick(post, position, binding);
                }
            });
        }

        void updateLikeUI(PostRoot.PostItem post) {
            binding.likeButton.setLiked(post.isUserLiked());
            binding.likeButton.setEnabled(!post.isLikeInProgress());
            binding.tvLikes.setText(String.valueOf(post.getLikeCount()));
        }

    }

    private void showHeartAnimation(ItemFeedBinding binding) {
        binding.heartAnimation.setVisibility(View.VISIBLE);
        binding.heartAnimation.setAlpha(1f);
        binding.heartAnimation.setScaleX(0f);
        binding.heartAnimation.setScaleY(0f);

        binding.heartAnimation.animate()
                .alpha(1f)
                .scaleX(1.5f)
                .scaleY(1.5f)
                .setDuration(300)
                .withEndAction(() -> binding.heartAnimation.animate()
                        .alpha(0f)
                        .setDuration(300)
                        .withEndAction(() -> binding.heartAnimation.setVisibility(View.GONE))
                        .start())
                .start();
    }

    private void onClickReport(PostRoot.PostItem post) {
        if (post == null) return;
        new BottomSheetReportOption(context, new BottomSheetReportOption.OnReportedListener() {
            @Override
            public void onReported() {
                new BottomSheetReport(context, post.getUserId(), () ->
                        Toast.makeText(context, R.string.we_will_take_immediately_action_for_this_user_thank_you, Toast.LENGTH_SHORT).show());
            }

            @Override
            public void onBlocked() {
                List<PostRoot.PostItem> currentList = new ArrayList<>(getCurrentList());
                currentList.remove(post);
                submitList(currentList);
            }
        });
    }

    private static final DiffUtil.ItemCallback<PostRoot.PostItem> DIFF_CALLBACK = new DiffUtil.ItemCallback<>() {
        @Override
        public boolean areItemsTheSame(@NonNull PostRoot.PostItem oldItem, @NonNull PostRoot.PostItem newItem) {
            return oldItem.getId().equals(newItem.getId());
        }

        @Override
        public boolean areContentsTheSame(@NonNull PostRoot.PostItem oldItem, @NonNull PostRoot.PostItem newItem) {
            boolean result = oldItem.equals(newItem);
            Log.d("FeedAdapter", "Comparing items: " + oldItem.getId() + " -> " + result);
            return result;
        }
    };
}


