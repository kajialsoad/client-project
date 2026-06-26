package com.live.luplive.modelclass;

import com.google.gson.annotations.SerializedName;
import java.util.List;

public class CountryResponse {

    @SerializedName("status")
    private boolean status;

    @SerializedName("message")
    private String message;

    @SerializedName("countries")
    private List<CountryItem> countries;

    public boolean isStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public List<CountryItem> getCountries() {
        return countries;
    }

    public static class CountryItem {
        @SerializedName("_id")
        private String id;

        @SerializedName("name")
        private String name;

        @SerializedName("flag")
        private String flag;

        public String getId() {
            return id;
        }

        public String getName() {
            return name;
        }

        public String getFlag() {
            return flag;
        }
    }
}
