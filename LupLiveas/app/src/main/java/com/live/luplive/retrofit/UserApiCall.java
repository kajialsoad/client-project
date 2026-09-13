package com.live.luplive.retrofit;

import android.content.Context;
import android.util.Log;

import com.live.luplive.SessionManager;
import com.live.luplive.permission.PermissionManager;
import com.live.luplive.chat.modelclass.ChatSuggestion;
import com.live.luplive.chat.modelclass.ChatTopicRoot;
import com.live.luplive.guestuser.model.FollowUnfollowResponse;
import com.live.luplive.modelclass.BlockUnblockRoot;
import com.live.luplive.live.model.GiftRoot;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.profile.modelclass.SalaryProgressRoot;
import com.google.gson.JsonObject;

import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class UserApiCall {

    private static final String TAG = "UserApiCall";
    SessionManager sessionManager;
    private Context context;

    public UserApiCall(Context context) {
        this.context = context;
        sessionManager = new SessionManager(context);
    }

    public void getUser(OnUserApiListener onUserApiListener) {
        String userId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : null;

        Call<UserRoot> call = RetrofitBuilder.create().getUser(userId);
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<UserRoot> call, Response<UserRoot> response) {
                if (response.isSuccessful() && response.body() != null) {
                    UserRoot userRoot = response.body();

                    if (userRoot.isStatus()) {
                        if (userRoot.getUser() != null) {
                            sessionManager.saveUser(userRoot.getUser());
                            onUserApiListener.onUserGot(userRoot.getUser());
                        } else {
                            Log.w("TAG", "User object is null despite successful status.");
                            onUserApiListener.onUserStatusFailed("User data missing in response.");
                        }
                    } else {
                        Log.w("TAG", "API returned failure: " + userRoot.getMessage());
                        onUserApiListener.onUserStatusFailed(userRoot.getMessage());
                    }
                }
            }

            @Override
            public void onFailure(Call<UserRoot> call, Throwable t) {
                Log.d("TAG", "onFailure: " + t.getMessage());
                onUserApiListener.onUserStatusFailed(
                        t.getMessage() != null ? t.getMessage() : "Network error"
                );
            }
        });
    }


    public void blockUnblock(String guestId, OnBlockUnblockListener onBlockUnblockListener) {
        String userId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : null;

        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("userId", userId);
        jsonObject.addProperty("toUserId", guestId);

        Call<BlockUnblockRoot> call = RetrofitBuilder.create().BlockUser(sessionManager.getUser().getId(), guestId);
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<BlockUnblockRoot> call, Response<BlockUnblockRoot> response) {
                if (response.isSuccessful() && response.body() != null) {
                    BlockUnblockRoot result = response.body();

                    if (result.isStatus()) {
                        if (result.isIsBlocked()) {
                            onBlockUnblockListener.onBlockSuccess();
                        } else {
                            onBlockUnblockListener.onUnblockSuccess();
                        }
                    } else {
                        String message = result.getMessage() != null ? result.getMessage() : "Unknown server response.";
                        Log.w("BlockUnblock", "API responded with failure: " + message);
                    }
                } else {
                    String errorMessage = "Failed with HTTP code: " + response.code();
                    Log.e("BlockUnblock", errorMessage);
                }
            }

            @Override
            public void onFailure(Call<BlockUnblockRoot> call, Throwable t) {
                Log.e("BlockUnblock", "Network failure: " + t.getLocalizedMessage(), t);
            }
        });
    }


    public void createChatTopic(String localId, String guestId, OnChatTopicCreateLister onChatTopicCreateLister) {
        if (localId == null || guestId == null || localId.isEmpty() || guestId.isEmpty()) {
            Log.e(TAG, "createChatTopic: Invalid user IDs.");
            onChatTopicCreateLister.onTopicCreated("");
            return;
        }

        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("senderUserId", localId);
        jsonObject.addProperty("receiverUserId", guestId);
        Call<ChatTopicRoot> call = RetrofitBuilder.create().createChatRoom(jsonObject);
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<ChatTopicRoot> call, Response<ChatTopicRoot> response) {
                if (response.isSuccessful() && response.body() != null) {
                    ChatTopicRoot root = response.body();

                    if (root.isStatus()) {
                        String topicId = root.getChatTopic() != null ? root.getChatTopic().getId() : "";
                        if (topicId != null && !topicId.isEmpty()) {
                            Log.d(TAG, "Chat topic created successfully: " + topicId);
                            onChatTopicCreateLister.onTopicCreated(topicId);
                            return;
                        }
                    }

                    Log.w(TAG, "Chat topic creation failed or empty ID.");
                    onChatTopicCreateLister.onTopicCreated("");
                } else {
                    Log.e(TAG, "createChatTopic: Response error - Code: " + response.code() + ", Message: " + response.message());
                    onChatTopicCreateLister.onTopicCreated("");
                }
            }

            @Override
            public void onFailure(Call<ChatTopicRoot> call, Throwable t) {
                Log.e(TAG, "createChatTopic: Network failure - " + t.getLocalizedMessage(), t);
                onChatTopicCreateLister.onTopicCreated("");
            }
        });

    }

    public void getGuestProfile(String guestId, OnGuestUserApiListener onGuestUserApiListener) {
        if (guestId == null || guestId.trim().isEmpty()) {
            Log.e(TAG, "getGuestProfile: Invalid guest ID.");
            onGuestUserApiListener.onFailure();
            return;
        }

        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("userId", sessionManager.getUser().getId());
        jsonObject.addProperty("profileUserId", guestId);
        Call<GuestProfileRoot> call = RetrofitBuilder.create().getGuestUser(jsonObject);
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<GuestProfileRoot> call, Response<GuestProfileRoot> response) {
                if (response.isSuccessful() && response.body() != null) {
                    GuestProfileRoot result = response.body();

                    if (result.isStatus() && result.getUser() != null) {
                        onGuestUserApiListener.onUserGot(result.getUser());
                        Log.d(TAG, "getGuestProfile: User data fetched successfully.");
                    } else {
                        Log.w(TAG, "getGuestProfile: Failed to fetch user profile. Status: " + result.getMessage());
                        onGuestUserApiListener.onFailure();
                    }
                } else {
                    Log.e(TAG, "getGuestProfile: Response error. Code: " + response.code() + ", Message: " + response.message());
                    onGuestUserApiListener.onFailure();
                }
            }

            @Override
            public void onFailure(Call<GuestProfileRoot> call, Throwable t) {
                Log.e(TAG, "getGuestProfile: Network failure - " + t.getLocalizedMessage(), t);
                onGuestUserApiListener.onFailure();
            }
        });
    }

    public void sendRealGift(String receiverUserId, GiftRoot.GiftItem gift, String type, String roomId, int roomType, OnUserApiListener listener) {
        if (sessionManager.getUser() == null || gift == null) {
            if (listener != null) listener.onUserStatusFailed("Missing user or gift");
            return;
        }
        if (!PermissionManager.canSendGift(sessionManager)) {
            if (listener != null) {
                listener.onUserStatusFailed(PermissionManager.giftDeniedMessage(context));
            }
            return;
        }

        int count = Math.max(gift.getCount(), 1);
        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("senderUserId", sessionManager.getUser().getId());
        jsonObject.addProperty("receiverUserId", receiverUserId != null ? receiverUserId : "");
        jsonObject.addProperty("giftId", gift.getId());
        jsonObject.addProperty("count", count);
        jsonObject.addProperty("coin", gift.getCoin() * count);
        jsonObject.addProperty("roomId", roomId != null ? roomId : "");
        jsonObject.addProperty("roomType", roomType);
        jsonObject.addProperty("type", type != null ? type : Const.LIVE);

        RetrofitBuilder.create().sendRealGift(jsonObject).enqueue(new Callback<UserRoot>() {
            @Override
            public void onResponse(Call<UserRoot> call, Response<UserRoot> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus() && response.body().getUser() != null) {
                    sessionManager.saveUser(response.body().getUser());
                    if (listener != null) listener.onUserGot(response.body().getUser());
                } else if (listener != null) {
                    String message = response.body() != null ? response.body().getMessage() : "Gift failed";
                    listener.onUserStatusFailed(message);
                }
            }

            @Override
            public void onFailure(Call<UserRoot> call, Throwable t) {
                if (listener != null) {
                    listener.onUserStatusFailed(t.getMessage() != null ? t.getMessage() : "Network error");
                }
            }
        });
    }

    public interface OnChatTopicCreateLister {
        void onTopicCreated(String s);
    }

    public interface OnUserApiListener {
        void onUserGot(UserRoot.User user);

        void onUserStatusFailed(String message);
    }

    public interface OnBlockUnblockListener {
        void onBlockSuccess();

        void onUnblockSuccess();

    }

    public interface OnFollowUnfollowListener {
        void onFollowSuccess();

        void onUnfollowSuccess();

        void onFail();
    }

    public void followUnfollowUser(boolean followNow, String guestId, String liveStreamingId, OnFollowUnfollowListener onFollowUnfollowListener) {
        Log.d(TAG, "========== FOLLOW/UNFOLLOW REQUEST ==========");
        Log.d(TAG, "followNow: " + followNow);
        Log.d(TAG, "guestId: " + guestId);
        Log.d(TAG, "liveStreamingId: " + liveStreamingId);
        Log.d(TAG, "fromUserId: " + (sessionManager.getUser() != null ? sessionManager.getUser().getId() : "NULL"));
        
        if (guestId == null || guestId.isEmpty()) {
            Log.e(TAG, "followUnfollowUser: Invalid guest ID.");
            onFollowUnfollowListener.onFail();
            return;
        }

        if (sessionManager.getUser() == null || sessionManager.getUser().getId() == null) {
            Log.e(TAG, "followUnfollowUser: Session user is null or has no ID!");
            onFollowUnfollowListener.onFail();
            return;
        }

        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("fromUserId", sessionManager.getUser().getId());
        jsonObject.addProperty("toUserId", guestId);
        if (!liveStreamingId.isEmpty()) {
            jsonObject.addProperty("liveStreamingId", liveStreamingId);
        }
        
        Log.d(TAG, "Request JSON: " + jsonObject.toString());
        
        Call<FollowUnfollowResponse> call = RetrofitBuilder.create().toggleFollowUnfollow(jsonObject);
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<FollowUnfollowResponse> call, Response<FollowUnfollowResponse> response) {
                Log.d(TAG, "Response code: " + response.code());
                Log.d(TAG, "Response message: " + response.message());
                
                if (response.code() == 405) {
                    Log.w(TAG, "Got 405, retrying with legacy endpoint");
                    retryLegacyFollowUnfollow(guestId, liveStreamingId, onFollowUnfollowListener);
                    return;
                }
                
                if (response.isSuccessful() && response.body() != null) {
                    FollowUnfollowResponse result = response.body();
                    Log.d(TAG, "Response body: status=" + result.isStatus() + ", message=" + result.getMessage() + ", isFollow=" + result.isFollow());

                    if (result.isStatus()) {
                        if (result.isFollow()) {
                            Log.d(TAG, "Follow SUCCESS");
                            onFollowUnfollowListener.onFollowSuccess();
                        } else {
                            Log.d(TAG, "Unfollow SUCCESS");
                            onFollowUnfollowListener.onUnfollowSuccess();
                        }
                    } else {
                        Log.w(TAG, "Follow/Unfollow FAILED: " + result.getMessage());
                        onFollowUnfollowListener.onFail();
                    }
                } else {
                    Log.e(TAG, "Error response code: " + response.code() + ", Message: " + response.message());
                    try {
                        if (response.errorBody() != null) {
                            Log.e(TAG, "Error body: " + response.errorBody().string());
                        }
                    } catch (Exception e) {
                        Log.e(TAG, "Could not read error body", e);
                    }
                    onFollowUnfollowListener.onFail();
                }
                Log.d(TAG, "========== FOLLOW/UNFOLLOW RESPONSE END ==========");
            }

            @Override
            public void onFailure(Call<FollowUnfollowResponse> call, Throwable t) {
                Log.e(TAG, "========== FOLLOW/UNFOLLOW NETWORK ERROR ==========");
                Log.e(TAG, "Network error while following/unfollowing: " + t.getMessage(), t);
                Log.e(TAG, "Error class: " + t.getClass().getName());
                onFollowUnfollowListener.onFail();
            }
        });
    }

    private void retryLegacyFollowUnfollow(String guestId, String liveStreamingId, OnFollowUnfollowListener onFollowUnfollowListener) {
        Log.d(TAG, "========== LEGACY FOLLOW/UNFOLLOW RETRY ==========");
        Log.d(TAG, "Using legacy endpoint with GET method");
        
        Call<FollowUnfollowResponse> legacyCall = RetrofitBuilder.create().toggleFollowUnfollowLegacy(
                sessionManager.getUser().getId(),
                guestId,
                liveStreamingId == null ? "" : liveStreamingId
        );
        legacyCall.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<FollowUnfollowResponse> call, Response<FollowUnfollowResponse> response) {
                Log.d(TAG, "Legacy response code: " + response.code());
                
                if (response.isSuccessful() && response.body() != null) {
                    FollowUnfollowResponse result = response.body();
                    Log.d(TAG, "Legacy response: status=" + result.isStatus() + ", message=" + result.getMessage());
                    
                    if (result.isStatus()) {
                        if (result.isFollow()) {
                            Log.d(TAG, "Legacy follow SUCCESS");
                            onFollowUnfollowListener.onFollowSuccess();
                        } else {
                            Log.d(TAG, "Legacy unfollow SUCCESS");
                            onFollowUnfollowListener.onUnfollowSuccess();
                        }
                    } else {
                        Log.w(TAG, "Legacy follow/unfollow FAILED: " + result.getMessage());
                        onFollowUnfollowListener.onFail();
                    }
                } else {
                    Log.e(TAG, "Legacy follow/unfollow failed. code=" + response.code());
                    try {
                        if (response.errorBody() != null) {
                            Log.e(TAG, "Legacy error body: " + response.errorBody().string());
                        }
                    } catch (Exception e) {
                        Log.e(TAG, "Could not read legacy error body", e);
                    }
                    onFollowUnfollowListener.onFail();
                }
                Log.d(TAG, "========== LEGACY RESPONSE END ==========");
            }

            @Override
            public void onFailure(Call<FollowUnfollowResponse> call, Throwable t) {
                Log.e(TAG, "========== LEGACY NETWORK ERROR ==========");
                Log.e(TAG, "Legacy network error while following/unfollowing: " + t.getMessage(), t);
                onFollowUnfollowListener.onFail();
            }
        });
    }

    public interface OnGuestUserApiListener {
        void onUserGot(GuestProfileRoot.User user);

        void onFailure();
    }

    public void getChatSuggestions(OnChatSuggestionsListener listener) {
        RetrofitBuilder.create().getAllSuggestedMessages().enqueue(new Callback<ChatSuggestion>() {
            @Override
            public void onResponse(Call<ChatSuggestion> call, Response<ChatSuggestion> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    listener.onSuggestionsFetched(response.body().getData());
                } else {
                    listener.onFailure();
                }
            }

            @Override
            public void onFailure(Call<ChatSuggestion> call, Throwable t) {
                listener.onFailure();
            }
        });
    }

    public interface OnChatSuggestionsListener {
        void onSuggestionsFetched(List<ChatSuggestion.DataItem> suggestions);

        void onFailure();
    }

    public void convertRcoinToDiamond(int rCoin, OnUserApiListener listener) {
        if (sessionManager.getUser() == null) {
            if (listener != null) listener.onUserStatusFailed("User not found");
            return;
        }
        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("userId", sessionManager.getUser().getId());
        jsonObject.addProperty("rCoin", rCoin);

        RetrofitBuilder.create().convertRcoinToDiamond(jsonObject).enqueue(new Callback<UserRoot>() {
            @Override
            public void onResponse(Call<UserRoot> call, Response<UserRoot> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()
                        && response.body().getUser() != null) {
                    sessionManager.saveUser(response.body().getUser());
                    if (listener != null) listener.onUserGot(response.body().getUser());
                } else if (listener != null) {
                    String message = response.body() != null ? response.body().getMessage() : "Convert failed";
                    listener.onUserStatusFailed(message);
                }
            }

            @Override
            public void onFailure(Call<UserRoot> call, Throwable t) {
                if (listener != null) {
                    listener.onUserStatusFailed(t.getMessage() != null ? t.getMessage() : "Network error");
                }
            }
        });
    }

    public void getSalaryProgress(OnSalaryProgressListener listener) {
        if (sessionManager.getUser() == null) {
            if (listener != null) listener.onFailure("User not found");
            return;
        }
        RetrofitBuilder.create()
                .getSalaryProgress(sessionManager.getUser().getId())
                .enqueue(new Callback<SalaryProgressRoot>() {
                    @Override
                    public void onResponse(Call<SalaryProgressRoot> call, Response<SalaryProgressRoot> response) {
                        if (response.isSuccessful() && response.body() != null && response.body().isStatus()
                                && response.body().getData() != null) {
                            if (listener != null) listener.onSuccess(response.body().getData());
                        } else if (listener != null) {
                            String message = response.body() != null ? response.body().getMessage() : "Salary load failed";
                            listener.onFailure(message);
                        }
                    }

                    @Override
                    public void onFailure(Call<SalaryProgressRoot> call, Throwable t) {
                        if (listener != null) {
                            listener.onFailure(t.getMessage() != null ? t.getMessage() : "Network error");
                        }
                    }
                });
    }

    public interface OnSalaryProgressListener {
        void onSuccess(SalaryProgressRoot.Data data);

        void onFailure(String message);
    }

}
