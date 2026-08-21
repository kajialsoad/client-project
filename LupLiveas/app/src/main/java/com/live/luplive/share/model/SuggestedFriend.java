package com.live.luplive.share.model;

import com.google.gson.annotations.SerializedName;

public class SuggestedFriend {
    @SerializedName("_id")
    private String id;

    @SerializedName("name")
    private String name;

    @SerializedName("username")
    private String username;

    @SerializedName("uniqueId")
    private String uniqueId;

    @SerializedName("image")
    private String image;

    @SerializedName("isOnline")
    private boolean isOnline;

    @SerializedName("isLive")
    private boolean isLive;

    public String getId() {
        return id;
    }

    public String getName() {
        return name != null && !name.isEmpty() ? name : username;
    }

    public String getUsername() {
        return username;
    }

    public String getUniqueId() {
        return uniqueId;
    }

    public String getImage() {
        return image;
    }

    public boolean isOnline() {
        return isOnline;
    }

    public boolean isLive() {
        return isLive;
    }
}
