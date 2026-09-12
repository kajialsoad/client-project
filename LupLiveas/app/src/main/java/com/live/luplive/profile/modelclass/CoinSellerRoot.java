package com.live.luplive.profile.modelclass;

import com.google.gson.annotations.SerializedName;

import java.util.List;

public class CoinSellerRoot {

    @SerializedName("message")
    private String message;

    @SerializedName("status")
    private boolean status;

    @SerializedName("coinSeller")
    private List<CoinSellerItem> coinSeller;

    public String getMessage() {
        return message;
    }

    public boolean isStatus() {
        return status;
    }

    public List<CoinSellerItem> getCoinSeller() {
        return coinSeller;
    }

    public static class CoinSellerItem {

        @SerializedName("lastLogin")
        private String lastLogin;

        @SerializedName("image")
        private String image;

        @SerializedName("spendCoin")
        private int spendCoin;

        @SerializedName("mobileNumber")
        private String mobileNo;

        @SerializedName("receiveCoin")
        private int receiveCoin;

        @SerializedName("isShow")
        private boolean isShow;

        @SerializedName("isDisable")
        private boolean isDisable;

        @SerializedName("createdAt")
        private String createdAt;

        @SerializedName("password")
        private String password;

        @SerializedName("countryCode")
        private String countryCode;

        @SerializedName("name")
        private String name;

        @SerializedName("_id")
        private String id;

        @SerializedName("uniqueId")
        private String uniqueId;

        @SerializedName("email")
        private String email;

        @SerializedName("coin")
        private double coin;

        @SerializedName("updatedAt")
        private String updatedAt;

        @SerializedName("country")
        private String country;

        @SerializedName("countryFlag")
        private String countryFlag;

        @SerializedName("gmv7Days")
        private String gmv7Days;

        @SerializedName("gmvTotal")
        private String gmvTotal;

        @SerializedName("accountBalance")
        private String accountBalance;

        @SerializedName("coinVolume")
        private String coinVolume;

        @SerializedName("orderCount")
        private String orderCount;

        @SerializedName("successRate")
        private String successRate;

        @SerializedName("isVerified")
        private boolean isVerified;

        @SerializedName("isOnline")
        private boolean isOnline = true;

        @SerializedName("sellRate")
        private double sellRate;

        @SerializedName("buyRate")
        private double buyRate;

        @SerializedName("bKash")
        private String bKash = "";

        @SerializedName("nagad")
        private String nagad = "";

        public CoinSellerItem() {
        }

        public CoinSellerItem(String id, String uniqueId, String name, String countryFlag, String countryCode, String mobileNo,
                              String gmv7Days, String gmvTotal, String accountBalance,
                              String coinVolume, String orderCount, String successRate, boolean isVerified, String image) {
            this.id = id;
            this.uniqueId = uniqueId;
            this.name = name;
            this.countryFlag = countryFlag;
            this.countryCode = countryCode;
            this.mobileNo = mobileNo;
            this.gmv7Days = gmv7Days;
            this.gmvTotal = gmvTotal;
            this.accountBalance = accountBalance;
            this.coinVolume = coinVolume;
            this.orderCount = orderCount;
            this.successRate = successRate;
            this.isVerified = isVerified;
            this.image = image;
        }

        public String getLastLogin() {
            return lastLogin;
        }

        public String getImage() {
            return image;
        }

        public int getSpendCoin() {
            return spendCoin;
        }

        public String getMobileNo() {
            return mobileNo;
        }

        public int getReceiveCoin() {
            return receiveCoin;
        }

        public boolean isIsShow() {
            return isShow;
        }

        public boolean isIsDisable() {
            return isDisable;
        }

        public String getCreatedAt() {
            return createdAt;
        }

        public String getPassword() {
            return password;
        }

        public String getCountryCode() {
            return countryCode;
        }

        public String getName() {
            return name;
        }

        public String getId() {
            return id;
        }

        public String getUniqueId() {
            return uniqueId != null && !uniqueId.isEmpty() ? uniqueId : (id != null ? id : "");
        }

        public String getCountry() {
            return country != null ? country : "";
        }

        public void setUniqueId(String uniqueId) {
            this.uniqueId = uniqueId;
        }

        public String getEmail() {
            return email;
        }

        public double getCoin() {
            return coin;
        }

        public String getUpdatedAt() {
            return updatedAt;
        }

        public String getCountryFlag() {
            return countryFlag != null ? countryFlag : "";
        }

        public void setCountryFlag(String countryFlag) {
            this.countryFlag = countryFlag;
        }

        public String getGmv7Days() {
            return gmv7Days != null && !gmv7Days.isEmpty() ? gmv7Days : "0";
        }

        public void setGmv7Days(String gmv7Days) {
            this.gmv7Days = gmv7Days;
        }

        public String getGmvTotal() {
            return gmvTotal != null && !gmvTotal.isEmpty() ? gmvTotal : "0";
        }

        public void setGmvTotal(String gmvTotal) {
            this.gmvTotal = gmvTotal;
        }

        public String getAccountBalance() {
            return accountBalance != null && !accountBalance.isEmpty() ? accountBalance : "0";
        }

        public void setAccountBalance(String accountBalance) {
            this.accountBalance = accountBalance;
        }

        public String getCoinVolume() {
            return coinVolume != null && !coinVolume.isEmpty() ? coinVolume : "0";
        }

        public void setCoinVolume(String coinVolume) {
            this.coinVolume = coinVolume;
        }

        public String getOrderCount() {
            return orderCount != null && !orderCount.isEmpty() ? orderCount : "0";
        }

        public void setOrderCount(String orderCount) {
            this.orderCount = orderCount;
        }

        public String getSuccessRate() {
            return successRate != null && !successRate.isEmpty() ? successRate : "0%";
        }

        public void setSuccessRate(String successRate) {
            this.successRate = successRate;
        }

        public boolean isVerified() {
            return isVerified;
        }

        public void setVerified(boolean verified) {
            isVerified = verified;
        }

        public boolean isOnline() {
            return isOnline;
        }

        public double getSellRate() {
            return sellRate;
        }

        public double getBuyRate() {
            return buyRate;
        }

        public String getBKash() {
            return bKash != null ? bKash : "";
        }

        public String getNagad() {
            return nagad != null ? nagad : "";
        }

        @Override
        public boolean equals(Object o) {
            if (this == o) return true;
            if (o == null || getClass() != o.getClass()) return false;
            CoinSellerItem that = (CoinSellerItem) o;
            return safeEquals(id, that.id) && safeEquals(name, that.name);
        }

        @Override
        public int hashCode() {
            return java.util.Objects.hash(id, name, mobileNo);
        }

        private static boolean safeEquals(Object a, Object b) {
            return a == null ? b == null : a.equals(b);
        }
    }
}
