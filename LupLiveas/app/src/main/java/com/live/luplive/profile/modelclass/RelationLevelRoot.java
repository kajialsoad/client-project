package com.live.luplive.profile.modelclass;

import com.google.gson.annotations.SerializedName;
import java.io.Serializable;
import java.util.List;

public class RelationLevelRoot implements Serializable {

    @SerializedName("status")
    private boolean status;

    @SerializedName("message")
    private String message;

    @SerializedName("data")
    private List<RelationLevelItem> data;

    public boolean isStatus() {
        return status;
    }

    public void setStatus(boolean status) {
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public List<RelationLevelItem> getData() {
        return data;
    }

    public void setData(List<RelationLevelItem> data) {
        this.data = data;
    }

    public static class RelationLevelItem implements Serializable {

        @SerializedName("_id")
        private String id;

        @SerializedName("name")
        private String name;

        @SerializedName("target")
        private int target;

        @SerializedName("validity")
        private int validity;

        @SerializedName("validityResetMode")
        private String validityResetMode;

        @SerializedName("type")
        private String type;

        @SerializedName("image")
        private String image;

        @SerializedName("coupleBox")
        private String coupleBox;

        @SerializedName("friendIcon")
        private String friendIcon;

        @SerializedName("friendSlots")
        private int friendSlots;

        @SerializedName("gifts")
        private List<GiftItem> gifts;

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public int getTarget() {
            return target;
        }

        public void setTarget(int target) {
            this.target = target;
        }

        public int getValidity() {
            return validity;
        }

        public void setValidity(int validity) {
            this.validity = validity;
        }

        public String getValidityResetMode() {
            return validityResetMode;
        }

        public void setValidityResetMode(String validityResetMode) {
            this.validityResetMode = validityResetMode;
        }

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public String getImage() {
            return image;
        }

        public void setImage(String image) {
            this.image = image;
        }

        public String getCoupleBox() {
            return coupleBox;
        }

        public void setCoupleBox(String coupleBox) {
            this.coupleBox = coupleBox;
        }

        public List<GiftItem> getGifts() {
            return gifts;
        }

        public void setGifts(List<GiftItem> gifts) {
            this.gifts = gifts;
        }

        public String getFriendIcon() {
            return friendIcon;
        }

        public void setFriendIcon(String friendIcon) {
            this.friendIcon = friendIcon;
        }

        public int getFriendSlots() {
            return friendSlots;
        }

        public void setFriendSlots(int friendSlots) {
            this.friendSlots = friendSlots;
        }
    }

    public static class GiftItem implements Serializable {

        @SerializedName("type")
        private String type;

        @SerializedName("image")
        private String image;

        @SerializedName("validity")
        private String validity;

        @SerializedName("partnerRing")
        private boolean partnerRing;

        public String getType() {
            return type;
        }

        public void setType(String type) {
            this.type = type;
        }

        public String getImage() {
            return image;
        }

        public void setImage(String image) {
            this.image = image;
        }

        public String getValidity() {
            return validity;
        }

        public void setValidity(String validity) {
            this.validity = validity;
        }

        public boolean isPartnerRing() {
            return partnerRing;
        }

        public void setPartnerRing(boolean partnerRing) {
            this.partnerRing = partnerRing;
        }
    }
}
