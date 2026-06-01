package com.live.luplive.profile.modelclass;

import com.google.gson.annotations.SerializedName;

import java.util.List;
import java.util.Objects;

public class SvgaListRoot {

    @SerializedName("data")
    private List<DataItem> data;

    @SerializedName("message")
    private String message;

    @SerializedName("status")
    private boolean status;

    public List<DataItem> getData() {
        return data;
    }

    public String getMessage() {
        return message;
    }

    public boolean isStatus() {
        return status;
    }

    public static class DataItem {

        @SerializedName("image")
        private String image;

        @SerializedName("createdAt")
        private String createdAt;

        @SerializedName("diamond")
        private double diamond;

        @Override
        public String toString() {
            return "DataItem{" +
                    "image='" + image + '\'' +
                    ", createdAt='" + createdAt + '\'' +
                    ", diamond=" + diamond +
                    ", name='" + name + '\'' +
                    ", isSelected=" + isSelected +
                    ", id='" + id + '\'' +
                    ", isPurchase=" + isPurchase +
                    ", type='" + type + '\'' +
                    ", updatedAt='" + updatedAt + '\'' +
                    '}';
        }

        @SerializedName("name")
        private String name;

        public void setSelected(boolean selected) {
            isSelected = selected;
        }

        @SerializedName("isSelected")
        private boolean isSelected;

        @SerializedName("_id")
        private String id;

        public void setPurchase(boolean purchase) {
            isPurchase = purchase;
        }

        @SerializedName("isPurchase")
        private boolean isPurchase;

        @SerializedName("type")
        private String type;

        @SerializedName("updatedAt")
        private String updatedAt;

        @SerializedName("isRewardItem")
        private boolean isRewardItem;

        @SerializedName("rewardOwned")
        private boolean rewardOwned;

        @SerializedName("rewardActive")
        private boolean rewardActive;

        @SerializedName("rewardExpiresAt")
        private String rewardExpiresAt;

        @SerializedName("rewardType")
        private String rewardType;

        @SerializedName("rewardStatusLabel")
        private String rewardStatusLabel;

        @SerializedName("rewardRemainingDays")
        private int rewardRemainingDays;

        @SerializedName("rewardTotalGrantedDays")
        private int rewardTotalGrantedDays;

        public String getValidationTag() {
            return validationTag;
        }

        @SerializedName("validationTag")
        private String validationTag;

        public String getThumbnail() {
            return thumbnail;
        }

        @SerializedName("thumbnail")
        private String thumbnail;


        public String getImage() {
            return image;
        }

        public String getCreatedAt() {
            return createdAt;
        }

        public double getDiamond() {
            return diamond;
        }

        public String getName() {
            return name;
        }

        public boolean isIsSelected() {
            return isSelected;
        }

        public String getId() {
            return id;
        }

        public boolean isIsPurchase() {
            return isPurchase;
        }

        public String getType() {
            return type;
        }

        public String getUpdatedAt() {
            return updatedAt;
        }

        public boolean isRewardItem() {
            return isRewardItem;
        }

        public boolean isRewardOwned() {
            return rewardOwned;
        }

        public boolean isRewardActive() {
            return rewardActive;
        }

        public String getRewardExpiresAt() {
            return rewardExpiresAt;
        }

        public String getRewardType() {
            return rewardType;
        }

        public String getRewardStatusLabel() {
            return rewardStatusLabel;
        }

        public int getRewardRemainingDays() {
            return rewardRemainingDays;
        }

        public int getRewardTotalGrantedDays() {
            return rewardTotalGrantedDays;
        }

        @Override
        public boolean equals(Object o) {
            if (this == o) return true;
            if (o == null || getClass() != o.getClass()) return false;
            DataItem dataItem = (DataItem) o;
            return isIsPurchase() == dataItem.isIsPurchase() &&
                    isIsSelected() == dataItem.isIsSelected() &&
                    isRewardItem() == dataItem.isRewardItem() &&
                    isRewardOwned() == dataItem.isRewardOwned() &&
                    isRewardActive() == dataItem.isRewardActive() &&
                    Objects.equals(id, dataItem.id) &&
                    Objects.equals(name, dataItem.name) &&
                    Objects.equals(validationTag, dataItem.validationTag) &&
                    Objects.equals(rewardExpiresAt, dataItem.rewardExpiresAt) &&
                    Objects.equals(rewardType, dataItem.rewardType) &&
                    Objects.equals(rewardStatusLabel, dataItem.rewardStatusLabel);
        }

        @Override
        public int hashCode() {
            return Objects.hash(id, isIsPurchase(), isIsSelected(), name, validationTag, isRewardItem(), isRewardOwned(), isRewardActive(), rewardExpiresAt, rewardType, rewardStatusLabel);
        }

    }

}
