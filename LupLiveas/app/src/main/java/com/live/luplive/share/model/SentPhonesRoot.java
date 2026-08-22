package com.live.luplive.share.model;

import com.google.gson.annotations.SerializedName;

import java.util.Collections;
import java.util.List;

public class SentPhonesRoot {
    @SerializedName("status")
    private boolean status;

    @SerializedName("message")
    private String message;

    @SerializedName("data")
    private List<String> data;

    public boolean isStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public List<String> getData() {
        return data != null ? data : Collections.emptyList();
    }
}
