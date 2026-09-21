package com.live.luplive.live.utils;

import com.live.luplive.socket.MySocketManager;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.retrofit.Const;

import org.json.JSONException;
import org.json.JSONObject;

public final class RoomPasscodeHelper {

    private RoomPasscodeHelper() {
    }

    public static void broadcastPrivateCode(PkAudioLiveUserRoot.UsersItem liveUser, int privateCode) {
        if (liveUser == null || liveUser.getLiveStreamingId() == null) {
            return;
        }
        try {
            JSONObject payload = new JSONObject();
            payload.put("liveStreamingId", liveUser.getLiveStreamingId());
            payload.put("privateCode", privateCode);
            payload.put("liveUserId", liveUser.getLiveUserId());
            MySocketManager.getInstance().getSocket().emit(Const.EVENT_PRIVATE_CODE, payload);
        } catch (JSONException ignored) {
        }
    }
}
