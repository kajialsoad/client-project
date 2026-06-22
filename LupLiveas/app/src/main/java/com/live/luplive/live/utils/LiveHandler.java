package com.live.luplive.live.utils;

public interface LiveHandler {

    void onGift(Object[] args);

    void onComment(Object[] args);

    void onView(Object[] args);

    void onBlock(Object[] args);

    void onAnimationFilter(Object[] args);

    void onSimpleFilter(Object[] args);

    void onGif(Object[] args);

    void onLiveEndByEnd(Object[] args);

    void onPkRequest(Object[] args);

    void onPkRequestAnswer(Object[] args);

    void onPkEnd(Object[] args);

    void onHostLiveEnd(Object[] args);

    void onSingleLiveUser(Object[] args);

    void onGetUser(Object[] args);

    void onUserCoinUpdate(Object[] args);

    void onBlockuseralert(Object[] args);

    void onBanned(Object[] args);

    void onBannedUserlist(Object[] args);

    void onTotalRoomcoins(Object[] args);

    void onHostDetailsForAudience(Object[] args);

    void onWinLuckyGift(Object[] args);

    void onLuckyGift(Object[] args);

    default void onBroadcastNotification(Object[] args) {}
    default void onGlobalBroadcastBanner(Object[] args) {}
    default void onLuckyBagResult(Object[] args) {}

    default void dismissBroadcastBannerImmediate() {}
}
