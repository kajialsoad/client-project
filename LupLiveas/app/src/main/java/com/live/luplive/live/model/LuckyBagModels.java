package com.live.luplive.live.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class LuckyBagModels {

    // ─── SETTINGS ───
    public static class LuckyBagSettingsRoot {
        @SerializedName("status")
        private boolean status;
        @SerializedName("message")
        private String message;
        @SerializedName("data")
        private LuckyBagSetting data;

        public boolean isStatus() { return status; }
        public String getMessage() { return message; }
        public LuckyBagSetting getData() { return data; }
    }

    public static class LuckyBagSetting {
        @SerializedName("isEnabled")
        private boolean isEnabled = true;
        @SerializedName("minCoins")
        private int minCoins = 500;
        @SerializedName("maxCoins")
        private int maxCoins = 50000;
        @SerializedName("minRecipients")
        private int minRecipients = 5;
        @SerializedName("maxRecipients")
        private int maxRecipients = 100;
        @SerializedName("durations")
        private List<Integer> durations;
        @SerializedName("adminTax")
        private double adminTax = 0;
        @SerializedName("bannerDuration")
        private int bannerDuration = 20;
        @SerializedName("minCoinsForBroadcast")
        private int minCoinsForBroadcast = 1000;
        @SerializedName("textTemplate")
        private String textTemplate;
        @SerializedName("bannerUrl")
        private String bannerUrl;
        @SerializedName("audioUrl")
        private String audioUrl;

        public boolean isEnabled() { return isEnabled; }
        public int getMinCoins() { return minCoins; }
        public int getMaxCoins() { return maxCoins; }
        public int getMinRecipients() { return minRecipients; }
        public int getMaxRecipients() { return maxRecipients; }
        public List<Integer> getDurations() { return durations; }
        public double getAdminTax() { return adminTax; }
        public int getBannerDuration() { return bannerDuration; }
        public int getMinCoinsForBroadcast() { return minCoinsForBroadcast; }
        public String getTextTemplate() { return textTemplate; }
        public String getBannerUrl() { return bannerUrl; }
        public String getAudioUrl() { return audioUrl; }
    }

    // ─── LUCKY BAG SINGLE / LIST ───
    public static class LuckyBagRoot {
        @SerializedName("status")
        private boolean status;
        @SerializedName("message")
        private String message;
        @SerializedName("data")
        private LuckyBag data;

        public boolean isStatus() { return status; }
        public String getMessage() { return message; }
        public LuckyBag getData() { return data; }
    }

    public static class LuckyBag {
        @SerializedName("_id")
        private String id;
        @SerializedName("creatorId")
        private String creatorId;
        @SerializedName("creatorName")
        private String creatorName;
        @SerializedName("creatorUid")
        private String creatorUid;
        @SerializedName("roomId")
        private String roomId;
        @SerializedName("liveStreamingId")
        private String liveStreamingId;
        @SerializedName("roomName")
        private String roomName;
        @SerializedName("totalValue")
        private int totalValue;
        @SerializedName("recipientsCount")
        private int recipientsCount;
        @SerializedName("claimedCount")
        private int claimedCount;
        @SerializedName("message")
        private String message;
        @SerializedName("distributionType")
        private String distributionType;
        @SerializedName("duration")
        private int duration = 30;
        @SerializedName("status")
        private String status;
        @SerializedName("splits")
        private List<Integer> splits;
        @SerializedName("createdAt")
        private String createdAt;

        public String getId() { return id; }
        public String getCreatorId() { return creatorId; }
        public String getCreatorName() { return creatorName; }
        public String getCreatorUid() { return creatorUid; }
        public String getRoomId() { return roomId; }
        public String getLiveStreamingId() { return liveStreamingId; }
        public String getRoomName() { return roomName; }
        public int getTotalValue() { return totalValue; }
        public int getRecipientsCount() { return recipientsCount; }
        public int getClaimedCount() { return claimedCount; }
        public String getMessage() { return message; }
        public String getDistributionType() { return distributionType; }
        public int getDuration() { return duration; }
        public String getStatus() { return status; }
        public List<Integer> getSplits() { return splits; }
        public String getCreatedAt() { return createdAt; }
    }

    // ─── CLAIM RESPONSE ───
    public static class LuckyBagClaimResponse {
        @SerializedName("status")
        private boolean status;
        @SerializedName("message")
        private String message;
        @SerializedName("coins")
        private int coins;
        @SerializedName("duplicate")
        private boolean duplicate;

        public boolean isStatus() { return status; }
        public String getMessage() { return message; }
        public int getCoins() { return coins; }
        public boolean isDuplicate() { return duplicate; }
    }

    // ─── DETAILS & WINNERS ───
    public static class LuckyBagDetailsRoot {
        @SerializedName("status")
        private boolean status;
        @SerializedName("message")
        private String message;
        @SerializedName("data")
        private BagDetails data;

        public boolean isStatus() { return status; }
        public String getMessage() { return message; }
        public BagDetails getBag() { return data; }
        public List<ClaimItem> getClaims() {
            if (data != null && data.getWinners() != null) return data.getWinners();
            return null;
        }
    }

    public static class BagDetails {
        @SerializedName("_id")
        private String id;
        @SerializedName("creatorName")
        private String creatorName;
        @SerializedName("creatorUid")
        private String creatorUid;
        @SerializedName("creatorId")
        private String creatorId;
        @SerializedName("roomName")
        private String roomName;
        @SerializedName("totalValue")
        private int totalValue;
        @SerializedName("recipientsCount")
        private int recipientsCount;
        @SerializedName("claimedCount")
        private int claimedCount;
        @SerializedName("distributionType")
        private String distributionType;
        @SerializedName("status")
        private String status;
        @SerializedName("createdAt")
        private String createdAt;
        @SerializedName("winners")
        private List<ClaimItem> winners;
        @SerializedName("participants")
        private List<ClaimItem> participants;

        public String getId() { return id; }
        public String getCreatorName() { return creatorName; }
        public String getCreatorUid() { return creatorUid; }
        public String getCreatorId() { return creatorId; }
        public String getRoomName() { return roomName; }
        public int getTotalValue() { return totalValue; }
        public int getRecipientsCount() { return recipientsCount; }
        public int getClaimedCount() { return claimedCount; }
        public String getDistributionType() { return distributionType; }
        public String getStatus() { return status; }
        public String getCreatedAt() { return createdAt; }
        public List<ClaimItem> getWinners() { return winners; }
        public List<ClaimItem> getParticipants() { return participants; }
    }

    public static class ClaimItem {
        @SerializedName("_id")
        private String id;
        @SerializedName("luckyBagId")
        private String luckyBagId;
        @SerializedName("userId")
        private String userId;
        @SerializedName("name")
        private String name;
        @SerializedName("uid")
        private String uid;
        @SerializedName("coins")
        private int coins;
        @SerializedName("success")
        private boolean success;
        @SerializedName("createdAt")
        private String createdAt;
        @SerializedName("claimedAt")
        private String claimedAt;

        public String getId() { return id; }
        public String getLuckyBagId() { return luckyBagId; }
        public String getUserId() { return userId; }
        public String getName() { return name; }
        public String getUid() { return uid; }
        public int getCoins() { return coins; }
        public boolean isSuccess() { return success; }
        public String getCreatedAt() { return createdAt != null ? createdAt : claimedAt; }
    }

    // ─── USER HISTORY ───
    public static class LuckyBagHistoryRoot {
        @SerializedName("status")
        private boolean status;
        @SerializedName("message")
        private String message;
        @SerializedName("total")
        private int total;
        @SerializedName("data")
        private List<HistoryItem> data;

        public boolean isStatus() { return status; }
        public String getMessage() { return message; }
        public int getTotal() { return total; }
        public List<HistoryItem> getData() { return data; }
    }

    public static class HistoryItem {
        @SerializedName("luckyBagId")
        private String luckyBagId;
        @SerializedName("type")
        private String type;
        @SerializedName("coins")
        private int coins;
        @SerializedName("creatorName")
        private String creatorName;
        @SerializedName("roomName")
        private String roomName;
        @SerializedName("totalValue")
        private int totalValue;
        @SerializedName("recipientsCount")
        private int recipientsCount;
        @SerializedName("claimedCount")
        private int claimedCount;
        @SerializedName("status")
        private String status;
        @SerializedName("message")
        private String message;
        @SerializedName("createdAt")
        private String createdAt;

        public String getLuckyBagId() { return luckyBagId; }
        public String getType() { return type; }
        public int getCoins() { return coins; }
        public String getCreatorName() { return creatorName; }
        public String getRoomName() { return roomName; }
        public int getTotalValue() { return totalValue; }
        public int getRecipientsCount() { return recipientsCount; }
        public int getClaimedCount() { return claimedCount; }
        public String getStatus() { return status; }
        public String getMessage() { return message; }
        public String getCreatedAt() { return createdAt; }
    }
}
