package com.live.luplive.live.activity;

import static android.view.View.GONE;
import static android.view.View.VISIBLE;
import static com.live.luplive.RayziUtils.convertSecondsToHMmSs;

import android.content.Intent;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.Log;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.SurfaceView;
import android.view.View;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.Observer;
import androidx.lifecycle.ViewModelProvider;

import com.bumptech.glide.Glide;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.permission.PermissionManager;
import com.live.luplive.permission.StealthHelper;
import com.live.luplive.RayziUtils;
import com.live.luplive.SessionManager;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.agora.AgoraBaseActivity;
import com.live.luplive.agora.stats.LocalStatsData;
import com.live.luplive.agora.stats.RemoteStatsData;
import com.live.luplive.agora.stats.StatsData;
import com.live.luplive.agora.token.RtcTokenBuilderSample;
import com.live.luplive.agora.ui.VideoGridContainer;
import com.live.luplive.bottomsheets.BottomSheetReport;
import com.live.luplive.bottomsheets.PkInvitationBottomSheet;
import com.live.luplive.calljoin.BottomSheetJoinRequests;
import com.live.luplive.calljoin.CallJoinHandler;
import com.live.luplive.calljoin.CoHostViewListAdapter;
import com.live.luplive.databinding.ActivityHostPkliveBinding;
import com.live.luplive.dialog.CustomDialogClass;
import com.live.luplive.live.bottomsheet.BottomSheetBannedList;
import com.live.luplive.live.bottomsheet.BottomSheetBeautyOptions;
import com.live.luplive.live.bottomsheet.BottomSheetGameCasino;
import com.live.luplive.live.bottomsheet.BottomSheetGameList;
import com.live.luplive.live.bottomsheet.BottomSheetGameTeenPatti;
import com.live.luplive.live.bottomsheet.BottomSheetLiveHosts;
import com.live.luplive.live.bottomsheet.DialogGame;
import com.live.luplive.live.bottomsheet.PkResultBottomSheet;
import com.live.luplive.live.bottomsheet.PkWaitingForResponseBottomSheet;
import com.live.luplive.live.bottomsheet.UserProfileBottomSheet;
import com.live.luplive.live.fragment.EmojiBottomSheetFragment;
import com.live.luplive.live.model.GiftRoot;
import com.live.luplive.live.model.LiveStramComment;
import com.live.luplive.live.model.PKLiveStreamComment;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.live.model.StickerRoot;
import com.live.luplive.live.model.UpdateLiveTime;
import com.live.luplive.live.utils.HostAPICall;
import com.live.luplive.live.utils.LiveHandler;
import com.live.luplive.live.utils.UserSelectableClass;
import com.live.luplive.live.viewModel.EmojiSheetViewModel;
import com.live.luplive.live.viewModel.PKLiveViewModel;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.socket.MySocketManager;
import com.live.luplive.socket.SocketConnectHandler;
import com.live.luplive.utils.BroadcastBannerSwipeHelper;
import com.live.luplive.utils.SvgaCacheManager;
import com.live.luplive.viewModel.ViewModelFactory;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.gson.Gson;
import com.google.gson.JsonElement;
import com.google.gson.JsonParser;
import com.opensource.svgaplayer.SVGADrawable;
import com.opensource.svgaplayer.SVGADynamicEntity;
import com.opensource.svgaplayer.SVGAImageView;
import com.opensource.svgaplayer.SVGAParser;
import com.opensource.svgaplayer.SVGAVideoEntity;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.net.MalformedURLException;
import java.net.URL;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.LinkedList;
import java.util.List;
import java.util.Objects;
import java.util.Queue;
import java.util.Random;
import java.util.stream.Collectors;

import io.agora.rtc2.ChannelMediaOptions;
import io.agora.rtc2.Constants;
import io.agora.rtc2.IRtcEngineEventHandler;
import io.agora.rtc2.RtcEngine;
import io.agora.rtc2.video.ChannelMediaInfo;
import io.agora.rtc2.video.ChannelMediaRelayConfiguration;
import io.agora.rtc2.video.VideoCanvas;
import io.agora.rtc2.video.VideoEncoderConfiguration;
import io.branch.indexing.BranchUniversalObject;
import io.branch.referral.util.ContentMetadata;
import io.branch.referral.util.LinkProperties;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class HostPKLiveActivity extends AgoraBaseActivity {

    private static final String TAG = "HostPKLiveActivity";
    public static int LOCAL_HOST_AGORA_ID = 0;
    ActivityHostPkliveBinding binding;
    private PkAudioLiveUserRoot.UsersItem liveUser;
    private SessionManager sessionManager;
    private boolean isBottomSheetOpen = false;
    Handler socketHandler = new Handler(Objects.requireNonNull(Looper.myLooper()));

    SocketConnectHandler socketConnectHandler = new SocketConnectHandler() {
        @Override
        public void onConnect() {

        }

        @Override
        public void onDisconnect() {

        }

        @Override
        public void onReconnecting() {

        }

        @Override
        public void onReconnected(Object[] args) {
            Log.d(TAG, "onReconnected: " + args[0].toString());
            JSONObject jsonObject = new JSONObject();
            try {
                jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.put("userId", sessionManager.getUser().getId());
                MySocketManager.getInstance().getSocket().emit(Const.LIVE_REJOIN, jsonObject);
            } catch (JSONException e) {
                throw new RuntimeException(e);
            }
        }
    };

    private EmojiSheetViewModel giftViewModel;

    private PKLiveViewModel viewModel;

    HostAPICall hostAPICall;
    private BottomSheetBeautyOptions bottomSheetBeautyOptions;
    Runnable socketRunnable = () -> {
        socketHandler.postDelayed(HostPKLiveActivity.this.socketRunnable, 3000);
    };

    Handler timerHandler = new Handler(Objects.requireNonNull(Looper.myLooper()));
    private boolean isHost = true;
    private PkAudioLiveUserRoot.UsersItem localLiveUser;
    private String token = "";
    private String channel = "";

    private int seconds = 0;

    Runnable timerRunnable = new Runnable() {
        @Override
        public void run() {
            seconds++;
            int p1 = seconds % 60;
            int p2 = seconds / 60;
            int p3 = p2 % 60;
            p2 = p2 / 60;

            String sec;
            String hour;
            String min;
            if (p1 < 10) {
                sec = "0" + p1;
            } else {
                sec = String.valueOf(p1);
            }
            if (p2 < 10) {
                hour = "0" + p2;
            } else {
                hour = String.valueOf(p2);
            }
            if (p3 < 10) {
                min = "0" + p3;
            } else {
                min = String.valueOf(p3);
            }
            binding.tvTimer.setText(hour + ":" + min + ":" + sec);

            timerHandler.postDelayed(this, 1000);
        }
    };
    private String hostLiveStreamingId;
    Handler handler = new Handler(Objects.requireNonNull(Looper.myLooper()));
    Runnable runnable = new Runnable() {
        @Override
        public void run() {
            Call<UpdateLiveTime> call = RetrofitBuilder.create().updateLiveTime(sessionManager.getUser().getId(), liveUser.getLiveStreamingId());
            call.enqueue(new Callback<>() {
                @Override
                public void onResponse(Call<UpdateLiveTime> call, Response<UpdateLiveTime> response) {
                    if (response.isSuccessful() && response.body() != null) {
                        Log.d(TAG, "onResponse: Live Time updated successfully: " + response.body().toString());

                    } else {
                        Log.w(TAG, "onResponse: Failed to update live time, response: " + (response.body() != null ? response.body().toString() : "null"));
                        Toast.makeText(HostPKLiveActivity.this, getString(R.string.failed_to_update_live_time), Toast.LENGTH_SHORT).show();
                    }
                }

                @Override
                public void onFailure(Call<UpdateLiveTime> call, Throwable t) {
                    Log.e(TAG, "onFailure: Error updating live time", t);
                    Toast.makeText(HostPKLiveActivity.this, getString(R.string.something_went_wrong_text), Toast.LENGTH_SHORT).show();
                }
            });


            Log.e(TAG, "run: live================================");

            handler.postDelayed(this, 30000);
        }
    };
    private boolean isPkStart = false, isPkView = false, isGone = false;
    private String host1id;
    public static boolean isPKRunning = false;
    private VideoGridContainer mVideoGridContainer;
    private EmojiBottomSheetFragment emojiBottomsheetFragment;
    private PkResultBottomSheet pkResultPopup;
    private UserProfileBottomSheet userProfileBottomSheet;
    JSONArray blockedUsersList = new JSONArray();
    private CountDownTimer timer;
    JSONArray blockUserList = new JSONArray();
    private String anOtherId;
    private BottomSheetDialog pkWaitingResponsePopup;
    private boolean isVideoDecoded = false;
    private PkAudioLiveUserRoot.UsersItem hostDetailsForAudienceModel;
    PkAudioLiveUserRoot.UsersItem pkAnswerLiveUser;

    CoHostViewListAdapter coHostViewListAdapter;
    int myAgoraUID = new Random().nextInt((100 - 1) + 1) + 1;
    private JSONArray joinRequestList = new JSONArray();
    private JSONArray participateList = new JSONArray();

    JSONArray finalArray;
    private BottomSheetDialog pkInvitationPopup;

    LiveHandler liveHandler = new LiveHandler() {

        private final Queue<JSONObject> giftQueue = new LinkedList<>();
        private boolean isGiftDisplaying = false;

        @Override
        public void onTotalRoomcoins(Object[] args) {
            Log.d(TAG, "onTotalRoomcoins: Received event");

            runOnUiThread(() -> {
                if (binding == null) {
                    Log.w(TAG, "onTotalRoomcoins: binding is null");
                    return;
                }

                if (args == null || args.length == 0 || args[0] == null) {
                    Log.w(TAG, "onTotalRoomcoins: No valid arguments received");
                    return;
                }

                try {
                    double rCoins = Double.parseDouble(String.valueOf(args[0]));
                    String formattedCoins = RayziUtils.formatCoin(rCoins);
                    binding.tvRcoins.setText(formattedCoins);

                    Log.d(TAG, "onTotalRoomcoins: Updated RCoins to " + formattedCoins);
                } catch (Exception e) {
                    Log.e(TAG, "onTotalRoomcoins: Error formatting RCoins", e);
                }
            });
        }

        @Override
        public void onWinLuckyGift(Object[] args) {
            runOnUiThread(() -> {
                if (args == null || args.length == 0 || args[0] == null) return;
                try {
                    if (isFinishing() || isDestroyed()) return;
                    JSONObject jsonObject = new JSONObject(args[0].toString());
                    enqueueLuckyGift(jsonObject);
                } catch (Exception e) {
                    Log.e(TAG, "onWinLuckyGift parse failed", e);
                }
            });
        }

        @Override
        public void onBroadcastNotification(Object[] args) {
            runOnUiThread(() -> {
                if (args == null || args.length == 0 || args[0] == null) return;
                try {
                    if (isFinishing() || isDestroyed()) return;
                    JSONObject raw = new JSONObject(args[0].toString());
                    JSONObject sendData = raw.optJSONObject("sendData");
                    JSONObject normalized = new JSONObject();
                    normalized.put("message", raw.optString("message", ""));
                    JSONObject data = new JSONObject();
                    data.put("image", sendData != null ? sendData.optString("senderUserImage", "") : "");
                    normalized.put("data", data);
                    enqueueLuckyGift(normalized);
                } catch (Exception e) {
                    Log.e(TAG, "onBroadcastNotification parse failed", e);
                }
            });
        }

        private final Queue<JSONObject> luckyGiftQueue = new LinkedList<>();
        private boolean isLuckyAnimating = false;

        private void enqueueLuckyGift(JSONObject jsonObject) {
            luckyGiftQueue.offer(jsonObject);
            if (!isLuckyAnimating) {
                showNextLuckyGift();
            }
        }

        private void showNextLuckyGift() {
            if (luckyGiftQueue.isEmpty()) {
                isLuckyAnimating = false;
                return;
            }

            isLuckyAnimating = true;
            JSONObject jsonObject = luckyGiftQueue.poll();

            try {
                String message = jsonObject.getString("message");
                JSONObject data = jsonObject.getJSONObject("data");
                String imageUrl = data.getString("image");

                Glide.with(HostPKLiveActivity.this)
                        .load(imageUrl)
                        .placeholder(R.drawable.profile_placeholder)
                        .circleCrop()
                        .into(binding.luckyGiftBanner.ivLuckyGiftProfile);

                binding.luckyGiftBanner.tvMessage.setText(message);
                startLuckyGiftAnimation();
            } catch (Exception e) {
                Log.e(TAG, "showNextLuckyGift failed", e);
                isLuckyAnimating = false;
            }
        }

        private void startLuckyGiftAnimation() {
            binding.luckyGiftBanner.lytLuckyGift.setVisibility(View.VISIBLE);

            Animation slideIn = AnimationUtils.loadAnimation(HostPKLiveActivity.this, R.anim.anim_slide_right_to_left);
            binding.luckyGiftBanner.lytLuckyGift.startAnimation(slideIn);

            slideIn.setAnimationListener(new Animation.AnimationListener() {
                @Override
                public void onAnimationStart(Animation animation) {}

                @Override
                public void onAnimationEnd(Animation animation) {
                    new Handler(Looper.getMainLooper()).postDelayed(() -> {
                        Animation slideOut = AnimationUtils.loadAnimation(HostPKLiveActivity.this, R.anim.slide_right_to_left);
                        binding.luckyGiftBanner.lytLuckyGift.startAnimation(slideOut);

                        slideOut.setAnimationListener(new Animation.AnimationListener() {
                            @Override
                            public void onAnimationStart(Animation animation) {}

                            @Override
                            public void onAnimationEnd(Animation animation) {
                                binding.luckyGiftBanner.lytLuckyGift.setVisibility(GONE);
                                isLuckyAnimating = false;
                                showNextLuckyGift();
                            }

                            @Override
                            public void onAnimationRepeat(Animation animation) {}
                        });
                    }, 3000);
                }

                @Override
                public void onAnimationRepeat(Animation animation) {}
            });
        }

        @Override
        public void dismissBroadcastBannerImmediate() {
            runOnUiThread(() -> {
                if (binding.luckyGiftBanner.lytLuckyGift.getVisibility() != View.VISIBLE) {
                    return;
                }
                binding.luckyGiftBanner.lytLuckyGift.setVisibility(GONE);
                isLuckyAnimating = false;
                showNextLuckyGift();
            });
        }

        @Override
        public void onLuckyGift(Object[] args) {
            runOnUiThread(() -> {
                if (args == null || args.length == 0 || args[0] == null) return;
                Toast.makeText(HostPKLiveActivity.this, "You win lucky gift " + args[0].toString() + " coins", Toast.LENGTH_SHORT).show();
            });
        }


        @Override
        public void onGift(Object[] args) {
            Log.d(TAG, "onGift: ");
            runOnUiThread(() -> {
                try {
                    // Gift Data
                    if (args != null && args.length > 0 && args[0] != null) {
                        String data = args[0].toString();
                        Log.d(TAG, "onGift: " + data.toString());
                        JSONObject jsonObject = new JSONObject(data);
                        if (jsonObject.opt("gift") != null) {
                            giftQueue.add(jsonObject);
                            if (!isGiftDisplaying) processNextGift();
                        }
                    }
                    // Gift sender user update
                    if (args != null && args.length > 1 && args[1] != null) {
                        JSONObject jsonObject = new JSONObject(args[1].toString());
                        UserRoot.User user = new Gson().fromJson(jsonObject.toString(), UserRoot.User.class);
                        if (user != null && sessionManager != null && sessionManager.getUser() != null && user.getId() != null &&
                                user.getId().equals(sessionManager.getUser().getId())) {
                            sessionManager.saveUser(user);
                            if (giftViewModel != null) {
                                giftViewModel.localUserCoin.setValue(user.getDiamond());
                            }
                        }
                    }
                    // Host update
                    if (args != null && args.length > 2 && args[2] != null) {
                        JSONObject jsonObject = new JSONObject(args[2].toString());
                        UserRoot.User host = new Gson().fromJson(jsonObject.toString(), UserRoot.User.class);
                        if (host != null && sessionManager != null && sessionManager.getUser() != null &&
                                sessionManager.getUser().getId() != null && host.getId() != null &&
                                sessionManager.getUser().getId().equals(host.getId())) {
                            sessionManager.saveUser(host);
                            if (giftViewModel != null)
                                giftViewModel.localUserCoin.setValue(host.getDiamond());
                            PkAudioLiveUserRoot.UsersItem usersItem = sessionManager.getLiveUserForBackground();
                            if (usersItem != null) {
                                usersItem.setrCoin(host.getRCoin());
                                sessionManager.saveLiveUserForBackground(usersItem);
                            }
                        }
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            });
        }

        private void processNextGift() {
            if (giftQueue.isEmpty()) {
                isGiftDisplaying = false;
                return;
            }
            isGiftDisplaying = true;
            JSONObject giftJson = giftQueue.poll();
            if (giftJson == null) {
                processNextGift();
                return;
            }
            try {
                Object giftObj = giftJson.opt("gift");
                if (giftObj == null) {
                    processNextGift();
                    return;
                }
                GiftRoot.GiftItem giftData = new Gson().fromJson(giftObj.toString(), GiftRoot.GiftItem.class);
                if (giftData == null) {
                    processNextGift();
                    return;
                }
                String finalGiftLink = null;
                List<GiftRoot.GiftItem> giftItemList = sessionManager != null ? sessionManager.getGiftsList(giftData.getCategory()) : null;
                if (giftItemList != null) {
                    for (GiftRoot.GiftItem item : giftItemList) {
                        if (item != null && item.getId() != null && item.getId().equals(giftData.getId())) {
                            finalGiftLink = BuildConfig.BASE_URL + item.getImage();
                            break;
                        }
                    }
                }
                if (giftData.getType() == 2) {
                    displaySVGAAnimation(finalGiftLink, giftJson, giftData);
                } else if (giftData.getType() == 0 || giftData.getType() == 1) {
                    displayImageGift(finalGiftLink, giftJson, giftData);
                } else {
                    processNextGift();
                }
            } catch (Exception e) {
                e.printStackTrace();
                processNextGift();
            }
        }

        private void displayImageGift(String giftLink, JSONObject jsonObject, GiftRoot.GiftItem giftData) throws JSONException {
            if (isDestroyed() || isFinishing() || binding == null) {
                processNextGift();
                return;
            }
            Glide.with(HostPKLiveActivity.this).load(giftLink).into(binding.imgGift);
            Glide.with(HostPKLiveActivity.this).load(RayziUtils.getImageFromNumber(giftData.getCount())).into(binding.imgGiftCount);
            String name = jsonObject.optString("userName", "");
            binding.tvGiftUserName.setText(name + getString(R.string.sent_a_gift));
            binding.lytGift.setVisibility(VISIBLE);
            binding.tvGiftUserName.setVisibility(VISIBLE);

            new Handler().postDelayed(() -> {
                if (binding != null) {
                    binding.lytGift.setVisibility(GONE);
                    binding.tvGiftUserName.setVisibility(GONE);
                    binding.tvGiftUserName.setText("");
                    binding.imgGift.setImageDrawable(null);
                    binding.imgGiftCount.setImageDrawable(null);
                }
                processNextGift();
            }, 4000);
        }

        private void displaySVGAAnimation(String giftLink, JSONObject jsonObject, GiftRoot.GiftItem giftData) {
            if (isFinishing() || isDestroyed()) return;
            binding.svgaImage.setVisibility(View.VISIBLE);
            SVGAImageView imageView = binding.svgaImage;

            final long tCacheStart = SystemClock.elapsedRealtime();

            SvgaCacheManager.decodeSvgaFromCache(HostPKLiveActivity.this, giftLink, new SVGAParser.ParseCompletion() {
                @Override
                public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                    Log.d(TAG, "✅ Loaded SVGA from cache or fallback: " + giftLink);

                    long loadMs = SystemClock.elapsedRealtime() - tCacheStart;
                    Log.d(TAG, "onComplete: ======");
                    Log.d(TAG, "⏱️ loadToStart=" + loadMs + "ms (CACHE) giftId=" + giftData.getId());

                    SVGADrawable drawable = new SVGADrawable(svgaVideoEntity);
                    imageView.setImageDrawable(drawable);
                    imageView.startAnimation();

                    binding.lytSvgagift.setVisibility(View.VISIBLE);
                    binding.tvSvgaGiftUserName.setText(giftData.getName() + " Sent a gift to " + giftData.getReceiverUserName());
                    Glide.with(binding.imgSvgaGiftCount)
                            .load(RayziUtils.getImageFromNumber(giftData.getCount()))
                            .into(binding.imgSvgaGiftCount);

                    long duration = svgaVideoEntity.getFrames() * 1000L / svgaVideoEntity.getFPS();

                    new Handler(Looper.getMainLooper()).postDelayed(() -> {
                        binding.lytSvgagift.setVisibility(GONE);
                        imageView.clear();
                        imageView.setVisibility(GONE);
                        processNextGift();
                    }, duration);
                }

                @Override
                public void onError() {
                    Log.w(TAG, "⚠️ SVGA not found in cache, falling back to URL: " + giftLink);
                    try {
                        SVGAParser parser = new SVGAParser(HostPKLiveActivity.this);
                        parser.decodeFromURL(new URL(giftLink), new SVGAParser.ParseCompletion() {
                            @Override
                            public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                                SVGADrawable drawable = new SVGADrawable(svgaVideoEntity);
                                imageView.setImageDrawable(drawable);
                                imageView.startAnimation();

                                binding.lytSvgagift.setVisibility(View.VISIBLE);
                                binding.tvSvgaGiftUserName.setText(giftData.getName() + " Sent a gift to " + giftData.getReceiverUserName());
                                Glide.with(binding.imgSvgaGiftCount)
                                        .load(RayziUtils.getImageFromNumber(giftData.getCount()))
                                        .into(binding.imgSvgaGiftCount);

                                long duration = svgaVideoEntity.getFrames() * 1000L / svgaVideoEntity.getFPS();

                                new Handler(Looper.getMainLooper()).postDelayed(() -> {
                                    binding.lytSvgagift.setVisibility(GONE);
                                    imageView.clear();
                                    imageView.setVisibility(GONE);
                                    processNextGift();
                                }, duration);
                            }

                            @Override
                            public void onError() {
                                Log.e(TAG, "❌ SVGA failed to load from URL: " + giftLink);
                                processNextGift();
                            }
                        }, null);
                    } catch (MalformedURLException e) {
                        e.printStackTrace();
                        processNextGift();
                    }
                }
            });
        }

        @Override
        public void onComment(Object[] args) {
            Log.d(TAG, "onComment: ");
            if (args != null && args.length > 0 && args[0] != null) {
                runOnUiThread(() -> {
                    try {
                        String data = args[0].toString();
                        if (!data.isEmpty() && binding != null) {
                            JSONObject jsonObject = new JSONObject(data);
                            if (!isFinishing() && jsonObject.has("comment")) {
                                PKLiveStreamComment liveStramComment = new Gson().fromJson(jsonObject.get("comment").toString(), PKLiveStreamComment.class);
                                boolean isPkOn = jsonObject.optBoolean("isPkRunning", false);
                                if (liveStramComment != null && hostLiveStreamingId != null &&
                                        hostLiveStreamingId.equalsIgnoreCase(liveStramComment.getLiveStreamingId())) {
                                    viewModel.pkLiveStreamCommentAdapter.addSingleComment(
                                            liveStramComment, liveUser != null ? liveUser.getLiveStreamingId() : null, isPkOn);
                                    binding.rvComments.scrollToPosition(0);
                                }
                            }
                        }
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                });
            }
        }

        @Override
        public void onView(Object[] data) {
            Log.d(TAG, "onView: ");
            runOnUiThread(() -> {
                try {
                    if (data != null && data.length > 0 && data[0] != null) {
                        JSONArray jsonArray = new JSONArray(data[0].toString());
                        finalArray = new JSONArray();
                        for (int i = 0; i < jsonArray.length(); i++) {
                            JSONObject jsonObject = jsonArray.getJSONObject(i);
                            if (jsonObject.optBoolean("isAdd", false)) {
                                finalArray.put(jsonObject);
                            }
                        }
                        if (viewModel != null && viewModel.liveViewUserAdapter != null) {
                            List<JSONObject> userList = new ArrayList<>();
                            for (int i = 0; i < finalArray.length(); i++) {
                                try {
                                    userList.add(finalArray.getJSONObject(i));
                                } catch (JSONException e) {
                                    e.printStackTrace();
                                }
                            }
                            viewModel.liveViewUserAdapter.submitList(userList);
                            binding.tvViewUserCount.setText(String.valueOf(finalArray.length()));
                        }
                        new Handler(Looper.getMainLooper()).postDelayed(() -> {
                            if (binding != null && viewModel != null) {
                                int itemCount = viewModel.liveViewUserAdapter.getItemCount();
                                binding.tvNoOneJoined.setVisibility(itemCount > 0 ? GONE : VISIBLE);
                            }
                        }, 100);
                    }
                    // Handle entry effects if present
                    if (data != null && data.length > 1 && data[1] != null) {
                        JSONObject jsonObject = new JSONObject(data[1].toString());

                        Log.d(TAG, "onView: ==========> 11 " + jsonObject.toString());
                        String avatarFrame = jsonObject.optString("avatarFrame", "");
                        String entrySvga = jsonObject.optString("entrySvga", "");
                        String userImage = jsonObject.optString("image", "");
                        String userName = jsonObject.optString("userName", "");

                        if (!entrySvga.isEmpty() || !avatarFrame.isEmpty()) {
                            Log.d(TAG, "onView: ==========> 22 " + entrySvga.toString());
                            Log.d(TAG, "onView: ==========> 33 " + avatarFrame.toString());
                            if (!isFinishing() && binding != null) {
                                binding.svgImage.clear();
                                binding.layEntry.setVisibility(VISIBLE);

                                SVGAImageView imageView = binding.svgImage;
                                SVGAParser parser = new SVGAParser(HostPKLiveActivity.this);
                                try {
                                    String entrySvgaUrl = !entrySvga.isEmpty() ? BuildConfig.BASE_URL + entrySvga : "";
                                    parser.decodeFromURL(new URL(entrySvgaUrl), new SVGAParser.ParseCompletion() {
                                        @Override
                                        public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                                            SVGADynamicEntity dynamicEntity = new SVGADynamicEntity();
                                            dynamicEntity.setDynamicImage(entrySvgaUrl, "99");
                                            SVGADrawable drawable = new SVGADrawable(svgaVideoEntity, dynamicEntity);
                                            imageView.setImageDrawable(drawable);
                                            imageView.startAnimation();

                                            long animationDurationMillis = svgaVideoEntity.getFrames() * 1000L / svgaVideoEntity.getFPS();
                                            new Handler(Objects.requireNonNull(Looper.myLooper())).postDelayed(() -> {
                                                if (binding != null) {
                                                    binding.svgaImage.setVisibility(GONE);
                                                    binding.layEntry.setVisibility(GONE);
                                                    binding.svgaImage.clear();
                                                }
                                            }, animationDurationMillis);
                                        }

                                        @Override
                                        public void onError() {
                                            binding.svgaImage.setVisibility(GONE);
                                            binding.layEntry.setVisibility(GONE);
                                            binding.svgaImage.clear();
                                        }
                                    }, null);
                                } catch (MalformedURLException e) {
                                    e.printStackTrace();
                                    Log.d(TAG, "ENTRY onView: " + e);
                                    new Handler().postDelayed(() -> {
                                        binding.layEntry.setVisibility(View.GONE);
                                    }, 3000);
                                }

                                binding.userName.setText(userName);
                                Glide.with(HostPKLiveActivity.this).load(userImage).circleCrop().into(binding.userImage);
                                Glide.with(HostPKLiveActivity.this).load(!avatarFrame.isEmpty() ? BuildConfig.BASE_URL + avatarFrame : "").into(binding.avatarFrameImage);

                                Animation animation = AnimationUtils.loadAnimation(HostPKLiveActivity.this, R.anim.slide_in_right);
                                animation.setFillAfter(true);
                                binding.nameLyt.startAnimation(animation);
                            }
                        }
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                    binding.svgaImage.setVisibility(GONE);
                    binding.layEntry.setVisibility(GONE);
                    binding.svgaImage.clear();
                }
            });
        }

        @Override
        public void onBlock(Object[] args) {
            Log.d(TAG, "onBlock: ");
            runOnUiThread(() -> {
                try {
                    if (args != null && args.length > 0 && args[0] != null && sessionManager != null && sessionManager.getUser() != null) {
                        JSONObject jsonObject = new JSONObject(args[0].toString());
                        JSONArray blockedList = jsonObject.optJSONArray("blocked");
                        if (blockedList != null) {
                            for (int i = 0; i < blockedList.length(); i++) {
                                String blockedId = blockedList.optString(i, "");
                                if (blockedId.equals(sessionManager.getUser().getId())) {
                                    new Handler(Looper.myLooper()).postDelayed(() -> {
                                        if (binding != null && !isFinishing()) {
                                            Toast.makeText(HostPKLiveActivity.this, getString(R.string.you_are_blocked_by_host), Toast.LENGTH_SHORT).show();
                                            endLive();
                                        }
                                    }, 500);
                                }
                            }
                        }
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            });
        }

        @Override
        public void onBlockuseralert(Object[] args) {
            Log.d(TAG, "onBlockuseralert: ");
            runOnUiThread(() -> {
                if (binding != null && !isFinishing()) {
                    Toast.makeText(HostPKLiveActivity.this, getString(R.string.you_are_blocked_by_host), Toast.LENGTH_SHORT).show();
                    endLive();
                }
            });
        }

        @Override
        public void onBanned(Object[] args) {
            Log.d(TAG, "onBanned: ");
            runOnUiThread(() -> {
                try {
                    if (args != null && args.length > 0 && args[0] != null && sessionManager != null && sessionManager.getUser() != null) {
                        JSONObject jsonObject = new JSONObject(args[0].toString());

                        Log.d(TAG, "onBanned: " + jsonObject.toString());
                        JSONArray blockedList = jsonObject.optJSONArray("blocked");
                        if (blockedList != null) {
                            for (int i = 0; i < blockedList.length(); i++) {
                                String blockedId = blockedList.optString(i, "");

                                Log.d(TAG, "onBanned: " + blockedId.toString());
                                String blockedUserId = jsonObject.optString("blockedUserId", "");
                                String currentUserId = sessionManager.getUser().getId();

                                if (blockedUserId.equals(currentUserId)) {
                                    if (binding != null && !isFinishing()) {
//                                        Toast.makeText(HostPKLiveActivity.this, R.string.you_are_blocked_by_host, Toast.LENGTH_SHORT).show();
                                        new Handler(Looper.myLooper()).postDelayed(() -> endLive(), 500);
                                    }
                                }
                            }
                        }
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            });
        }

        @Override
        public void onBannedUserlist(Object[] args) {
            Log.d(TAG, "onBannedUserlist: ");
            try {
                if (args != null && args.length > 0 && args[0] != null) {
                    blockUserList = new JSONArray(args[0].toString());
                }
            } catch (JSONException e) {
                e.printStackTrace();
            }
        }

        @Override
        public void onAnimationFilter(Object[] args) {
            Log.d(TAG, "onAnimationFilter: ");
            if (args != null && args.length > 0 && args[0] != null) {
                runOnUiThread(() -> {
                    try {
                        JSONObject jsonObject = new JSONObject(args[0].toString());
                        String filterType = jsonObject.optString("filter", null);
                        if (!isFinishing() && binding != null) {
                            if ("None".equalsIgnoreCase(filterType)) {
                                binding.imgFilter2.setImageDrawable(null);
                            } else {
                                /*Glide.with(binding.imgFilter2).load(FilterUtils.getDraw(filterType))
                                        .placeholder(R.drawable.placeholder)
                                        .error(R.drawable.placeholder)
                                        .into(binding.imgFilter2);*/
                            }
                        }
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                });
            }
        }

        @Override
        public void onSimpleFilter(Object[] args) {
            Log.d(TAG, "onSimpleFilter: ");
            if (args != null && args.length > 0 && args[0] != null) {
                runOnUiThread(() -> {
                    try {
                        JSONObject jsonObject = new JSONObject(args[0].toString());
                        String filterType = jsonObject.optString("filter", null);
                        if (!isFinishing() && binding != null) {
                          /*  if ("None".equalsIgnoreCase(filterType)) {
                                binding.imgFilter.setImageDrawable(null);
                            } else {
                                Glide.with(HostPKLiveActivity.this).load(FilterUtils.getDraw(filterType)).into(binding.imgFilter);
                            }*/
                        }
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                });
            }
        }

        @Override
        public void onGif(Object[] args) {
            Log.d(TAG, "onGif: ");
            if (args != null && args.length > 0 && args[0] != null) {
                runOnUiThread(() -> {
                    try {
                        String data = args[0].toString();
                        if (!data.isEmpty()) {
                            StickerRoot.StickerItem sticker_dummy = new Gson().fromJson(data, StickerRoot.StickerItem.class);
                            if (sticker_dummy != null) {

                            }
                        }
                    } catch (Exception e) {
                        e.printStackTrace();
                    }
                });
            }
        }

        @Override
        public void onLiveEndByEnd(Object[] args) {
            Log.d(TAG, "onLiveEndByEnd: ");
        }

        @Override
        public void onPkRequest(Object[] args) {
            Log.d(TAG, "onPkRequest: ");
            runOnUiThread(() -> {
                if (args[0] != null) {
                    String data = args[0].toString();
                    Log.d(TAG, "pkRequestListener: " + data);
                    if (!data.isEmpty()) {
                        try {
                            JSONObject jsonObject = new JSONObject(data);
                            Log.d(TAG, "EVENT_PK_REQUEST_ANSWER : jsonObject user    =========================" + jsonObject);
                            String host1_Id = jsonObject.getString(Const.HOST_1_ID);
                            String host1_Image = jsonObject.getString(Const.HOST_1_IMAGE);
                            String host1_AvatarFrame_Image = jsonObject.getString(Const.HOST_1_AVATAR_FRAME_IMAGE);
                            String host1_Name = jsonObject.getString(Const.HOST_1_NAME);
                            int host1_Agora_Id = jsonObject.getInt(Const.HOST_1_AGORA_ID);
                            String host1_live_Id = jsonObject.getString(Const.HOST_1_LIVE_ID);
                            String host1_Channel = jsonObject.getString(Const.HOST_1_CHANNEL);
                            String host1_UniqueId = jsonObject.getString(Const.HOST_1_UNIQUE_ID);
                            String host2_Id = jsonObject.getString(Const.HOST_2_ID);
                            String host2_live_Id = jsonObject.getString(Const.HOST_2_LIVE_ID);
                            String host2_UniqueId = jsonObject.getString(Const.HOST_2_UNIQUE_ID);

                            if (host2_Id.equals(sessionManager.getUser().getId())) {

                                if (!isBottomSheetOpen) {
                                    isBottomSheetOpen = true;
                                    if (!isFinishing()) {
                                        pkInvitationPopup = new PkInvitationBottomSheet(HostPKLiveActivity.this).pkBottomSheet(host1_Name, host1_Image, host1_AvatarFrame_Image, new PkInvitationBottomSheet.OnPkInvitationClickLister() {
                                            @Override
                                            public void onClickContinue() {
                                                try {
                                                    JSONObject jsonObject2 = new JSONObject();
                                                    jsonObject2.put(Const.HOST_1_ID, host1_Id);
                                                    jsonObject2.put(Const.HOST_1_AGORA_ID, host1_Agora_Id);
                                                    jsonObject2.put(Const.HOST_1_IMAGE, host1_Image);
                                                    jsonObject2.put(Const.HOST_1_AVATAR_FRAME_IMAGE, host1_AvatarFrame_Image);
                                                    jsonObject2.put(Const.HOST_1_NAME, host1_Name);
                                                    jsonObject2.put(Const.HOST_1_CHANNEL, host1_Channel);
                                                    jsonObject2.put(Const.HOST_1_LIVE_ID, host1_live_Id);
                                                    jsonObject2.put(Const.HOST_1_UNIQUE_ID, host1_UniqueId);

                                                    jsonObject2.put(Const.HOST_2_LIVE_ID, host2_live_Id);
                                                    jsonObject2.put(Const.HOST_2_ID, host2_Id);
                                                    jsonObject2.put(Const.HOST_2_AGORA_ID, 8);
                                                    jsonObject2.put(Const.HOST_2_IMAGE, sessionManager.getUser().getImage());
                                                    jsonObject2.put(Const.HOST_2_AVATAR_FRAME_IMAGE, sessionManager.getUser().getAvatarFrameImage());
                                                    jsonObject2.put(Const.HOST_2_NAME, sessionManager.getUser().getName());
                                                    jsonObject2.put(Const.HOST_2_CHANNEL, liveUser.getChannel());
                                                    jsonObject2.put(Const.HOST_2_UNIQUE_ID, host2_UniqueId);

                                                    jsonObject2.put(Const.IS_ACCEPT, true);
                                                    Log.d(TAG, "onClickContinue: pk and send" + jsonObject2);
                                                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_PK_REQUEST_ANSWER, jsonObject2);


                                                } catch (JSONException e) {
                                                    e.printStackTrace();
                                                }

                                            }

                                            @Override
                                            public void onClickCancel() {
                                                try {
                                                    JSONObject jsonObject2 = new JSONObject();
                                                    jsonObject2.put(Const.HOST_1_ID, host1_Id);
                                                    jsonObject2.put(Const.HOST_1_AGORA_ID, host1_Agora_Id);
                                                    jsonObject2.put(Const.HOST_1_IMAGE, host1_Image);
                                                    jsonObject2.put(Const.HOST_1_AVATAR_FRAME_IMAGE, host1_AvatarFrame_Image);
                                                    jsonObject2.put(Const.HOST_1_NAME, host1_Name);
                                                    jsonObject2.put(Const.HOST_1_CHANNEL, host1_Channel);
                                                    jsonObject2.put(Const.HOST_1_LIVE_ID, host1_live_Id);
                                                    jsonObject2.put(Const.HOST_2_LIVE_ID, host2_live_Id);

                                                    jsonObject2.put(Const.HOST_2_ID, host2_Id);
                                                    jsonObject2.put(Const.HOST_2_AGORA_ID, 8);
                                                    jsonObject2.put(Const.HOST_2_IMAGE, sessionManager.getUser().getImage());
                                                    jsonObject2.put(Const.HOST_2_AVATAR_FRAME_IMAGE, sessionManager.getUser().getAvatarFrameImage());
                                                    jsonObject2.put(Const.HOST_2_NAME, sessionManager.getUser().getName());
                                                    jsonObject2.put(Const.HOST_2_CHANNEL, liveUser.getChannel());
                                                    jsonObject2.put(Const.HOST_2_LIVE_ID, liveUser.getLiveStreamingId());

                                                    jsonObject2.put(Const.IS_ACCEPT, false);

                                                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_PK_REQUEST_ANSWER, jsonObject2);

                                                    Log.d(TAG, "onClickCancel: " + jsonObject);

                                                } catch (JSONException e) {
                                                    e.printStackTrace();
                                                }

                                            }
                                        });
                                    }
                                    new Handler().postDelayed(() -> {
                                        if (pkInvitationPopup != null) {
                                            if (!pkInvitationPopup.isShowing() && !isFinishing()) {
                                                pkInvitationPopup.show();
                                            }
                                        }
                                    }, 800);
                                    if (pkInvitationPopup != null) {
                                        pkInvitationPopup.setOnDismissListener(dialogInterface -> isBottomSheetOpen = false);
                                    }
                                }


                            }
                        } catch (JSONException e) {
                            e.printStackTrace();
                        }

                    }
                } else if (args[1] != null) {   // pk request cut by hostOwner
                    String data1 = args[1].toString();
                    if (!data1.isEmpty()) {
                        try {
                            JSONObject jsonObject = new JSONObject(data1);
                            String host1Id = jsonObject.getString(Const.HOST_1_ID);
                            String host2Id = jsonObject.getString(Const.HOST_2_ID);
                            boolean isHostOwnerRequestCut = jsonObject.getBoolean(Const.DIRECT_REQUEST_CUT_BY_HOST);

                            if (isHost) {
                                if (isHostOwnerRequestCut) {
                                    if (host2Id.equals(sessionManager.getUser().getId())) {
                                        if (pkInvitationPopup != null) {
                                            pkInvitationPopup.dismiss();
                                        }
                                    }
                                }
                            }
                            Log.d(TAG, "pkRequestListener: isHostOwnerRequestCut boolean =============" + isHostOwnerRequestCut);
                            Log.d(TAG, "pkRequestListener: sessionManager.getUser().getId() =============" + sessionManager.getUser().getId());
                            Log.d(TAG, "pkRequestListener: host1Id =============" + host1Id);
                            Log.d(TAG, "pkRequestListener: host2Id =============" + host2Id);
                        } catch (JSONException e) {
                            throw new RuntimeException(e);
                        }
                    }
                }
            });
        }

        @Override
        public void onUserCoinUpdate(Object[] args) {
            Log.d(TAG, "onUserCoinUpdate: ");
            if (args != null && args.length > 0 && args[0] != null && sessionManager != null && sessionManager.getUser() != null) {
                runOnUiThread(() -> {
                    try {
                        UserRoot.User user = sessionManager.getUser();
                        user.setDiamond(Integer.parseInt(args[0].toString()));
                        sessionManager.saveUser(user);
                    } catch (NumberFormatException e) {
                        e.printStackTrace();
                    }
                });
            }
        }

        @Override
        public void onPkRequestAnswer(Object[] args) {
            Log.d(TAG, "onPkRequestAnswer: ");
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    String data = args[0].toString();
                    Log.d(TAG, "run: ========== listen pk");
                    if (!data.isEmpty()) {
                        try {
                            JSONObject jsonObject = new JSONObject(data);
                            if (jsonObject.has("isAccept")) {

                                if (pkWaitingResponsePopup != null) {
                                    pkWaitingResponsePopup.dismiss();
                                }
                            }
                            Log.d(TAG, "pkRequestAnswerListener : " + jsonObject);

                            int type = jsonObject.getInt("type");
                            pkAnswerLiveUser = new Gson().fromJson(jsonObject.get("data").toString(), PkAudioLiveUserRoot.UsersItem.class);
                            try {
                                boolean isPkOn = jsonObject.getBoolean("pkContinue");
                                Log.d(TAG, "pkRequestAnswerListener ===================: isPkOn" + isPkOn);
                                if (pkAnswerLiveUser.isIsPkMode()) {
                                    binding.pkHostLayout.setPoints(pkAnswerLiveUser.getPkConfig().getLocalRank(), pkAnswerLiveUser.getPkConfig().getRemoteRank());
                                }
                            } catch (JSONException e) {
                                e.printStackTrace();
                            }

                            if (!isFinishing()) {
                                binding.pkHostLayout.setUpHostsDetails(isHost, pkAnswerLiveUser.getPkConfig());
                            }

                            binding.singleLiveLay.setBackground(ContextCompat.getDrawable(HostPKLiveActivity.this, R.drawable.main_bg));

                            Log.d(TAG, ": whole object " + jsonObject);

                            isPkStart = pkAnswerLiveUser.isIsPkMode();
                            isPkView = pkAnswerLiveUser.isIsPkMode();

                            Log.d(TAG, ": pkRequests  sessionManager.getBooleanValue(Const.PKOWNERHOST) ==========" + sessionManager.getBooleanValue(Const.PK_OWNER_HOST));
                            if (sessionManager.getBooleanValue(Const.PK_OWNER_HOST)) {
                                if (pkWaitingResponsePopup != null) {
                                    pkWaitingResponsePopup.dismiss();
                                    sessionManager.clearBooleanValue(Const.PK_OWNER_HOST);
                                }
                            }

                            if (pkAnswerLiveUser.isIsPkMode()) {
                                Log.d(TAG, ":pk answers  " + pkAnswerLiveUser.isIsPkMode());
                                Log.d(TAG, ":pk answers  " + pkAnswerLiveUser.getDuration());
                                binding.pkHostLayout.setPKbuttonGone();
                                setUpTimer(618);
                            }

                            if (type == 0) {  // host

                                Log.d(TAG, "onPkRequestAnswer == :type 0  host");
                                if (pkAnswerLiveUser != null) {
                                    PkAudioLiveUserRoot.UsersItem.PkConfig pkCongig = pkAnswerLiveUser.getPkConfig();
                                    if (pkCongig.getHost1Id().equals(sessionManager.getUser().getId())) {
                                        Toast.makeText(HostPKLiveActivity.this, "PK Accepted from " + pkCongig.getHost1Name(), Toast.LENGTH_SHORT).show();
                                    }
                                    setUpView(true, pkAnswerLiveUser);
                                    isPkStart = true;
                                    setUpPkBehaviour(pkCongig);
                                    startMediaRelay2(pkCongig);
                                }

                            } else if (type == 1) {  // user

                                Log.d(TAG, "onPkRequestAnswer ===== :type 1 user ");

                                if (pkAnswerLiveUser != null) {
                                    localLiveUser = pkAnswerLiveUser;
                                    setUpView(true, pkAnswerLiveUser);
                                    isPkStart = true;
                                    Log.d(TAG, "hostDetailsForAudience : user----- " + pkAnswerLiveUser.getPkConfig().toString());

                                    String host1image = pkAnswerLiveUser.getPkConfig().getHost1Details().getImage();
                                    String host2image = pkAnswerLiveUser.getPkConfig().getHost2Details().getImage();


                                    Log.d(TAG, "user ma host image: " + pkAnswerLiveUser.getPkConfig().getHost1Details().getImage());
                                    Log.d(TAG, "user ma host image: " + pkAnswerLiveUser.getPkConfig().getHost2Details().getImage());


                                    binding.pkHostLayout.setLeftUserImage(host1image);
                                    binding.pkHostLayout.setRightUserImage(host2image);

                                    SurfaceView surface = prepareRtcVideo(pkAnswerLiveUser.getPkConfig().getHost1AgoraUID(), false);

                                    binding.pkHostLayout.getLeftVideoLayout().removeAllViews();
                                    binding.pkHostLayout.getLeftVideoLayout().addView(surface);


                                    SurfaceView remoteSurfaceView = prepareRtcVideo(pkAnswerLiveUser.getPkConfig().getHost2AgoraUID(), false);
                                    binding.pkHostLayout.getRightVideoLayout().removeAllViews();
                                    binding.pkHostLayout.getRightVideoLayout().addView(remoteSurfaceView);

                                    remoteSurfaceView.setZOrderMediaOverlay(true);

                                }
                            } else {
                                binding.pkHostLayout.setPoints(pkAnswerLiveUser.getPkConfig().getLocalRank(), pkAnswerLiveUser.getPkConfig().getRemoteRank());
                            }


                        } catch (JSONException e) {
                            e.printStackTrace();
                        }


                    }
                }
            });

        }


        @Override
        public void onPkEnd(Object[] args) {
            Log.d(TAG, "onPkEnd: ");
            runOnUiThread(() -> {
                try {
                    if (args == null || args.length == 0 || args[0] == null) return;

                    Log.d(TAG, "pkEndListener: " + args[0]);
                    JSONObject jsonObject = new JSONObject(args[0].toString());

                    PkAudioLiveUserRoot.UsersItem liveUser1 = new Gson().fromJson(
                            jsonObject.opt("data") != null ? jsonObject.get("data").toString() : "{}",
                            PkAudioLiveUserRoot.UsersItem.class
                    );
                    if (liveUser1 == null) return;

                    Log.d(TAG, "run: liveUser1.getRCoin() == " + liveUser1.getRCoin());

                    if (liveUser1.isDisconnect()) {
                        Log.d(TAG, " pkEndListener run : =============== " + liveUser1 + "live user name 1" + (liveUser1.getPkConfig() != null ? liveUser1.getPkConfig().getHost1Name() : "null"));

                        new Handler(Looper.myLooper()).postDelayed(() -> {
                            if (!isFinishing()) endLive();
                            if (isHost) {
                                setUpView(false, liveUser1);
                                isPkStart = false;
                                isPkView = false;
                                removeRtcVideo(LOCAL_HOST_AGORA_ID, true);
                                if (mVideoGridContainer != null)
                                    mVideoGridContainer.removeUserVideo(LOCAL_HOST_AGORA_ID, true);
                            } else {
                                addLessView(false);
                                if (!isPkStart) {
                                    try {
                                        removeRtcVideo(LOCAL_HOST_AGORA_ID, true);
                                    } catch (Exception e) {
                                        e.printStackTrace();
                                    }
                                    if (mVideoGridContainer != null)
                                        mVideoGridContainer.removeUserVideo(LOCAL_HOST_AGORA_ID, true);
                                }
                            }
                        }, 1000);
                    } else {
                        new Handler(Looper.myLooper()).postDelayed(() -> {
                            if (!isFinishing() && binding != null && binding.pkHostLayout != null && liveUser1.getPkConfig() != null) {
                                Log.d(TAG, " pkEndListener run :  =============== " + liveUser1 + "live user name 1" + liveUser1.getPkConfig().getHost1Name());
                                binding.pkHostLayout.setWinner(liveUser1.getPkConfig().getIsWinner());
                                isPkStart = false;
                                isPkView = false;
                                Log.d(TAG, ": winner in pk end " + liveUser1.getPkConfig().getIsWinner());

                                JSONObject jsonObject1 = new JSONObject();
                                try {
                                    if (sessionManager != null && sessionManager.getUser() != null) {
                                        jsonObject1.put(Const.HOST_1_ID, sessionManager.getUser().getId());
                                    }
                                    jsonObject1.put(Const.HOST_2_ID, anOtherId);
                                } catch (JSONException e) {
                                    e.printStackTrace();
                                }

                                MySocketManager.getInstance().getSocket().emit(Const.EVENT_PK_CONTINUE_PK, jsonObject1);

                                setUpView(false, liveUser1);

                                Log.d(TAG, "run: liveUser1.getPkConfig()       liveUser1.getPkConfig().     === =" + liveUser1.getPkConfig());
                                Log.d(TAG, "run: liveUser1.getPkConfig()       liveUser1.getAvatarFrameImage().     === =" +
                                        liveUser1.getPkConfig().getHost2Details().getAvatarFrameImage());

                                if (pkResultPopup != null) {
                                    pkResultPopup.openPKResultSheet(liveUser1, isHost, jsonObject, () -> {
                                        if (binding != null) binding.btnHostList.performClick();
                                    });
                                    if (!isFinishing()) {
                                        new Handler().postDelayed(() -> pkResultPopup.showDialog(), 800);
                                    }
                                }

                                setUpNormalLiveBehaviour(liveUser1.getPkConfig());
                                binding.pkHostLayout.normalizePoints();
                                if (sessionManager != null)
                                    sessionManager.clearBooleanValue(Const.PK_OWNER_HOST);
                            }
                        }, 1000);
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            });
        }

        @Override
        public void onHostDetailsForAudience(Object[] args) {
            Log.d(TAG, "onHostDetailsForAudience: ");
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    String data = args[0].toString();
                    if (!data.isEmpty()) {
                        hostDetailsForAudienceModel = new Gson().fromJson(data, PkAudioLiveUserRoot.UsersItem.class);
                        Log.d(TAG, "hostDetailsForAudience : hostDetailsForAudienceModel.getDuration()  " + hostDetailsForAudienceModel.getDuration());
                        Log.d(TAG, "hostDetailsForAudience : hostDetailsForAudienceModel.  getLocalRank()  " + hostDetailsForAudienceModel.getPkConfig().getLocalRank());
                        Log.d(TAG, "hostDetailsForAudience : hostDetailsForAudienceModel   getRemoteRank() " + hostDetailsForAudienceModel.getPkConfig().getRemoteRank());
                        if (hostDetailsForAudienceModel.isIsPkMode()) {
                            if (!isHost) {
                                setUpTimer(559);
                                binding.pkHostLayout.setPoints(hostDetailsForAudienceModel.getPkConfig().getLocalRank(), hostDetailsForAudienceModel.getPkConfig().getRemoteRank());
                            }

                        }
                    }
                }
            });
        }

        @Override
        public void onHostLiveEnd(Object[] args) {
            Log.d(TAG, "onHostLiveEnd: ");
            runOnUiThread(() -> {
                if (args != null && args.length > 0 && args[0] != null && !isHost && !isFinishing()) {
                    endLive();
                }
            });
        }

        @Override
        public void onSingleLiveUser(Object[] args) {
            Log.d(TAG, "onSingleLiveUser: ");
            runOnUiThread(() -> {
                try {
                    if (args != null && args.length > 0 && args[0] != null) {
                        PkAudioLiveUserRoot.UsersItem l = new Gson().fromJson(args[0].toString(), PkAudioLiveUserRoot.UsersItem.class);
                        if (l != null) {
                            isPkStart = l.isIsPkMode();
                            isPkView = l.isIsPkMode();
                        }
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                }
            });
        }

        @Override
        public void onGetUser(Object[] args1) {
            Log.d(TAG, "onGetUser: ");
            runOnUiThread(() -> {
                Log.d(TAG, "onGetUser: ");
                customDialogClass.dismiss();
                try {
                    if (args1 != null && args1.length > 0 && args1[0] != null) {
                        customDialogClass.dismiss();
                        String data = args1[0].toString();
                        JsonParser parser = new JsonParser();
                        JsonElement mJson = parser.parse(data);
                        Gson gson = new Gson();
                        GuestProfileRoot.User userData = gson.fromJson(mJson, GuestProfileRoot.User.class);
                        if (userData != null && customDialogClass != null && !isFinishing()) {
                            userProfileBottomSheet.show(true, userData, localLiveUser != null ? localLiveUser.getLiveStreamingId() : null, !isHost);
                        }
                    }
                } catch (Exception e) {
                    e.printStackTrace();
                    customDialogClass.dismiss();
                }
            });
        }
    };

    private boolean isJoined = false;
    CallJoinHandler callJoinHandler = new CallJoinHandler() {
        @Override
        public void onRequested(Object[] args) {
            runOnUiThread(() -> {
                if (args[0] != null) {
                    Log.d(TAG, "requestedList: " + args[0].toString());
                    try {
                        int requestCount = joinRequestList.length();
                        joinRequestList = new JSONArray(args[0].toString());
                        if (requestCount < joinRequestList.length()) {
                            binding.joinIndicator.setVisibility(VISIBLE);
                        }
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                }
            });
        }

        @Override
        public void onInvite(Object[] args) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (!isHost) {
                        Log.d(TAG, "inviteListner: " + args[0].toString());
                        if (args[0] != null) {
                            try {
                                JSONArray jsonArray = new JSONArray(args[0].toString());
                                JSONObject jsonObject = jsonArray.getJSONObject(0);
                                if (jsonObject.getString(Const.USER_ID).equals(sessionManager.getUser().getId())) {
                                    new PopupBuilder(HostPKLiveActivity.this).showPkRequestPopup(sessionManager.getUser().getName() + " is invite you", sessionManager.getUser().getImage(), sessionManager.getUser().getAvatarFrameImage(), "Accept", "cancel", new PopupBuilder.OnMultiButtonPopupLister() {
                                        @Override
                                        public void onClickContinue() {
                                            try {
                                                Log.d(TAG, "onClickAccept : ");
                                                JSONObject jsonObject = new JSONObject();
                                                jsonObject.put(Const.NAME, sessionManager.getUser().getName());
                                                jsonObject.put(Const.IMAGE, sessionManager.getUser().getImage());
                                                jsonObject.put(Const.COUNTRY, sessionManager.getUser().getCountry());
                                                jsonObject.put(Const.TYPE, "user");
                                                jsonObject.put(Const.IS_REQUESTED, false);
                                                jsonObject.put(Const.IS_ACCEPT, true);
                                                jsonObject.put(Const.IS_INVITED, true);
                                                jsonObject.put(Const.USER_ID, sessionManager.getUser().getId());
                                                jsonObject.put(Const.LIVE_USER_MONGO_ID, liveUser.getId());
                                                jsonObject.put(Const.AGORA_UID, LOCAL_HOST_AGORA_ID);

                                                if (participateList.length() < 3) {
                                                    MySocketManager.getInstance().getSocket().emit(Const.ADD_PARTICIPANTS_OF_CALL_JOIN, jsonObject);
                                                } else {
                                                    Toast.makeText(HostPKLiveActivity.this, "Room Is Full", Toast.LENGTH_SHORT).show();
                                                }
                                            } catch (JSONException e) {
                                                e.printStackTrace();
                                            }
                                        }

                                        @Override
                                        public void onClickCancel() {

                                        }
                                    });

                                }
                            } catch (JSONException e) {
                                e.printStackTrace();
                            }
                        }
                    }
                }
            });
        }

        @Override
        public void onParticipant(Object[] args) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (args[0] != null) {
                        Log.d(TAG, "participantsList: " + args[0].toString());
                        try {
                            participateList = new JSONArray(args[0].toString());
                            for (int i = 0; i < participateList.length(); i++) {
                                JSONObject jsonObject = participateList.getJSONObject(i);
                                jsonObject.put("animate", false);
                            }
                            boolean iAmIn = false;

                            for (int i = 0; i < participateList.length(); i++) {
                                JSONObject j = (JSONObject) participateList.get(i);
                                if (j.getBoolean(Const.IS_ACCEPTED)) {
                                    Log.d(TAG, "run:participateList 304  " + participateList.length());
                                    if (j.getString(Const.USER_ID).equals(sessionManager.getUser().getId())) {
                                        iAmIn = true;
                                        if (!isJoined) {
                                            isJoined = true;
                                            if (!isHost) {
                                                binding.btnMuteCallJoin.setVisibility(VISIBLE);
                                                binding.btnCameraOff.setVisibility(VISIBLE);
                                                Toast.makeText(HostPKLiveActivity.this, "Request Accepted", Toast.LENGTH_SHORT).show();
                                                startBroadcast();
                                            }

                                        }

                                        binding.btnMuteCallJoin.setImageDrawable(ContextCompat.getDrawable(
                                                HostPKLiveActivity.this,
                                                viewModel.isMuted ? R.drawable.mute : R.drawable.unmute
                                        ));
                                        if (rtcEngine() != null) {
                                            rtcEngine().muteLocalAudioStream(viewModel.isMuted); // Reapply mute state
                                        }
                                    }
                                }
                            }

                            for (int i = 0; i < participateList.length(); i++) {
                                if (participateList.getJSONObject(i).getInt(Const.AGORA_UID) == myAgoraUID) {
                                    iAmIn = true;
                                }
                            }

                            if (!iAmIn && isJoined) {
                                isJoined = false;
                                binding.btnMuteCallJoin.setVisibility(GONE);
                                binding.btnCameraOff.setVisibility(GONE);
                            }

//                            Toast.makeText(HostPKLiveActivity.this, "" + participateList.getJSONObject(0).getBoolean("isMute"), Toast.LENGTH_SHORT).show();
                            coHostViewListAdapter.updateData(participateList, myAgoraUID);

                            setOptionsMenu();
                        } catch (JSONException e) {
                            Log.d(TAG, "err 335 : " + e.toString());
                            e.printStackTrace();
                        }
                    }
                }
            });

        }

        @Override
        public void onLessParticipants(Object[] args) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (rtcEngine() != null) {
                        if (!isHost) {
                            rtcEngine().setClientRole(Constants.CLIENT_ROLE_AUDIENCE);
                        }
                    }
                }
            });
        }
    };

    private void setUpPkBehaviour(PkAudioLiveUserRoot.UsersItem.PkConfig pkCongig) {
        Log.d(TAG, "setUpPkBehaviour: 1");
        if (rtcEngine() != null) {
            rtcEngine().setClientRole(Constants.CLIENT_ROLE_BROADCASTER);
            SurfaceView surface = prepareRtcVideo(pkCongig.getHost1AgoraUID(), true);
            binding.pkHostLayout.getLeftVideoLayout().removeAllViews();
            binding.pkHostLayout.getLeftVideoLayout().addView(surface);

            String host1image = pkCongig.getHost1Details().getImage();
            String host2image = pkCongig.getHost2Details().getImage();
            binding.pkHostLayout.setLeftUserImage(host2image);
            binding.pkHostLayout.setRightUserImage(host1image);
            SurfaceView remoteSurfaceView = prepareRtcVideo(pkCongig.getHost2AgoraUID(), false);
            binding.pkHostLayout.getRightVideoLayout().removeAllViews();
            binding.pkHostLayout.getRightVideoLayout().addView(remoteSurfaceView);
            rtcEngine().muteLocalAudioStream(viewModel.isMuted);
            remoteSurfaceView.setZOrderMediaOverlay(true);
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_host_pklive);
        if (binding.luckyGiftBanner != null && binding.luckyGiftBanner.lytLuckyGift != null) {
            BroadcastBannerSwipeHelper.attach(binding.luckyGiftBanner.lytLuckyGift,
                    () -> liveHandler.dismissBroadcastBannerImmediate());
        }

        MySocketManager.getInstance().addLiveHandler(liveHandler);
        MySocketManager.getInstance().addSocketConnectHandler(socketConnectHandler);
        MySocketManager.getInstance().addCallJoinHandler(callJoinHandler);
        binding.imggift2.setEnabled(false);

        giftViewModel = new ViewModelProvider(this, new ViewModelFactory(new EmojiSheetViewModel()).createFor()).get(EmojiSheetViewModel.class);
        viewModel = new ViewModelProvider(this, new ViewModelFactory(new PKLiveViewModel()).createFor()).get(PKLiveViewModel.class);
        sessionManager = new SessionManager(this);
        hostAPICall = new HostAPICall(this, "video");
        sessionManager.clearBooleanValue(Const.PK_OWNER_HOST);
        binding.setViewModel(viewModel);
        giftViewModel.initEmojiSheet(this);
        giftViewModel.getGiftCategory();
        bottomSheetBeautyOptions = new BottomSheetBeautyOptions(this, rtcEngine());

        socketHandler.postDelayed(socketRunnable, 3000);
        Intent intent = getIntent();
        isHost = intent.getBooleanExtra(Const.IS_HOST, false);
        customDialogClass = new CustomDialogClass(this, R.style.customStyle);
        customDialogClass.setCanceledOnTouchOutside(false);

        coHostViewListAdapter = new CoHostViewListAdapter(this);
        binding.rvCoHostViewList.setAdapter(coHostViewListAdapter);

        setOptionsMenu();

        if (intent != null) {
            if (isHost) {
                String data = intent.getStringExtra(Const.DATA);
                String privacy = intent.getStringExtra(Const.PRIVACY);

                if (data != null && !data.isEmpty()) {
                    liveUser = new Gson().fromJson(data, PkAudioLiveUserRoot.UsersItem.class);
                    localLiveUser = new Gson().fromJson(data, PkAudioLiveUserRoot.UsersItem.class);
                    myAgoraUID = liveUser.getAgoraUID();
                    Log.d(TAG, "onCreate: liveUser======" + liveUser.getLiveStreamingId());
                    Log.d(TAG, "onCreate:localLiveUser ======" + localLiveUser.getLiveStreamingId());

                    liveRoomConnect();
                    LOCAL_HOST_AGORA_ID = liveUser.getAgoraUID();

                    if (!isFinishing()) {
                        binding.imgProfile.setUserImage(localLiveUser.getImage(), localLiveUser.getAvatarFrameImage(), 25);
                    }
                    binding.tvName.setText(localLiveUser.getName());
                    RayziUtils.marqueeText(binding.tvName);
                    binding.tvUniqueId.setText("ID: " + localLiveUser.getUniqueId());
                    binding.btnExpandOptions.setVisibility(VISIBLE);

                    binding.hostProfileBig.setVisibility(GONE);
                    binding.mining.setVisibility(GONE);
                    token = liveUser.getToken();
                    channel = liveUser.getChannel();
                    BaseActivity.STATUS_LIVE = true;
                    timerHandler.postDelayed(timerRunnable, 1000);
                    hostLiveStreamingId = liveUser.getLiveStreamingId();
                    handler.postDelayed(runnable, 30000);
                    binding.imgBlock.setVisibility(VISIBLE);
                    binding.tvPrivacy.setText(privacy);
                    binding.imggift2.setVisibility(GONE);
                    binding.btnMic.setVisibility(VISIBLE);
                    binding.btnFlipCamera.setVisibility(VISIBLE);
                    binding.btnMore.setVisibility(VISIBLE);
                    binding.btnPk.setVisibility(VISIBLE);
                    binding.options.setVisibility(VISIBLE);
                    if (privacy.equalsIgnoreCase("Private")) {
                        binding.imgPrivacy.setImageDrawable(ContextCompat.getDrawable(this, R.drawable.lock));
                    }
                    isPkStart = liveUser.isIsPkMode();
                    isPkView = liveUser.isIsPkMode();
                    viewModel.pkLiveStreamCommentAdapter.addSingleComment(null, liveUser.getLiveUserId(), false);
                    PKLiveStreamComment liveStreamComment1 = new PKLiveStreamComment(getString(R.string.announcement_welcome_to_room), sessionManager.getUser(), true, liveUser.getLiveStreamingId(), "", "comment", "");
                    viewModel.pkLiveStreamCommentAdapter.addSingleComment(liveStreamComment1, liveUser.getLiveUserId(), true);
                }
            } else {
                String userStr = intent.getStringExtra(Const.DATA);
                if (userStr != null && !userStr.isEmpty()) {
                    liveUser = new Gson().fromJson(userStr, PkAudioLiveUserRoot.UsersItem.class);
                    localLiveUser = new Gson().fromJson(userStr, PkAudioLiveUserRoot.UsersItem.class);

                    Log.d(TAG, "onCreate: liveUser======" + liveUser.getLiveStreamingId());
                    Log.d(TAG, "onCreate:localLiveUser ======" + localLiveUser.getLiveStreamingId());

                    LOCAL_HOST_AGORA_ID = localLiveUser.getAgoraUID();
                    channel = localLiveUser.getChannel();

                    binding.btnExpandOptions.setVisibility(GONE);

                    isPkStart = localLiveUser.isIsPkMode();
                    isPkView = localLiveUser.isIsPkMode();
                    Log.d(TAG, "onCreate: getUniqueId == " + localLiveUser.getUniqueId());
                    try {
                        token = RtcTokenBuilderSample.main(channel, sessionManager.getSetting().getAgoraKey(), sessionManager.getSetting().getAgoraCertificate());
                    } catch (Exception e) {
                        e.printStackTrace();
                    }
                    binding.tvTimer.setVisibility(GONE);
                    addLessView(true);
                    if (!isFinishing()) {
                        binding.imgProfile.setUserImage(localLiveUser.getImage(), localLiveUser.getAvatarFrameImage(), 10);
                    }
                    binding.tvName.setText(localLiveUser.getName());
                    RayziUtils.marqueeText(binding.tvName);
                    binding.tvUniqueId.setText("ID: " + localLiveUser.getUniqueId());
                    binding.imgBlock.setVisibility(GONE);
                    hostLiveStreamingId = localLiveUser.getLiveStreamingId();
                    binding.tvRcoins.setText(RayziUtils.formatCoin(localLiveUser.getRCoin()));
                    binding.imggift2.setVisibility(VISIBLE);
                    binding.btnMic.setVisibility(GONE);
                    binding.btnFlipCamera.setVisibility(GONE);
                    binding.btnMore.setVisibility(GONE);
                    binding.btnPk.setVisibility(GONE);
                    binding.options.setVisibility(GONE);

                    if (localLiveUser.isIsPkMode()) {
                        setUpPkAudienceBehaviour(localLiveUser.getPkConfig());
                        startMediaRelay2(localLiveUser.getPkConfig());
                        binding.pkHostLayout.setUpHostsDetails(isHost, localLiveUser.getPkConfig());
                        isPKRunning = false;
                    }

                    viewModel.pkLiveStreamCommentAdapter.addSingleComment(null, localLiveUser.getLiveUserId(), false);
                    PKLiveStreamComment liveStreamComment1 = new PKLiveStreamComment(getString(R.string.announcement_welcome_to_room), sessionManager.getUser(), true, localLiveUser.getLiveStreamingId(), "", "comment", "");
                    viewModel.pkLiveStreamCommentAdapter.addSingleComment(liveStreamComment1, localLiveUser.getLiveUserId(), false);
                    PKLiveStreamComment liveStreamComment = new PKLiveStreamComment("", sessionManager.getUser(), true, localLiveUser.getLiveStreamingId(), liveUser.getLiveUserId(), isPkStart);
                    try {
                        JSONObject jsonObject = new JSONObject();
                        jsonObject.put("liveStreamingId", localLiveUser.getLiveStreamingId());
                        jsonObject.put("comment", new Gson().toJson(liveStreamComment));
                        jsonObject.put("isPkRunning", isPkStart);
                        jsonObject.put("liveUserId", localLiveUser.getId());
                        MySocketManager.getInstance().getSocket().emit(Const.EVENT_COMMENT, jsonObject);
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                }
            }

            if (localLiveUser == null) {
                Toast.makeText(this, R.string.failed_to_start_live_stream, Toast.LENGTH_SHORT).show();
                finish();
                return;
            }

            setUpView(isPkView, localLiveUser);
            viewModel.initLister();
            initView();
            joinChannel();

            pkResultPopup = new PkResultBottomSheet(HostPKLiveActivity.this);

            if (!isPkView) {
                if (isHost) startBroadcast();
                else {
                    renderRemoteUser(1);
                }
            }

            initLister();

            binding.rvComments.scrollToPosition(0);
        }
    }

    private void setOptionsMenu() {
        if (!isHost || binding.btnExpandOptions == null || binding.lytFilterFunctions == null) {
            return;
        }
        // Designer toolbar is a LinearLayout capsule. Do not cast to RelativeLayout.LayoutParams.
        if (participateList != null && participateList.length() == 3) {
            binding.lytFilterFunctions.setVisibility(GONE);
            binding.btnExpandOptions.setImageResource(R.drawable.ic_arrow_down);
        } else {
            binding.lytFilterFunctions.setVisibility(VISIBLE);
            binding.btnExpandOptions.setImageResource(R.drawable.ic_arrow_up);
        }
    }

    private void initLister() {
        binding.btnMuteCallJoin.setOnClickListener(view -> {
            viewModel.isMuted = !viewModel.isMuted;
            if (rtcEngine() != null) {
                rtcEngine().muteLocalAudioStream(viewModel.isMuted);
            }
            JSONObject jsonObject = new JSONObject();
            try {
                jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.put("userId", sessionManager.getUser().getId());
                jsonObject.put("isMute", viewModel.isMuted);
                MySocketManager.getInstance().getSocket().emit(Const.MUTE_CALL_JOIN, jsonObject);
            } catch (JSONException e) {
                throw new RuntimeException(e);
            }

            if (viewModel.isMuted) {
                binding.btnMuteCallJoin.setImageDrawable(ContextCompat.getDrawable(this, R.drawable.mute));
            } else {
                binding.btnMuteCallJoin.setImageDrawable(ContextCompat.getDrawable(this, R.drawable.unmute));
            }
            coHostViewListAdapter.updateMuteState(myAgoraUID, viewModel.isMuted);
        });

        binding.btnExpandOptions.setOnClickListener(v -> {
            if (binding.lytFilterFunctions.getVisibility() == View.VISIBLE) {
                // Collapse
                binding.lytFilterFunctions.setVisibility(View.GONE);
                binding.btnExpandOptions.setImageResource(R.drawable.ic_arrow_down);
            } else {
                // Expand
                binding.lytFilterFunctions.setVisibility(View.VISIBLE);
                binding.btnExpandOptions.setImageResource(R.drawable.ic_arrow_up);
            }
        });
        binding.btnJoin.setOnClickListener(view -> {

            binding.joinIndicator.setVisibility(GONE);

            new BottomSheetJoinRequests(this, isHost, joinRequestList, new BottomSheetJoinRequests.OnJoinRequestLister() {
                @Override
                public void onJoinRequestClick() {
                    JSONObject jsonObject = new JSONObject();
                    try {
                        Log.d(TAG, "onJoinRequestClick: ====> " + jsonObject.toString());
                        jsonObject.put("userId", sessionManager.getUser().getId());
                        jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
                        jsonObject.put("image", sessionManager.getUser().getImage());
                        jsonObject.put("name", sessionManager.getUser().getName());
                        jsonObject.put("country", sessionManager.getUser().getName());
                        jsonObject.put("agoraUid", myAgoraUID);
                        jsonObject.put("liveUserMongoId", liveUser.getId());
                        jsonObject.put("isMute", false);
                        MySocketManager.getInstance().getSocket().emit(Const.ADD_REQUESTED_CALL_JOIN, jsonObject);

                        PKLiveStreamComment liveStreamComment = new PKLiveStreamComment(sessionManager.getUser().getName() + getString(R.string.sent_a_request_to_join_a_call), sessionManager.getUser(), false, localLiveUser.getLiveStreamingId(), liveUser.getLiveUserId(), isPkStart);
                        try {
                            JSONObject jsonObject1 = new JSONObject();
                            jsonObject1.put("liveStreamingId", localLiveUser.getLiveStreamingId());
                            jsonObject1.put("comment", new Gson().toJson(liveStreamComment));
                            jsonObject1.put("isPkRunning", isPkStart);
                            jsonObject1.put("liveUserId", localLiveUser.getId());
                            MySocketManager.getInstance().getSocket().emit(Const.EVENT_COMMENT, jsonObject1);
                        } catch (JSONException e) {
                            e.printStackTrace();
                        }

                    } catch (JSONException e) {
                        throw new RuntimeException(e);
                    }
                }

                @Override
                public void onJoinRequestAcceptedClick(JSONObject userDummy) {
                    try {
                        Log.d(TAG, "onJoinRequestAcceptedClick: ====> " + userDummy.toString());
                        if (userDummy.getBoolean(Const.IS_ACCEPTED)) {
                            JSONObject jsonObject = userDummy;
                            jsonObject.put(Const.IS_ACCEPT, false);
                            jsonObject.put(Const.USER_ID, userDummy.getString(Const.USER_ID));
                            jsonObject.put(Const.LIVE_USER_MONGO_ID, liveUser.getId());
                            jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());

                            Log.d(TAG, "onRemoveClick: " + jsonObject);
                            MySocketManager.getInstance().getSocket().emit(Const.LESS_PARTICIPANTS_OF_CALL_JOIN, jsonObject);
                        } else {
                            JSONObject jsonObject = userDummy;
                            jsonObject.put(Const.IS_REQUESTED, true);
                            jsonObject.put(Const.IS_ACCEPT, true);
                            jsonObject.put(Const.IS_INVITED, false);
                            jsonObject.put(Const.LIVE_USER_MONGO_ID, liveUser.getId());

                            Log.d(TAG, "onJoinRequestAcceptedClick: " + jsonObject);

                            if (participateList.length() < 3) {
                                MySocketManager.getInstance().getSocket().emit(Const.ADD_PARTICIPANTS_OF_CALL_JOIN, jsonObject);
                                PKLiveStreamComment liveStreamComment = new PKLiveStreamComment(userDummy.getString("name") + ": " + " Request accepted", sessionManager.getUser(), false, localLiveUser.getLiveStreamingId(), liveUser.getLiveUserId(), isPkStart);
                                try {
                                    JSONObject jsonObject1 = new JSONObject();
                                    jsonObject1.put("liveStreamingId", localLiveUser.getLiveStreamingId());
                                    jsonObject1.put("comment", new Gson().toJson(liveStreamComment));
                                    jsonObject1.put("isPkRunning", isPkStart);
                                    jsonObject1.put("liveUserId", localLiveUser.getId());
                                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_COMMENT, jsonObject1);
                                } catch (JSONException e) {
                                    e.printStackTrace();
                                }

                            } else {
                                Toast.makeText(HostPKLiveActivity.this, getString(R.string.participant_limit_reached_please_free_up_a_spot_first), Toast.LENGTH_SHORT).show();
                            }
                        }

                    } catch (JSONException e) {
                        e.printStackTrace();
                    }

                }

                @Override
                public void onLeaveClick(JSONObject userDummy) {
                    try {
                        userDummy.put(Const.USER_ID, userDummy.getString(Const.USER_ID));
                        userDummy.put(Const.LIVE_USER_MONGO_ID, liveUser.getId());
                        userDummy.put("liveStreamingId", liveUser.getLiveStreamingId());
                        Log.d(TAG, "onRemoveClick: " + userDummy);
                        MySocketManager.getInstance().getSocket().emit(Const.LESS_PARTICIPANTS_OF_CALL_JOIN, userDummy);
                        if (rtcEngine() != null) {
                            if (!isHost) {
                                rtcEngine().setClientRole(Constants.CLIENT_ROLE_AUDIENCE);
                            }
                        }
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                }
            });
        });

        binding.btnCameraOff.setOnClickListener(view -> {
            viewModel.isCameraOff = !viewModel.isCameraOff;
            if (rtcEngine() != null) {
                rtcEngine().muteLocalVideoStream(viewModel.isCameraOff);
            }
            if (viewModel.isCameraOff) {
                binding.btnCameraOff.setImageDrawable(ContextCompat.getDrawable(this, R.drawable.ic_camera_off));
            } else {
                binding.btnCameraOff.setImageDrawable(ContextCompat.getDrawable(this, R.drawable.ic_camera_on));
            }

            JSONArray newParticipateList = new JSONArray();
            try {
                for (int i = 0; i < participateList.length(); i++) {
                    JSONObject user = new JSONObject(participateList.getJSONObject(i).toString());
                    if (user.getInt("agoraUid") == myAgoraUID) {
                        user.put("isCameraOff", viewModel.isCameraOff);
                    }
                    newParticipateList.put(user);
                }
            } catch (JSONException e) {
                e.printStackTrace();
            }

            // Notify adapter using submitList()
            coHostViewListAdapter.updateData(newParticipateList, myAgoraUID);

            try {
                JSONObject jsonObject = new JSONObject();
                jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.put("userId", sessionManager.getUser().getId());
                jsonObject.put("isCameraOff", viewModel.isCameraOff);
                MySocketManager.getInstance().getSocket().emit(Const.CAMERA_OFF_CALL_JOIN, jsonObject);
            } catch (JSONException e) {
                throw new RuntimeException(e);
            }

        });

        binding.pkHostLayout.setOnClickSwitchPKRoom(v -> {
            switchPkRoom();
        });

        binding.imgBlock.setOnClickListener(v -> {
            new BottomSheetBannedList(HostPKLiveActivity.this, blockUserList, new BottomSheetBannedList.OnclickListener() {
                @Override
                public void onUnblockClick(String id) {
                    try {
                        JSONObject jsonObject1 = new JSONObject();
                        jsonObject1.put("blocked", blockedUsersList);
                        jsonObject1.put("type", "unblock");
                        jsonObject1.put("liveStreamingId", liveUser.getLiveStreamingId());
                        jsonObject1.put("blockedUserId", id);

                        MySocketManager.getInstance().getSocket().emit(Const.EVENT_UPDATE_BLOCKED_LIST, jsonObject1);
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                }
            });
        });


        binding.imgShare.setOnClickListener(v -> {
            new com.live.luplive.share.BottomSheetShare(
                    HostPKLiveActivity.this,
                    "live_room",
                    liveUser != null ? liveUser.getLiveStreamingId() : "",
                    liveUser != null ? liveUser.getRoomName() : "Live Room",
                    liveUser != null ? liveUser.getName() : (sessionManager.getUser() != null ? sessionManager.getUser().getName() : "Host"),
                    liveUser != null ? liveUser.getImage() : (sessionManager.getUser() != null ? sessionManager.getUser().getImage() : "")
            ).show();
        });
        binding.btnHostList.setOnClickListener(view -> {
            new BottomSheetLiveHosts(HostPKLiveActivity.this).openLiveHostListSheet((userDummy, itemPkInviteHostBinding) -> {
                Log.d(TAG, "BottemSheetLiveHosts : isPkView ===  " + isPkView);
                if (!isPkView) {
                    if (userDummy.isIsPkMode()) {
                        Toast.makeText(HostPKLiveActivity.this, R.string.host_is_doing_pk_battle_with_someone_else, Toast.LENGTH_SHORT).show();
                    } else {
                        Log.d(TAG, "initLister:  getUniqueId == " + localLiveUser.getUniqueId());
                        try {
                            JSONObject jsonObject = new JSONObject();
                            jsonObject.put(Const.HOST_1_ID, sessionManager.getUser().getId());
                            jsonObject.put(Const.HOST_1_IMAGE, sessionManager.getUser().getImage());
                            jsonObject.put(Const.HOST_1_AVATAR_FRAME_IMAGE, sessionManager.getUser().getAvatarFrameImage());
                            jsonObject.put(Const.HOST_1_NAME, sessionManager.getUser().getName());
                            jsonObject.put(Const.HOST_1_AGORA_ID, localLiveUser.getAgoraUID());
                            jsonObject.put(Const.HOST_1_CHANNEL, localLiveUser.getChannel());
                            jsonObject.put(Const.HOST_1_LIVE_ID, localLiveUser.getLiveStreamingId());
                            jsonObject.put(Const.HOST_1_UNIQUE_ID, sessionManager.getUser().getUniqueId());


                            jsonObject.put(Const.HOST_2_ID, userDummy.getLiveUserId());
                            jsonObject.put(Const.HOST_2_IMAGE, userDummy.getImage());
                            jsonObject.put(Const.HOST_2_AVATAR_FRAME_IMAGE, userDummy.getAvatarFrameImage());
                            jsonObject.put(Const.HOST_2_LIVE_ID, userDummy.getLiveStreamingId());
                            jsonObject.put(Const.HOST_2_UNIQUE_ID, userDummy.getUniqueId());


                            anOtherId = userDummy.getLiveUserId();

                            host1id = sessionManager.getUser().getId();
                            Log.d(TAG, "onCreate: getUniqueId == " + localLiveUser.getUniqueId());
                            jsonObject.put(Const.HOST_STR1, new Gson().toJson(liveUser));
                            MySocketManager.getInstance().getSocket().emit(Const.EVENT_PK_REQUEST, jsonObject);
                            sessionManager.saveBooleanValue(Const.PK_OWNER_HOST, true);
                            Log.d(TAG, "pkRequestListener  ========= " + jsonObject);
                            if (!isBottomSheetOpen) {
                                isBottomSheetOpen = true;
                                Log.d(TAG, "initLister: liveUser.getAvatarFrameImage() ===  " + liveUser.getAvatarFrameImage());
                                pkWaitingResponsePopup = new PkWaitingForResponseBottomSheet(HostPKLiveActivity.this).showPkBottomSheet(liveUser, userDummy, () -> {
                                    JSONObject jsonObject1 = new JSONObject();
                                    try {
                                        jsonObject1.put(Const.HOST_1_ID, sessionManager.getUser().getId());
                                        jsonObject1.put(Const.HOST_2_ID, userDummy.getLiveUserId());
                                        jsonObject1.put(Const.DIRECT_REQUEST_CUT_BY_HOST, true);
                                    } catch (JSONException e) {
                                        throw new RuntimeException(e);

                                    }
                                    Log.d(TAG, "pkrquestans: btn click pk request " + sessionManager.getBooleanValue(Const.PK_OWNER_HOST));
                                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_PK_REQUEST, jsonObject1);
                                });
                                pkWaitingResponsePopup.setOnDismissListener(dialogInterface -> {
                                    isBottomSheetOpen = false;
                                });
                            }
                        } catch (JSONException e) {
                            e.printStackTrace();
                            Log.d(TAG, "initLister: EVENT_PK_REQUEST == " + e.getMessage());
                        }
                    }
                }
            });

        });

        binding.lytHost.setOnClickListener(v -> getUser(liveUser.getLiveUserId()));

        binding.btnMic.setOnClickListener(this::onLocalAudioMuteClicked);
        binding.btnFlipCamera.setOnClickListener(this::onSwitchCameraClicked);
        binding.btnMore.setOnClickListener(this::onClickGifIcon);
        binding.btnPk.setOnClickListener(v -> binding.btnHostList.performClick());
        binding.options.setOnClickListener(v -> binding.btnJoin.performClick());
        binding.btnReaction.setOnClickListener(this::onClickEmojiIcon);

        binding.imgGame.setOnClickListener(v -> {
            new BottomSheetGameList(this, (gameItem, position) -> {
                String gameName = gameItem.getName() != null ? gameItem.getName().toLowerCase() : "";
                if (gameName.contains("teen patti") || gameName.contains("teenpatti")) {
                    new BottomSheetGameTeenPatti(this, gameItem.getLink(), new BottomSheetGameTeenPatti.OnDialogDismissListener() {
                        @Override
                        public void onDismiss() {
                            MySocketManager.getInstance().getSocket().emit(Const.USER_COIN_UPDATE, sessionManager.getUser().getId());
                        }
                    });
                } else if (gameName.contains("casino") || position == 0) {
                    new BottomSheetGameCasino(this, gameItem.getLink(), new BottomSheetGameCasino.OnDialogDismissListener() {
                        @Override
                        public void onDismiss() {
                            MySocketManager.getInstance().getSocket().emit(Const.USER_COIN_UPDATE, sessionManager.getUser().getId());
                            Log.d(TAG, "onDismiss: couns:..." + sessionManager.getUser().getDiamond());
                        }
                    });
                } else {
                    new DialogGame(this, gameItem.getLink(), new DialogGame.OnDialogDismissListener() {
                        @Override
                        public void onDismiss() {
                            MySocketManager.getInstance().getSocket().emit(Const.USER_COIN_UPDATE, sessionManager.getUser().getId());
                        }
                    });
                }
            });
        });

        viewModel.selectedSticker.observe(this, new Observer<StickerRoot.StickerItem>() {
            @Override
            public void onChanged(StickerRoot.StickerItem selectedSticker) {

                MySocketManager.getInstance().getSocket().emit(Const.EVENT_GIF, new Gson().toJson(selectedSticker));

            }
        });

        viewModel.clickedComment.observe(this, user -> {
            getUser(user.getId());
        });

        viewModel.clickedUser.observe(this, user -> {
            try {
                getUser(user.get("userId").toString());
            } catch (JSONException e) {
                e.printStackTrace();
            }
        });

        binding.btnClose.setOnClickListener(v -> showEndLivePopup(isHost));

        giftViewModel.finalGift.observe(this, giftItem -> {
            if (giftItem != null) {
                if (!PermissionManager.canSendGift(sessionManager)) {
                    Toast.makeText(HostPKLiveActivity.this, PermissionManager.giftDeniedMessage(this), Toast.LENGTH_SHORT).show();
                    return;
                }
                if (sessionManager.getUser().getDiamond() < giftItem.getCoin() * giftItem.getCount()) {
                    Toast.makeText(HostPKLiveActivity.this, getString(R.string.you_not_have_enough_diamonds_to_send_gift), Toast.LENGTH_SHORT).show();
                    return;
                }

                try {
                    if (giftViewModel.userListAdapter == null
                            || giftViewModel.userListAdapter.getCurrentList().isEmpty()) {
                        Toast.makeText(this, getString(R.string.don_t_have_user_to_sent_a_gift_wait_for_user), Toast.LENGTH_SHORT).show();
                        return;
                    }

                    List<String> selectedUsers = giftViewModel.userListAdapter.getCurrentList().stream()
                            .filter(UserSelectableClass::isSelected)
                            .map(user -> user.getSeatItem().getUserId())
                            .collect(Collectors.toList());
                    List<String> selectedUsersName = giftViewModel.userListAdapter.getCurrentList().stream()
                            .filter(UserSelectableClass::isSelected)
                            .map(user -> user.getSeatItem().getName())
                            .collect(Collectors.toList());

                    if (selectedUsers.isEmpty()) {
                        Toast.makeText(this, getString(R.string.select_at_least_one_user), Toast.LENGTH_SHORT).show();
                        return;
                    }

                    PkAudioLiveUserRoot.UsersItem hostForGift = liveUser != null ? liveUser : localLiveUser;
                    if (hostForGift == null) {
                        Toast.makeText(this, getString(R.string.don_t_have_user_to_sent_a_gift_wait_for_user), Toast.LENGTH_SHORT).show();
                        return;
                    }

                    JSONObject jsonObject = new JSONObject();
                    jsonObject.put("senderUserId", sessionManager.getUser().getId());
                    jsonObject.put("receiverUserId", new JSONArray(selectedUsers).toString());
                    jsonObject.put("receiverUserName", new JSONArray(selectedUsersName).toString());
                    jsonObject.put("hostId", hostForGift.getLiveUserId());
                    jsonObject.put("liveStreamingId", hostForGift.getLiveStreamingId());
                    jsonObject.put("userName", sessionManager.getUser().getName());
                    jsonObject.put("senderUserName", sessionManager.getUser().getName());
                    jsonObject.put("coin", giftItem.getCoin() * giftItem.getCount());
                    jsonObject.put("gift", new Gson().toJson(giftItem));
                    jsonObject.put("giftCount", giftItem.getCount());
                    jsonObject.put("timeStamp", System.currentTimeMillis());
                    jsonObject.put("liveType", "video");

                    double totalGiftCoin = giftItem.getCoin() * giftItem.getCount() * selectedUsers.size();
                    if (sessionManager.getUser().getDiamond() < totalGiftCoin) {
                        Toast.makeText(HostPKLiveActivity.this, getString(R.string.you_not_have_enough_diamonds_to_send_gift), Toast.LENGTH_SHORT).show();
                        return;
                    }

                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_NORMAL_USER_GIFT, jsonObject);
                    Log.d(TAG, "initLister: ======gift emited multi " + selectedUsers.size());
                    emojiBottomsheetFragment.dismiss();

                } catch (JSONException e) {
                    e.printStackTrace();
                }
            }
        });

        userProfileBottomSheet.setOnUserTapListener(new UserProfileBottomSheet.OnUserTapListener() {
            @Override
            public void onBlockClick(GuestProfileRoot.User userDummy) {
                blockedUsersList.put(userDummy.getUserId());
                try {
                    JSONObject jsonObject1 = new JSONObject();
                    jsonObject1.put("blocked", blockedUsersList);
                    jsonObject1.put("type", "block");
                    jsonObject1.put("liveStreamingId", liveUser.getLiveStreamingId());
                    jsonObject1.put("blockedUserId", userDummy.getUserId());
                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_UPDATE_BLOCKED_LIST, jsonObject1);
                } catch (JSONException e) {
                    e.printStackTrace();
                }
            }

            @Override
            public void onSetAdminClick(GuestProfileRoot.User user) {
                // PK Live doesn't need admin settings
                Toast.makeText(HostPKLiveActivity.this, "Admin settings not available in PK mode", Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onRemoveAdminClick(GuestProfileRoot.User user) {
                // Not used in PK mode
            }

            @Override
            public void onSeatActionClick(GuestProfileRoot.User user) {
                // Not used in PK mode
            }

            @Override
            public void onMuteClick(GuestProfileRoot.User user) {
                // Not used in PK mode
            }

            @Override
            public void onKickClick(GuestProfileRoot.User user) {
                // Not used in PK mode
            }
        });

    }

    private void showEndLivePopup(boolean isHost) {
        new PopupBuilder(this).showLiveEndPopup(new PopupBuilder.OnMultiButtonPopupLister() {

            @Override
            public void onClickContinue() {
                if (!isFinishing()) {
                    if (isHost && isPkStart) {
                        try {
                            Log.d(TAG, "onFinish: pk end emit thay che ===============");
                            JSONObject jsonObject = new JSONObject();
                            jsonObject.put(Const.HOST_1_ID, pkAnswerLiveUser.getPkConfig().getHost1Id());
                            jsonObject.put(Const.HOST_2_ID, pkAnswerLiveUser.getPkConfig().getHost2Id());
                            jsonObject.put(Const.LIVE_CUT_IN_BETWEEN, false);
                            MySocketManager.getInstance().getSocket().emit(Const.EVENT_PK_END, jsonObject);
                        } catch (JSONException e) {
                            e.printStackTrace();
                        }
                    } else {
                        endLive();
                    }
                }
            }

            @Override
            public void onClickCancel() {

            }
        });
    }


    private void getUser(String userId) {
        try {
            JSONObject jsonObject = new JSONObject();
            jsonObject.put("fromUserId", sessionManager.getUser().getId());
            jsonObject.put("toUserId", userId);
            Log.d(TAG, "getUser:request  " + jsonObject);
            MySocketManager.getInstance().getSocket().emit(Const.EVENT_GET_USER, jsonObject);
            customDialogClass.show();
        } catch (JSONException e) {
            e.printStackTrace();
            customDialogClass.dismiss();
        }
    }

    private void switchPkRoom() {
        customDialogClass.show();
        try {
            JSONObject jsonObject = new JSONObject();
            jsonObject.put("userId", localLiveUser.getPkConfig().getHost2Id());
            jsonObject.put("joinUserId", sessionManager.getUser().getId());
            jsonObject.put("liveStreamingId", localLiveUser.getPkConfig().getHost2LiveId());
            jsonObject.put("type", (liveUser.isAudio()) ? "audio" : "other");
            MySocketManager.getInstance().getSocket().emit("singleLiveUser", jsonObject);
        } catch (JSONException e) {
            e.printStackTrace();
            customDialogClass.dismiss();
        }

        MySocketManager.getInstance().getSocket().once(Const.DUMMY, args -> {
            runOnUiThread(() -> {
                if (args[0] != null) {
                    Log.d(TAG, "singleLiveUserEventFire: " + args[0]);
                    endLive();
                    overridePendingTransition(0, 0);
                    PkAudioLiveUserRoot.UsersItem socketLiveUser = new Gson().fromJson(args[0].toString(), PkAudioLiveUserRoot.UsersItem.class);
                    if (!isGone) {
                        isGone = true;
                        isPKRunning = true;
                        runOnUiThread(() -> {
                            new Handler().postDelayed(() -> {
                                startActivity(new Intent(HostPKLiveActivity.this, HostPKLiveActivity.class).setFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NO_ANIMATION).putExtra(Const.IS_HOST, false).putExtra(Const.DATA, new Gson().toJson(socketLiveUser)));
                                finish();
                            }, 1000);
                        });
                    }
                }
            });
        });
    }

    private void endLive() {
        pkLiveCutInBetweenFireEvent();
        MySocketManager.getInstance().removeSocketConnectHandler(socketConnectHandler);
        statsManager().clearAllData();
        BaseActivity.STATUS_LIVE = false;
        finish();
        overridePendingTransition(0, 0);
    }

    private void pkLiveCutInBetweenFireEvent() {
        if (timer != null) {
            timer.cancel();
        }
        timerHandler.removeCallbacks(timerRunnable);
        timerHandler.removeCallbacksAndMessages(null);
        socketHandler.removeCallbacks(socketRunnable);
        socketHandler.removeCallbacksAndMessages(null);
        Log.d(TAG, "pkLiveCutInBetweenFireEvent: isPkStart" + isPkStart);
        Log.d(TAG, "pkLiveCutInBetweenFireEvent: isPkView" + isPkView);
        liveEndFireEvent();
    }

    private void liveEndFireEvent() {

        if (isHost) {
            if (rtcEngine() != null) {
                rtcEngine().stopChannelMediaRelay();
                rtcEngine().stopAudioMixing();
            }
            JSONObject jsonObject2 = new JSONObject();
            try {
                jsonObject2.put("liveStreamingId", localLiveUser.getLiveStreamingId());
                jsonObject2.put("liveUserId", localLiveUser.getLiveUserId());
                jsonObject2.put("time", seconds);
                jsonObject2.put(Const.HOST_1_LIVE_ID, liveUser.getPkConfig().getHost1LiveId());
                jsonObject2.put(Const.HOST_2_LIVE_ID, liveUser.getPkConfig().getHost2LiveId());
                jsonObject2.put("HOST_1_ID", liveUser.getPkConfig().getHost1Id());
                jsonObject2.put("HOST_2_ID", liveUser.getPkConfig().getHost2Id());

                MySocketManager.getInstance().getSocket().emit(Const.HOST_LIVE_END, jsonObject2);
                Log.d(TAG, "liveEndFireEvent: HOSTLIVEEND ");
            } catch (JSONException e) {
                throw new RuntimeException(e);
            }

            removeRtcVideo(LOCAL_HOST_AGORA_ID, true);
            mVideoGridContainer.removeUserVideo(LOCAL_HOST_AGORA_ID, true);
            if (rtcEngine() != null) {
                rtcEngine().leaveChannel();
            }
            if (!isFinishing()) {
                startActivity(new Intent(this, LiveSummaryActivity.class).putExtra(Const.DATA, localLiveUser.getLiveStreamingId()));
            }

        } else {

            addLessView(false);

            if (isPkStart) {

            } else {
                try {
                    removeRtcVideo(LOCAL_HOST_AGORA_ID, false);
                } catch (Exception e) {
                    e.printStackTrace();
                }

//                removeRtcVideo(LOCAL_HOST_AGORA_ID, true);
                mVideoGridContainer.removeUserVideo(LOCAL_HOST_AGORA_ID, false);
                if (rtcEngine() != null) {
                    rtcEngine().leaveChannel();
                }
                try {
                    JSONObject jsonObject = new JSONObject();
                    jsonObject.put(Const.USER_ID, sessionManager.getUser().getId());
                    jsonObject.put(Const.LIVE_USER_MONGO_ID, liveUser.getId());
                    jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());

                    MySocketManager.getInstance().getSocket().emit(Const.LESS_PARTICIPANTS_OF_CALL_JOIN, jsonObject);
                    if (!isHost) {
                        if (rtcEngine() != null) {
                            rtcEngine().setClientRole(Constants.CLIENT_ROLE_AUDIENCE);
                        }
                    }

                } catch (JSONException e) {
                    e.printStackTrace();
                }
            }

            if (rtcEngine() != null) {
                rtcEngine().leaveChannel();
            }

        }
    }

    /*    private void renderRemoteUser(int uid) {
            Log.d(TAG, "renderRemoteUser: " + uid);
            SurfaceView surface = prepareRtcVideo(uid, false);
            mVideoGridContainer.addUserVideoSurface(uid, surface, false);

            LiveStramComment liveStramComment = new LiveStramComment("", sessionManager.getUser(), true, localLiveUser.getLiveStreamingId(), "", "comment", "");
            JSONObject jsonObject = new JSONObject();
            try {
                jsonObject.put("liveStreamingId", localLiveUser.getLiveStreamingId());
                jsonObject.put("comment", new Gson().toJson(liveStramComment));
                jsonObject.put("isPkRunning", isPkStart);
                jsonObject.put("liveUserId", localLiveUser.getId());
            } catch (JSONException e) {
                throw new RuntimeException(e);
            }
            MySocketManager.getInstance().getSocket().emit(Const.EVENT_COMMENT, jsonObject);

        }*/
    private void renderRemoteUser(int uid) {
        Log.d(TAG, "renderRemoteUser: " + uid);
        SurfaceView surface = prepareRtcVideo(uid, false);
        mVideoGridContainer.addUserVideoSurface(uid, surface, false);

        LiveStramComment liveStramComment = new LiveStramComment("", sessionManager.getUser(), true, localLiveUser.getLiveStreamingId(), "", "comment", "");
        MySocketManager.getInstance().getSocket().emit(Const.EVENT_COMMENT, new Gson().toJson(liveStramComment));

    }

    private void joinChannel() {

        try {
            rtcEngine().setDefaultAudioRoutetoSpeakerphone(true);
            rtcEngine().setEnableSpeakerphone(true);
            rtcEngine().setChannelProfile(Constants.CHANNEL_PROFILE_LIVE_BROADCASTING);
            rtcEngine().muteAllRemoteAudioStreams(false);
            rtcEngine().enableVideo();

            configVideo();
            Log.d(TAG, "joinChannel:tkn " + liveUser.getChannel());
            Log.d("<<<<<<agorauid>>>>>>", "joinChannel:chanel " + LOCAL_HOST_AGORA_ID);
            if (isHost) {
                rtcEngine().joinChannel(token, channel, "", myAgoraUID);
            } else {
                rtcEngine().joinChannel(token, channel, "", myAgoraUID);
            }

        } catch (Exception e) {
            //  Log.d(TAG, "joinChannel: catch" + e.getMessage());
            e.printStackTrace();
        }
    }

    private void startBroadcast() {
        Log.d("CoHostViewListAdapter", "startBroadcast: " + myAgoraUID);
        if (rtcEngine() != null) {
            rtcEngine().setClientRole(Constants.CLIENT_ROLE_BROADCASTER);
            rtcEngine().enableAudio();
            rtcEngine().setCameraAutoFocusFaceModeEnabled(true);

            // Create an instance of ChannelMediaOptions and configure it
            ChannelMediaOptions options = new ChannelMediaOptions();
// Set the user role to BROADCASTER or AUDIENCE according to the use-case
            options.clientRoleType = Constants.CLIENT_ROLE_BROADCASTER;
// In the live broadcast use-case, set the channel profile to BROADCASTING (live broadcast use-case)
            options.channelProfile = Constants.CHANNEL_PROFILE_LIVE_BROADCASTING;
// Set the latency level for optimal performance
            options.audienceLatencyLevel = Constants.AUDIENCE_LATENCY_LEVEL_ULTRA_LOW_LATENCY;
// Publish the audio captured by the microphone
            options.publishMicrophoneTrack = true;
// Publish the video captured by the camera
            options.publishCameraTrack = true;
// Automatically subscribe to all audio streams
            options.autoSubscribeAudio = true;
// Automatically subscribe to all video streams
            options.autoSubscribeVideo = true;

// Use the temporary token to join the channel
// Specify the user ID yourself and ensure it is unique within the channel
            rtcEngine().updateChannelMediaOptions(options);


            if (isHost) {
                SurfaceView surface = prepareRtcVideo(myAgoraUID, true);
                mVideoGridContainer.addUserVideoSurface(myAgoraUID, surface, true);
            }
        }
    }

    private void initView() {
        mVideoGridContainer = binding.liveVideoGridLayout;
        mVideoGridContainer.setStatsManager(statsManager());
        emojiBottomsheetFragment = new EmojiBottomSheetFragment(true);
        userProfileBottomSheet = new UserProfileBottomSheet(this);
        if (rtcEngine() != null) {
            if (isHost) {
                rtcEngine().setClientRole(Constants.CLIENT_ROLE_BROADCASTER);
            } else {
                rtcEngine().setClientRole(Constants.CLIENT_ROLE_AUDIENCE);
            }
        }
        binding.imggift2.setOnClickListener(view -> {
            if (!emojiBottomsheetFragment.isAdded()) {
                populateVideoGiftReceivers();
                emojiBottomsheetFragment.show(getSupportFragmentManager(), "emojifragfmetn");
            }
        });

        giftViewModel.giftCategoryGot.observe(this, new Observer<Boolean>() {
            @Override
            public void onChanged(Boolean aBoolean) {
                binding.imggift2.setEnabled(aBoolean);
            }
        });
        Log.d(TAG, "initView: getIntent().getBooleanExtra(Const.CAMERAFACING, false) == " + getIntent().getBooleanExtra(Const.CAMERA_FACING, false));
        if (getIntent().getBooleanExtra(Const.CAMERA_FACING, false) && rtcEngine() != null) {
            rtcEngine().switchCamera();
        }
    }

    /** Host + PK partner + any reserved seats for multi-receiver video gifts. */
    private void populateVideoGiftReceivers() {
        if (giftViewModel == null) {
            return;
        }
        giftViewModel.users.clear();
        PkAudioLiveUserRoot.UsersItem hostItem = liveUser != null ? liveUser : localLiveUser;
        if (hostItem != null) {
            giftViewModel.users.add(new UserSelectableClass(
                    new PkAudioLiveUserRoot.UsersItem.SeatItem(
                            hostItem.getImage(),
                            hostItem.getCountry(),
                            true,
                            hostItem.getName() != null ? hostItem.getName() : "Host",
                            false,
                            hostItem.getAgoraUID(),
                            0,
                            true,
                            hostItem.getId(),
                            -1,
                            false,
                            hostItem.getLiveUserId()
                    )
            ));
            if (hostItem.getSeat() != null) {
                hostItem.getSeat().stream()
                        .filter(seat -> seat != null
                                && seat.isReserved()
                                && seat.getUserId() != null
                                && !seat.getUserId().equalsIgnoreCase(hostItem.getLiveUserId()))
                        .map(UserSelectableClass::new)
                        .forEach(giftViewModel.users::add);
            }
        }

        PkAudioLiveUserRoot.UsersItem pkPartner = pkAnswerLiveUser;
        if (pkPartner == null && hostDetailsForAudienceModel != null
                && hostItem != null
                && hostDetailsForAudienceModel.getLiveUserId() != null
                && !hostDetailsForAudienceModel.getLiveUserId().equalsIgnoreCase(hostItem.getLiveUserId())) {
            pkPartner = hostDetailsForAudienceModel;
        }
        final PkAudioLiveUserRoot.UsersItem finalPkPartner = pkPartner;
        if (finalPkPartner != null
                && finalPkPartner.getLiveUserId() != null
                && (hostItem == null || !finalPkPartner.getLiveUserId().equalsIgnoreCase(hostItem.getLiveUserId()))) {
            boolean already = giftViewModel.users.stream().anyMatch(u ->
                    u.getSeatItem() != null
                            && finalPkPartner.getLiveUserId().equalsIgnoreCase(u.getSeatItem().getUserId()));
            if (!already) {
                giftViewModel.users.add(new UserSelectableClass(
                        new PkAudioLiveUserRoot.UsersItem.SeatItem(
                                finalPkPartner.getImage(),
                                finalPkPartner.getCountry(),
                                true,
                                finalPkPartner.getName() != null ? finalPkPartner.getName() : "Host 2",
                                false,
                                finalPkPartner.getAgoraUID(),
                                1,
                                true,
                                finalPkPartner.getId(),
                                -1,
                                false,
                                finalPkPartner.getLiveUserId()
                        )
                ));
            }
        }
    }

    private void setUpView(boolean isPKMode, PkAudioLiveUserRoot.UsersItem liveUser) {
        if (liveUser == null) {
            return;
        }

        binding.pkHostLayout.setHost(isHost);
        binding.pkHostLayout.playAnim();

        if (host1id != null && !isPkStart) {
            if (host1id.equalsIgnoreCase(sessionManager.getUser().getId())) {
                binding.pkHostLayout.setPKbuttonVisible();
            }
        }

        if (isPKMode) {
            binding.pkHostLayout.setVisibility(VISIBLE);
            binding.liveVideoGridLayout.setVisibility(GONE);
            binding.btnHostList.setVisibility(GONE);
            binding.rCoinLyt.setVisibility(GONE);
        } else {
            binding.btnHostList.setVisibility(VISIBLE);
            binding.singleLiveLay.setBackground(null);
            binding.pkHostLayout.setVisibility(GONE);
            binding.liveVideoGridLayout.setVisibility(VISIBLE);
            binding.rCoinLyt.setVisibility(VISIBLE);
            binding.tvRcoins.setText(String.valueOf(liveUser.getRCoin()));
        }

        if (isHost) {
            binding.lytHost.setVisibility(GONE);
            binding.lytFilterFunctions.setVisibility(VISIBLE);

            binding.btnReport.setVisibility(GONE);

        } else {
            binding.lytHost.setVisibility(VISIBLE);
            binding.lytFilterFunctions.setVisibility(GONE);

            binding.btnReport.setVisibility(VISIBLE);
        }
    }

    private void startMediaRelay2(PkAudioLiveUserRoot.UsersItem.PkConfig pkCongig) {
        try {
            Log.d(TAG, "startMediaRelay2: pkCongig.toString() 1056 ======= " + pkCongig.toString());
            ChannelMediaRelayConfiguration relayConfig = new ChannelMediaRelayConfiguration();
            relayConfig.setSrcChannelInfo(new ChannelMediaInfo(pkCongig.getHost1Channel(), pkCongig.getHost1Token(), 0));
            relayConfig.setDestChannelInfo(pkCongig.getHost2Channel(), new ChannelMediaInfo(pkCongig.getHost2Channel(), pkCongig.getHost2Token(), pkCongig.getHost2AgoraUID()));
            rtcEngine().stopChannelMediaRelay();
//            rtcEngine().renewToken(pkCongig.getHost1Token());
            rtcEngine().startOrUpdateChannelMediaRelay(relayConfig);
//            rtcEngine().startChannelMediaRelay(relayConfig);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void setUpPkAudienceBehaviour(PkAudioLiveUserRoot.UsersItem.PkConfig pkConfig) {
        if (rtcEngine() != null) {
            Log.d(TAG, "setUpPkAudienceBehaviour:  pkConfig.toString() 1006 ==== " + pkConfig.toString());
            rtcEngine().setClientRole(Constants.CLIENT_ROLE_AUDIENCE);
            String host1image = pkConfig.getHost1Details().getImage();
            String host2image = pkConfig.getHost2Details().getImage();
            binding.pkHostLayout.setLeftUserImage(host1image);
            binding.pkHostLayout.setRightUserImage(host2image);
            SurfaceView surface = prepareRtcVideo(pkConfig.getHost1AgoraUID(), false);
            binding.pkHostLayout.getLeftVideoLayout().removeAllViews();
            binding.pkHostLayout.getLeftVideoLayout().addView(surface);
            SurfaceView remoteSurfaceView = prepareRtcVideo(pkConfig.getHost2AgoraUID(), false);
            binding.pkHostLayout.getRightVideoLayout().removeAllViews();
            binding.pkHostLayout.getRightVideoLayout().addView(remoteSurfaceView);
            remoteSurfaceView.setZOrderMediaOverlay(true);
        }
    }

    private void setUpNormalLiveBehaviour(PkAudioLiveUserRoot.UsersItem.PkConfig pkConfig) {
        if (rtcEngine() != null) {
            rtcEngine().stopChannelMediaRelay();
            rtcEngine().stopAudioMixing();
            if (isHost) {
                rtcEngine().setClientRole(Constants.CLIENT_ROLE_BROADCASTER);
                SurfaceView surface = prepareRtcVideo(pkConfig.getHost1AgoraUID(), true);
                mVideoGridContainer.addView(surface);
            } else {
                SurfaceView surfaceView = prepareRtcVideo(LOCAL_HOST_AGORA_ID, false);
                rtcEngine().setupRemoteVideo(new VideoCanvas(surfaceView, VideoCanvas.RENDER_MODE_HIDDEN, LOCAL_HOST_AGORA_ID));
                mVideoGridContainer.removeAllViews();
                mVideoGridContainer.addView(surfaceView);
            }
            Log.d(TAG, "setUpPkAudienceBehaviour: setUpNormalLiveBehaviour == viewModel.isMuted " + viewModel.isMuted);
            if (rtcEngine() != null) {
                rtcEngine().muteLocalAudioStream(viewModel.isMuted);
            }
        }
    }

    private void setUpTimer(int line) {
        Log.d(TAG, "setUpTimer: line ================ " + line);
        if (timer != null) {
            timer.cancel();
            timer = null;
        }

        if (hostDetailsForAudienceModel != null) {
            Log.d(TAG, "setUpTimer: timer ============= " + hostDetailsForAudienceModel.getDuration());
        }
        Log.d(TAG, "setUpTimer: liveUser.getDuration() ========================== " + liveUser.getDuration());

        if (pkAnswerLiveUser != null) {
            timer = new CountDownTimer(pkAnswerLiveUser.getDuration() * 1000L, 1000) {
                public void onTick(long millisUntilFinished) {
                    long counter = millisUntilFinished / 1000;
                    binding.pkHostLayout.setTime(convertSecondsToHMmSs(counter));
                }

                public void onFinish() {
                    if (isHost) {
                        try {
                            Log.d(TAG, "onFinish:  ===============");
                            JSONObject jsonObject = new JSONObject();
                            jsonObject.put(Const.HOST_1_ID, pkAnswerLiveUser.getPkConfig().getHost1Id());
                            jsonObject.put(Const.HOST_2_ID, pkAnswerLiveUser.getPkConfig().getHost2Id());
                            jsonObject.put(Const.LIVE_CUT_IN_BETWEEN, false);
                            MySocketManager.getInstance().getSocket().emit(Const.EVENT_PK_END, jsonObject);

                        } catch (JSONException e) {
                            e.printStackTrace();
                        }
                    }
                }

            };
            timer.start();
        } else {
            timer = new CountDownTimer(hostDetailsForAudienceModel.getDuration() * 1000L, 1000) {
                public void onTick(long millisUntilFinished) {
                    long counter = millisUntilFinished / 1000;
                    binding.pkHostLayout.setTime(convertSecondsToHMmSs(counter));
                }

                public void onFinish() {
                    if (isHost) {
                        try {
                            Log.d(TAG, "onFinish: ===============");
                            JSONObject jsonObject = new JSONObject();
                            jsonObject.put(Const.HOST_1_ID, pkAnswerLiveUser.getPkConfig().getHost1Id());
                            jsonObject.put(Const.HOST_2_ID, pkAnswerLiveUser.getPkConfig().getHost2Id());
                            jsonObject.put(Const.LIVE_CUT_IN_BETWEEN, false);
                            MySocketManager.getInstance().getSocket().emit(Const.EVENT_PK_END, jsonObject);

                        } catch (JSONException e) {
                            e.printStackTrace();
                        }
                    }
                }
            };
            timer.start();
        }
    }

    private void addLessView(boolean isAdd) {
        JSONObject jsonObject = new JSONObject();
        try {
            jsonObject.put("liveStreamingId", localLiveUser.getLiveStreamingId());
            jsonObject.put("liveUserMongoId", localLiveUser.getId());
            jsonObject.put("userId", sessionManager.getUser().getId());
            jsonObject.put("isVIP", sessionManager.getUser().isIsVIP());
            jsonObject.put("isCoinSeller", sessionManager.getUser().isCoinSeller());
            jsonObject.put("isAgency", sessionManager.getUser().isAgency());
            if (sessionManager.getUser().getLevel() != null) {
                JSONObject lvl = new JSONObject();
                lvl.put("name", sessionManager.getUser().getLevel().getName());
                lvl.put("image", sessionManager.getUser().getLevel().getImage());
                jsonObject.put("level", lvl);
            }
            jsonObject.put("image", sessionManager.getUser().getImage());
            jsonObject.put("userName", sessionManager.getUser().getName());
            jsonObject.put("avatarFrame", sessionManager.getUser().getAvatarFrameImage());
            jsonObject.put("entrySvga", sessionManager.getUser().getSvgaImage());
            StealthHelper.applyToJoinPayload(jsonObject, sessionManager.getUser(), isHost);
            Log.d(TAG, "addLessView: " + jsonObject);
            if (isAdd) {
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_ADD_VIEW, jsonObject);
            } else {
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_VIEW, jsonObject);
            }
        } catch (JSONException e) {
            e.printStackTrace();
        }

    }

    private void liveRoomConnect() {
        JSONObject jsonObject = new JSONObject();
        try {
            jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
            jsonObject.put("liveUserId", sessionManager.getUser().getId());
        } catch (JSONException e) {
            throw new RuntimeException(e);
        }
        Log.d(TAG, "liveRoomConnect: " + jsonObject);
        MySocketManager.getInstance().getSocket().emit("liveRoomConnect", jsonObject);
    }

    public void onClickGifIcon(View view) {
        if (bottomSheetBeautyOptions != null) {
            bottomSheetBeautyOptions.show();
        }
    }

    public void onclickGiftIcon(View view) {
        if (emojiBottomsheetFragment != null && !emojiBottomsheetFragment.isAdded()) {
            populateVideoGiftReceivers();
            emojiBottomsheetFragment.show(getSupportFragmentManager(), "emojifragfmetn");
        }
    }

    public void onClickEmojiIcon(View view) {
        if (emojiBottomsheetFragment != null && !emojiBottomsheetFragment.isAdded()) {
            populateVideoGiftReceivers();
            emojiBottomsheetFragment.show(getSupportFragmentManager(), "emojifragfmetn");
        }
    }

    public void onSwitchCameraClicked(View view) {
        if (rtcEngine() != null) {
            rtcEngine().switchCamera();
        }
    }

    public void onLocalAudioMuteClicked(View view) {
        viewModel.isMuted = !viewModel.isMuted;
        if (rtcEngine() != null) {
            rtcEngine().muteLocalAudioStream(viewModel.isMuted);
        }
        if (viewModel.isMuted) {
            if (binding.btnMute != null) {
                binding.btnMute.setImageDrawable(ContextCompat.getDrawable(this, R.drawable.mute));
            }
            if (binding.btnMic != null) {
                binding.btnMic.setImageResource(R.drawable.ic_mute);
            }
        } else {
            if (binding.btnMute != null) {
                binding.btnMute.setImageDrawable(ContextCompat.getDrawable(this, R.drawable.unmute));
            }
            if (binding.btnMic != null) {
                binding.btnMic.setImageResource(R.drawable.ic_unmute);
            }
        }
    }

    public void onClickSendComment(View view) {
        String comment = binding.etComment.getText().toString();
        if (!comment.isEmpty()) {
            binding.etComment.setText("");
            PKLiveStreamComment liveStramComment = new PKLiveStreamComment(comment, sessionManager.getUser(), false, localLiveUser.getLiveStreamingId(), liveUser.getLiveUserId(), isPkStart);
            try {
                JSONObject jsonObject = new JSONObject();
                jsonObject.put("liveStreamingId", localLiveUser.getLiveStreamingId());
                jsonObject.put("comment", new Gson().toJson(liveStramComment));
                jsonObject.put("isPkRunning", isPkStart);
                jsonObject.put("liveUserId", localLiveUser.getId());
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_COMMENT, jsonObject);
                Log.d("<<<<<live stream id>>>>>> comment   ", "onCreate: " + liveUser.getLiveStreamingId());
            } catch (JSONException e) {
                e.printStackTrace();
            }
        }
    }

    @Override
    public void onFirstRemoteVideoDecoded(int uid, int width, int height, int elapsed) {
        Log.d(TAG, "onFirstRemoteVideoDecoded: " + uid);
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                binding.hostProfileBig.setVisibility(GONE);
                binding.mining.setVisibility(GONE);
                isVideoDecoded = true;
            }
        });
    }

    @Override
    public void onLeaveChannel(IRtcEngineEventHandler.RtcStats stats) {

    }

    @Override
    public void onJoinChannelSuccess(String channel, int uid, int elapsed) {
        Log.d(TAG, "onJoinChannelSuccess: " + uid);
        if (!isHost) {
            runOnUiThread(() -> new Handler().postDelayed(() -> {
                if (isVideoDecoded) {
                    Log.d(TAG, "onJoinChannelSuccess: isVideoDecoded true  -========= ");
                } else {
                    Toast.makeText(HostPKLiveActivity.this, "Live has Ended.", Toast.LENGTH_SHORT).show();
                    endLive();
                }
                Log.d(TAG, "onJoinChannelSuccess: isVideoDecoded === " + isVideoDecoded);
            }, 4000));
        }
    }

    @Override
    public void onUserOffline(int uid, int reason) {

    }

    @Override
    public void onUserJoined(int uid, int elapsed) {

    }

    @Override
    public void onLastmileQuality(int quality) {

    }

    @Override
    public void onErr(int err) {

    }

    @Override
    public void onConnectionLost() {

    }

    @Override
    public void onVideoStopped() {

    }

    @Override
    public void onLastmileProbeResult(IRtcEngineEventHandler.LastmileProbeResult result) {

    }

    @Override
    public void onLocalVideoStats(IRtcEngineEventHandler.LocalVideoStats stats) {
        if (!statsManager().isEnabled()) return;

        LocalStatsData data = (LocalStatsData) statsManager().getStatsData(LOCAL_HOST_AGORA_ID);
        if (data == null) return;

        VideoEncoderConfiguration.VideoDimensions mVideoDimension = VideoEncoderConfiguration.VD_960x720;
        data.setWidth(mVideoDimension.width);
        data.setHeight(mVideoDimension.height);
        data.setFramerate(stats.sentFrameRate);
    }

    @Override
    public void onRtcStats(IRtcEngineEventHandler.RtcStats stats) {
        if (!statsManager().isEnabled()) return;

        LocalStatsData data = (LocalStatsData) statsManager().getStatsData(LOCAL_HOST_AGORA_ID);
        if (data == null) return;

        data.setLastMileDelay(stats.lastmileDelay);
        data.setVideoSendBitrate(stats.txVideoKBitRate);
        data.setVideoRecvBitrate(stats.rxVideoKBitRate);
        data.setAudioSendBitrate(stats.txAudioKBitRate);
        data.setAudioRecvBitrate(stats.rxAudioKBitRate);
        data.setCpuApp(stats.cpuAppUsage);
        data.setCpuTotal(stats.cpuAppUsage);
        data.setSendLoss(stats.txPacketLossRate);
        data.setRecvLoss(stats.rxPacketLossRate);
    }

    @Override
    public void onNetworkQuality(int uid, int txQuality, int rxQuality) {
        if (!statsManager().isEnabled()) return;

        StatsData data = statsManager().getStatsData(uid);
        if (data == null) return;

        data.setSendQuality(statsManager().qualityToString(txQuality));
        data.setRecvQuality(statsManager().qualityToString(rxQuality));
    }

    @Override
    public void onRemoteVideoStats(IRtcEngineEventHandler.RemoteVideoStats stats) {
        if (!statsManager().isEnabled()) return;

        RemoteStatsData data = (RemoteStatsData) statsManager().getStatsData(stats.uid);
        if (data == null) return;

        data.setWidth(stats.width);
        data.setHeight(stats.height);
        data.setFramerate(stats.rendererOutputFrameRate);
        data.setVideoDelay(stats.delay);
    }

    @Override
    public void onRemoteAudioStats(IRtcEngineEventHandler.RemoteAudioStats stats) {
        if (!statsManager().isEnabled()) return;

        RemoteStatsData data = (RemoteStatsData) statsManager().getStatsData(stats.uid);
        if (data == null) return;

        data.setAudioNetDelay(stats.networkTransportDelay);
        data.setAudioNetJitter(stats.jitterBufferDelay);
        data.setAudioLoss(stats.audioLossRate);
        data.setAudioQuality(statsManager().qualityToString(stats.quality));
    }

    @Override
    public void onChannelMediaRelayStateChanged(int state, int code) {

    }

    @Override
    public void onChannelMediaRelayEvent(int code) {

    }

    @Override
    public void onFirstLocalAudioFramePublished(int elapsed) {

    }

    @Override
    public void onFirstRemoteAudioFrame(int uid, int elapsed) {

    }

    @Override
    public void onUserMuteAudio(int uid, boolean muted) {

    }

    @Override
    public void onAudioVolumeIndication(IRtcEngineEventHandler.AudioVolumeInfo[] speakers, int totalVolume) {
        runOnUiThread(() -> {
            if (totalVolume <= 0) return;
            for (IRtcEngineEventHandler.AudioVolumeInfo info : speakers) {
                if (isHost && info.uid == 0) {
                    info.uid = myAgoraUID;
//                    info.channelId = liveUser.getChannel();
                }
            }
            coHostViewListAdapter.onAudioVolumeIndication(speakers);
            for (IRtcEngineEventHandler.AudioVolumeInfo speaker : speakers) {
//                Log.d("onAudioVolumeIndicationd", "onAudioVolumeIndication: uid " + speaker.uid);
//                Log.d("onAudioVolumeIndication", "onAudioVolumeIndication: channelid" + speaker.channelId);
//                Log.d("onAudioVolumeIndication", "onAudioVolumeIndication: volumne" + speaker.volume);
//                Log.d("onAudioVolumeIndication", "onAudioVolumeIndication: vad" + speaker.vad);
            }
        });
    }

    @Override
    public void onActiveSpeaker(int uid) {

    }

    @Override
    public void onAudioMixingStateChanged(int state, int reason) {

    }

    @Override
    public void onTokenPrivilegeWillExpire(String token) {

    }

    @Override
    public void onRequestToken() {

    }

    @Override
    public void onAudioRouteChanged(int routing) {

    }

    @Override
    public void finish() {
        super.finish();
        statsManager().clearAllData();
    }

    @Override
    protected void onResume() {
        super.onResume();
        Log.d(TAG, "onResume: ");
        if (sessionManager.getUser().isHost()) {
            hostAPICall.startApiCallLoop();
        }
    }

    @Override
    protected void onStop() {
        super.onStop();
        Log.d(TAG, "onStop: ");
    }

    public void onClickReport(View view) {
        if (!isHost) {
            new BottomSheetReport(this, liveUser.getLiveUserId(), () -> {
                LayoutInflater inflater = getLayoutInflater();
                View layout = inflater.inflate(R.layout.toast_layout, findViewById(R.id.layout_custom_toast));

                Toast toast = new Toast(getApplicationContext());
                toast.setGravity(Gravity.CENTER_VERTICAL, 0, 0);
                toast.setDuration(Toast.LENGTH_LONG);
                toast.setView(layout);
                toast.show();
            });
        }
    }


    @Override
    public void onBackPressed() {
        showEndLivePopup(isHost);
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        Log.d(TAG, "onDestroy: isFinishing " + isFinishing());
        if (!isFinishing()) {
            pkLiveCutInBetweenFireEvent();
            MySocketManager.getInstance().removeLiveHandler(liveHandler);
            MySocketManager.getInstance().removeCallJoinHandler(callJoinHandler);
        }
        hostAPICall.stopApiCallLoop();
        statsManager().clearAllData();
        timerHandler.removeCallbacks(timerRunnable);
        timerHandler.removeCallbacksAndMessages(null);
        handler.removeCallbacks(runnable);
        handler.removeCallbacksAndMessages(null);
        socketHandler.removeCallbacks(socketRunnable);
        socketHandler.removeCallbacksAndMessages(null);
        BaseActivity.STATUS_LIVE = false;

        Log.d(TAG, "onDestroy: is pk mode" + isPkView);
    }
}
