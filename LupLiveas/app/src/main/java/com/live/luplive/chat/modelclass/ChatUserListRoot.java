package com.live.luplive.chat.modelclass;

import com.google.gson.annotations.SerializedName;

import java.util.List;

public class ChatUserListRoot {

    @SerializedName("message")
    private String message;

    @SerializedName("status")
    private boolean status;

    @SerializedName("chatList")
    private List<ChatUserItem> chatList;

    public String getMessage() {
        return message;
    }

    public boolean isStatus() {
        return status;
    }

    public List<ChatUserItem> getChatList() {
        return chatList;
    }

    public static class ChatUserItem {

        @SerializedName("chatDate")
        private String chatDate;

        @SerializedName("isVIP")
        private boolean isVIP;

        public boolean isVIP() {
            return isVIP;
        }

        @SerializedName("country")
        private String country;
        @SerializedName("name")
        private String name;
        @SerializedName("image")
        private String image;
        @SerializedName("topic")
        private String topic;
        @SerializedName("time")
        private String time;
        @SerializedName("message")
        private String message;
        @SerializedName("userId")
        private String userId;

        @SerializedName("_id")
        private String _id;

        public String get_id() {
            return _id;
        }

        @SerializedName("username")
        private String username;

        @SerializedName("countryFlagImage")
        private String countryFlagImage;
        @SerializedName("isFake")
        private boolean isFake;

        @SerializedName("unreadCount")
        private int unreadCount;

        public int getUnreadCount() {
            return unreadCount;
        }

        @SerializedName("link")
        private String link;

        @SerializedName("avatarFrameImage")
        private String avatarFrameImage;

        public boolean isFake() {
            return isFake;
        }

        public String getAvatarFrameImage() {
            return avatarFrameImage;
        }

        public String getCountry() {
            return country;
        }

        public String getLink() {
            return link;
        }

        public String getImage() {
            return image;
        }

        public String getChatDate() {
            return chatDate;
        }

        public String getName() {
            return name != null ? name : "";
        }

        public String getTopic() {
            return topic != null ? topic : "";
        }

        public String getTime() {
            if (time != null && time.trim().equals("0 minutes ago")) {
                return "Just Now";
            }
            return time != null ? time : "";
        }

        public String getMessage() {
            return message != null ? message : "";
        }

        public String getUserId() {
            return userId != null ? userId : "";
        }

        public String getUsername() {
            return username != null ? username : "";
        }

        public String getCountryFlagImage() {
            return countryFlagImage != null ? countryFlagImage : "";
        }
    }
}