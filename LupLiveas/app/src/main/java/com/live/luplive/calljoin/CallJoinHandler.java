package com.live.luplive.calljoin;

public interface CallJoinHandler {

    void onRequested(Object[] args);

    void onInvite(Object[] args);

    void onParticipant(Object[] args);

    void onLessParticipants(Object[] args);

}
