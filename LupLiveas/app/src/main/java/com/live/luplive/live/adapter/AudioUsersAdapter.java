package com.live.luplive.live.adapter;

import android.content.Context;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;
import com.live.luplive.R;
import com.live.luplive.TagsAdapter;
import com.live.luplive.TagsResponse;
import com.live.luplive.adapter.BadgesAdapter;
import com.live.luplive.databinding.ItemAudioUsersBinding;
import com.live.luplive.modelclass.BadgeResponse;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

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
                String uniqueId = userDummy.optString("uniqueId");
                if (uniqueId.isEmpty()) {
                    uniqueId = userDummy.optString("userId");
                }
                if (!uniqueId.isEmpty()) {
                    binding.tvUniqueId.setVisibility(View.VISIBLE);
                    binding.tvUniqueId.setText(context.getString(R.string.id) + uniqueId);
                } else {
                    binding.tvUniqueId.setVisibility(View.GONE);
                }
                binding.gender.setText(userDummy.getString("gender"));
                binding.location.setText(userDummy.getString("country"));

                // VIP Badge
                boolean isVip = parseBoolean(userDummy, "isVIP");
                binding.tvVIPType.setVisibility(isVip ? View.VISIBLE : View.GONE);

                // Coin Seller Badge
                boolean isCoinSeller = parseBoolean(userDummy, "isCoinSeller");
                binding.tvCoinType.setVisibility(isCoinSeller ? View.VISIBLE : View.GONE);

                // Agency / Creator Badge
                boolean isHost = parseBoolean(userDummy, "isHost");
                boolean isAgency = parseBoolean(userDummy, "isAgency");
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

                // Bind custom user tags ("best tags")
                List<TagsResponse.TagItem> tags = parseTags(userDummy);
                if (tags != null && !tags.isEmpty()) {
                    binding.rvMemberTags.setVisibility(View.VISIBLE);
                    binding.rvMemberTags.setNestedScrollingEnabled(false);
                    if (binding.rvMemberTags.getLayoutManager() == null) {
                        binding.rvMemberTags.setLayoutManager(
                                new LinearLayoutManager(context, LinearLayoutManager.HORIZONTAL, false));
                    }
                    binding.rvMemberTags.setAdapter(new TagsAdapter(context, tags));
                } else {
                    binding.rvMemberTags.setVisibility(View.GONE);
                    binding.rvMemberTags.setAdapter(null);
                }

                // Bind custom user badges (medals/trophies/gems)
                List<BadgeResponse.BadgeData> badgesList = parseBadges(userDummy);
                if (badgesList != null && !badgesList.isEmpty()) {
                    binding.rvSquareBadges.setVisibility(View.VISIBLE);
                    binding.rvSquareBadges.setNestedScrollingEnabled(false);
                    if (binding.rvSquareBadges.getLayoutManager() == null) {
                        binding.rvSquareBadges.setLayoutManager(
                                new LinearLayoutManager(context, LinearLayoutManager.HORIZONTAL, false));
                    }
                    binding.rvSquareBadges.setAdapter(new BadgesAdapter(badgesList, context, detail -> {
                        // Handle click if needed
                    }));
                } else {
                    binding.rvSquareBadges.setVisibility(View.GONE);
                    binding.rvSquareBadges.setAdapter(null);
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

    private static boolean parseBoolean(JSONObject json, String key) {
        if (json == null || !json.has(key)) return false;
        Object val = json.opt(key);
        if (val instanceof Boolean) {
            return (Boolean) val;
        } else if (val instanceof Number) {
            return ((Number) val).intValue() == 1;
        } else if (val instanceof String) {
            String s = (String) val;
            return s.equalsIgnoreCase("true") || s.equals("1");
        }
        return false;
    }

    private static List<TagsResponse.TagItem> parseTags(JSONObject json) {
        List<TagsResponse.TagItem> tags = new ArrayList<>();
        if (json == null) return tags;

        JSONArray tagsArray = json.optJSONArray("tags");
        if (tagsArray == null || tagsArray.length() == 0) return tags;

        try {
            String raw = tagsArray.toString();
            List<TagsResponse.TagItem> parsed = new Gson().fromJson(
                    raw,
                    new TypeToken<List<TagsResponse.TagItem>>() {}.getType()
                );
            if (parsed != null) {
                for (TagsResponse.TagItem item : parsed) {
                    if (item != null && item.getTag() != null && item.getTag().getName() != null) {
                        tags.add(item);
                    }
                    if (tags.size() >= 3) break;
                }
            }
        } catch (Exception ignored) {
        }
        return tags;
    }

    private static List<BadgeResponse.BadgeData> parseBadges(JSONObject json) {
        List<BadgeResponse.BadgeData> badges = new ArrayList<>();
        if (json == null) return badges;

        JSONArray badgesArray = json.optJSONArray("badges");
        if (badgesArray == null || badgesArray.length() == 0) return badges;

        try {
            String raw = badgesArray.toString();
            List<BadgeResponse.BadgeData> parsed = new Gson().fromJson(
                    raw,
                    new TypeToken<List<BadgeResponse.BadgeData>>() {}.getType()
            );
            if (parsed != null) {
                for (BadgeResponse.BadgeData item : parsed) {
                    if (item != null && item.getBadge() != null && item.getBadge().getImage() != null) {
                        badges.add(item);
                    }
                }
            }
        } catch (Exception ignored) {
        }
        return badges;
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
