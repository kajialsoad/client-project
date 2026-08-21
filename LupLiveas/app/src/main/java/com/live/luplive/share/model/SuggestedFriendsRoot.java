package com.live.luplive.share.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class SuggestedFriendsRoot {
    @SerializedName("status")
    private boolean status;

    @SerializedName("message")
    private String message;

    @SerializedName("data")
    private List<SuggestedFriend> data;

    public boolean isStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public List<SuggestedFriend> getData() {
        return data;
    }
}
