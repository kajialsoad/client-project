package com.live.luplive.live.model;

public class CountryItem {
    private String name;
    private String code;
    private String phoneCode;
    private int flagResId;
    private String flagEmoji;

    public CountryItem() {
    }

    public CountryItem(String name, String code, String phoneCode, int flagResId, String flagEmoji) {
        this.name = name;
        this.code = code;
        this.phoneCode = phoneCode;
        this.flagResId = flagResId;
        this.flagEmoji = flagEmoji;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getPhoneCode() {
        return phoneCode;
    }

    public void setPhoneCode(String phoneCode) {
        this.phoneCode = phoneCode;
    }

    public int getFlagResId() {
        return flagResId;
    }

    public void setFlagResId(int flagResId) {
        this.flagResId = flagResId;
    }

    public String getFlagEmoji() {
        return flagEmoji;
    }

    public void setFlagEmoji(String flagEmoji) {
        this.flagEmoji = flagEmoji;
    }
}
