package com.live.luplive.modelclass;

import com.google.gson.annotations.SerializedName;

public class LiveStatusRoot {

    @SerializedName("status")
    private boolean status;

    @SerializedName("message")
    private String message;

    @SerializedName("isLiveEnabled")
    private boolean isLiveEnabled = true;

    public boolean isStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public boolean isLiveEnabled() {
        return isLiveEnabled;
    }
}
