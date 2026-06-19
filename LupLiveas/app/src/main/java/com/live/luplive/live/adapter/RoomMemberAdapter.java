package com.live.luplive.live.adapter;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.TagsAdapter;
import com.live.luplive.TagsResponse;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class RoomMemberAdapter extends RecyclerView.Adapter<RoomMemberAdapter.ViewHolder> {

    private final Context context;
    private final List<MemberItem> members = new ArrayList<>();
    private OnMemberClickListener listener;
    private String hostUserId;
    private Set<String> activeLiveUserIds = Collections.emptySet();

    public interface OnMemberClickListener {
        void onMemberClick(String userId);
    }

    public RoomMemberAdapter(Context context) {
        this.context = context;
    }

    public void setOnMemberClickListener(OnMemberClickListener listener) {
        this.listener = listener;
    }

    public void setHostUserId(String hostUserId) {
        this.hostUserId = hostUserId;
    }

    public void setActiveLiveUserIds(Set<String> activeLiveUserIds) {
        this.activeLiveUserIds = activeLiveUserIds != null
                ? new HashSet<>(activeLiveUserIds)
                : Collections.emptySet();
        notifyDataSetChanged();
    }

    public void setData(List<MemberItem> data) {
        members.clear();
        if (data != null) {
            members.addAll(data);
        }
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(context).inflate(R.layout.item_room_member, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        MemberItem item = members.get(position);

        holder.tvMemberName.setText(item.name != null ? item.name : "User");
        holder.tvMemberId.setText(item.uniqueId != null ? "ID: " + item.uniqueId : "");

        // Load profile image
        if (item.image != null && !item.image.isEmpty()) {
            Glide.with(context)
                    .load(item.image)
                    .apply(MainApplication.requestOptions)
                    .circleCrop()
                    .into(holder.ivMemberImage);
        }

        boolean showBadges = isUserCurrentlyLive(item.userId);

        if (showBadges) {
            if (hostUserId != null && hostUserId.equalsIgnoreCase(item.userId)) {
                holder.tvMemberBadge.setVisibility(View.VISIBLE);
                holder.tvMemberBadge.setText("Room Owner");
                holder.tvMemberBadge.setBackgroundResource(R.drawable.bg_host_badge);
            } else if (item.role != null && !item.role.isEmpty()) {
                holder.tvMemberBadge.setVisibility(View.VISIBLE);
                if ("admin".equalsIgnoreCase(item.role)) {
                    holder.tvMemberBadge.setText("Audio Room Admin");
                    holder.tvMemberBadge.setBackgroundResource(R.drawable.bg_set_admin_btn);
                } else if ("owner".equalsIgnoreCase(item.role)) {
                    holder.tvMemberBadge.setText("Room Owner");
                    holder.tvMemberBadge.setBackgroundResource(R.drawable.bg_host_badge);
                } else {
                    holder.tvMemberBadge.setText(item.role);
                }
            } else {
                holder.tvMemberBadge.setVisibility(View.GONE);
            }

            holder.tvVIPType.setVisibility(item.isVIP ? View.VISIBLE : View.GONE);
            holder.tvCoinType.setVisibility(item.isCoinSeller ? View.VISIBLE : View.GONE);

            boolean isHost = (hostUserId != null && hostUserId.equalsIgnoreCase(item.userId))
                    || "owner".equalsIgnoreCase(item.role);
            if (isHost) {
                holder.tvType.setVisibility(View.VISIBLE);
                holder.tvType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_user_place, 0, 0, 0);
                holder.tvType.setText(context.getString(R.string.creator));
                holder.tvType.setBackgroundResource(R.drawable.bg_audio_profile_chip);
            } else if (item.isAgency) {
                holder.tvType.setVisibility(View.VISIBLE);
                holder.tvType.setCompoundDrawablesRelativeWithIntrinsicBounds(R.drawable.ic_agency_badge, 0, 0, 0);
                holder.tvType.setText(context.getString(R.string.agency));
                holder.tvType.setBackgroundResource(R.drawable.bg_agency_hd);
            } else {
                holder.tvType.setVisibility(View.GONE);
            }

            bindMemberTags(holder, item);

            if (item.level > 0) {
                holder.tvLevel.setText("Level " + item.level);
                holder.tvLevel.setVisibility(View.VISIBLE);
            } else {
                holder.tvLevel.setVisibility(View.GONE);
            }
        } else {
            holder.tvMemberBadge.setVisibility(View.GONE);
            holder.tvVIPType.setVisibility(View.GONE);
            holder.tvCoinType.setVisibility(View.GONE);
            holder.tvType.setVisibility(View.GONE);
            holder.tvLevel.setVisibility(View.GONE);
            holder.rvMemberTags.setVisibility(View.GONE);
            holder.rvMemberTags.setAdapter(null);
        }

        // Keep old level badge logic hidden (since layoutMemberLevel visibility is gone in XML)
        holder.layoutMemberLevel.setVisibility(View.GONE);

        holder.itemView.setOnClickListener(v -> {
            if (listener != null && item.userId != null) {
                listener.onMemberClick(item.userId);
            }
        });
    }

    @Override
    public int getItemCount() {
        return members.size();
    }

    private boolean isUserCurrentlyLive(String userId) {
        if (userId == null || userId.isEmpty() || activeLiveUserIds.isEmpty()) {
            return false;
        }
        for (String activeId : activeLiveUserIds) {
            if (userId.equalsIgnoreCase(activeId)) {
                return true;
            }
        }
        return false;
    }

    private void bindMemberTags(ViewHolder holder, MemberItem item) {
        if (item.tags != null && !item.tags.isEmpty()) {
            holder.rvMemberTags.setVisibility(View.VISIBLE);
            holder.rvMemberTags.setNestedScrollingEnabled(false);
            if (holder.rvMemberTags.getLayoutManager() == null) {
                holder.rvMemberTags.setLayoutManager(
                        new LinearLayoutManager(context, LinearLayoutManager.HORIZONTAL, false));
            }
            holder.rvMemberTags.setAdapter(new TagsAdapter(context, item.tags));
        } else {
            holder.rvMemberTags.setVisibility(View.GONE);
            holder.rvMemberTags.setAdapter(null);
        }
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        ImageView ivMemberImage;
        TextView tvMemberName;
        TextView tvMemberBadge;
        TextView tvMemberId;
        LinearLayout layoutMemberLevel;
        TextView tvMemberLevel;
        TextView tvLevel;
        TextView tvVIPType;
        TextView tvCoinType;
        TextView tvType;
        RecyclerView rvMemberTags;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            ivMemberImage = itemView.findViewById(R.id.ivMemberImage);
            tvMemberName = itemView.findViewById(R.id.tvMemberName);
            tvMemberBadge = itemView.findViewById(R.id.tvMemberBadge);
            tvMemberId = itemView.findViewById(R.id.tvMemberId);
            layoutMemberLevel = itemView.findViewById(R.id.layoutMemberLevel);
            tvMemberLevel = itemView.findViewById(R.id.tvMemberLevel);
            tvLevel = itemView.findViewById(R.id.tvLevel);
            tvVIPType = itemView.findViewById(R.id.tvVIPType);
            tvCoinType = itemView.findViewById(R.id.tvCoinType);
            tvType = itemView.findViewById(R.id.tvType);
            rvMemberTags = itemView.findViewById(R.id.rvMemberTags);
        }
    }

    /**
     * Data class for member list items
     */
    public static class MemberItem {
        public String userId;
        public String name;
        public String image;
        public String uniqueId;
        public String role; // "owner", "admin", or null for regular member
        public int level;
        public boolean isVIP;
        public boolean isCoinSeller;
        public boolean isAgency;
        public List<TagsResponse.TagItem> tags;

        public MemberItem(String userId, String name, String image, String uniqueId, String role, int level, boolean isVIP, boolean isCoinSeller, boolean isAgency) {
            this(userId, name, image, uniqueId, role, level, isVIP, isCoinSeller, isAgency, null);
        }

        public MemberItem(String userId, String name, String image, String uniqueId, String role, int level, boolean isVIP, boolean isCoinSeller, boolean isAgency, List<TagsResponse.TagItem> tags) {
            this.userId = userId;
            this.name = name;
            this.image = image;
            this.uniqueId = uniqueId;
            this.role = role;
            this.level = level;
            this.isVIP = isVIP;
            this.isCoinSeller = isCoinSeller;
            this.isAgency = isAgency;
            this.tags = tags;
        }

        public static MemberItem fromJson(JSONObject json, String role) {
            if (json == null) {
                return new MemberItem("", "User", "", "", role, 0, false, false, false);
            }

            // Check if there is a nested user/userId object
            JSONObject userJson = json.optJSONObject("userId");
            if (userJson == null) {
                userJson = json.optJSONObject("user");
            }
            if (userJson == null) {
                userJson = json;
            }

            // Extract User ID
            String userId = json.optString("_id", "");
            if (json.has("userId") && !(json.opt("userId") instanceof JSONObject)) {
                userId = json.optString("userId", userId);
            } else if (userJson != json) {
                userId = userJson.optString("_id", userId);
            }

            // Extract Name, Image, Unique ID
            String name = userJson.optString("name", json.optString("name", "User"));
            String image = userJson.optString("image", json.optString("image", ""));
            String uniqueId = optStringValue(userJson, "uniqueId");
            if (uniqueId.isEmpty()) {
                uniqueId = optStringValue(json, "uniqueId");
            }

            // Parse level
            int levelValue = 0;
            Object levelObj = userJson.opt("level");
            if (levelObj == null) {
                levelObj = json.opt("level");
            }
            
            if (levelObj instanceof JSONObject) {
                JSONObject levelJson = (JSONObject) levelObj;
                String levelName = levelJson.optString("name", levelJson.optString("level", ""));
                levelValue = extractLevelNum(levelName);
            } else if (levelObj instanceof Number) {
                levelValue = ((Number) levelObj).intValue();
            } else if (levelObj instanceof String) {
                levelValue = extractLevelNum((String) levelObj);
            }

            // Parse VIP
            boolean isVIP = parseBoolean(userJson, "isVIP") || parseBoolean(userJson, "isVip") || parseBoolean(userJson, "vip")
                    || parseBoolean(json, "isVIP") || parseBoolean(json, "isVip") || parseBoolean(json, "vip");

            // Parse Coin Seller
            boolean isCoinSeller = parseBoolean(userJson, "isCoinSeller") || parseBoolean(userJson, "coinSeller")
                    || parseBoolean(json, "isCoinSeller") || parseBoolean(json, "coinSeller");

            // Parse Agency
            boolean isAgency = parseBoolean(userJson, "isAgency") || parseBoolean(userJson, "agency")
                    || parseBoolean(json, "isAgency") || parseBoolean(json, "agency");

            List<TagsResponse.TagItem> tagItems = parseTags(userJson);
            if (tagItems.isEmpty()) {
                tagItems = parseTags(json);
            }

            return new MemberItem(
                    userId,
                    name,
                    image,
                    uniqueId,
                    role,
                    levelValue,
                    isVIP,
                    isCoinSeller,
                    isAgency,
                    tagItems
            );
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

        private static String optStringValue(JSONObject json, String key) {
            if (json == null || !json.has(key)) return "";
            Object val = json.opt(key);
            if (val == null || JSONObject.NULL.equals(val)) return "";
            return String.valueOf(val);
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

        private static int extractLevelNum(String levelStr) {
            if (levelStr == null || levelStr.isEmpty()) return 0;
            try {
                String digits = levelStr.replaceAll("\\D+", "");
                if (!digits.isEmpty()) {
                    return Integer.parseInt(digits);
                }
            } catch (NumberFormatException e) {
                // Ignore
            }
            return 0;
        }
    }
}
