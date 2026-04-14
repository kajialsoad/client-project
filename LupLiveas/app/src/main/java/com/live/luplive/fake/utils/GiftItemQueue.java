package com.live.luplive.fake.utils;

public class GiftItemQueue {
    public enum Type { IMAGE, SVGA, GIF }
    public Type type;
    public int resId;

    public GiftItemQueue(Type type, int resId) {
        this.type = type;
        this.resId = resId;
    }
}



