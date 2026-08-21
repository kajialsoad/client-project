package com.live.luplive.share.model;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class RoomMembersRoot {
    @SerializedName("status")
    private boolean status;

    @SerializedName("message")
    private String message;

    @SerializedName("data")
    private List<RoomMemberShare> data;

    public boolean isStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public List<RoomMemberShare> getData() {
        return data;
    }
}
