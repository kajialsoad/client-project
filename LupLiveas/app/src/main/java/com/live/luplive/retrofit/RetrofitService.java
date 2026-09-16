package com.live.luplive.retrofit;

import com.live.luplive.TagsResponse;
import com.live.luplive.chat.modelclass.CallRequestRoot;
import com.live.luplive.chat.modelclass.ChatListRoot;
import com.live.luplive.chat.modelclass.ChatTopicRoot;
import com.live.luplive.chat.modelclass.ChatUserListRoot;
import com.live.luplive.chat.modelclass.UploadImageRoot;
import com.live.luplive.guestuser.model.FollowUnfollowResponse;
import com.live.luplive.leaderboard.LeaderboardDataRoot;
import com.live.luplive.live.model.BannerRoot;
import com.live.luplive.live.model.BlockedUserResponse;
import com.live.luplive.live.model.GiftCategoryRoot;
import com.live.luplive.live.model.GiftRoot;
import com.live.luplive.live.model.HashtagsRoot;
import com.live.luplive.live.model.LiveStreamRoot;
import com.live.luplive.live.model.LiveSummaryRoot;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.live.model.ReactionRoot;
import com.live.luplive.live.model.SearchLocationRoot;
import com.live.luplive.live.model.SongRoot;
import com.live.luplive.live.model.StickerRoot;
import com.live.luplive.live.model.ThemeRoot;
import com.live.luplive.live.model.UpdateLiveTime;
import com.live.luplive.modelclass.BadgeResponse;
import com.live.luplive.modelclass.BlockUnblockRoot;
import com.live.luplive.modelclass.BlockedUserListRoot;
import com.live.luplive.modelclass.BroadcastBannerRoot;
import com.live.luplive.chat.modelclass.ChatSuggestion;
import com.live.luplive.modelclass.ComplainRoot;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.modelclass.GuestUsersListRoot;
import com.live.luplive.modelclass.IpAddressRoot_e;
import com.live.luplive.modelclass.LiveStatusRoot;
import com.live.luplive.modelclass.MySvgaPurchaseModel;
import com.live.luplive.modelclass.RestResponse;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.modelclass.CountryResponse;
import com.live.luplive.modelclass.UserGiftResponse;
import com.live.luplive.post.model.PostCommentRoot;
import com.live.luplive.post.model.PostRoot;
import com.live.luplive.profile.modelclass.AdsRoot;
import com.live.luplive.profile.modelclass.CoinRecordRoot;
import com.live.luplive.profile.modelclass.CoinSellerDataRoot;
import com.live.luplive.profile.modelclass.CoinSellerHistoryRoot;
import com.live.luplive.profile.modelclass.CoinSellerRoot;
import com.live.luplive.profile.modelclass.CreateUserStripe;
import com.live.luplive.profile.modelclass.DiamondPlanRoot;
import com.live.luplive.profile.modelclass.HistoryListRoot;
import com.live.luplive.profile.modelclass.LevelRoot;
import com.live.luplive.profile.modelclass.RelationshipRoot;
import com.live.luplive.profile.modelclass.ReedemListRoot;
import com.live.luplive.profile.modelclass.SalaryProgressRoot;
import com.live.luplive.profile.modelclass.SettingRoot;
import com.live.luplive.profile.modelclass.SvgaListRoot;
import com.live.luplive.profile.modelclass.VipPlanRoot;
import com.live.luplive.reels.model.ReliteRoot;
import com.google.gson.JsonObject;

import java.util.Map;

import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.DELETE;
import retrofit2.http.GET;
import retrofit2.http.HTTP;
import retrofit2.http.Multipart;
import retrofit2.http.PATCH;
import retrofit2.http.POST;
import retrofit2.http.Part;
import retrofit2.http.PartMap;
import retrofit2.http.Path;
import retrofit2.http.Query;
import retrofit2.http.Url;

public interface RetrofitService {

    @GET("user/games")
    Call<JsonObject> getExternalGames();

    @POST("user/user-integration")
    Call<JsonObject> validateExternalGameUser(@Body JsonObject jsonObject);

    @GET("json")
    Call<IpAddressRoot_e> getIp();

    @GET("/setting")
    Call<SettingRoot> getSettings();

    @GET("/setting/getLiveStatus")
    Call<LiveStatusRoot> getLiveStatus();

    @POST("/user/loginSignup")
    Call<UserRoot> createUser(@Body JsonObject jsonObject);

    // User ID + password authentication
    @POST("/portalAuth/login")
    Call<UserRoot> passwordLogin(@Body JsonObject jsonObject);

    @POST("/portalAuth/signup")
    Call<UserRoot> passwordSignup(@Body JsonObject jsonObject);

    @POST("/user/updateFcmToken")
    Call<RestResponse> updateFcmToken(@Body JsonObject jsonObject);

    @GET("/user/profile")
    Call<UserRoot> getUser(@Query("userId") String type);

    @POST("/user/relationshipInviteCharge")
    Call<UserRoot> chargeRelationshipInvite(@Body JsonObject jsonObject);

    @POST("/relationship/invite")
    Call<RelationshipRoot> sendRelationshipInvite(@Body JsonObject jsonObject);

    @GET("/relationship/requests")
    Call<RelationshipRoot> getRelationshipRequests(@Query("userId") String userId,
                                                   @Query("relationType") String relationType,
                                                   @Query("view") String view);

    @POST("/relationship/respond")
    Call<RelationshipRoot> respondRelationshipInvite(@Body JsonObject jsonObject);

    /** Agency host invite: Accept / Decline from LUP Official chat card. */
    @PATCH("/hostRequest/respondToInvite")
    Call<RestResponse> respondHostInvite(@Query("requestId") String requestId,
                                         @Query("userId") String userId,
                                         @Query("type") String type);

    /** Role activation invite (e.g. Agency): Accept / Decline from chat card. */
    @PATCH("/roleApplication/activate")
    Call<RestResponse> activateRoleInvite(@Query("requestId") String requestId,
                                          @Query("userId") String userId,
                                          @Query("type") String type);

    @GET("/relationship/summary")
    Call<RelationshipRoot> getRelationshipSummary(@Query("userId") String userId);

    @DELETE("/relationship/unbind")
    Call<RelationshipRoot> unbindRelationship(@Query("userId") String userId,
                                              @Query("relationType") String relationType,
                                              @Query("partnerUserId") String partnerUserId);

    @Multipart
    @POST("/user/update")
    Call<UserRoot> updateUser(@PartMap Map<String, RequestBody> partMap,
                              @Part MultipartBody.Part requestBody, @Part MultipartBody.Part coverImage);

    @GET("/user/countries")
    Call<CountryResponse> getCountries();

    @GET("/block/getBlockedUsers")
    Call<BlockedUserListRoot> getBlockUser(@Query("userId") String userId);

    @POST("block/blockOrUnblockUser")
    Call<BlockUnblockRoot> BlockUser(@Query("userId") String userId,
                                     @Query("toUserId") String toUserId);

    @POST("/user/user/search")
    Call<GuestUsersListRoot> searchUser(@Body JsonObject jsonObject);

    @GET("/coinSeller/getCoinSellerUser")
    Call<CoinSellerDataRoot> getMyCoinSellerData(@Query("userId") String userId);

    @PATCH("/coinSeller/coinByCoinSeller")
    Call<CoinSellerDataRoot> sendCoinToUser(@Body JsonObject jsonObject);

    @GET("/coinSellerHistory/historyOfCoinSellerToUser")
    Call<CoinSellerHistoryRoot> getTopUpHistory(@Query("userId") String key);

    @GET("/post/user")
    Call<PostRoot> getUserPostList(@Query("userId") String uId,
                                   @Query("start") int start, @Query("limit") int limit);

    @DELETE("/post/deletePost")
    Call<RestResponse> deletePost(@Query("postId") String postId);

    @POST("/report")
    Call<RestResponse> reportThisUser(@Body JsonObject jsonObject);

    @GET("/favorite/likeUnlike")
    Call<RestResponse> toggleLikePost(@Query("userId") String userId, @Query("postId") String postId);

    @GET("/favorite/likeUnlike")
    Call<RestResponse> toggleLikeReel(@Query("userId") String userId, @Query("videoId") String videoId);

    @GET("/post/getFollowingPost")
    Call<PostRoot> getFollowingPost(@Query("userId") String uId, @Query("type") String type,
                                    @Query("start") int start, @Query("limit") int limit);

    @GET("/post/getPopularLatestPost")
    Call<PostRoot> getPostList(@Query("userId") String uId, @Query("type") String type,
                               @Query("start") int start, @Query("limit") int limit);

    @GET("/chatTopic/chatList")
    Call<ChatUserListRoot> getChatUserList(@Query("userId") String userId,
                                           @Query("start") int start, @Query("limit") int limit);

    @DELETE("chatTopic/deleteAllChatsAndTopics")
    Call<RestResponse> deleteAllChat(@Query("userId") String userId);

    @GET("/history/sendGiftFakeHost")
    Call<UserRoot> sendGiftFakeHost(@Query("senderUserId") String senderUserId, @Query("coin") double coin, @Query("receiverUserId") String receiverUserId, @Query("type") String type);

    @POST("/history/addGift")
    Call<UserRoot> sendRealGift(@Body JsonObject giftPayload);

    @DELETE("/chat/deleteMessage")
    Call<RestResponse> deleteChat(@Query("chatId") String chatId);

    @GET("/chat/getOldChat")
    Call<ChatListRoot> getOldChats(@Query("topicId") String chatRoomId,
                                   @Query("start") int start, @Query("limit") int limit);

    @Multipart
    @POST("/chat/uploadImage")
    Call<UploadImageRoot> uploadChatImage(
            @PartMap Map<String, RequestBody> partMap,
            @Part MultipartBody.Part requestBody);

    @POST("/chatTopic/createRoom")
    Call<ChatTopicRoot> createChatRoom(@Body JsonObject jsonObject);

    @POST("/history/call")
    Call<CallRequestRoot> makeCallRequest(@Body JsonObject jsonObject);

    @POST("/user/getUser")
    Call<GuestProfileRoot> getGuestUser(@Body JsonObject jsonObject);

    @POST("/follower/followUnfollow")
    Call<FollowUnfollowResponse> toggleFollowUnfollow(@Body JsonObject jsonObject);

    @GET("/follower/followUnfollow")
    Call<FollowUnfollowResponse> toggleFollowUnfollowLegacy(@Query("fromUserId") String fromUserId,
                                                            @Query("toUserId") String toUserId,
                                                            @Query("liveStreamingId") String liveStreamingId);

    @POST("/follower/followingList")
    Call<GuestUsersListRoot> getFollowingList(@Body JsonObject jsonObject);

    @POST("/follower/followerList")
    Call<GuestUsersListRoot> getFollowersList(@Body JsonObject jsonObject);

    @GET("/video/getRelite")
    Call<ReliteRoot> getRelites(@Query("userId") String uId, @Query("type") String type,
                                @Query("start") int start, @Query("limit") int limit);

    @GET("/comment")
    Call<PostCommentRoot> getPostCommentList(@Query("userId") String uId, @Query("postId") String postId,
                                             @Query("start") int start, @Query("limit") int limit);

    @GET("/comment")
    Call<PostCommentRoot> getReliteCommentList(@Query("userId") String uId, @Query("videoId") String postId,
                                               @Query("start") int start, @Query("limit") int limit);

    @GET("/favorite")
    Call<PostCommentRoot> getPostLikeList(@Query("userId") String uId, @Query("postId") String postId,
                                          @Query("start") int start, @Query("limit") int limit);

    @GET("/favorite")
    Call<PostCommentRoot> getReliteLikeList(@Query("userId") String uId, @Query("videoId") String postId,
                                            @Query("start") int start, @Query("limit") int limit);

    @DELETE("/comment")
    Call<RestResponse> deleteComment(@Query("commentId") String chatId);

    @POST("/comment")
    Call<RestResponse> addComment(@Body JsonObject jsonObject);

    @DELETE("/video/deleteRelite")
    Call<RestResponse> deleteRelite(@Query("videoId") String videoId);

    @Multipart
    @POST("/complain")
    Call<RestResponse> addSupport(
            @PartMap Map<String, RequestBody> partMap,
            @Part MultipartBody.Part requestBody);

    @POST("/complain")
    Call<RestResponse> submitComplain(@Body JsonObject jsonObject);

    @GET("/complain/userList")
    Call<ComplainRoot> getComplains(@Query("userId") String userid);

    @Multipart
    @POST("/hostRequest/createRequest")
    Call<RestResponse> addHostRequest(@PartMap Map<String, RequestBody> partMap, @Part MultipartBody.Part requestBody);

    @GET("/svga/get")
    Call<SvgaListRoot> getSvgaList(@Query("userId") String userId, @Query("type") String type, @Query("start") int start, @Query("limit") int limit);

    @POST("svga/purchase")
    Call<UserRoot> purchaseSvga(@Query("type") String type, @Body JsonObject jsonObject);

    @POST("svga/select")
    Call<UserRoot> selectSvga(@Body JsonObject jsonObject);

    @POST("/user/addReferralCode")
    Call<UserRoot> redeemReferralCode(@Body JsonObject jsonObject);

    @GET("/share/suggestedFriends")
    Call<com.live.luplive.share.model.SuggestedFriendsRoot> getSuggestedFriends(@Query("userId") String userId, @Query("search") String search);

    @GET("/share/roomMembers")
    Call<com.live.luplive.share.model.RoomMembersRoot> getRoomMembers(@Query("liveStreamingId") String liveStreamingId, @Query("channel") String channel);

    @POST("/share/sendInApp")
    Call<com.live.luplive.modelclass.RestResponse> sendInAppShare(@Body JsonObject jsonObject);

    @POST("/share/story")
    Call<com.live.luplive.modelclass.RestResponse> postStoryShare(@Body JsonObject jsonObject);

    @GET("/invite/summary")
    Call<com.live.luplive.share.model.InviteSummaryRoot> getInviteSummary(@Query("userId") String userId);

    @GET("/invite/sentPhones")
    Call<com.live.luplive.share.model.SentPhonesRoot> getSentInvitePhones(@Query("userId") String userId);

    @POST("/invite/sendContact")
    Call<com.live.luplive.modelclass.RestResponse> sendContactInvite(@Body JsonObject jsonObject);

    @GET("/share/history")
    Call<com.live.luplive.share.model.ShareHistoryRoot> getShareHistory(@Query("userId") String userId, @Query("page") int page, @Query("limit") int limit);

    @POST("/share/log")
    Call<com.live.luplive.modelclass.RestResponse> logShare(@Body JsonObject jsonObject);

    @POST("/invite/trackClick")
    Call<com.live.luplive.modelclass.RestResponse> trackInviteClick(@Body JsonObject jsonObject);

    @POST("/invite/redeem")
    Call<com.live.luplive.modelclass.RestResponse> redeemInvite(@Body JsonObject jsonObject);

    @GET("/invite/resolve/room")
    Call<JsonObject> resolveRoomInvite(
            @Query("code") String code,
            @Query("roomId") String roomId,
            @Query("hostId") String hostId
    );

    @POST("/history/income/seeAd")
    Call<UserRoot> addDiamondFromAds(@Body JsonObject jsonObject);

    @POST("/vipPlan/purchase/googlePlay")
    Call<UserRoot> callPurchaseApiGooglePayVip(@Body JsonObject jsonObject);

    @POST("/coinPlan/stripe/createCustomer")
    Call<CreateUserStripe> getStripeCustomer(@Body JsonObject jsonObject);

    @POST("/vipPlan/purchase/stripe")
    Call<UserRoot> purchasePlanStripeVip(@Body JsonObject jsonObject);

    @GET("/vipPlan")
    Call<VipPlanRoot> getVipPlan();

    @GET("/level")
    Call<LevelRoot> getLevels();

    @GET("/relationLevel")
    Call<com.live.luplive.profile.modelclass.RelationLevelRoot> getRelationLevels(@Query("type") String type);

    @GET("/history/diamondRcoinTotal")
    Call<CoinRecordRoot> getCoinRecord(@Query("userId") String userId,
                                       @Query("startDate") String startDate,
                                       @Query("endDate") String endDate);

    @GET("/history/diamondRcoinHistory")
    Call<HistoryListRoot> getCoinHistory(@Query("userId") String userId,
                                         @Query("startDate") String startDate,
                                         @Query("endDate") String endDate,
                                         @Query("type") String type,
                                         @Query("start") int start, @Query("limit") int limit);

    @GET("/coinPlan")
    Call<DiamondPlanRoot> getDiamondsPlan();

    @POST("/coinPlan/purchase/googlePlay")
    Call<UserRoot> callPurchaseApiGooglePayDiamond(@Body JsonObject jsonObject);

    @POST("/coinPlan/purchase/stripe")
    Call<UserRoot> purchasePlanStripeDiamonds(@Body JsonObject jsonObject);

    @POST("/history/convertRcoinToDiamond")
    Call<UserRoot> convertRcoinToDiamond(@Body JsonObject jsonObject);

    @GET("/salaryProgress/myProgress")
    Call<SalaryProgressRoot> getSalaryProgress(@Query("userId") String userId);

    @GET("/dailyReward/status")
    Call<JsonObject> getDailyRewardStatus(@Query("userId") String userId);

    @GET("/dailyReward/history")
    Call<JsonObject> getDailyRewardHistory(@Query("userId") String userId);

    @POST("/dailyReward/claim")
    Call<JsonObject> claimDailyReward(@Body JsonObject jsonObject);

    @POST("/dailyReward/spinWheel")
    Call<JsonObject> spinDailyRewardWheel(@Body JsonObject jsonObject);

    @GET("/hostMission/status")
    Call<JsonObject> getHostMissionStatus(@Query("userId") String userId);

    @POST("/hostMission/claim")
    Call<JsonObject> claimHostMission(@Body JsonObject jsonObject);

    @GET("/liveSchedule")
    Call<JsonObject> getLiveSchedules(@Query("userId") String userId);

    @POST("/liveSchedule")
    Call<JsonObject> createLiveSchedule(@Body JsonObject jsonObject);

    @PATCH("/liveSchedule/{id}/cancel")
    Call<JsonObject> cancelLiveSchedule(@Path("id") String scheduleId, @Body JsonObject jsonObject);

    @GET("/liveUser/fansRanking")
    Call<JsonObject> getHostFansRanking(@Query("userId") String userId, @Query("type") String type);

    @GET("/pkGiftHistory/hostAnalytics")
    Call<JsonObject> getHostPkAnalytics(@Query("userId") String userId);

    @GET("/hostCenter/hub")
    Call<JsonObject> getHostCenterHub(@Query("userId") String userId);

    @GET("/permission/status")
    Call<JsonObject> getPermissionStatus(@Query("userId") String userId);

    @GET("/stealth/status")
    Call<JsonObject> getStealthStatus(@Query("userId") String userId);

    @PATCH("/stealth/settings")
    Call<JsonObject> updateStealthSettings(@Body JsonObject jsonObject);

    @GET("/kyc/myKyc")
    Call<JsonObject> getMyKyc(@Query("userId") String userId);

    @Multipart
    @POST("/kyc/submit")
    Call<JsonObject> submitKyc(
            @PartMap Map<String, RequestBody> partMap,
            @Part MultipartBody.Part idFrontImage,
            @Part MultipartBody.Part idBackImage,
            @Part MultipartBody.Part selfieImage
    );

    @GET("/coinSeller")
    Call<CoinSellerRoot> getCoinSellerList(@Query("userId") String userId);

    @POST("/redeem")
    Call<RestResponse> cashOutDiamonds(@Body JsonObject jsonObject);

    @GET("/redeem/user")
    Call<ReedemListRoot> getRedeemHistory(@Query("userId") String userid);

    @GET("/advertisement")
    Call<AdsRoot> getAds();

    @GET("/user/random")
    Call<GuestProfileRoot> getRandomUser(@Query("userId") String userId);

    @Multipart
    @PATCH("liveUser/live")
    Call<LiveStreamRoot> makeLiveUser(@PartMap Map<String, RequestBody> partMap,
                                      @Part MultipartBody.Part requestBody);

    @PATCH("liveUser/live")
    Call<LiveStreamRoot> makeLiveStreamUser(@Body JsonObject jsonObject);

    @GET("hostLiveHistory/hostLive")
    Call<okhttp3.ResponseBody> getHostApi(@Query("hostId") String hostId,
                                          @Query("liveType") String liveType,
                                          @Query("date") String date);

    @GET("/liveUser/getTime")
    Call<UpdateLiveTime> updateLiveTime(@Query("liveUserId") String liveUserId, @Query("liveStreamingId") String liveStreamingId);

    @GET("/liveUser")
    Call<PkAudioLiveUserRoot> getLiveUsersList(@Query("userId") String uId, @Query("type") String type, @Query("keyword") String keyword, @Query("start") int start, @Query("limit") int limit);

    @GET("/song")
    Call<SongRoot> getSongs();

    @Multipart
    @POST("/post/uploadPost")
    Call<RestResponse> uploadPost(@PartMap Map<String, RequestBody> partMap,
                                  @Part MultipartBody.Part requestBody
    );

    @GET("/hashtag")
    Call<HashtagsRoot> searchHashtag(@Query("value") String keyword);

    @Multipart
    @POST("/video/uploadRelite")
    Call<RestResponse> uploadRelite(@PartMap Map<String, RequestBody> partMap,
                                    @Part MultipartBody.Part requestBody1,
                                    @Part MultipartBody.Part requestBody2,
                                    @Part MultipartBody.Part requestBody3
    );

    @GET("/reaction/getReaction")
    Call<ReactionRoot> getReactions();

    @DELETE("/liveUser/terminateAudioSession")
    Call<RestResponse> deleteRoom(@Query("userId") String userId);

    @PATCH("/liveuser/broadcastAlertSound")
    Call<RestResponse> getNotification(@Query("userId") String userId);

    @Multipart
    @PATCH("/liveUser/updateRoomImage")
    Call<RestResponse> updateRoomImage(@PartMap Map<String, RequestBody> partMap,
                                       @Part MultipartBody.Part requestBody);

    @GET("/theme")
    Call<ThemeRoot> getTheme();

    @PATCH("/liveUser/updatePrivateCode")
    Call<RestResponse> updatePasscode(@Query("privateCode") String privateCode,
                                      @Query("liveUserId") String liveUserId);

    @GET("/getStreamingSummary")
    Call<LiveSummaryRoot> getLiveSummary(@Query("liveStreamingId") String liveStreamingId);

    @GET("liveUser/checkLive")
    Call<LiveStreamRoot> checkUserLiveOrNot(@Query("userId") String userId);

    @GET("/banner")
    Call<BannerRoot> getBanner(@Query("type") String type);

    @GET("/brodcastbanner/fetchBanners")
    Call<BroadcastBannerRoot> getBroadcastBanners(@Query("bannerType") int bannerType);

    @GET("/gift/{cId}")
    Call<GiftRoot> getGiftsByCategory(@Path("cId") String categoryId);

    @GET("/gift/all")
    Call<GiftCategoryRoot> getGiftCatalog();

    @GET("/giftCategory")
    Call<GiftCategoryRoot> getGiftCategory();

    @GET("/liveUser/fakeLiveUser")
    Call<PkAudioLiveUserRoot> getFakeLiveList(@Query("start") int start, @Query("limit") int limit);

    @POST("/user/online")
    Call<RestResponse> makeOnlineUser(@Body JsonObject jsonObject);

    @GET("/v1/forward")
    Call<SearchLocationRoot> searchLocation(@Query("access_key") String key, @Query("query") String value);

    @GET("/user/checkPlan")
    Call<RestResponse> checkUserPlan(@Query("userId") String userId);

    @GET("/sticker")
    Call<StickerRoot> getStickers();

    @GET("/block/getUsersWhoBlockedMe")
    Call<BlockedUserResponse> getUsersWhoBlockedMe(@Query("userId") String userId);

    @GET("/suggestedMessage/getAllSuggestedMessages")
    Call<ChatSuggestion> getAllSuggestedMessages();

    @GET("/liveUser/fetchAgencyReceivingRankings")
    Call<LeaderboardDataRoot> getRichAgency(@Query("userId") String userId, @Query("type") String type);

    @GET("/liveUser/fetchUserSpendingRankings")
    Call<LeaderboardDataRoot> getUserRanking(@Query("userId") String userId, @Query("type") String type);

    @GET("/liveUser/fetchHostReceivingRankings")
    Call<LeaderboardDataRoot> getRichHost(@Query("userId") String userId, @Query("type") String type);

    @GET("user/getUserBadges")
    Call<BadgeResponse> getUserBadges(@Query("uniqueId") String uniqueId);


    @GET("svga/user-purchases")
    Call<MySvgaPurchaseModel> getSagaList(@Query("uniqueId") String uniqueId);


    @GET("user/getUserTags")
    Call<TagsResponse> getBadges(@Query("uniqueId") String uniqueId);

    @POST("liveUser/toggleRoomStatus")
    Call<RestResponse> toggleRoomStatus(@Body JsonObject jsonObject);

    @HTTP(method = "DELETE", path = "liveUser/deleteAudioRoom", hasBody = true)
    Call<RestResponse> deleteAudioRoom(@Body JsonObject jsonObject);

    @GET("/history/userGifts")
    Call<UserGiftResponse> getUserGifts(@Query("userId") String userId);

    // ─── Lucky Bag Endpoints ───
    @GET("/luckyBag/settings/get")
    Call<JsonObject> getLuckyBagSettings();

    @POST("/luckyBag/create")
    Call<JsonObject> createLuckyBag(@Body JsonObject jsonObject);

    @POST("/luckyBag/claim")
    Call<JsonObject> claimLuckyBag(@Body JsonObject jsonObject);

    @GET("/luckyBag/details")
    Call<JsonObject> getLuckyBagDetails(@Query("luckyBagId") String luckyBagId);

    @GET("/luckyBag/active")
    Call<JsonObject> getActiveLuckyBag(
            @Query("liveStreamingId") String liveStreamingId,
            @Query("userId") String userId
    );

    @GET("/luckyBag/userHistory")
    Call<JsonObject> getLuckyBagUserHistory(
            @Query("userId") String userId,
            @Query("type") String type,
            @Query("page") int page,
            @Query("limit") int limit
    );

    // ─── Seat Mode Purchase Endpoints ───
    @POST("/user/purchaseSeatMode")
    Call<JsonObject> purchaseSeatMode(@Body JsonObject jsonObject);

    @GET("/user/purchasedSeatModes")
    Call<JsonObject> getPurchasedSeatModes(@Query("userId") String userId);
}
