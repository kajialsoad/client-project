package com.live.luplive.live.adapter;

import android.content.Context;
import android.text.TextUtils;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.databinding.ItemLivestreamCommentBinding;
import com.live.luplive.live.model.LiveStramComment;
import com.live.luplive.modelclass.UserRoot;

import java.util.ArrayList;
import java.util.List;

public class LiveStramCommentAdapter extends RecyclerView.Adapter<RecyclerView.ViewHolder> {

    public static final String TAG = "LiveStramCommentAdapter";

    private static final int VIEW_TYPE_NOTICE = 1;
    private static final int VIEW_TYPE_COMMENT = 2;

    private final List<LiveStramComment> comments = new ArrayList<>();
    private Context context;

    @Nullable
    private OnCommentClickListener onCommentClickListener;

    public void setOnCommentClickListener(@Nullable OnCommentClickListener listener) {
        this.onCommentClickListener = listener;
    }

    @Nullable
    public OnCommentClickListener getOnCommentClickListener() {
        return onCommentClickListener;
    }

    @Override
    public int getItemViewType(int position) {
        if (position < 0 || position >= comments.size() || comments.get(position) == null) {
            return VIEW_TYPE_NOTICE;
        }
        return VIEW_TYPE_COMMENT;
    }

    @NonNull
    @Override
    public RecyclerView.ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        context = parent.getContext();
        LayoutInflater inflater = LayoutInflater.from(context);

        if (viewType == VIEW_TYPE_NOTICE) {
            View view = inflater.inflate(R.layout.item_livestream_comment_1, parent, false);
            return new NoticeViewHolder(view);
        } else {
            View view = inflater.inflate(R.layout.item_livestream_comment, parent, false);
            return new CommentViewHolder(view);
        }
    }

    @Override
    public void onBindViewHolder(@NonNull RecyclerView.ViewHolder holder, int position) {
        if (holder instanceof CommentViewHolder) {
            ((CommentViewHolder) holder).bindData(position);
        }
    }

    @Override
    public int getItemCount() {
        return comments.size();
    }

    public void addSingleComment(@NonNull LiveStramComment comment) {
        comments.add(0, comment);
        notifyItemInserted(0);
    }

    public void setComments(@NonNull List<LiveStramComment> newComments) {
        comments.clear();
        comments.addAll(newComments);
        notifyDataSetChanged();
    }

    public void clearComments() {
        if (comments.isEmpty()) {
            return;
        }
        comments.clear();
        notifyDataSetChanged();
    }

    public interface OnCommentClickListener {
        void onClickComment(@NonNull UserRoot.User user);
    }

    public static class NoticeViewHolder extends RecyclerView.ViewHolder {
        public NoticeViewHolder(@NonNull View itemView) {
            super(itemView);
        }
    }

    public class CommentViewHolder extends RecyclerView.ViewHolder {
        private final ItemLivestreamCommentBinding binding;

        public CommentViewHolder(@NonNull View itemView) {
            super(itemView);
            binding = ItemLivestreamCommentBinding.bind(itemView);
        }

        public void bindData(int position) {
            if (position < 0 || position >= comments.size()) return;

            LiveStramComment comment = comments.get(position);
            if (comment == null) return;

            UserRoot.User user = comment.getUser();

            if (user != null && user.getLevel() != null && user.getLevel().getImage() != null) {
                String levelImageUrl = BuildConfig.BASE_URL + user.getLevel().getImage();
                Glide.with(context)
                        .load(levelImageUrl)
                        .placeholder(R.drawable.ic_level_placeholder)
                        .error(R.drawable.ic_level_placeholder)
                        .into(binding.ivLevel);
            } else {
                binding.ivLevel.setImageDrawable(ContextCompat.getDrawable(context, R.drawable.ic_level_placeholder));
            }

            // Handle reaction type
            if ("reaction".equals(comment.getType())) {
                binding.tvComment.setText(R.string.reacted);
                if (user != null && user.getName() != null) {
                    binding.tvName.setText(user.getName());
                } else {
                    binding.tvName.setText("");
                }
                binding.tvJoined.setVisibility(View.GONE);
                binding.imgReaction.setVisibility(View.VISIBLE);
                if (comment.getReaction() != null && !comment.getReaction().isEmpty()) {
                    Glide.with(context)
                            .load(comment.getReaction())
                            .into(binding.imgReaction);
                } else {
                    binding.imgReaction.setImageDrawable(null);
                }

                binding.layUserImage.setVisibility(View.VISIBLE);
                binding.layTvComment.setVisibility(View.VISIBLE);
            } else {
                boolean joined = comment.isJoined();
                String commentText = comment.getComment() != null ? comment.getComment() : "";

                if (joined && !commentText.isEmpty()) {
                    binding.tvJoined.setText(commentText);
                    binding.tvJoined.setTextColor(context.getResources().getColor(R.color.green_light));
                    binding.tvName.setVisibility(View.GONE);
                    binding.tvJoined.setVisibility(View.VISIBLE);
                    binding.imgReaction.setVisibility(View.GONE);
                    binding.layUserImage.setVisibility(View.GONE);
                    binding.layTvComment.setVisibility(View.GONE);
                } else if (joined) {
                    binding.tvJoined.setText(R.string.enter_a_room);
                    binding.tvJoined.setTextColor(context.getResources().getColor(R.color.green_light));
                    if (user != null && user.getName() != null) {
                        binding.tvName.setText(user.getName());
                    } else {
                        binding.tvName.setText("");
                    }
                    binding.tvName.setVisibility(View.VISIBLE);
                    binding.tvJoined.setVisibility(View.VISIBLE);
                    binding.imgReaction.setVisibility(View.GONE);
                    binding.layTvComment.setVisibility(View.GONE);
                    binding.layUserImage.setVisibility(View.VISIBLE);
                } else {
                    binding.tvJoined.setVisibility(View.GONE);
                    binding.tvName.setVisibility(View.VISIBLE);
                    binding.imgReaction.setVisibility(View.GONE);
                    binding.layUserImage.setVisibility(View.VISIBLE);

                    if (user != null && user.getName() != null) {
                        binding.tvName.setText(user.getName());
                    } else {
                        binding.tvName.setText("");
                    }

                    // Image comment vs text comment
                    String imageUrl = comment.getImageUrl();
                    if (imageUrl != null && !imageUrl.isEmpty()) {
                        binding.layTvComment.setVisibility(View.GONE);
                        binding.imgComment.setVisibility(View.VISIBLE);
                        Glide.with(context)
                                .load(imageUrl)
                                .placeholder(R.drawable.ic_level_placeholder)
                                .error(R.drawable.ic_level_placeholder)
                                .into(binding.imgComment);
                    } else {
                        binding.layTvComment.setVisibility(View.VISIBLE);
                        binding.imgComment.setVisibility(View.GONE);
                        binding.tvComment.setText(commentText);
                    }
                }
            }

            if (user != null) {
                binding.imgUser.setUserImage(
                        user.getImage() != null ? user.getImage() : "",
                        user.getAvatarFrameImage() != null ? user.getAvatarFrameImage() : "",
                        10);
            } else {
                Log.d(TAG, "bindData: Clear Image");
            }

            binding.getRoot().setOnClickListener(v -> {
                if (onCommentClickListener != null && user != null) {
                    onCommentClickListener.onClickComment(user);
                }
            });

        }
    }
}

