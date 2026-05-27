package com.live.luplive.profile.modelclass;

import com.google.gson.annotations.SerializedName;

import java.util.ArrayList;
import java.util.List;

public class RelationshipRoot {

    @SerializedName("message")
    private String message;

    @SerializedName("status")
    private boolean status;

    @SerializedName("request")
    private RequestItem request;

    @SerializedName("requests")
    private List<RequestItem> requests;

    @SerializedName("cpBinding")
    private BindingItem cpBinding;

    @SerializedName("cpProgress")
    private CpProgress cpProgress;

    @SerializedName("friendBindings")
    private List<BindingItem> friendBindings;

    public String getMessage() {
        return message;
    }

    public boolean isStatus() {
        return status;
    }

    public RequestItem getRequest() {
        return request;
    }

    public List<RequestItem> getRequests() {
        return requests != null ? requests : new ArrayList<>();
    }

    public BindingItem getCpBinding() {
        return cpBinding;
    }

    public CpProgress getCpProgress() {
        return cpProgress;
    }

    public List<BindingItem> getFriendBindings() {
        return friendBindings != null ? friendBindings : new ArrayList<>();
    }

    public static class UserItem {
        @SerializedName("_id")
        private String id;

        @SerializedName("userId")
        private String userId;

        @SerializedName("uniqueId")
        private String uniqueId;

        @SerializedName("name")
        private String name;

        @SerializedName("username")
        private String username;

        @SerializedName("image")
        private String image;

        @SerializedName("avatarFrameImage")
        private String avatarFrameImage;

        public String getId() {
            return id;
        }

        public String getUserId() {
            return userId;
        }

        public String getUniqueId() {
            return uniqueId;
        }

        public String getName() {
            return name;
        }

        public String getUsername() {
            return username;
        }

        public String getImage() {
            return image;
        }

        public String getAvatarFrameImage() {
            return avatarFrameImage;
        }
    }

    public static class RequestItem {
        @SerializedName("_id")
        private String id;

        @SerializedName("relationType")
        private String relationType;

        @SerializedName("status")
        private String status;

        @SerializedName("slotIndex")
        private int slotIndex;

        @SerializedName("paymentType")
        private String paymentType;

        @SerializedName("chargedAmount")
        private int chargedAmount;

        @SerializedName("isSentByCurrentUser")
        private boolean sentByCurrentUser;

        @SerializedName("isReceivedByCurrentUser")
        private boolean receivedByCurrentUser;

        @SerializedName("bindingActive")
        private boolean bindingActive;

        @SerializedName("canSendNewInvite")
        private boolean canSendNewInvite;

        @SerializedName("inviterUser")
        private UserItem inviterUser;

        @SerializedName("targetUser")
        private UserItem targetUser;

        public String getId() {
            return id;
        }

        public String getRelationType() {
            return relationType;
        }

        public String getStatus() {
            return status;
        }

        public int getSlotIndex() {
            return slotIndex;
        }

        public String getPaymentType() {
            return paymentType;
        }

        public int getChargedAmount() {
            return chargedAmount;
        }

        public boolean isSentByCurrentUser() {
            return sentByCurrentUser;
        }

        public boolean isReceivedByCurrentUser() {
            return receivedByCurrentUser;
        }

        public boolean isBindingActive() {
            return bindingActive;
        }

        public boolean canSendNewInvite() {
            return canSendNewInvite;
        }

        public UserItem getInviterUser() {
            return inviterUser;
        }

        public UserItem getTargetUser() {
            return targetUser;
        }
    }

    public static class BindingItem {
        @SerializedName("_id")
        private String id;

        @SerializedName("relationType")
        private String relationType;

        @SerializedName("slotIndex")
        private int slotIndex;

        @SerializedName("isInviter")
        private boolean inviter;

        @SerializedName("partnerUser")
        private UserItem partnerUser;

        @SerializedName("friendProgress")
        private FriendProgress friendProgress;

        public String getId() {
            return id;
        }

        public String getRelationType() {
            return relationType;
        }

        public int getSlotIndex() {
            return slotIndex;
        }

        public boolean isInviter() {
            return inviter;
        }

        public UserItem getPartnerUser() {
            return partnerUser;
        }

        public FriendProgress getFriendProgress() {
            return friendProgress;
        }
    }

    public static class CpProgress {
        @SerializedName("totalDiamond")
        private int totalDiamond;

        @SerializedName("completedLevelIndex")
        private int completedLevelIndex;

        @SerializedName("unlockedLevelIndex")
        private int unlockedLevelIndex;

        @SerializedName("unlockedLevelId")
        private String unlockedLevelId;

        @SerializedName("unlockedLevelName")
        private String unlockedLevelName;

        @SerializedName("currentLevelTarget")
        private int currentLevelTarget;

        @SerializedName("nextLevelTarget")
        private int nextLevelTarget;

        @SerializedName("progressCurrent")
        private int progressCurrent;

        @SerializedName("progressNeeded")
        private int progressNeeded;

        @SerializedName("progressPercent")
        private double progressPercent;

        @SerializedName("maxLevelReached")
        private boolean maxLevelReached;

        public int getTotalDiamond() {
            return totalDiamond;
        }

        public int getCompletedLevelIndex() {
            return completedLevelIndex;
        }

        public int getUnlockedLevelIndex() {
            return unlockedLevelIndex;
        }

        public String getUnlockedLevelId() {
            return unlockedLevelId;
        }

        public String getUnlockedLevelName() {
            return unlockedLevelName;
        }

        public int getCurrentLevelTarget() {
            return currentLevelTarget;
        }

        public int getNextLevelTarget() {
            return nextLevelTarget;
        }

        public int getProgressCurrent() {
            return progressCurrent;
        }

        public int getProgressNeeded() {
            return progressNeeded;
        }

        public double getProgressPercent() {
            return progressPercent;
        }

        public boolean isMaxLevelReached() {
            return maxLevelReached;
        }
    }

    public static class FriendProgress {
        @SerializedName("bindingId")
        private String bindingId;

        @SerializedName("totalDiamond")
        private int totalDiamond;

        @SerializedName("completedLevelIndex")
        private int completedLevelIndex;

        @SerializedName("completedLevelId")
        private String completedLevelId;

        @SerializedName("completedLevelName")
        private String completedLevelName;

        @SerializedName("unlockedLevelIndex")
        private int unlockedLevelIndex;

        @SerializedName("unlockedLevelId")
        private String unlockedLevelId;

        @SerializedName("unlockedLevelName")
        private String unlockedLevelName;

        @SerializedName("currentLevelIndex")
        private int currentLevelIndex;

        @SerializedName("currentLevelId")
        private String currentLevelId;

        @SerializedName("currentLevelName")
        private String currentLevelName;

        @SerializedName("currentLevelTarget")
        private int currentLevelTarget;

        @SerializedName("currentLevelValidityDays")
        private int currentLevelValidityDays;

        @SerializedName("currentLevelValidityResetMode")
        private String currentLevelValidityResetMode;

        @SerializedName("progressCurrent")
        private int progressCurrent;

        @SerializedName("progressNeeded")
        private int progressNeeded;

        @SerializedName("progressPercent")
        private double progressPercent;

        @SerializedName("maxLevelReached")
        private boolean maxLevelReached;

        public String getBindingId() {
            return bindingId;
        }

        public int getTotalDiamond() {
            return totalDiamond;
        }

        public int getCompletedLevelIndex() {
            return completedLevelIndex;
        }

        public String getCompletedLevelId() {
            return completedLevelId;
        }

        public String getCompletedLevelName() {
            return completedLevelName;
        }

        public int getUnlockedLevelIndex() {
            return unlockedLevelIndex;
        }

        public String getUnlockedLevelId() {
            return unlockedLevelId;
        }

        public String getUnlockedLevelName() {
            return unlockedLevelName;
        }

        public int getCurrentLevelIndex() {
            return currentLevelIndex;
        }

        public String getCurrentLevelId() {
            return currentLevelId;
        }

        public String getCurrentLevelName() {
            return currentLevelName;
        }

        public int getCurrentLevelTarget() {
            return currentLevelTarget;
        }

        public int getCurrentLevelValidityDays() {
            return currentLevelValidityDays;
        }

        public String getCurrentLevelValidityResetMode() {
            return currentLevelValidityResetMode;
        }

        public int getProgressCurrent() {
            return progressCurrent;
        }

        public int getProgressNeeded() {
            return progressNeeded;
        }

        public double getProgressPercent() {
            return progressPercent;
        }

        public boolean isMaxLevelReached() {
            return maxLevelReached;
        }
    }
}
