package com.live.luplive.profile.modelclass;

import com.google.gson.annotations.SerializedName;

public class SalaryProgressRoot {

    @SerializedName("status")
    private boolean status;

    @SerializedName("message")
    private String message;

    @SerializedName("data")
    private Data data;

    public boolean isStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public Data getData() {
        return data;
    }

    public static class Data {
        @SerializedName("user")
        private UserInfo user;

        @SerializedName("live")
        private ProgressItem live;

        @SerializedName("voice")
        private ProgressItem voice;

        public UserInfo getUser() {
            return user;
        }

        public ProgressItem getLive() {
            return live;
        }

        public ProgressItem getVoice() {
            return voice;
        }
    }

    public static class UserInfo {
        @SerializedName("name")
        private String name;

        @SerializedName("rCoin")
        private double rCoin;

        @SerializedName("isHost")
        private boolean isHost;

        public String getName() {
            return name;
        }

        public double getRCoin() {
            return rCoin;
        }

        public boolean isHost() {
            return isHost;
        }
    }

    public static class ProgressItem {
        @SerializedName("period")
        private String period;

        @SerializedName("giftIncome")
        private double giftIncome;

        @SerializedName("giftTarget")
        private double giftTarget;

        @SerializedName("giftProgressPercent")
        private double giftProgressPercent;

        @SerializedName("todayHours")
        private double todayHours;

        @SerializedName("totalHours")
        private double totalHours;

        @SerializedName("requiredHoursPerDay")
        private double requiredHoursPerDay;

        @SerializedName("completedDays")
        private double completedDays;

        @SerializedName("requiredDaysPerMonth")
        private double requiredDaysPerMonth;

        @SerializedName("extraHours")
        private double extraHours;

        @SerializedName("estimatedSalary")
        private double estimatedSalary;

        @SerializedName("eligible")
        private boolean eligible;

        @SerializedName("settlementStatus")
        private String settlementStatus;

        @SerializedName("rule")
        private Rule rule;

        public String getPeriod() {
            return period != null ? period : "";
        }

        public double getGiftIncome() {
            return giftIncome;
        }

        public double getGiftTarget() {
            return giftTarget;
        }

        public double getGiftProgressPercent() {
            return giftProgressPercent;
        }

        public double getTodayHours() {
            return todayHours;
        }

        public double getTotalHours() {
            return totalHours;
        }

        public double getRequiredHoursPerDay() {
            return requiredHoursPerDay;
        }

        public double getCompletedDays() {
            return completedDays;
        }

        public double getRequiredDaysPerMonth() {
            return requiredDaysPerMonth;
        }

        public double getExtraHours() {
            return extraHours;
        }

        public double getEstimatedSalary() {
            return estimatedSalary;
        }

        public boolean isEligible() {
            return eligible;
        }

        public String getSettlementStatus() {
            return settlementStatus != null ? settlementStatus : "";
        }

        public Rule getRule() {
            return rule;
        }
    }

    public static class Rule {
        @SerializedName("levelName")
        private String levelName;

        public String getLevelName() {
            return levelName != null ? levelName : "";
        }
    }
}
