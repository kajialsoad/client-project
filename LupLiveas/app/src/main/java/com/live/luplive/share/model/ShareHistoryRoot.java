package com.live.luplive.share.model;

import com.google.gson.annotations.SerializedName;

import java.util.Collections;
import java.util.List;

public class ShareHistoryRoot {
    @SerializedName("status")
    private boolean status;

    @SerializedName("message")
    private String message;

    @SerializedName("data")
    private List<ShareHistoryItem> data;

    public boolean isStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public List<ShareHistoryItem> getData() {
        return data != null ? data : Collections.emptyList();
    }

    public static class ShareHistoryItem {
        @SerializedName("_id")
        private String id;

        @SerializedName("date")
        private String date;

        @SerializedName("sharedTo")
        private String sharedTo;

        @SerializedName("content")
        private String content;

        @SerializedName("status")
        private String status;

        @SerializedName("shareChannel")
        private String shareChannel;

        public String getId() {
            return id;
        }

        public String getDate() {
            return date != null ? date : "";
        }

        public String getSharedTo() {
            return sharedTo != null ? sharedTo : "";
        }

        public String getContent() {
            return content != null ? content : "";
        }

        public String getStatus() {
            return status != null ? status : "Sent";
        }

        public String getShareChannel() {
            return shareChannel != null ? shareChannel : "";
        }
    }
}
