package com.live.luplive.profile.modelclass;

import com.google.gson.Gson;
import com.google.gson.JsonElement;
import com.google.gson.annotations.SerializedName;

import java.util.List;

public class SettingRoot {

    @SerializedName("message")
    private String message;

    @SerializedName("status")
    private boolean status;

    @SerializedName("setting")
    private Setting setting;

    public String getMessage() {
        return message;
    }

    public boolean isStatus() {
        return status;
    }

    public Setting getSetting() {
        return setting;
    }

    public static class Setting {

        @SerializedName("isAppActive")
        private boolean isAppActive;

        @SerializedName("isLiveEnabled")
        private boolean isLiveEnabled = true;

        @SerializedName("giftEnabled")
        private boolean giftEnabled = true;

        @SerializedName("callCharge")
        private double callCharge;

        @SerializedName("maxSecondForVideo")
        private int maxSecondForVideo;

        @SerializedName("googlePlayEmail")
        private String googlePlayEmail;

        @SerializedName("minRcoinForCashOut")
        private int minRcoinForCashOut;

        @SerializedName("stripeSwitch")
        private boolean stripeSwitch;

        @SerializedName("loginBonus")
        private int loginBonus;

        @SerializedName("privacyPolicyLink")
        private String privacyPolicyLink;

        @SerializedName("termsAndConditionLink")
        private String termsAndConditionLink;

        @SerializedName("aboutUsLink")
        private String aboutUsLink;

        @SerializedName("agoraKey")
        private String agoraKey;

        @SerializedName("rCoinForDiamond")
        private double rCoinForDiamond;

        @SerializedName("agoraCertificate")
        private String agoraCertificate;

        @SerializedName("googlePlaySwitch")
        private boolean googlePlaySwitch;

        @SerializedName("freeDiamondForAd")
        private int freeDiamondForAd;

        @SerializedName("privacyPolicyText")
        private String privacyPolicyText;

        @SerializedName("homeBackgroundVideo")
        private String homeBackgroundVideo;

        public String getHomeBackgroundVideo() {
            return homeBackgroundVideo;
        }

   /*     @SerializedName("currency")
        private Currency currency;*/

        @SerializedName("currency")
        private JsonElement currency; // Use JsonElement to handle both cases (String or Object)

        public Currency getCurrency() {
            if (currency != null) {
                if (currency.isJsonObject()) {
                    Currency c = new Gson().fromJson(currency, Currency.class);
                    if (c != null && (c.getSymbol() == null || c.getSymbol().trim().isEmpty() || "₹".equals(c.getSymbol().trim()))) {
                        c.setSymbol("$");
                    }
                    return c;
                } else if (currency.isJsonPrimitive()) {
                    String currencyCode = currency.getAsString();  // If it's a string, wrap it in a Currency object
                    Currency currencyObj = new Currency();
                    currencyObj.setCurrencyCode(currencyCode);
                    currencyObj.setSymbol("$");
                    return currencyObj;
                }
            }
            Currency fallback = new Currency();
            fallback.setSymbol("$");
            fallback.setCurrencyCode("USD");
            return fallback;
        }


        @SerializedName("googlePlayKey")
        private String googlePlayKey;

        @SerializedName("referralBonus")
        private int referralBonus;

        @SerializedName("stripeSecretKey")
        private String stripeSecretKey;

        @SerializedName("stripePublishableKey")
        private String stripePublishableKey;

        @SerializedName("maxAdPerDay")
        private int maxAdPerDay;

        @SerializedName("chatCharge")
        private int chatCharge;

        @SerializedName("_id")
        private String id;

        @SerializedName("rCoinForCashOut")
        private double rCoinForCaseOut;

        @SerializedName("paymentGateway")
        private List<String> paymentGateway;

        @SerializedName("version")
        private int version;

        @SerializedName("locationApiKey")
        private String locationApiKey;


        @SerializedName("game")
        private List<Game> game;

        public String getLocationApiKey() {
            return locationApiKey;
        }

        public double getFemaleCallCharge() {
            return femaleCallCharge;
        }

        public double getMaleCallCharge() {
            return maleCallCharge;
        }

        @SerializedName("femaleCallCharge")
        private double femaleCallCharge;

        @SerializedName("maleCallCharge")
        private double maleCallCharge;

        @SerializedName("bothRandomCallRate")
        private double bothRandomCallRate;

        @SerializedName("maleRandomCallRate")
        private double maleRandomCallRate;

        @SerializedName("femaleRandomCallRate")
        private double femaleRandomCallRate;

        public double getBothRandomCallRate() {
            return bothRandomCallRate;
        }

        public double getMaleRandomCallRate() {
            return maleRandomCallRate;
        }

        public double getFemaleRandomCallRate() {
            return femaleRandomCallRate;
        }

        public boolean isIsAppActive() {
            return isAppActive;
        }
        public boolean isLiveEnabled() {
            return isLiveEnabled;
        }

        public void setLiveEnabled(boolean isLiveEnabled) {
            this.isLiveEnabled = isLiveEnabled;
        }

        public boolean isGiftEnabled() {
            return giftEnabled;
        }

        public void setGiftEnabled(boolean giftEnabled) {
            this.giftEnabled = giftEnabled;
        }
        public List<Game> getGame() {
            return game;
        }
        public double getCallCharge() {
            return callCharge;
        }

        public int getMaxSecondForVideo() {
            return maxSecondForVideo;
        }

        public String getGooglePlayEmail() {
            return googlePlayEmail;
        }

        public int getMinRcoinForCashOut() {
            return minRcoinForCashOut;
        }

        public boolean isStripeSwitch() {
            return stripeSwitch;
        }

        public int getLoginBonus() {
            return loginBonus;
        }


        public String getPrivacyPolicyLink() {
            return privacyPolicyLink;
        }

        public String getTermsAndConditionLink() {
            return termsAndConditionLink;
        }

        public String getAboutUsLink() {
            return aboutUsLink;
        }

        public String getAgoraKey() {
            return agoraKey;
        }

        public double getRCoinForDiamond() {
            return rCoinForDiamond;
        }

        public String getAgoraCertificate() {
            return agoraCertificate;
        }

        public boolean isGooglePlaySwitch() {
            return googlePlaySwitch;
        }

        public int getFreeDiamondForAd() {
            return freeDiamondForAd;
        }

        public String getPrivacyPolicyText() {
            return privacyPolicyText;
        }

//        public Currency getCurrency() {
//            return currency;
//        }


        public String getGooglePlayKey() {
            return googlePlayKey;
        }

        public int getReferralBonus() {
            return referralBonus;
        }

        public String getStripeSecretKey() {
            return stripeSecretKey;
        }

        public String getStripePublishableKey() {
            return stripePublishableKey;
        }

        public int getMaxAdPerDay() {
            return maxAdPerDay;
        }

        public int getChatCharge() {
            return chatCharge;
        }

        public String getId() {
            return id;
        }

        public double getRCoinForCaseOut() {
            return rCoinForCaseOut;
        }

        public List<String> getPaymentGateway() {
            return paymentGateway;
        }

        public int getLetestVersonCode() {
            return version;
        }

        @SerializedName("cpInviteCoin")
        private int cpInviteCoin;

        @SerializedName("cpInviteDiamond")
        private int cpInviteDiamond;

        @SerializedName("friendInviteCoin")
        private int friendInviteCoin;

        @SerializedName("friendInviteDiamond")
        private int friendInviteDiamond;

        @SerializedName("payPerInvite")
        private boolean payPerInvite;

        @SerializedName("relationshipCostVersion")
        private int relationshipCostVersion;

        public int getCpInviteCoin() {
            return cpInviteCoin;
        }

        public int getCpInviteDiamond() {
            return cpInviteDiamond;
        }

        public int getFriendInviteCoin() {
            return friendInviteCoin;
        }

        public int getFriendInviteDiamond() {
            return friendInviteDiamond;
        }

        public boolean isPayPerInvite() {
            return payPerInvite;
        }

        public int getRelationshipCostVersion() {
            return relationshipCostVersion;
        }
    }

    public class Game {

        @SerializedName("name")
        private String name;
        @SerializedName("link")
        private String link;
        @SerializedName("_id")
        private String id;
        @SerializedName("createdAt")
        private String createdAt;
        @SerializedName("updatedAt")
        private String updatedAt;
        @SerializedName("image")
        private String image;

        public String getName() {
            return name;
        }

        public String getLink() {
            return link;
        }

        public String getId() {
            return id;
        }

        public String getCreatedAt() {
            return createdAt;
        }

        public String getUpdatedAt() {
            return updatedAt;
        }

        public String getImage() {
            return image;
        }

        public void setName(String name) { this.name = name; }
        public void setLink(String link) { this.link = link; }
        public void setId(String id) { this.id = id; }
        public void setImage(String image) { this.image = image; }
        public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
        public void setUpdatedAt(String updatedAt) { this.updatedAt = updatedAt; }

        @Override
        public boolean equals(Object o) {
            if (this == o) return true;
            if (o == null || getClass() != o.getClass()) return false;

            Game game = (Game) o;
            return id.equals(game.id) &&
                    name.equals(game.name) &&
                    link.equals(game.link) &&
                    createdAt.equals(game.createdAt) &&
                    updatedAt.equals(game.updatedAt) &&
                    image.equals(game.image);
        }

        @Override
        public int hashCode() {
            return java.util.Objects.hash(id, name, link, createdAt, updatedAt, image);
        }

    }

    public static class Currency{

        @SerializedName("symbol")
        private String symbol;

        @SerializedName("isDefault")
        private boolean isDefault;

        @SerializedName("countryCode")
        private String countryCode;

        @SerializedName("name")
        private String name;

        @SerializedName("currencyCode")
        private String currencyCode;

        public String getSymbol(){
            if (symbol == null || symbol.trim().isEmpty() || "₹".equals(symbol.trim())) {
                return "$";
            }
            return symbol;
        }

        public void setSymbol(String symbol) {
            this.symbol = symbol;
        }

        public boolean isIsDefault(){
            return isDefault;
        }

        public String getCountryCode(){
            return countryCode;
        }

        public String getName(){
            return name;
        }

        public String getCurrencyCode(){
            return currencyCode;
        }

        public void setCurrencyCode(String currencyCode) {
            this.currencyCode = currencyCode;
        }
    }
}
