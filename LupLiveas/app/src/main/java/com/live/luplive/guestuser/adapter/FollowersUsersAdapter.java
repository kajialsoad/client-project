package com.live.luplive.guestuser.adapter;

import android.content.Context;
import android.content.Intent;
import android.view.LayoutInflater;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;
import com.live.luplive.databinding.ItemFollowersBinding;
import com.live.luplive.guestuser.activity.GuestActivity;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.retrofit.Const;

public class FollowersUsersAdapter extends ListAdapter<GuestProfileRoot.User, FollowersUsersAdapter.FollowerUserViewHolder> {

    public FollowersUsersAdapter() {
        super(DIFF_CALLBACK);
    }

    private static final DiffUtil.ItemCallback<GuestProfileRoot.User> DIFF_CALLBACK =
            new DiffUtil.ItemCallback<>() {
                @Override
                public boolean areItemsTheSame(@NonNull GuestProfileRoot.User oldItem, @NonNull GuestProfileRoot.User newItem) {
                    return oldItem.getUserId().equals(newItem.getUserId());
                }

                @Override
                public boolean areContentsTheSame(@NonNull GuestProfileRoot.User oldItem, @NonNull GuestProfileRoot.User newItem) {
                    return oldItem.equals(newItem);
                }
            };

    @NonNull
    @Override
    public FollowerUserViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        LayoutInflater inflater = LayoutInflater.from(parent.getContext());
        ItemFollowersBinding binding = ItemFollowersBinding.inflate(inflater, parent, false);
        return new FollowerUserViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull FollowerUserViewHolder holder, int position) {
        holder.bind(getItem(position));
    }

    static class FollowerUserViewHolder extends RecyclerView.ViewHolder {

        private final ItemFollowersBinding binding;

        public FollowerUserViewHolder(@NonNull ItemFollowersBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }

        public void bind(GuestProfileRoot.User user) {
            Context context = itemView.getContext();

            binding.imguser.setUserImage(user.getImage(), user.getAvatarFrameImage(), 5);
            binding.tvName.setText(user.getName());

            String userName = user.getUsername();
            if (userName != null && !userName.isEmpty()) {
                binding.tvUsername.setText(userName);
            } else {
                binding.tvUsername.setText(user.getBio());
            }

            binding.tvCountry.setText(user.getCountry());

            if (user.isFollow()) {
                binding.tvFollow.setText(R.string.following);
                binding.tvFollow.setBackground(ContextCompat.getDrawable(context, R.drawable.gradient_bg_radius_50));
                binding.tvFollow.setCompoundDrawablesWithIntrinsicBounds(R.drawable.icon_following, 0, 0, 0);
            } else {
                if (user.getFollowStatus() != null) {
                    binding.tvFollow.setText(R.string.follow);
                } else {
                    binding.tvFollow.setText(R.string.follow_back);
                }
                binding.tvFollow.setBackground(ContextCompat.getDrawable(context, R.drawable.btn_bg));
                binding.tvFollow.setCompoundDrawablesWithIntrinsicBounds(R.drawable.icon_follow, 0, 0, 0);
            }

            binding.getRoot().setOnClickListener(v -> {
                Intent intent = new Intent(context, GuestActivity.class);
                intent.putExtra(Const.USERID, user.getUserId());
                context.startActivity(intent);
            });
        }
    }
}
