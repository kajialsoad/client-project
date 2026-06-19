package com.live.luplive.live.adapter;

import android.content.Context;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;
import com.live.luplive.databinding.ItemAudioUsersBinding;

import org.json.JSONException;
import org.json.JSONObject;

public class AudioUsersAdapter extends ListAdapter<JSONObject, AudioUsersAdapter.ChatUserViewHolder> {

    private static final String TAG = "LiveViewUserAdapter";

    private Context context;
    private OnLiveUserAdapterClickListener onLiveUserAdapterClickListener;

    public AudioUsersAdapter() {
        super(DIFF_CALLBACK);
    }

    @NonNull
    @Override
    public ChatUserViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        context = parent.getContext();
        LayoutInflater inflater = LayoutInflater.from(context);
        ItemAudioUsersBinding binding = ItemAudioUsersBinding.inflate(inflater, parent, false);
        return new ChatUserViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull ChatUserViewHolder holder, int position) {
        holder.bind(getItem(position));
    }

    public void setOnLiveUserAdapterClickListener(OnLiveUserAdapterClickListener listener) {
        this.onLiveUserAdapterClickListener = listener;
    }

    public interface OnLiveUserAdapterClickListener {
        void onUserClick(JSONObject userDummy);
    }

    public class ChatUserViewHolder extends RecyclerView.ViewHolder {
        private final ItemAudioUsersBinding binding;

        public ChatUserViewHolder(@NonNull ItemAudioUsersBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }

        public void bind(JSONObject userDummy) {
            try {
                Log.d(TAG, "bind: " + userDummy.toString());

                String avatarFrame = userDummy.optString("avatarFrameImage", "");
                binding.imgUser1.setUserImage(userDummy.getString("image"), avatarFrame, 13);
                binding.userName.setText(userDummy.getString("name"));
                binding.gender.setText(userDummy.getString("gender"));
                binding.location.setText(userDummy.getString("country"));

                // VIP Badge
                boolean isVip = userDummy.optBoolean("isVIP", false);
                binding.tvVIPType.setVisibility(isVip ? View.VISIBLE : View.GONE);

                // Coin Seller Badge
                boolean isCoinSeller = userDummy.optBoolean("isCoinSeller", false);
                binding.tvCoinType.setVisibility(isCoinSeller ? View.VISIBLE : View.GONE);

                // Agency / Creator Badge
                boolean isHost = userDummy.optBoolean("isHost", false);
                boolean isAgency = userDummy.optBoolean("isAgency", false);
                if (isHost) {
                    binding.tvType.setVisibility(View.VISIBLE);
                    binding.tvType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_user_place, 0, 0, 0);
                    binding.tvType.setText(context.getString(R.string.creator));
                    binding.tvType.setBackgroundResource(R.drawable.bg_audio_profile_chip);
                } else if (isAgency) {
                    binding.tvType.setVisibility(View.VISIBLE);
                    binding.tvType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_agency_badge, 0, 0, 0);
                    binding.tvType.setText(context.getString(R.string.agency));
                    binding.tvType.setBackgroundResource(R.drawable.bg_agency_hd);
                } else {
                    binding.tvType.setVisibility(View.GONE);
                }

                // Level Badge
                JSONObject levelObj = userDummy.optJSONObject("level");
                if (levelObj != null) {
                    String levelName = levelObj.optString("name", "Level 1");
                    binding.tvLevel.setText(levelName);
                    binding.tvLevel.setVisibility(View.VISIBLE);
                } else {
                    String levelStr = userDummy.optString("level", "");
                    if (!levelStr.isEmpty()) {
                        binding.tvLevel.setText(levelStr.toLowerCase().contains("level") ? levelStr : "Level " + levelStr);
                        binding.tvLevel.setVisibility(View.VISIBLE);
                    } else {
                        binding.tvLevel.setVisibility(View.GONE);
                    }
                }

                binding.getRoot().setOnClickListener(v -> {
                    if (onLiveUserAdapterClickListener != null) {
                        onLiveUserAdapterClickListener.onUserClick(userDummy);
                    }
                });
            } catch (JSONException e) {
                Log.e(TAG, "bind: JSON error", e);
            }
        }
    }

    public static final DiffUtil.ItemCallback<JSONObject> DIFF_CALLBACK = new DiffUtil.ItemCallback<>() {
        @Override
        public boolean areItemsTheSame(@NonNull JSONObject oldItem, @NonNull JSONObject newItem) {
            return oldItem.optString("userId").equals(newItem.optString("userId"));
        }

        @Override
        public boolean areContentsTheSame(@NonNull JSONObject oldItem, @NonNull JSONObject newItem) {
            return oldItem.toString().equals(newItem.toString());
        }
    };
}