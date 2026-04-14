package com.live.luplive.modelclass;

import com.google.gson.annotations.SerializedName;

import java.util.List;

public class MySvgaPurchaseModel {

    @SerializedName("status")
    private boolean status;

    @SerializedName("message")
    private String message;

    @SerializedName("data")
    private List<Data> data;

    public boolean isStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public List<Data> getData() {
        return data;
    }

    public static class Data {

        @SerializedName("_id")
        private String _id;

        @SerializedName("userId")
        private String userId;

        @SerializedName("frame")
        private Frame frame;

        @SerializedName("svga")
        private Svga svga;

        @SerializedName("time")
        private String time;

        @SerializedName("createdAt")
        private String createdAt;

        @SerializedName("updatedAt")
        private String updatedAt;

        public String get_id() {
            return _id;
        }

        public String getUserId() {
            return userId;
        }

        public Frame getFrame() {
            return frame;
        }

        public Svga getSvga() {
            return svga;
        }

        public String getTime() {
            return time;
        }

        public String getCreatedAt() {
            return createdAt;
        }

        public String getUpdatedAt() {
            return updatedAt;
        }
    }

    public static class Svga {

        @SerializedName("_id")
        private String _id;

        @SerializedName("image")
        private String image;

        @SerializedName("thumbnail")
        private String thumbnail;

        @SerializedName("diamond")
        private int diamond;

        @SerializedName("name")
        private String name;

        @SerializedName("isDelete")
        private boolean isDelete;

        @SerializedName("validity")
        private int validity;

        @SerializedName("validityType")
        private String validityType;

        @SerializedName("validationTag")
        private String validationTag;

        @SerializedName("createdAt")
        private String createdAt;

        @SerializedName("updatedAt")
        private String updatedAt;

        public String get_id() {
            return _id;
        }

        public String getImage() {
            return image;
        }

        public String getThumbnail() {
            return thumbnail;
        }

        public int getDiamond() {
            return diamond;
        }

        public String getName() {
            return name;
        }

        public boolean isDelete() {
            return isDelete;
        }

        public int getValidity() {
            return validity;
        }

        public String getValidityType() {
            return validityType;
        }

        public String getValidationTag() {
            return validationTag;
        }

        public String getCreatedAt() {
            return createdAt;
        }

        public String getUpdatedAt() {
            return updatedAt;
        }
    }

    public static class Frame {

        @SerializedName("_id")
        private String _id;

        @SerializedName("image")
        private String image;

        @SerializedName("diamond")
        private int diamond;

        @SerializedName("name")
        private String name;

        @SerializedName("validity")
        private int validity;

        @SerializedName("validityType")
        private String validityType;

        @SerializedName("validationTag")
        private String validationTag;

        @SerializedName("isDelete")
        private boolean isDelete;

        @SerializedName("createdAt")
        private String createdAt;

        @SerializedName("updatedAt")
        private String updatedAt;

        public String get_id() {
            return _id;
        }

        public String getImage() {
            return image;
        }

        public int getDiamond() {
            return diamond;
        }

        public String getName() {
            return name;
        }

        public int getValidity() {
            return validity;
        }

        public String getValidityType() {
            return validityType;
        }

        public String getValidationTag() {
            return validationTag;
        }

        public boolean isDelete() {
            return isDelete;
        }

        public String getCreatedAt() {
            return createdAt;
        }

        public String getUpdatedAt() {
            return updatedAt;
        }
    }
}

