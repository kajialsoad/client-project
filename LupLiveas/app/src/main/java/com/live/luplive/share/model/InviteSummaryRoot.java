package com.live.luplive.share.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class InviteSummaryRoot {
    @SerializedName("status")
    private boolean status;

    @SerializedName("message")
    private String message;

    @SerializedName("data")
    private InviteData data;

    public boolean isStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public InviteData getData() {
        return data;
    }

    public static class InviteData {
        @SerializedName("inviteCode")
        private String inviteCode;

        @SerializedName("inviteLink")
        private String inviteLink;

        @SerializedName("totalInvites")
        private int totalInvites;

        @SerializedName("registeredCount")
        private int registeredCount;

        @SerializedName("activeCount")
        private int activeCount;

        @SerializedName("rewardedCount")
        private int rewardedCount;

        @SerializedName("coinsEarned")
        private int coinsEarned;

        @SerializedName("recentInvites")
        private List<RecentInviteItem> recentInvites;

        public String getInviteCode() {
            return inviteCode;
        }

        public String getInviteLink() {
            return inviteLink;
        }

        public int getTotalInvites() {
            return totalInvites;
        }

        public int getRegisteredCount() {
            return registeredCount;
        }

        public int getActiveCount() {
            return activeCount;
        }

        public int getRewardedCount() {
            return rewardedCount;
        }

        public int getCoinsEarned() {
            return coinsEarned;
        }

        public List<RecentInviteItem> getRecentInvites() {
            return recentInvites;
        }
    }

    public static class RecentInviteItem {
        @SerializedName("_id")
        private String id;

        @SerializedName("name")
        private String name;

        @SerializedName("uniqueId")
        private String uniqueId;

        @SerializedName("image")
        private String image;

        @SerializedName("status")
        private String status;

        @SerializedName("timeAgo")
        private String timeAgo;

        public String getId() {
            return id;
        }

        public String getName() {
            return name;
        }

        public String getUniqueId() {
            return uniqueId;
        }

        public String getImage() {
            return image;
        }

        public String getStatus() {
            return status;
        }

        public String getTimeAgo() {
            return timeAgo;
        }
    }
}
