package com.live.luplive.modelclass;

import com.google.gson.annotations.SerializedName;

import java.util.List;

public class UserGiftResponse {

    @SerializedName("status")
    private boolean status;

    @SerializedName("message")
    private String message;

    @SerializedName("gifts")
    private List<GiftStat> gifts;

    public boolean isStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public List<GiftStat> getGifts() {
        return gifts;
    }

    public static class GiftStat {

        @SerializedName("giftId")
        private String giftId;

        @SerializedName("playCount")
        private int playCount;

        @SerializedName("winCount")
        private int winCount;

        @SerializedName("winCoins")
        private double winCoins;

        @SerializedName("spentDiamond")
        private double spentDiamond;

        @SerializedName("lossCoins")
        private double lossCoins;

        @SerializedName("image")
        private String image;

        @SerializedName("coin")
        private double coin;

        public String getGiftId() {
            return giftId;
        }

        public int getPlayCount() {
            return playCount;
        }

        public int getWinCount() {
            return winCount;
        }

        public double getWinCoins() {
            return winCoins;
        }

        public double getSpentDiamond() {
            return spentDiamond;
        }

        public double getLossCoins() {
            return lossCoins;
        }

        public String getImage() {
            return image;
        }

        public double getCoin() {
            return coin;
        }
    }
}
