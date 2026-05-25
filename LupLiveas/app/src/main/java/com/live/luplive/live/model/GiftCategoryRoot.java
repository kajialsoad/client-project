package com.live.luplive.live.model;

import com.google.gson.annotations.SerializedName;

import java.util.List;

public class GiftCategoryRoot {

    @SerializedName("message")
    private String message;

    @SerializedName("category")
    private List<CategoryItem> category;

    @SerializedName("gift")
    private List<CategoryItem> giftCatalog;

    @SerializedName("status")
    private boolean status;

    public String getMessage() {
        return message;
    }

    public List<CategoryItem> getCategory() {
        return category;
    }

    public List<CategoryItem> getGiftCatalog() {
        return giftCatalog;
    }

    public List<CategoryItem> getResolvedCategoryItems() {
        return category != null ? category : giftCatalog;
    }

    public boolean isStatus() {
        return status;
    }

    public static class CategoryItem {

        @SerializedName("image")
        private String image;

        @SerializedName("createdAt")
        private String createdAt;

        @SerializedName("name")
        private String name;

        @SerializedName("giftCount")
        private int giftCount;

        @SerializedName("_id")
        private String id;

        @SerializedName("gift")
        private List<GiftRoot.GiftItem> gift;

        public String getImage() {
            return image;
        }

        public String getCreatedAt() {
            return createdAt;
        }

        public String getName() {
            return name;
        }

        public int getGiftCount() {
            return giftCount;
        }

        public String getId() {
            return id;
        }

        public List<GiftRoot.GiftItem> getGift() {
            return gift;
        }
    }
}
