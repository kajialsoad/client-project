package com.live.luplive.share.model;

public class PhoneContact {
    private final String name;
    private final String phone;
    private final String normalizedPhone;
    private boolean invited;

    public PhoneContact(String name, String phone, String normalizedPhone) {
        this.name = name != null && !name.isEmpty() ? name : "Unknown";
        this.phone = phone != null ? phone : "";
        this.normalizedPhone = normalizedPhone != null ? normalizedPhone : "";
    }

    public String getName() {
        return name;
    }

    public String getPhone() {
        return phone;
    }

    public String getNormalizedPhone() {
        return normalizedPhone;
    }

    public boolean isInvited() {
        return invited;
    }

    public void setInvited(boolean invited) {
        this.invited = invited;
    }
}
