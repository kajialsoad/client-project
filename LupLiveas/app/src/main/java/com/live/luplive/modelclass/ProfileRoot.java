package com.live.luplive.modelclass;

import java.util.Objects;

public class ProfileRoot {

    private int getImages;
    private String getText;
    private String action;

    public ProfileRoot(int getImages, String getText) {
        this(getImages, getText, getText);
    }

    public ProfileRoot(int getImages, String getText, String action) {
        this.getImages = getImages;
        this.getText = getText;
        this.action = action;
    }

    public int getGetImages() {
        return getImages;
    }

    public void setGetImages(int getImages) {
        this.getImages = getImages;
    }

    public String getGetText() {
        return getText;
    }

    public void setGetText(String getText) {
        this.getText = getText;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ProfileRoot)) return false;
        ProfileRoot that = (ProfileRoot) o;
        return getImages == that.getImages &&
                Objects.equals(getText, that.getText) &&
                Objects.equals(action, that.action);
    }

    @Override
    public int hashCode() {
        return Objects.hash(getImages, getText, action);
    }
}
