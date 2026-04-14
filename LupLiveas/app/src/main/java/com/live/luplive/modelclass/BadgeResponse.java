package com.live.luplive.modelclass;

import com.google.gson.annotations.SerializedName;

import java.util.List;

public class BadgeResponse {

    @SerializedName("status")
    private boolean status;

    @SerializedName("message")
    private String message;

    @SerializedName("badges")
    private List<BadgeData> badges;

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

    public List<BadgeData> getBadges() {
        return badges;
    }

    public void setBadges(List<BadgeData> badges) {
        this.badges = badges;
    }

    public static class BadgeData {

        @SerializedName("badge")
        private Badge badge;

        @SerializedName("_id")
        private String id;

        @SerializedName("assignedAt")
        private String assignedAt;

        public Badge getBadge() {
            return badge;
        }

        public void setBadge(Badge badge) {
            this.badge = badge;
        }

        public String getId() {
            return id;
        }

        public void setId(String id) {
            this.id = id;
        }

        public String getAssignedAt() {
            return assignedAt;
        }

        public void setAssignedAt(String assignedAt) {
            this.assignedAt = assignedAt;
        }

        public static class Badge {

            @SerializedName("_id")
            private String id;

            @SerializedName("image")
            private String image;

            @SerializedName("description")
            private String description;

            @SerializedName("name")
            private String name;

            public String getDescription() {
                return description;
            }

            public void setDescription(String description) {
                this.description = description;
            }

            public String getId() {
                return id;
            }

            public void setId(String id) {
                this.id = id;
            }

            public String getImage() {
                return image;
            }

            public void setImage(String image) {
                this.image = image;
            }

            public String getName() {
                return name;
            }

            public void setName(String name) {
                this.name = name;
            }
        }
    }
}

