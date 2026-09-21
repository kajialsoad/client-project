package com.live.luplive.live.activity;

import  static android.provider.MediaStore.MediaColumns.DATA;
import static android.view.View.GONE;
import static android.view.View.VISIBLE;

import android.Manifest;
import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.AnimatorSet;
import android.animation.ObjectAnimator;
import android.animation.PropertyValuesHolder;
import android.app.AlertDialog;
import android.annotation.SuppressLint;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.drawable.Drawable;
import android.graphics.Path;
import android.graphics.PointF;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.content.SharedPreferences;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.MediaStore;
import android.text.TextUtils;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewParent;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.Toast;
import android.view.Gravity;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.widget.LinearLayout;
import android.widget.PopupWindow;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.PickVisualMediaRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.annotation.RequiresPermission;
import androidx.core.content.ContextCompat;
import androidx.core.app.ActivityCompat;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.LinearLayoutManager;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.DataSource;
import com.bumptech.glide.load.engine.GlideException;
import com.bumptech.glide.load.resource.bitmap.CenterCrop;
import com.bumptech.glide.load.resource.bitmap.RoundedCorners;
import com.bumptech.glide.load.resource.gif.GifDrawable;
import com.bumptech.glide.request.RequestListener;
import com.bumptech.glide.request.RequestOptions;
import com.bumptech.glide.request.target.CustomTarget;
import com.bumptech.glide.request.target.Target;
import com.bumptech.glide.request.transition.Transition;
import com.live.luplive.AudioRouteManager;
import com.live.luplive.BuildConfig;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.SessionManager;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.agora.AgoraBaseActivity;
import com.live.luplive.agora.RtcStatsView;
import com.live.luplive.agora.stats.RemoteStatsData;
import com.live.luplive.agora.stats.StatsData;
import com.live.luplive.agora.token.RtcTokenBuilderSample;
import com.live.luplive.bottomsheets.BottomSheetOptions;
import com.live.luplive.bottomsheets.BottomSheetMore;
import com.live.luplive.profile.activity.StoreActivity;
import com.live.luplive.live.adapter.MusicAdapter;
import com.live.luplive.live.adapter.AddedMusicAdapter;
import com.live.luplive.live.model.MusicModel;
import android.provider.MediaStore;
import android.database.Cursor;
import java.util.concurrent.TimeUnit;
import androidx.appcompat.widget.SearchView;
import android.app.Dialog;
import android.graphics.drawable.ColorDrawable;
import android.graphics.Color;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import android.widget.TextView;
import com.live.luplive.databinding.ActivityHostLiveAudioBinding;
import com.live.luplive.databinding.BottomSheetAudioroomSettingsBinding;
import com.live.luplive.databinding.BottomSheetOnlineProfileBinding;
import com.live.luplive.live.adapter.GiftReceiveAdapter;
import com.live.luplive.live.adapter.SeatAdapter;
import com.live.luplive.live.bottomsheet.BottomSheetAudioRoomChangePasscode;
import com.live.luplive.live.bottomsheet.BottomSheetAudioRoomName;
import com.live.luplive.live.bottomsheet.BottomSheetAudioRoomSetting;
import com.live.luplive.live.bottomsheet.BottomSheetAudioRoomWelcomeMsg;
import com.live.luplive.live.bottomsheet.BottomSheetAudioRoomWheatMode;
import com.live.luplive.live.bottomsheet.BottomSheetBannedList;
import com.live.luplive.live.bottomsheet.BottomSheetGameCasino;
import com.live.luplive.live.bottomsheet.BottomSheetRoomInfo;
import com.live.luplive.live.bottomsheet.BottomSheetGameList;
import com.live.luplive.live.bottomsheet.BottomSheetGameTeenPatti;
import com.live.luplive.live.bottomsheet.BottomSheetHostMic;
import com.live.luplive.live.bottomsheet.BottomSheetReactions;
import com.live.luplive.live.bottomsheet.BottomSheetViewersUserProfile;
import com.live.luplive.live.bottomsheet.BottomSheetViewersUsers;
import com.live.luplive.live.bottomsheet.DialogGame;
import com.live.luplive.live.bottomsheet.UserProfileBottomSheet;
import com.live.luplive.live.fragment.EmojiBottomSheetFragment;
import com.live.luplive.live.model.GiftCategoryRoot;
import com.live.luplive.live.model.GiftRoot;
import com.live.luplive.modelclass.BroadcastBannerRoot;
import com.live.luplive.live.model.LiveStramComment;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.live.model.ReactionsViewModel;
import com.live.luplive.live.utils.FloatingButtonService;
import com.live.luplive.utils.BroadcastBannerSwipeHelper;
import com.live.luplive.utils.KeyboardUtil;
import com.live.luplive.utils.LuckyBagUiHelper;
import com.live.luplive.live.utils.HostAPICall;
import com.live.luplive.live.utils.AudioRoomCoupleController;
import com.live.luplive.live.utils.UserSelectableClass;
import com.live.luplive.live.viewModel.EmojiSheetViewModel;
import com.live.luplive.live.viewModel.HostLiveViewModel;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.modelclass.RestResponse;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.socket.AudioRoomHandler;
import com.live.luplive.socket.MySocketManager;
import com.live.luplive.socket.SocketConnectHandler;
import com.live.luplive.utils.RoundProgressBar;
import com.live.luplive.utils.SvgaCacheManager;
import com.live.luplive.viewModel.ViewModelFactory;
import com.google.gson.Gson;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.opensource.svgaplayer.SVGADrawable;
import com.opensource.svgaplayer.SVGADynamicEntity;
import com.opensource.svgaplayer.SVGAImageView;
import com.opensource.svgaplayer.SVGAParser;
import com.opensource.svgaplayer.SVGAVideoEntity;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.net.MalformedURLException;
import java.net.URL;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Calendar;
import java.util.Collections;
import java.util.HashSet;
import java.util.HashMap;
import java.util.LinkedList;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Queue;
import java.util.Set;
import java.util.stream.Collectors;

import io.agora.rtc2.Constants;
import io.agora.rtc2.IRtcEngineEventHandler;
import io.branch.indexing.BranchUniversalObject;
import io.branch.referral.util.ContentMetadata;
import io.branch.referral.util.LinkProperties;
import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;
import com.live.luplive.live.bottomsheet.AudioMixerBottomSheet;

public class HostLiveAudioActivity extends AgoraBaseActivity {

    public static final String TAG = "HostLiveAudioActivity";
    private static final int REQUEST_CODE_RECORD_AUDIO = 102;
    private static final int REQUEST_CODE_PICK_IMAGE = 103;
    private ActivityResultLauncher<Intent> commentImagePickerLauncher;
    ActivityHostLiveAudioBinding binding;
    SessionManager sessionManager;
    JSONArray jsonArray;
    private JSONArray hostTags = null;
    private JSONArray hostBadges = null;
    JSONArray finalArray;
    SeatAdapter seatAdapter;
    private AudioRoomCoupleController audioRoomCoupleController;
    private AudioRouteManager audioRouteManager;
    private final Handler audioRouteHandler = new Handler(Looper.getMainLooper());
    private Runnable pendingAudioRouteApply;
    private static final long AUDIO_ROUTE_DEBOUNCE_MS = 500L;
    GridLayoutManager gridLayoutManager;
    JSONArray blockedUsersList = new JSONArray();
    UserProfileBottomSheet userProfileBottomSheet;
    long animationDurationMillis;
    EmojiBottomSheetFragment emojiBottomsheetFragment;
    List<PkAudioLiveUserRoot.UsersItem.SeatItem> bookedSeatItemList = new ArrayList<>();
    List<GiftRoot.GiftItem> giftList = new ArrayList<>();
    GiftReceiveAdapter giftReceiveAdapter;

    private final ReactionRunner hostReaction = new ReactionRunner();
    private final ReactionRunner seatReaction = new ReactionRunner();

    int uuid;
    int selfPosition = 0;
    private int userListPosition = 0;
    private int viewerCount = 0; // Number of viewers currently in the room
    private int hostSeatPosition = -1; // Track which seat host is sitting on (-1 means main seat)
    private boolean isRemoteAudioMuted = false;
    private HostLiveViewModel viewModel;
    private EmojiSheetViewModel giftViewModel;
    private PkAudioLiveUserRoot.UsersItem liveUser;

    public String getActiveLiveStreamingId() {
        return liveUser != null && !TextUtils.isEmpty(liveUser.getLiveStreamingId())
                ? liveUser.getLiveStreamingId()
                : "";
    }

    /**
     * Keeps the host's own live running in the background (floating window) so they
     * can open another room from a Lucky Bag broadcast banner.
     */
    public void minimizeHostRoomForNavigation() {
        if (liveUser == null || sessionManager == null) {
            return;
        }
        sessionManager.saveBooleanValue("isHostKeep", true);
        sessionManager.saveLiveUserForBackground(liveUser);
        sessionManager.setIsAudioRoomBackground(true);
        sessionManager.setIsAudioRoomExit(false);
        BaseActivity.STATUS_LIVE = true;
        if (checkOverlayDisplayPermission()) {
            startService(new Intent(this, FloatingButtonService.class)
                    .putExtra("image", sessionManager.getUser().getImage()));
        }
    }

    public void exitHostRoomForNavigation() {
        if (liveUser == null || sessionManager == null) {
            return;
        }
        try {
            JSONObject jsonObject = new JSONObject();
            jsonObject.put("liveUserId", liveUser.getId());
            jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
            MySocketManager.getInstance().getSocket().emit("audioLiveHostRemove", jsonObject);
            Log.d(TAG, "exitHostRoomForNavigation: emitted audioLiveHostRemove");
        } catch (JSONException e) {
            Log.e(TAG, "exitHostRoomForNavigation: payload error", e);
        }

        try {
            if (rtcEngine() != null) {
                rtcEngine().leaveChannel();
            }
        } catch (Exception e) {
            Log.e(TAG, "exitHostRoomForNavigation: leaveChannel failed", e);
        }

        sessionManager.saveBooleanValue("isHostKeep", false);
        sessionManager.saveLiveUserForBackground(liveUser);
        sessionManager.setIsAudioRoomBackground(false);
        sessionManager.setIsAudioRoomExit(true);
        BaseActivity.STATUS_LIVE = false;
    }

    int coin;
    HostAPICall hostAPICall;
    JSONArray blockUserList = new JSONArray();

    private RtcStatsView rtcStatsView;
    private BottomSheetReactions bottomSheetReactions;
    private String picturePath;

    private Queue<JSONObject> giftQueue = new LinkedList<>();
    private boolean isGiftDisplaying = false;
    private String lastGiftEventSignature = "";
    private static final long COMBO_WINDOW_MS = 10_000L;
    private static final float GIFT_SIZE_FACTOR = 1.60f;
    private static final float ZOOM_START = 0.70f;
    private static final float ZOOM_PEAK = 1.35f;
    private static final float ZOOM_SETTLE = 0.95f;
    private final Handler comboHandler = new Handler(Looper.getMainLooper());
    private long comboExpiryUptime = 0L;
    private long roomOpenStartMs = 0L;
    private int comboToken = 0;
    private ObjectAnimator comboProgressAnimator;
    
    com.live.luplive.live.model.AdminPermissionManager adminPermissionManager;
    private String pendingAdminRollbackUserId;
    private boolean pendingAdminRollbackWasAdmin;
    private java.util.Set<String> pendingAdminRollbackPermissions;

    // Lucky Bag variables
    private String activeLuckyBagId;
    private String activeLuckyBagCreatorId;
    private String activeLuckyBagCreatorName;
    private String activeLuckyBagCreatorAvatar;
    private String activeLuckyBagMessage;
    private int activeLuckyBagClaimedCount = 0;
    private int activeLuckyBagRecipientsCount = 0;
    private int activeLuckyBagDuration = 30;
    private CountDownTimer luckyBagCountdownTimer;
    private static final String LUCKY_BAG_FLOAT_TAG = "LuckyBagFloat";
    private CountDownTimer bannerCountdownTimer;
    private boolean luckyBagAutoOpenedAtEnd;
    private int activeLuckyBagGraceSeconds = LuckyBagUiHelper.LUCKY_BAG_CLAIM_GRACE_SECONDS;
    private com.live.luplive.live.bottomsheet.DialogLuckyBagOpen activeLuckyBagOpenDialog;
    private String lastLuckyBagResultShownId;
    private String lastLuckyBagWalletCreditedId;

    // Music player variables
    private List<MusicModel> addedMusicList = new ArrayList<>();
    private String currentPlayingMusicId = "";
    private String currentPlayingMusicName = "";
    private boolean isMusicPaused = false;
    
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
    private PkAudioLiveUserRoot.UsersItem.SeatItem viewerListItem = null;
    private String pendingProfileUserId = null;

    private final ActivityResultLauncher<PickVisualMediaRequest> pickMedia =
            registerForActivityResult(new ActivityResultContracts.PickVisualMedia(), uri -> {
                if (uri != null) {
                    handleImageSelection(uri);
                } else {
                    Toast.makeText(this, getString(R.string.no_image_selected), Toast.LENGTH_SHORT).show();
                }
            });

    private void handleImageSelection(Uri uri) {
        Glide.with(this).load(uri).into(binding.imgProfile);

        try {
            File file = new File(RayziUtils.getPathFromUri(this, uri));
            if (!file.exists()) return;

            RequestBody requestFile = RequestBody.create(MediaType.parse(getContentResolver().getType(uri)), file);
            MultipartBody.Part body = MultipartBody.Part.createFormData("roomImage", file.getName(), requestFile);

            RequestBody liveUserIdBody = RequestBody.create(MediaType.parse("text/plain"), liveUser.getLiveUserId());

            HashMap<String, RequestBody> map = new HashMap<>();
            map.put("liveUserId", liveUserIdBody);

            Call<RestResponse> call = RetrofitBuilder.create().updateRoomImage(map, body);
            call.enqueue(new Callback<>() {
                @Override
                public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                    if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                        Toast.makeText(HostLiveAudioActivity.this, getString(R.string.room_image_updated), Toast.LENGTH_SHORT).show();
                        Log.d(TAG, "Room image updated successfully.");
                    } else {
                        Log.w(TAG, "Failed to update room image: " + (response.body() != null ? response.body().getMessage() : "No message"));
                        Toast.makeText(HostLiveAudioActivity.this, getString(R.string.update_failed), Toast.LENGTH_SHORT).show();
                    }
                }

                @Override
                public void onFailure(Call<RestResponse> call, Throwable t) {
                    Log.e(TAG, "Error updating room image", t);
                    Toast.makeText(HostLiveAudioActivity.this, getString(R.string.upload_failed), Toast.LENGTH_SHORT).show();
                }
            });

        } catch (Exception e) {
            Log.d(TAG, "handleImageSelection: " + e.getMessage());
        }
    }

    AudioRoomHandler audioRoomHandler = new AudioRoomHandler() {
        @Override
        public void onTotalRoomCoins(Object[] args) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    Log.d(TAG, "onTotalRoomCoins: =================>>>>> " + args[0].toString());
                    binding.tvRcoins.setText(args[0].toString());
                }
            });
        }

        @Override
        public void onAudioLiveHostRemove(Object[] args) {

        }

        @Override
        public void onRoomDeleted(Object[] args) {
            runOnUiThread(() -> {
                Log.d(TAG, "onRoomDeleted: Room deleted event received, but finish() is disabled for testing.");
                Toast.makeText(HostLiveAudioActivity.this, "DEBUG: Room Deleted Event Received", Toast.LENGTH_SHORT).show();
            });
        }

        @Override
        public void onRoomForceClose(Object[] args) {
            runOnUiThread(() -> {
                Log.d(TAG, "onRoomForceClose: Force close event received, but finish() is disabled for testing.");
                Toast.makeText(HostLiveAudioActivity.this, "DEBUG: Force Close Event Received", Toast.LENGTH_SHORT).show();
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
                    data.put("bannerImage", sendData != null ? sendData.optString("bannerImage", "") : "");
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
                boolean isLuckyBag = jsonObject.optBoolean("isLuckyBag", false);
                String message = jsonObject.getString("message");
                JSONObject data = jsonObject.getJSONObject("data");
                String imageUrl = data.getString("image");
                String bannerUrl = data.optString("bannerImage");
                if (TextUtils.isEmpty(bannerUrl)) {
                    bannerUrl = LuckyBagUiHelper.resolveActiveBroadcastGiftBannerUrl(sessionManager);
                }

                LuckyBagUiHelper.loadBannerBackground(
                        HostLiveAudioActivity.this,
                        binding.lytLuckyGift,
                        binding.ivLuckyGiftBanner,
                        bannerUrl,
                        R.drawable.giftbanner1);

                if (isLuckyBag) {
                    binding.lytNormalLuckyGiftDetails.setVisibility(View.GONE);
                    binding.lytLuckyBagBannerDetails.setVisibility(View.VISIBLE);

                    com.live.luplive.utils.LuckyBagUiHelper.playAlertSound(
                            HostLiveAudioActivity.this, jsonObject.optString("audioUrl", ""));

                    String creatorAvatar = jsonObject.optString("creatorAvatar", "");
                    String fullAvatarUrl = creatorAvatar;
                    if (!TextUtils.isEmpty(creatorAvatar) && !creatorAvatar.startsWith("http")) {
                        fullAvatarUrl = com.live.luplive.BuildConfig.BASE_URL + creatorAvatar;
                    }

                    Glide.with(HostLiveAudioActivity.this)
                            .load(fullAvatarUrl)
                            .placeholder(R.drawable.profile_placeholder)
                            .circleCrop()
                            .into(binding.ivLuckyBagBannerProfile);

                    binding.tvLuckyBagBannerSenderName.setText(jsonObject.optString("creatorName", ""));
                    binding.tvLuckyBagBannerCoins.setText(jsonObject.optInt("totalValue", 0) + " coins Lucky Bag");

                    // Host cannot click to leave their own room, so disable clicks on Go button
                    binding.lytLuckyGift.setOnClickListener(null);
                    binding.btnLuckyBagBannerGo.setOnClickListener(null);

                    int bannerDuration = com.live.luplive.utils.LuckyBagUiHelper.resolveBannerDuration(jsonObject);
                    binding.tvLuckyBagBannerCountdown.setText(String.valueOf(bannerDuration));

                    if (bannerCountdownTimer != null) {
                        bannerCountdownTimer.cancel();
                    }

                    binding.lytLuckyGift.setVisibility(View.VISIBLE);
                    Animation slideIn = AnimationUtils.loadAnimation(HostLiveAudioActivity.this, R.anim.anim_slide_right_to_left);
                    binding.lytLuckyGift.startAnimation(slideIn);

                    bannerCountdownTimer = new android.os.CountDownTimer(bannerDuration * 1000L, 1000) {
                        @Override
                        public void onTick(long millisUntilFinished) {
                            binding.tvLuckyBagBannerCountdown.setText(String.valueOf(millisUntilFinished / 1000));
                        }

                        @Override
                        public void onFinish() {
                            binding.tvLuckyBagBannerCountdown.setText("0");
                            dismissBanner();
                        }
                    }.start();

                } else {
                    binding.lytNormalLuckyGiftDetails.setVisibility(View.VISIBLE);
                    binding.lytLuckyBagBannerDetails.setVisibility(View.GONE);

                    Glide.with(HostLiveAudioActivity.this)
                            .load(imageUrl)
                            .placeholder(R.drawable.profile_placeholder)
                            .circleCrop()
                            .into(binding.ivLuckyGiftProfile);

                    binding.tvMessage.setText(message);
                    binding.lytLuckyGift.setOnClickListener(null);

                    startLuckyGiftAnimation(3);
                }
            } catch (Exception e) {
                Log.e(TAG, "showNextLuckyGift failed", e);
                isLuckyAnimating = false;
            }
        }

        private void startLuckyGiftAnimation(int displayDurationSeconds) {
            binding.lytLuckyGift.setVisibility(View.VISIBLE);

            Animation slideIn = AnimationUtils.loadAnimation(HostLiveAudioActivity.this, R.anim.anim_slide_right_to_left);
            binding.lytLuckyGift.startAnimation(slideIn);

            slideIn.setAnimationListener(new Animation.AnimationListener() {
                @Override
                public void onAnimationStart(Animation animation) {}

                @Override
                public void onAnimationEnd(Animation animation) {
                    new Handler(Looper.getMainLooper()).postDelayed(() -> {
                        if (binding.lytLuckyGift.getVisibility() != View.VISIBLE) return;

                        Animation slideOut = AnimationUtils.loadAnimation(HostLiveAudioActivity.this, R.anim.slide_right_to_left);
                        binding.lytLuckyGift.startAnimation(slideOut);

                        slideOut.setAnimationListener(new Animation.AnimationListener() {
                            @Override
                            public void onAnimationStart(Animation animation) {}

                            @Override
                            public void onAnimationEnd(Animation animation) {
                                binding.lytLuckyGift.setVisibility(GONE);
                                if (bannerCountdownTimer != null) {
                                    bannerCountdownTimer.cancel();
                                }
                                isLuckyAnimating = false;
                                showNextLuckyGift();
                            }

                            @Override
                            public void onAnimationRepeat(Animation animation) {}
                        });
                    }, displayDurationSeconds * 1000L);
                }

                @Override
                public void onAnimationRepeat(Animation animation) {}
            });
        }

        private void dismissBanner() {
            runOnUiThread(() -> {
                if (binding.lytLuckyGift.getVisibility() == View.VISIBLE) {
                    Animation slideOut = AnimationUtils.loadAnimation(HostLiveAudioActivity.this, R.anim.slide_right_to_left);
                    binding.lytLuckyGift.startAnimation(slideOut);
                    slideOut.setAnimationListener(new Animation.AnimationListener() {
                        @Override
                        public void onAnimationStart(Animation animation) {}

                        @Override
                        public void onAnimationEnd(Animation animation) {
                            binding.lytLuckyGift.setVisibility(GONE);
                            if (bannerCountdownTimer != null) {
                                bannerCountdownTimer.cancel();
                            }
                            isLuckyAnimating = false;
                            showNextLuckyGift();
                        }

                        @Override
                        public void onAnimationRepeat(Animation animation) {}
                    });
                }
            });
        }

        @Override
        public void dismissBroadcastBannerImmediate() {
            runOnUiThread(() -> {
                if (binding.lytLuckyGift.getVisibility() != View.VISIBLE) {
                    return;
                }
                if (bannerCountdownTimer != null) {
                    bannerCountdownTimer.cancel();
                    bannerCountdownTimer = null;
                }
                binding.lytLuckyGift.setVisibility(GONE);
                isLuckyAnimating = false;
                showNextLuckyGift();
            });
        }

        @Override
        public void onLuckyGift(Object[] args) {
            runOnUiThread(() -> {
                if (args == null || args.length == 0 || args[0] == null) return;
                try {
                    LiveStramComment liveStramComment = new LiveStramComment(
                            sessionManager.getUser().getName() + " win lucky gift " + args[0].toString() + " Diamonds",
                            sessionManager.getUser(),
                            false,
                            liveUser.getLiveStreamingId(),
                            "",
                            "Lucky",
                            ""
                    );
                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_COMMENT_AUDIO, new Gson().toJson(liveStramComment));
                } catch (Exception ignored) {}
            });
        }

        @Override
        public void onLuckyBagCreated(Object[] args) {
            runOnUiThread(() -> {
                if (args == null || args.length == 0 || args[0] == null) return;
                try {
                    if (isFinishing() || isDestroyed()) return;
                    applyActiveLuckyBag(new JSONObject(args[0].toString()));
                } catch (Exception e) {
                    Log.e(TAG, "onLuckyBagCreated failed", e);
                }
            });
        }

        @Override
        public void onLuckyBagClaimed(Object[] args) {
            runOnUiThread(() -> {
                if (args == null || args.length == 0 || args[0] == null) return;
                try {
                    JSONObject json = new JSONObject(args[0].toString());
                    String luckyBagId = json.optString("luckyBagId", "");
                    String claimUserId = json.optString("userId", "");
                    if (sessionManager.getUser() != null
                            && claimUserId.equals(sessionManager.getUser().getId())) {
                        Log.d(LUCKY_BAG_FLOAT_TAG, "hide: self claimed userId=" + claimUserId
                                + " bagId=" + luckyBagId);
                        hideLuckyBagFloatingIcon();
                        return;
                    }
                    if (TextUtils.isEmpty(activeLuckyBagId) || !activeLuckyBagId.equals(luckyBagId)) {
                        return;
                    }

                    activeLuckyBagClaimedCount = json.optInt("claimedCount", activeLuckyBagClaimedCount);
                    activeLuckyBagRecipientsCount = json.optInt("recipientsCount", activeLuckyBagRecipientsCount);
                    Log.d(LUCKY_BAG_FLOAT_TAG, "other claimed: claimUserId=" + claimUserId
                            + " myUserId=" + (sessionManager.getUser() != null ? sessionManager.getUser().getId() : "")
                            + " slots=" + activeLuckyBagClaimedCount + "/" + activeLuckyBagRecipientsCount);

                    if (activeLuckyBagRecipientsCount > 0 && activeLuckyBagClaimedCount >= activeLuckyBagRecipientsCount) {
                        Log.d(LUCKY_BAG_FLOAT_TAG, "hide: all slots filled bagId=" + luckyBagId);
                        hideLuckyBagFloatingIcon();
                    }
                } catch (Exception e) {
                    Log.e(TAG, "onLuckyBagClaimed failed", e);
                }
            });
        }

        @Override
        public void onLuckyBagResult(Object[] args) {
            runOnUiThread(() -> {
                Log.d(LUCKY_BAG_FLOAT_TAG, "hide: luckyBagResult userId="
                        + (sessionManager.getUser() != null ? sessionManager.getUser().getId() : ""));
                hideLuckyBagFloatingIcon();
                if (args == null || args.length == 0 || args[0] == null) return;
                try {
                    JSONObject json = new JSONObject(args[0].toString());
                    // #region debug-point C:host-result-entry
                    JSONObject debugData = new JSONObject();
                    debugData.put("activity", HostLiveAudioActivity.this.getClass().getSimpleName());
                    debugData.put("luckyBagId", json.optString("luckyBagId", ""));
                    debugData.put("lastShownId", lastLuckyBagResultShownId);
                    debugData.put("activeLuckyBagId", activeLuckyBagId);
                    debugData.put("isFinishing", isFinishing());
                    debugData.put("isDestroyed", isDestroyed());
                    reportLuckyBagDebug("C", "HostLiveAudioActivity.onLuckyBagResult",
                            "[DEBUG] Host received lucky bag result", debugData);
                    // #endregion
                    handleLuckyBagResultPayload(json);
                } catch (Exception e) {
                    Log.e(TAG, "onLuckyBagResult parse failed", e);
                }
            });
        }

        @Override
        public void onGlobalBroadcastBanner(Object[] args) {
            // Lucky Bag global broadcasts are now rendered by the unified stacked
            // banner in BaseActivity (max 2 cards, rotating). Same-room users are
            // excluded server-side, so nothing is handled here.
        }

        @Override
        public void onHostEnter(Object[] args) {
        }

        @Override
        public void onLiveEndByEnd(Object[] args) {
            if (args[0] != null) {
                runOnUiThread(() -> {

                    removeRtcVideo(0, true);

                    JSONObject jsonObject = new JSONObject();
                    try {
                        jsonObject.put("liveRoom", liveUser.getLiveStreamingId());
                        jsonObject.put("liveHostRoom", sessionManager.getUser().getId());
                    } catch (JSONException e) {
                        throw new RuntimeException(e);
                    }

                    MySocketManager.getInstance().getSocket().emit("liveHostEnd", jsonObject);
                    PopupBuilder popupBuilder = new PopupBuilder(HostLiveAudioActivity.this);
                    popupBuilder.showLiveEndPopup(getString(R.string.your_live_session_end_by_admin_text), getString(R.string.dismiss), () -> {

                        startActivity(new Intent(HostLiveAudioActivity.this, LiveSummaryActivity.class).putExtra(Const.DATA, liveUser.getLiveStreamingId()));
                        finish();
                        Toast.makeText(HostLiveAudioActivity.this, getString(R.string.end_live_video), Toast.LENGTH_SHORT).show();
                        Log.d(TAG, "liveEndByEnd: liveEndByEnd" + args[0].toString());

                    });

                });
            }

        }

        @Override
        public void onUserCoinUpdate(Object[] args) {
            if (args[0] != null) {
                runOnUiThread(() -> {
                    UserRoot.User user = sessionManager.getUser();
                    user.setDiamond(Integer.parseInt(args[0].toString()));
                    sessionManager.saveUser(user);
                });
            }
        }

        @Override
        public void onComment(Object[] args) {
            if (args != null && args.length > 0 && args[0] != null) {
                Log.d(TAG, "onComment: " + args[0].toString());
                runOnUiThread(() -> {
                    try {
                        String data = args[0].toString();
                        if (!data.isEmpty() && data.startsWith("{")) {
                            JSONObject rawComment = new JSONObject(data);
                            if (rawComment.optBoolean("isJoined") && rawComment.has("user") && !rawComment.isNull("user")) {
                                Object rawUser = rawComment.opt("user");
                                JSONObject joinedUser = rawUser instanceof JSONObject
                                        ? (JSONObject) rawUser
                                        : new JSONObject(String.valueOf(rawUser));
                                addRealtimeUserToActiveList(joinedUser);
                            }
                            LiveStramComment liveStramComment = new Gson().fromJson(data, LiveStramComment.class);
                            if (liveStramComment != null) {
                                viewModel.liveStramCommentAdapter.addSingleComment(liveStramComment);
                                scrollAdapterLogic();
                            }
                        }
                    } catch (Exception e) {
                        Log.e(TAG, "onComment error: " + e.getMessage());
                    }
                });
            }
        }


        @Override
        public void onGift(Object[] args) {
            runOnUiThread(() -> {
                try {
                    if (args != null && args.length > 0 && args[0] != null) {
                        String data = args[0].toString();
                        if (data.startsWith("{")) {
                            JSONObject jsonObject = new JSONObject(data);
                            GiftRoot.GiftItem prefGiftData = null;
                            if (jsonObject.has("gift") && !jsonObject.isNull("gift")) {
                                try {
                                    prefGiftData = new Gson().fromJson(jsonObject.get("gift").toString(), GiftRoot.GiftItem.class);
                                    if (prefGiftData != null) {
                                        //region debug-point host-lucky-seat-onGift
                                        Log.d(TAG, "[debug-host-lucky-seat] onGift receiverUserId=" + jsonObject.optString("receiverUserId")
                                                + " senderUserId=" + jsonObject.optString("senderUserId")
                                                + " selfUserId=" + (sessionManager.getUser() != null ? sessionManager.getUser().getId() : "null")
                                                + " giftId=" + prefGiftData.getId()
                                                + " category=" + prefGiftData.getCategory()
                                                + " count=" + prefGiftData.getCount());
                                        //endregion
                                        if (isLuckyGift(prefGiftData)) {
                                            //region debug-point host-lucky-seat-lucky-branch
                                            Log.d(TAG, "[debug-host-lucky-seat] onGift lucky detected senderEqualsSelf="
                                                    + TextUtils.equals(jsonObject.optString("senderUserId"), sessionManager.getUser().getId()));
                                            //endregion
                                            if (!TextUtils.equals(jsonObject.optString("senderUserId"), sessionManager.getUser().getId())) {
                                                triggerLuckyGiftSeatEffect(jsonObject, prefGiftData);
                                            }
                                            return;
                                        }
                                        String prefetchLink = resolveGiftAssetLink(prefGiftData);
                                        if (prefGiftData.getType() == 2 && !TextUtils.isEmpty(prefetchLink) && prefetchLink.toLowerCase().endsWith(".svga")) {
                                            if (!SvgaCacheManager.isCached(prefetchLink, HostLiveAudioActivity.this)) {
                                                SvgaCacheManager.downloadAndCacheSvga(prefetchLink, HostLiveAudioActivity.this);
                                            }
                                        }
                                    }
                                } catch (Exception ignored) {
                                }
                                enqueueRealtimeGiftFeed(jsonObject);
                                giftQueue.add(jsonObject);
                                // #region debug-point H:host-gift-enqueue
                                JSONObject giftQueueData = new JSONObject();
                                try {
                                    giftQueueData.put("queueSizeAfterAdd", giftQueue.size());
                                    giftQueueData.put("isGiftDisplaying", isGiftDisplaying);
                                    giftQueueData.put("senderUserId", jsonObject.optString("senderUserId"));
                                    giftQueueData.put("receiverUserId", jsonObject.optString("receiverUserId"));
                                    giftQueueData.put("giftId", prefGiftData != null ? prefGiftData.getId() : "");
                                    giftQueueData.put("giftType", prefGiftData != null ? prefGiftData.getType() : -1);
                                    giftQueueData.put("timeStamp", jsonObject.optString("timeStamp"));
                                } catch (JSONException ignored) {
                                }
                                reportAudioRoomLagDebug("H", "HostLiveAudioActivity.onGift.enqueue",
                                        "[DEBUG] host gift enqueued", giftQueueData);
                                // #endregion
                                if (!isGiftDisplaying) {
                                    processNextGift();
                                }
                            }
                            coin = jsonObject.optInt("coin", 0);
                        }
                    }

                    if (args != null && args.length > 1 && args[1] != null) {
                        String data1 = args[1].toString();
                        if (data1.startsWith("{")) {
                            UserRoot.User user = new Gson().fromJson(data1, UserRoot.User.class);
                            if (user != null && user.getId().equals(sessionManager.getUser().getId())) {
                                sessionManager.saveUser(user);
                                giftViewModel.localUserCoin.setValue(user.getDiamond());
                            }
                        }
                    }

                    if (args != null && args.length > 2 && args[2] != null) {
                        String data2 = args[2].toString();
                        if (data2.startsWith("{")) {
                            UserRoot.User host = new Gson().fromJson(data2, UserRoot.User.class);
                            // handle host update if needed
                        }
                    }
                } catch (Exception e) {
                    Log.e(TAG, "onGift error: " + e.getMessage());
                }
            });
        }


        private void processNextGift() {
            if (isGiftDisplaying) {
                return;
            }
            if (giftQueue.isEmpty()) {
                isGiftDisplaying = false;
                return;
            }

            isGiftDisplaying = true;
            JSONObject giftJson = giftQueue.poll();
            try {
                GiftRoot.GiftItem giftData = new Gson().fromJson(giftJson.get("gift").toString(), GiftRoot.GiftItem.class);

                if (giftData == null) {
                    finishGiftDisplay();
                    return;
                }

                String giftEventSignature = giftJson.optString("timeStamp") + "|" + giftJson.optString("senderUserId")
                        + "|" + giftJson.optString("receiverUserId") + "|" + giftData.getId() + "|" + giftData.getCount();
                if (TextUtils.equals(lastGiftEventSignature, giftEventSignature)) {
                    finishGiftDisplay();
                    return;
                }
                lastGiftEventSignature = giftEventSignature;

                String finalGiftLink = resolveGiftAssetLink(giftData);
                giftData.setName(giftJson.optString("userName"));
                giftData.setReceiverUserName(Collections.singletonList(resolveReceiverName(giftJson)));
                giftData.setMessage(giftJson.optString("notificationText"));
                // #region debug-point H:host-gift-dequeue
                JSONObject giftProcessData = new JSONObject();
                try {
                    giftProcessData.put("queueSizeAfterPoll", giftQueue.size());
                    giftProcessData.put("signature", giftEventSignature);
                    giftProcessData.put("giftId", giftData.getId());
                    giftProcessData.put("giftType", giftData.getType());
                    giftProcessData.put("assetLink", finalGiftLink);
                    giftProcessData.put("isSvga", !TextUtils.isEmpty(finalGiftLink) && finalGiftLink.toLowerCase().endsWith(".svga"));
                } catch (JSONException ignored) {
                }
                reportAudioRoomLagDebug("H", "HostLiveAudioActivity.processNextGift",
                        "[DEBUG] host gift dequeued for render", giftProcessData);
                // #endregion

                if (isLuckyGift(giftData)) {
                    if (!TextUtils.equals(giftJson.optString("senderUserId"), sessionManager.getUser().getId())) {
                        triggerLuckyGiftSeatEffect(giftJson, giftData);
                    }
                    finishGiftDisplay();
                    return;
                }

                if (giftData.getType() == 2 && !TextUtils.isEmpty(finalGiftLink) && finalGiftLink.toLowerCase().endsWith(".svga")) {
                    handleSVGAGift(finalGiftLink, giftJson, giftData);
                } else {
                    handleImageGift(finalGiftLink, giftData);
                }

                if (liveUser.getId().equals(sessionManager.getUser().getId())) {
                    double currentCoins;
                    try {
                        currentCoins = Double.parseDouble(binding.tvRcoins.getText().toString());
                    } catch (NumberFormatException exception) {
                        currentCoins = 0;
                    }
                    double newGiftCoins = giftData.getCoin() * giftData.getCount();
                    double updatedCoins = currentCoins + newGiftCoins;
                    binding.tvRcoins.setText(RayziUtils.formatCoin(updatedCoins));
                    Log.d(TAG, "[RCoin] Host Gift Received - Coins Added: =================>>>>> " + newGiftCoins + ", Updated Total: " + updatedCoins);
                }
            } catch (JSONException e) {
                e.printStackTrace();
                finishGiftDisplay();
            }
        }

        private void enqueueRealtimeGiftFeed(JSONObject giftJson) {
            if (giftReceiveAdapter == null || giftJson == null || giftJson.isNull("gift")) {
                return;
            }
            // Skip gifts sent by self: they are already shown optimistically via
            // showOptimisticGiftSend(). The socket echo would otherwise add a duplicate
            // entry to the host's gift feed.
            if (sessionManager.getUser() != null
                    && TextUtils.equals(giftJson.optString("senderUserId"), sessionManager.getUser().getId())) {
                return;
            }
            try {
                GiftRoot.GiftItem quickGift = new Gson().fromJson(giftJson.get("gift").toString(), GiftRoot.GiftItem.class);
                if (quickGift == null) {
                    return;
                }
                quickGift.setName(giftJson.optString("userName"));
                quickGift.setReceiverUserName(Collections.singletonList(resolveReceiverName(giftJson)));
                quickGift.setMessage(giftJson.optString("notificationText"));
                giftReceiveAdapter.addGift(quickGift);
                binding.rvGift.scrollToPosition(0);
            } catch (JSONException exception) {
                Log.e(TAG, "enqueueRealtimeGiftFeed failed", exception);
            }
        }

        private void handleImageGift(String giftLink, GiftRoot.GiftItem giftData) {
            if (!TextUtils.isEmpty(giftLink)) {
                giftData.setImage(giftLink);
            }
            String displayLink = !TextUtils.isEmpty(giftLink) ? giftLink : giftData.getPreviewMediaPath();
            binding.lytGift.setVisibility(View.VISIBLE);
            binding.tvGiftUserName.setVisibility(View.VISIBLE);
            binding.tvGiftUserName.setText(!TextUtils.isEmpty(giftData.getMessage()) ? giftData.getMessage() : getString(R.string.sent_a_gift));
            Glide.with(binding.imgGift)
                    .load(displayLink)
                    .into(binding.imgGift);
            Glide.with(binding.imgGiftCount)
                    .load(RayziUtils.getImageFromNumber(giftData.getCount()))
                    .into(binding.imgGiftCount);

            new Handler().postDelayed(() -> {
                binding.lytGift.setVisibility(GONE);
                binding.tvGiftUserName.setVisibility(GONE);
                binding.tvGiftUserName.setText("");
                binding.imgGift.setImageDrawable(null);
                finishGiftDisplay();
            }, 3000);
        }

        private void handleSVGAGift(String giftLink, JSONObject jsonObject, GiftRoot.GiftItem giftData) {
            binding.lytGift.setVisibility(GONE);
            binding.tvGiftUserName.setVisibility(GONE);
            binding.svgaImage.setVisibility(View.VISIBLE);
            SVGAImageView imageView = binding.svgaImage;
            final long giftRenderStart = SystemClock.elapsedRealtime();
            // #region debug-point H:host-gift-render-start
            JSONObject giftRenderData = new JSONObject();
            try {
                giftRenderData.put("giftId", giftData.getId());
                giftRenderData.put("giftLink", giftLink);
                giftRenderData.put("cacheHitAtStart", SvgaCacheManager.isCached(giftLink, HostLiveAudioActivity.this));
            } catch (JSONException ignored) {
            }
            reportAudioRoomLagDebug("H", "HostLiveAudioActivity.handleSVGAGift.start",
                    "[DEBUG] host SVGA gift render start", giftRenderData);
            // #endregion

            if (!SvgaCacheManager.isCached(giftLink, HostLiveAudioActivity.this)) {
                SvgaCacheManager.downloadAndCacheSvga(giftLink, HostLiveAudioActivity.this);
            }

            SvgaCacheManager.decodeSvgaFromCache(HostLiveAudioActivity.this, giftLink, new SVGAParser.ParseCompletion() {
                @Override
                public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                    if (isFinishing() || isDestroyed()) {
                        return;
                    }
                    Log.d(TAG, "✅ Loaded SVGA from cache or fallback: " + giftLink);
                    // #region debug-point H:host-gift-cache-success
                    JSONObject giftCacheSuccessData = new JSONObject();
                    try {
                        giftCacheSuccessData.put("giftId", giftData.getId());
                        giftCacheSuccessData.put("giftLink", giftLink);
                        giftCacheSuccessData.put("elapsedMs", SystemClock.elapsedRealtime() - giftRenderStart);
                        giftCacheSuccessData.put("frames", svgaVideoEntity.getFrames());
                        giftCacheSuccessData.put("fps", svgaVideoEntity.getFPS());
                    } catch (JSONException ignored) {
                    }
                    reportAudioRoomLagDebug("H", "HostLiveAudioActivity.handleSVGAGift.cacheSuccess",
                            "[DEBUG] host SVGA gift cache decode success", giftCacheSuccessData);
                    // #endregion

                    SVGADrawable drawable = new SVGADrawable(svgaVideoEntity);
                    imageView.setImageDrawable(drawable);
                    imageView.startAnimation();

                    binding.lytSvgagift.setVisibility(View.VISIBLE);
                    binding.tvSvgaGiftUserName.setText(buildGiftDisplayText(jsonObject, giftData));
                    Glide.with(binding.imgSvgaGiftCount)
                            .load(RayziUtils.getImageFromNumber(giftData.getCount()))
                            .into(binding.imgSvgaGiftCount);

                    long duration = svgaVideoEntity.getFrames() * 1000L / svgaVideoEntity.getFPS();

                    new Handler(Looper.getMainLooper()).postDelayed(() -> {
                        if (isFinishing() || isDestroyed()) {
                            return;
                        }
                        binding.lytSvgagift.setVisibility(GONE);
                        imageView.clear();
                        imageView.setVisibility(GONE);
                        finishGiftDisplay();
                    }, duration);
                }

                @Override
                public void onError() {
                    if (isFinishing() || isDestroyed()) {
                        return;
                    }
                    Log.w(TAG, "⚠️ SVGA not found in cache, falling back to URL: " + giftLink);
                    // #region debug-point H:host-gift-cache-miss
                    JSONObject giftCacheMissData = new JSONObject();
                    try {
                        giftCacheMissData.put("giftId", giftData.getId());
                        giftCacheMissData.put("giftLink", giftLink);
                        giftCacheMissData.put("elapsedMs", SystemClock.elapsedRealtime() - giftRenderStart);
                    } catch (JSONException ignored) {
                    }
                    reportAudioRoomLagDebug("H", "HostLiveAudioActivity.handleSVGAGift.cacheMiss",
                            "[DEBUG] host SVGA gift cache miss", giftCacheMissData);
                    // #endregion
                    SvgaCacheManager.downloadAndCacheSvga(giftLink, HostLiveAudioActivity.this);
                    try {
                        SVGAParser parser = new SVGAParser(HostLiveAudioActivity.this);
                        final long tUrlStart = SystemClock.elapsedRealtime();
                        parser.decodeFromURL(new URL(giftLink), new SVGAParser.ParseCompletion() {
                            @Override
                            public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                                if (isFinishing() || isDestroyed()) {
                                    return;
                                }
                                Log.d(TAG, "⏱️ loadToStart=" + (SystemClock.elapsedRealtime() - tUrlStart) + "ms (URL) giftId=" + giftData.getId());
                                // #region debug-point H:host-gift-url-success
                                JSONObject giftUrlSuccessData = new JSONObject();
                                try {
                                    giftUrlSuccessData.put("giftId", giftData.getId());
                                    giftUrlSuccessData.put("giftLink", giftLink);
                                    giftUrlSuccessData.put("urlDecodeElapsedMs", SystemClock.elapsedRealtime() - tUrlStart);
                                    giftUrlSuccessData.put("totalElapsedMs", SystemClock.elapsedRealtime() - giftRenderStart);
                                } catch (JSONException ignored) {
                                }
                                reportAudioRoomLagDebug("H", "HostLiveAudioActivity.handleSVGAGift.urlSuccess",
                                        "[DEBUG] host SVGA gift URL decode success", giftUrlSuccessData);
                                // #endregion
                                SVGADrawable drawable = new SVGADrawable(svgaVideoEntity);
                                imageView.setImageDrawable(drawable);
                                imageView.startAnimation();

                                binding.lytSvgagift.setVisibility(View.VISIBLE);
                                binding.tvSvgaGiftUserName.setText(buildGiftDisplayText(jsonObject, giftData));
                                Glide.with(binding.imgSvgaGiftCount)
                                        .load(RayziUtils.getImageFromNumber(giftData.getCount()))
                                        .into(binding.imgSvgaGiftCount);

                                long duration = svgaVideoEntity.getFrames() * 1000L / svgaVideoEntity.getFPS();

                                new Handler(Looper.getMainLooper()).postDelayed(() -> {
                                    if (isFinishing() || isDestroyed()) {
                                        return;
                                    }
                                    binding.lytSvgagift.setVisibility(GONE);
                                    imageView.clear();
                                    imageView.setVisibility(GONE);
                                    finishGiftDisplay();
                                }, duration);
                            }

                            @Override
                            public void onError() {
                                if (isFinishing() || isDestroyed()) {
                                    return;
                                }
                                Log.e(TAG, "❌ SVGA failed to load from URL: " + giftLink);
                                // #region debug-point H:host-gift-url-fail
                                JSONObject giftUrlFailData = new JSONObject();
                                try {
                                    giftUrlFailData.put("giftId", giftData.getId());
                                    giftUrlFailData.put("giftLink", giftLink);
                                    giftUrlFailData.put("urlDecodeElapsedMs", SystemClock.elapsedRealtime() - tUrlStart);
                                } catch (JSONException ignored) {
                                }
                                reportAudioRoomLagDebug("H", "HostLiveAudioActivity.handleSVGAGift.urlFail",
                                        "[DEBUG] host SVGA gift URL decode failed", giftUrlFailData);
                                // #endregion
                                finishGiftDisplay();
                            }
                        }, null);
                    } catch (MalformedURLException e) {
                        e.printStackTrace();
                        finishGiftDisplay();
                    }
                }
            });
        }

        private void finishGiftDisplay() {
            isGiftDisplaying = false;
            processNextGift();
        }

        private String resolveReceiverName(JSONObject giftJson) {
            String rawReceiverName = giftJson.optString("receiverUserName");
            if (TextUtils.isEmpty(rawReceiverName)) {
                return "";
            }
            if (rawReceiverName.startsWith("[")) {
                try {
                    JSONArray jsonArray = new JSONArray(rawReceiverName);
                    List<String> names = new ArrayList<>();
                    for (int i = 0; i < jsonArray.length(); i++) {
                        names.add(jsonArray.optString(i));
                    }
                    return TextUtils.join(", ", names);
                } catch (JSONException ignored) {
                    return rawReceiverName.replace("[", "").replace("]", "");
                }
            }
            return rawReceiverName;
        }

        private String buildGiftDisplayText(JSONObject giftJson, GiftRoot.GiftItem giftData) {
            String notificationText = giftJson.optString("notificationText");
            if (!TextUtils.isEmpty(notificationText)) {
                return notificationText;
            }

            String senderName = giftJson.optString("userName", giftData.getName());
            String receiverName = resolveReceiverName(giftJson);
            if (giftData.getCount() > 1) {
                return senderName + " sent x" + giftData.getCount() + " " + giftData.getName() + " to " + receiverName;
            }
            return senderName + " sent " + giftData.getName() + " Gift to " + receiverName;
        }

        private String resolveGiftAssetLink(GiftRoot.GiftItem giftData) {
            if (giftData.getType() == 2) {
                String animationPath = giftData.getAnimationMediaPath();
                if (!TextUtils.isEmpty(animationPath)) {
                    return animationPath.startsWith("http://") || animationPath.startsWith("https://")
                            ? animationPath
                            : BuildConfig.BASE_URL + animationPath;
                }
            }
            String previewPath = giftData.getPreviewMediaPath();
            if (!TextUtils.isEmpty(previewPath)) {
                return previewPath.startsWith("http://") || previewPath.startsWith("https://")
                        ? previewPath
                        : BuildConfig.BASE_URL + previewPath;
            }
            List<GiftRoot.GiftItem> giftItemList = sessionManager.getGiftsList(giftData.getCategory());
            for (GiftRoot.GiftItem item : giftItemList) {
                if (giftData.getId().equals(item.getId())) {
                    String relativePath = giftData.getType() == 2 ? item.getAnimationMediaPath() : item.getPreviewMediaPath();
                    if (!TextUtils.isEmpty(relativePath)) {
                        return BuildConfig.BASE_URL + relativePath;
                    }
                }
            }

            if (giftData.getType() == 2 && !TextUtils.isEmpty(giftData.getAnimationMediaPath())) {
                return BuildConfig.BASE_URL + giftData.getAnimationMediaPath();
            }
            return !TextUtils.isEmpty(giftData.getPreviewMediaPath()) ? BuildConfig.BASE_URL + giftData.getPreviewMediaPath() : "";
        }


        private Queue<JSONObject> entryQueue = new LinkedList<>();
        private boolean isEntryEffectRunning = false;
        private String lastEntryEffectSignature = "";
        private long lastEntryEffectQueuedAtMs = 0L;


        @Override
        public void onView(Object[] args) {
            HostLiveAudioActivity.this.runOnUiThread(() -> {
                Log.d(TAG, "onView: viewListener " + args.toString());

                if (args[0] != null) {
                    try {
                        jsonArray = new JSONArray(args[0].toString());
                        finalArray = new JSONArray();
                        String hostId = sessionManager.getUser().getId();
                        for (int i = 0; i < jsonArray.length(); i++) {
                            JSONObject jsonObject = jsonArray.getJSONObject(i);
                            if (jsonObject.getBoolean("isAdd") && !jsonObject.optString("userId").equals(hostId)) {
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
                            // #region debug-point A:onView-submit
                            Log.d(TAG, "[DEBUG] onView submitList hostId=" + hostId
                                    + " rawJson=" + jsonArray.length()
                                    + " filtered=" + finalArray.length()
                                    + " userList=" + userList.size()
                                    + " currentListBeforeSubmit=" + viewModel.liveViewUserAdapter.getCurrentList().size());
                            // #endregion
                            viewModel.liveViewUserAdapter.submitList(userList);

                        }
                        Log.d(TAG, "views2 : " + jsonArray);

                    } catch (JSONException e) {
                        Log.d(TAG, "207: ");
                        e.printStackTrace();
                    }
                }

                if (args[1] != null) {
                    try {
                        JSONObject jsonObject = new JSONObject(args[1].toString());
                        if (jsonObject.has("entrySvga") && jsonObject.has("avatarFrame") && jsonObject.has("image")) {
                            Log.d(TAG, "onView: New Entry Detected: " + jsonObject.toString());
                            enqueueEntryEffect(jsonObject, false);
                        }
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                }

            });

        }

        private void enqueueEntryEffect(@NonNull JSONObject jsonObject, boolean prioritize) {
            String entrySvga = jsonObject.optString("entrySvga", "");
            String userId = jsonObject.optString("userId", jsonObject.optString("liveUserId", ""));
            String signature = userId + "|" + entrySvga + "|" + jsonObject.optString("userName", "");
            long now = SystemClock.elapsedRealtime();
            if (!TextUtils.isEmpty(signature)
                    && TextUtils.equals(lastEntryEffectSignature, signature)
                    && now - lastEntryEffectQueuedAtMs < 2500L) {
                Log.d(TAG, "enqueueEntryEffect skipped duplicate signature=" + signature);
                return;
            }
            lastEntryEffectSignature = signature;
            lastEntryEffectQueuedAtMs = now;
            String absoluteEntryLink = resolveEntrySvgaUrl(entrySvga);
            if (!TextUtils.isEmpty(absoluteEntryLink)) {
                SvgaCacheManager.downloadAndCacheSvga(absoluteEntryLink, HostLiveAudioActivity.this);
            }
            if (prioritize) {
                ((LinkedList<JSONObject>) entryQueue).addFirst(jsonObject);
            } else {
                entryQueue.add(jsonObject);
            }
            triggerNextEntryEffect();
        }

        private String resolveEntrySvgaUrl(String entryLink) {
            if (TextUtils.isEmpty(entryLink)) {
                return "";
            }
            if (entryLink.startsWith("http://") || entryLink.startsWith("https://")) {
                return entryLink;
            }
            return BuildConfig.BASE_URL + entryLink;
        }

        private void enqueueLocalHostEntryEffect() {
            if (sessionManager == null || sessionManager.getUser() == null) {
                return;
            }
            String entrySvga = sessionManager.getUser().getSvgaImage();
            String avatarFrame = sessionManager.getUser().getAvatarFrameImage();
            String userImage = sessionManager.getUser().getImage();
            if (TextUtils.isEmpty(entrySvga) && TextUtils.isEmpty(avatarFrame)) {
                return;
            }
            JSONObject selfEntry = new JSONObject();
            try {
                selfEntry.put("userId", sessionManager.getUser().getId());
                selfEntry.put("userName", sessionManager.getUser().getName() != null ? sessionManager.getUser().getName() : "");
                selfEntry.put("image", userImage != null ? userImage : "");
                selfEntry.put("avatarFrame", avatarFrame != null ? avatarFrame : "");
                selfEntry.put("entrySvga", entrySvga != null ? entrySvga : "");
                selfEntry.put("isUserBackgroundLive", sessionManager.getIsUserBackgroundLive());
                enqueueEntryEffect(selfEntry, true);
            } catch (JSONException e) {
                Log.e(TAG, "enqueueLocalHostEntryEffect failed", e);
            }
        }

        private void updateRealTimeViewCount() {
            JSONArray allUsers = buildActiveUserBottomSheetData();
            String hostId = sessionManager != null && sessionManager.getUser() != null
                    ? sessionManager.getUser().getId() : "";
            java.util.List<JSONObject> audiences = new java.util.ArrayList<>();
            for (int i = 0; i < allUsers.length(); i++) {
                JSONObject user = allUsers.optJSONObject(i);
                if (user != null && !hostId.equals(user.optString("userId"))) {
                    audiences.add(user);
                }
            }

            int totalCount = allUsers.length();
            // #region debug-point B:count-source
            Log.d(TAG, "[DEBUG] updateRealTimeViewCount seatCount=" + (bookedSeatItemList != null ? bookedSeatItemList.size() : -1)
                    + " adapterAudienceCount=" + (viewModel != null && viewModel.liveViewUserAdapter != null ? viewModel.liveViewUserAdapter.getCurrentList().size() : -1)
                    + " finalArrayCount=" + (finalArray != null ? finalArray.length() : -1)
                    + " realtimeAudienceCount=" + audiences.size()
                    + " totalCount=" + totalCount);
            // #endregion
            binding.tvViewUserCount.setText(String.valueOf(totalCount));
            binding.tvNoOneJoined.setVisibility(totalCount >= 1 ? View.GONE : View.VISIBLE);

            if (!audiences.isEmpty()) {
                binding.lytOverlappingAvatars.setVisibility(View.VISIBLE);
                int size = audiences.size();

                if (size >= 1) {
                    binding.ivViewer1.setVisibility(View.VISIBLE);
                    JSONObject user1 = audiences.get(0);
                    binding.ivViewer1.setUserImage(user1.optString("image", ""), user1.optString("avatarFrameImage", ""));
                } else {
                    binding.ivViewer1.setVisibility(View.GONE);
                }

                if (size >= 2) {
                    binding.ivViewer2.setVisibility(View.VISIBLE);
                    JSONObject user2 = audiences.get(1);
                    binding.ivViewer2.setUserImage(user2.optString("image", ""), user2.optString("avatarFrameImage", ""));
                } else {
                    binding.ivViewer2.setVisibility(View.GONE);
                }

                if (size >= 3) {
                    binding.ivViewer3.setVisibility(View.VISIBLE);
                    JSONObject user3 = audiences.get(2);
                    binding.ivViewer3.setUserImage(user3.optString("image", ""), user3.optString("avatarFrameImage", ""));
                } else {
                    binding.ivViewer3.setVisibility(View.GONE);
                }
            } else {
                binding.lytOverlappingAvatars.setVisibility(View.GONE);
                binding.ivViewer1.setVisibility(View.GONE);
                binding.ivViewer2.setVisibility(View.GONE);
                binding.ivViewer3.setVisibility(View.GONE);
            }
        }

        private void triggerNextEntryEffect() {
            if (isEntryEffectRunning || entryQueue.isEmpty() || isFinishing()) return;

            isEntryEffectRunning = true;
            JSONObject jsonObject = entryQueue.poll();  // Get next user entry
            final long entryRenderStart = SystemClock.elapsedRealtime();

            try {
                String avatarFrame = jsonObject.optString("avatarFrame", "");
                String entrySvga = jsonObject.optString("entrySvga", "");
                String userImage = jsonObject.getString("image");
                String userName = jsonObject.getString("userName");
                boolean isUserBackgroundLive = jsonObject.optBoolean("isUserBackgroundLive", false);
                // #region debug-point G:host-entry-dequeue
                JSONObject entryData = new JSONObject();
                try {
                    entryData.put("queueSizeAfterPoll", entryQueue.size());
                    entryData.put("entrySvga", entrySvga);
                    entryData.put("userName", userName);
                    entryData.put("isUserBackgroundLive", isUserBackgroundLive);
                } catch (JSONException ignored) {
                }
                reportAudioRoomLagDebug("G", "HostLiveAudioActivity.triggerNextEntryEffect",
                        "[DEBUG] host entry effect dequeued", entryData);
                // #endregion

                if (isUserBackgroundLive) {
                    isEntryEffectRunning = false;
                    triggerNextEntryEffect();
                    return;
                }

                displaySVGAEntry(entrySvga, entryRenderStart);

                // Update UI for user details
                if (!entrySvga.isEmpty()) {
                    binding.layEntry.setVisibility(VISIBLE);
                    binding.userName.setText(userName);
                    Glide.with(HostLiveAudioActivity.this).load(userImage).circleCrop().into(binding.userImage);
                    Glide.with(HostLiveAudioActivity.this).load(avatarFrame != null && !avatarFrame.isEmpty() ? BuildConfig.BASE_URL + avatarFrame : "").into(binding.avatarFrameImage);

                    Animation animation = AnimationUtils.loadAnimation(HostLiveAudioActivity.this, R.anim.slide_in_right);
                    animation.setFillAfter(true);
                    binding.nameLyt.startAnimation(animation);
                } else {
                    binding.layEntry.setVisibility(GONE);
                }

            } catch (JSONException e) {
                e.printStackTrace();
                isEntryEffectRunning = false;
                binding.layEntry.setVisibility(View.GONE);
                triggerNextEntryEffect();  // Proceed even if something fails
            }
        }

        private void displaySVGAEntry(String entryLink, long entryRenderStart) {

            binding.svgImage.clear();
            binding.layEntry.setVisibility(View.VISIBLE);
            SVGAImageView imageView = binding.svgImage;
            // #region debug-point G:host-entry-render-start
            JSONObject entryStartData = new JSONObject();
            try {
                entryStartData.put("entryLink", entryLink);
                entryStartData.put("cacheHitAtStart", SvgaCacheManager.isCached(BuildConfig.BASE_URL + entryLink, HostLiveAudioActivity.this));
            } catch (JSONException ignored) {
            }
            reportAudioRoomLagDebug("G", "HostLiveAudioActivity.displaySVGAEntry.start",
                    "[DEBUG] host entry render start", entryStartData);
            // #endregion

            String entryUrl = resolveEntrySvgaUrl(entryLink);
            SvgaCacheManager.decodeSvgaFromCache(HostLiveAudioActivity.this, entryUrl, new SVGAParser.ParseCompletion() {
                @Override
                public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                    if (isFinishing() || isDestroyed()) {
                        return;
                    }
                    Log.d(TAG, "✅ Loaded SVGA from cache or fallback: " + entryLink);
                    // #region debug-point G:host-entry-cache-success
                    JSONObject entryCacheSuccessData = new JSONObject();
                    try {
                        entryCacheSuccessData.put("entryLink", entryLink);
                        entryCacheSuccessData.put("elapsedMs", SystemClock.elapsedRealtime() - entryRenderStart);
                    } catch (JSONException ignored) {
                    }
                    reportAudioRoomLagDebug("G", "HostLiveAudioActivity.displaySVGAEntry.cacheSuccess",
                            "[DEBUG] host entry cache decode success", entryCacheSuccessData);
                    // #endregion

                    SVGADrawable drawable = new SVGADrawable(svgaVideoEntity);
                    imageView.setImageDrawable(drawable);
                    imageView.startAnimation();

                    binding.layEntry.setVisibility(View.VISIBLE);
                    binding.svgImage.setVisibility(View.VISIBLE);


                    long duration = svgaVideoEntity.getFrames() * 1000L / svgaVideoEntity.getFPS();

                    new Handler(Looper.getMainLooper()).postDelayed(() -> {
                        if (isFinishing() || isDestroyed()) {
                            return;
                        }
                        binding.layEntry.setVisibility(View.GONE);
                        binding.svgImage.setVisibility(View.GONE);
                        imageView.clear();
                        imageView.setVisibility(View.GONE);
                        isEntryEffectRunning = false;
                        triggerNextEntryEffect();
                    }, duration);

                }

                @Override
                public void onError() {
                    if (isFinishing() || isDestroyed()) {
                        return;
                    }
                    SVGAParser parser = new SVGAParser(HostLiveAudioActivity.this);
                    // #region debug-point G:host-entry-cache-miss
                    JSONObject entryCacheMissData = new JSONObject();
                    try {
                        entryCacheMissData.put("entryLink", entryLink);
                        entryCacheMissData.put("elapsedMs", SystemClock.elapsedRealtime() - entryRenderStart);
                    } catch (JSONException ignored) {
                    }
                    reportAudioRoomLagDebug("G", "HostLiveAudioActivity.displaySVGAEntry.cacheMiss",
                            "[DEBUG] host entry cache miss", entryCacheMissData);
                    // #endregion
                    try {
                        final long entryUrlStart = SystemClock.elapsedRealtime();
                        parser.decodeFromURL(new URL(entryUrl), new SVGAParser.ParseCompletion() {
                            @Override
                            public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                                if (isFinishing() || isDestroyed()) {
                                    return;
                                }
                                // #region debug-point G:host-entry-url-success
                                JSONObject entryUrlSuccessData = new JSONObject();
                                try {
                                    entryUrlSuccessData.put("entryLink", entryLink);
                                    entryUrlSuccessData.put("urlDecodeElapsedMs", SystemClock.elapsedRealtime() - entryUrlStart);
                                    entryUrlSuccessData.put("totalElapsedMs", SystemClock.elapsedRealtime() - entryRenderStart);
                                } catch (JSONException ignored) {
                                }
                                reportAudioRoomLagDebug("G", "HostLiveAudioActivity.displaySVGAEntry.urlSuccess",
                                        "[DEBUG] host entry URL decode success", entryUrlSuccessData);
                                // #endregion
                                SVGADynamicEntity dynamicEntity = new SVGADynamicEntity();
                                dynamicEntity.setDynamicImage(entryUrl, "99");
                                SVGADrawable drawable = new SVGADrawable(svgaVideoEntity, dynamicEntity);
                                Log.d(TAG, "onComplete: from server==========" + entryUrl);
                                imageView.setImageDrawable(drawable);
                                imageView.startAnimation();

                                animationDurationMillis = svgaVideoEntity.getFrames() / svgaVideoEntity.getFPS() * 1000L;

                                new Handler(Objects.requireNonNull(Looper.myLooper())).postDelayed(() -> {
                                    if (isFinishing() || isDestroyed()) {
                                        return;
                                    }
                                    binding.svgImage.setVisibility(View.GONE);
                                    binding.layEntry.setVisibility(View.GONE);
                                    binding.svgImage.clear();
                                    isEntryEffectRunning = false;
                                    triggerNextEntryEffect();
                                }, animationDurationMillis);
                            }

                            @Override
                            public void onError() {
                                // #region debug-point G:host-entry-url-fail
                                JSONObject entryUrlFailData = new JSONObject();
                                try {
                                    entryUrlFailData.put("entryLink", entryLink);
                                    entryUrlFailData.put("urlDecodeElapsedMs", SystemClock.elapsedRealtime() - entryUrlStart);
                                } catch (JSONException ignored) {
                                }
                                reportAudioRoomLagDebug("G", "HostLiveAudioActivity.displaySVGAEntry.urlFail",
                                        "[DEBUG] host entry URL decode failed", entryUrlFailData);
                                // #endregion
                                isEntryEffectRunning = false;
                                binding.layEntry.setVisibility(View.GONE);
                                binding.svgImage.clear();
                                triggerNextEntryEffect();
                            }
                        }, null);
                    } catch (MalformedURLException e) {
                        e.printStackTrace();
                        isEntryEffectRunning = false;
                        binding.layEntry.setVisibility(View.GONE);
                        binding.svgImage.clear();
                        triggerNextEntryEffect();
                    }
                }
            });
        }

        @Override
        public void onAddRequested(Object[] args) {

        }

        @Override
        public void onLessParticipants(Object[] args) {

        }

        @Override
        public void onMuteSeat(Object[] args) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (args[0] != null) {
                        Log.d("mute======", "run: ===muteseat.." + args[0].toString());
                        try {
                            JSONObject jsonObject = new JSONObject(args[0].toString());
                            if (jsonObject.getInt("position") == -1) {
                                int mute = (jsonObject.getInt("mute"));
//                                viewModel.isMuted = mute != 0;

                                if (jsonObject.getInt("mute") == 1 || jsonObject.getInt("mute") == 2) {
                                    binding.ivMute.setVisibility(View.VISIBLE);
                                } else {
                                    setAudioOutputRoute();
                                    binding.ivMute.setVisibility(View.GONE);
                                }
                            }
                        } catch (JSONException e) {
                            e.printStackTrace();
                        }
                    }
                }
            });
        }

        @Override
        public void onLockSeat(Object[] args) {

        }

        @Override
        public void onChangeTheme(Object[] args) {
            runOnUiThread(() -> {
                if (args[0] != null) {
                    Log.d(TAG, "call: changeTheme" + args[0]);

                    try {
                        JSONObject jsonObject = new JSONObject(args[0].toString());
                        String image = jsonObject.getString("background");
                        Glide.with(HostLiveAudioActivity.this).load(BuildConfig.BASE_URL + image).placeholder(R.drawable.default_bg_audioroom).into(binding.mainImg);

                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                }
            });
        }

        @Override
        public void onSeat(Object[] args) {
            Log.d(TAG, "onSeat: args[0] =================== " + Arrays.toString(args));
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    if (args[0] != null) {
                        String data = args[0].toString();
                        JsonParser parser = new JsonParser();
                        JsonElement mJson = parser.parse(data);
                        Log.d(TAG, "run: ====" + data);
                        Gson gson = new Gson();
                        liveUser = gson.fromJson(mJson, PkAudioLiveUserRoot.UsersItem.class);
                        try {
                            JSONObject jsonObject = new JSONObject(data);
                            syncMembersFromRoomState(jsonObject);
                            syncAdminPermissionsFromRoomState(jsonObject);
                        } catch (JSONException e) {
                            Log.e(TAG, "Error syncing members from seat payload", e);
                        }
                        bookedSeatItemList = liveUser.getSeat();
                        binding.tvRcoins.setText(RayziUtils.formatCoin(liveUser.getRCoin()));

                        Log.d(TAG, "run: ====seat mute + " + liveUser.getAudioRoomConfig().isHostMute());

                        // Check if host is sitting on any seat (1-8)
                        boolean isHostOnSeat = false;
                        hostSeatPosition = -1; // Reset to main seat
                        if (liveUser.getSeat() != null) {
                            for (int j = 0; j < liveUser.getSeat().size(); j++) {
                                PkAudioLiveUserRoot.UsersItem.SeatItem seat = liveUser.getSeat().get(j);
                                if (seat != null && seat.isReserved() && seat.getUserId() != null
                                        && seat.getUserId().equals(sessionManager.getUser().getId())) {
                                    isHostOnSeat = true;
                                    hostSeatPosition = j; // Store the seat position
                                    break;
                                }
                            }
                        }

                        // Hide main host profile image if host is on a seat, show seat icon only
                        if (isHostOnSeat) {
                            binding.mainHostProfileImage.setVisibility(GONE);
                            binding.mainHostAvatarFrame.setVisibility(GONE);
                            binding.imgHostReaction.setVisibility(GONE);
                            binding.mainHostSeatIcon.setVisibility(View.VISIBLE);
                            binding.mainHostnameCount.setVisibility(GONE); // Hide name when host is on seat
                            binding.ivMute.setVisibility(GONE); // Hide mute icon on main seat
                        } else {
                            binding.mainHostProfileImage.setVisibility(View.VISIBLE);
                            // Show avatar frame only if host has one
                            if (sessionManager.getUser().getAvatarFrameImage() != null && !sessionManager.getUser().getAvatarFrameImage().isEmpty()) {
                                binding.mainHostAvatarFrame.setVisibility(View.VISIBLE);
                            } else {
                                binding.mainHostAvatarFrame.setVisibility(GONE);
                            }
                            binding.imgHostReaction.setVisibility(View.VISIBLE);
                            binding.mainHostSeatIcon.setVisibility(GONE);
                            binding.mainHostnameCount.setVisibility(View.VISIBLE); // Show name when host is on main seat
                            // Show mute icon on main seat if muted
                            if (viewModel.isMuted) {
                                binding.ivMute.setVisibility(View.VISIBLE);
                            } else {
                                binding.ivMute.setVisibility(GONE);
                            }
                        }

                        if (audioRoomCoupleController != null) {
                            audioRoomCoupleController.setMainHostAnchor(binding.imgUser1, sessionManager.getUser().getId(), !isHostOnSeat);
                        }

                        if (viewModel.isMuted) {
                            // Keep the current physical audio route even when seat/admin updates refresh the UI.
                            setAudioOutputRoute();
                            binding.ivMute.setVisibility(GONE);
                        }

                        if (liveUser.getSeat() != null) {
                            updateSeatGridLayout(liveUser.getSeat().size());
                            seatAdapter.updateData(liveUser.getSeat());
                            if (audioRoomCoupleController != null) {
                                audioRoomCoupleController.onSeatDataChanged(liveUser.getSeat());
                            }
                        }
                        updateRealTimeViewCount();
                    }
                }
            });
        }

        @Override
        public void onBlock(Object[] args) {
            Log.d(TAG, "onBlock: " + args[0].toString());
            runOnUiThread(() -> {
                if (args[0] != null) {
                    Object data = args[0];
                    try {
                        JSONObject jsonObject = new JSONObject(data.toString());
                        // #region debug-point F:host-onblock
                        reportAudioRoomLagDebug("F", "HostLiveAudioActivity.onBlock",
                                "[DEBUG] host onBlock received", jsonObject);
                        // #endregion
                        // ✅ Room-scope guard: "blockedList" is dispatched on the GLOBAL
                        // socket to every active handler. Ignore events for a different
                        // room so the user is not wrongly ejected from the room they are
                        // currently viewing.
                        String eventRoomId = jsonObject.optString("liveStreamingId", "");
                        if (!TextUtils.isEmpty(eventRoomId)
                                && !eventRoomId.equals(getActiveLiveStreamingId())) {
                            Log.d(TAG, "onBlock: ignoring event for different room " + eventRoomId);
                            return;
                        }
                        JSONArray blockedList = jsonObject.getJSONArray("blocked");
                        for (int i = 0; i < blockedList.length(); i++) {
                            Log.d(TAG, "block user : " + blockedList.get(i).toString());
                            if (blockedList.get(i).toString().equals(sessionManager.getUser().getId())) {
                                Toast.makeText(HostLiveAudioActivity.this, getString(R.string.you_are_blocked_by_host), Toast.LENGTH_SHORT).show();
                                new Handler(Looper.myLooper()).postDelayed(() -> confirmedEndLive(), 500);
                            }
                        }

                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                }
            });

        }


        @Override
        public void onBanned(Object[] args) {
            Log.d(TAG, "onBanned: " + args[0].toString());
            runOnUiThread(() -> {
                if (args[0] != null) {
                    Object data = args[0];
                    try {
                        JSONObject jsonObject = new JSONObject(data.toString());
                        // #region debug-point F:host-onbanned
                        reportAudioRoomLagDebug("F", "HostLiveAudioActivity.onBanned",
                                "[DEBUG] host onBanned received", jsonObject);
                        // #endregion
                        // ✅ Room-scope guard: only react to a ban targeting the room the
                        // user is currently viewing, so a ban from a different (e.g.
                        // backgrounded) room cannot eject them from the active room.
                        String eventRoomId = jsonObject.optString("liveStreamingId", "");
                        if (!TextUtils.isEmpty(eventRoomId)
                                && !eventRoomId.equals(getActiveLiveStreamingId())) {
                            Log.d(TAG, "onBanned: ignoring event for different room " + eventRoomId);
                            return;
                        }
                        JSONArray blockedList = jsonObject.getJSONArray("blocked");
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

                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                }
            });
        }

        @Override
        public void onBannedUserList(Object[] args) {
            Log.d(TAG, "onBannedUserList: ");
            if (args[0] != null) {
                try {
                    blockUserList = new JSONArray(args[0].toString());
                } catch (JSONException e) {
                    throw new RuntimeException(e);
                }
                Log.d(TAG, "createGlobal: event blockedUserList args0 " + args[0].toString());
            }
        }

        @Override
        public void onBlockUserAlert(Object[] args) {
            Log.d(TAG, "onBlockUserAlert: " + (args != null && args.length > 0 && args[0] != null ? args[0].toString() : "no payload"));
            // ⚠️ Do NOT force-exit here.
            // "blockUserAlert" is delivered on the user's PERSONAL global channel
            // (globalRoom:<userId>) with no room/user context (payload is just "Success").
            // Ejecting here would kick the user out of whatever room they are currently
            // viewing, even when the block was for a different (backgrounded) room.
            // The room-scoped, user-targeted eject is handled in onBanned().
        }

        @Override
        public void onGetUser(Object[] args) {
            Log.d(TAG, "onGetUser: " + args[0].toString());
            runOnUiThread(() -> {
                if (args[0] != null) {
                    String data = args[0].toString();
                    JsonParser parser = new JsonParser();
                    JsonElement mJson = parser.parse(data);
                    Gson gson = new Gson();
                    GuestProfileRoot.User userData = gson.fromJson(mJson, GuestProfileRoot.User.class);

                    if (userData != null) {
                        doUserTask(userData, userListPosition, viewerListItem);
                    }
                    customDialogClass.dismiss();
                }
            });
        }

        @Override
        public void onGetUser2(Object[] args) {
            runOnUiThread(() -> {
                if (args[0] != null) {
                    String data = args[0].toString();
                    JsonParser parser = new JsonParser();
                    JsonElement mJson = parser.parse(data);
                    Gson gson = new Gson();
                    GuestProfileRoot.User userData = gson.fromJson(mJson, GuestProfileRoot.User.class);

                    if (userData != null) {
                        // Ignore responses that don't match the profile we
                        // requested (prevents wrong badge/info when several
                        // official users' profiles are opened quickly).
                        if (pendingProfileUserId != null
                                && userData.getUserId() != null
                                && !pendingProfileUserId.equals(userData.getUserId())) {
                            Log.d(TAG, "onGetUser2: ignoring mismatched profile response for "
                                    + userData.getUserId() + " (expected " + pendingProfileUserId + ")");
                            return;
                        }
                        if (!isFinishing()) {
                            boolean isTargetHost = isRoomOwner(userData, liveUser.getLiveUserId());
                            boolean isTargetAdmin = adminPermissionManager != null
                                    && adminPermissionManager.isAdmin(liveUser.getLiveStreamingId(), userData.getUserId(), userData.getId());
                            boolean isCurrentUserHost = sessionManager.getUser().getId().equals(liveUser.getLiveUserId());
                            
                            boolean canMute = isCurrentUserHost || (adminPermissionManager != null && adminPermissionManager.hasPermission(liveUser.getLiveStreamingId(), sessionManager.getUser().getId(), sessionManager.getUser().getId(), com.live.luplive.live.model.AdminPermissionManager.PERM_USER_MUTE));
                            boolean canKick = isCurrentUserHost || (adminPermissionManager != null && adminPermissionManager.hasPermission(liveUser.getLiveStreamingId(), sessionManager.getUser().getId(), sessionManager.getUser().getId(), com.live.luplive.live.model.AdminPermissionManager.PERM_USER_KICK));

                            boolean isTargetMember = isCurrentUserHost
                                    || isUserInMembersList(liveUser.getMembers(), userData);

                            if (isTargetHost) {
                                userProfileBottomSheet.show(false, userData, liveUser.getLiveStreamingId(), false, isCurrentUserHost, isTargetAdmin, isTargetHost, canMute, canKick, false, false, isTargetMember);
                            } else {
                                userProfileBottomSheet.show(false, userData, "", false, isCurrentUserHost, isTargetAdmin, isTargetHost, canMute, canKick, false, false, isTargetMember);
                            }
                        }
                    }
                    customDialogClass.dismiss();
                }
            });

        }

        @Override
        public void onInvite(Object[] args) {

        }

        @Override
        public void onLiveEnd(Object[] argr) {

        }

        @Override
        public void onReactionReceived(Object[] args1) {
            handleReactionReceived(args1);
        }

        @Override
        public void onRoomNameChange(Object[] args) {
            runOnUiThread(() -> {
                try {
                    JSONObject jsonObject = new JSONObject(args[0].toString());
                    if (jsonObject.has("adminUpdate") && jsonObject.getBoolean("adminUpdate")) {
                        String liveStreamingId = jsonObject.optString("liveStreamingId");
                        String targetUserId = jsonObject.optString("userId");
                        if (liveUser != null && liveStreamingId.equals(liveUser.getLiveStreamingId())) {
                            if (jsonObject.has("permissions")) {
                                org.json.JSONArray permsArray = jsonObject.getJSONArray("permissions");
                                java.util.List<String> permissionsList = new java.util.ArrayList<>();
                                for (int i = 0; i < permsArray.length(); i++) {
                                    permissionsList.add(permsArray.getString(i));
                                }
                                if (adminPermissionManager != null) {
                                    adminPermissionManager.updatePermissions(liveStreamingId, targetUserId, permissionsList);
                                }
                            } else {
                                if (adminPermissionManager != null) {
                                    adminPermissionManager.removeAdminRole(liveStreamingId, targetUserId);
                                }
                            }
                            if (targetUserId.equals(pendingAdminRollbackUserId)) {
                                clearPendingAdminPermissionRollback();
                            }
                            updateMusicControlVisibility();
                            if (seatAdapter != null) {
                                seatAdapter.notifyDataSetChanged();
                            }
                        }
                        return;
                    }
                    binding.tvName.setText(jsonObject.getString("roomName"));
                    liveUser.setRoomName(jsonObject.getString("roomName"));
                } catch (JSONException e) {
                    e.printStackTrace();
                }
            });
        }

        @Override
        public void onRoomImageChange(Object[] args) {
            runOnUiThread(() -> {
                liveUser.setRoomImage(args[0].toString());
                Glide.with(HostLiveAudioActivity.this).load(args[0].toString()).into(binding.imgProfile);
            });
        }
    };

    private void handleReactionReceived(Object[] args1) {

        runOnUiThread(() -> {
            if (args1[0] != null) {
                try {
                    Log.d(TAG, "========== REACTION RECEIVED ==========");
                    Log.d(TAG, "Raw reaction data: " + args1[0].toString());
                    
                    JSONObject jsonObject = new JSONObject(args1[0].toString());
                    String imageUrl = jsonObject.getString("image");
                    int position = jsonObject.getInt("position");
                    
                    Log.d(TAG, "Parsed - Position: " + position + ", Image: " + imageUrl);
                    Log.d(TAG, "Current hostSeatPosition: " + hostSeatPosition);
                    
                    if (position == -1) {
                        // Viewer reaction in comment section
                        Log.d(TAG, "Processing as VIEWER reaction in comment section");
                        UserRoot.User user = new Gson().fromJson(jsonObject.getString("user"), UserRoot.User.class);
                        LiveStramComment liveStramComment = new LiveStramComment("", user, false, liveUser.getLiveStreamingId(), jsonObject.getString("image"), "reaction", "");
                        viewModel.liveStramCommentAdapter.addSingleComment(liveStramComment);
                        scrollAdapterLogic();

                    } else if (position == -2) {
                        // Host on main seat (top position) - show big reaction
                        Log.d(TAG, "Processing as HOST MAIN SEAT reaction - showing on imgHostReaction");
                        hostReaction.setReaction(binding.imgHostReaction, imageUrl, 7000, this);
                        Log.d(TAG, "handleReactionReceived: Host main seat ===> " + position);
                        
                    } else if (position >= 0) {
                        // Host or user on specific seat (0-7)
                        String reactionImage = jsonObject.getString("image");
                        
                        Log.d(TAG, "Processing as SEAT reaction - position=" + position + ", hostSeatPosition=" + hostSeatPosition);
                        
                        // Set reaction on seat adapter
                        if (position < seatAdapter.getList().size()) {
                            PkAudioLiveUserRoot.UsersItem.SeatItem seatItem = seatAdapter.getList().get(position);
                            int agoraUid = seatItem.getAgoraUid();
                            
                            Log.d(TAG, "Seat " + position + " - agoraUid=" + agoraUid + ", userId=" + seatItem.getUserId());
                            
                            // If this is host's seat and agoraUid is 0, use position-based method
                            if (position == hostSeatPosition && agoraUid == 0) {
                                seatAdapter.setReactionByPosition(position, reactionImage);
                                Log.d(TAG, "Set reaction on HOST SEAT " + position + " by position (agoraUid was 0)");
                            } else {
                                // For other users with valid agoraUid, use uid-based method
                                seatAdapter.setReaction(agoraUid, reactionImage);
                                Log.d(TAG, "Set reaction on seat " + position + " with agoraUid=" + agoraUid);
                            }
                        } else {
                            Log.e(TAG, "ERROR: Position " + position + " is out of bounds! Seat list size: " + seatAdapter.getList().size());
                        }
                    }
                    Log.d(TAG, "========== REACTION PROCESSING COMPLETE ==========");
                } catch (JSONException e) {
                    Log.e(TAG, "handleReactionReceived error: " + e.getMessage(), e);
                }
            } else {
                Log.w(TAG, "handleReactionReceived called with null args");
            }
        });
    }

    private static class ReactionRunner {
        final Handler handler = new Handler(Looper.getMainLooper());
        Runnable currentTask;
        boolean isRunning;

        void setReaction(ImageView iv, String imageUrl, int duration, Context ctx) {
            Log.d(TAG, "ReactionRunner.setReaction: imageUrl=" + imageUrl + ", iv=" + iv + ", isRunning=" + isRunning);
            
            // Cancel any ongoing reaction
            if (isRunning && currentTask != null) {
                handler.removeCallbacks(currentTask);
                iv.setImageDrawable(null);
                isRunning = false;
            }

            isRunning = true;
            
            // Use asDrawable() instead of asGif() to support both GIF and WebP
            Glide.with(ctx)
                    .asDrawable()
                    .load(imageUrl)
                    .listener(new RequestListener<Drawable>() {
                        @Override
                        public boolean onLoadFailed(@Nullable GlideException e, @Nullable Object model, @NonNull Target<Drawable> target, boolean isFirstResource) {
                            Log.e(TAG, "ReactionRunner: Glide load failed", e);
                            isRunning = false;
                            return false;
                        }

                        @Override
                        public boolean onResourceReady(@NonNull Drawable resource, @NonNull Object model, Target<Drawable> target, @NonNull DataSource dataSource, boolean isFirstResource) {
                            Log.d(TAG, "ReactionRunner: Glide load success, setting drawable");
                            iv.setImageDrawable(resource);
                            
                            // Start animation if it's an animated drawable
                            if (resource instanceof GifDrawable) {
                                ((GifDrawable) resource).start();
                            } else if (resource instanceof android.graphics.drawable.AnimatedImageDrawable) {
                                ((android.graphics.drawable.AnimatedImageDrawable) resource).start();
                            }

                            currentTask = () -> {
                                iv.setImageDrawable(null);
                                isRunning = false;
                            };
                            handler.postDelayed(currentTask, duration);
                            return true;
                        }
                    })
                    .into(iv);
        }
    }

    private void scrollAdapterLogic() {
        binding.rvComments.scrollToPosition(0);
    }

    @Override
    public void onBackPressed() {
        if (binding != null && binding.lytCommentInputPanel != null && binding.lytCommentInputPanel.getVisibility() == View.VISIBLE) {
            showCommentInput(false);
            return;
        }
        endLive();
    }

    private void endLive() {
        Log.d(TAG, "endLive: ==== ");
        if (!isFinishing()) {
            new PopupBuilder(this).showLiveEndPopup(new PopupBuilder.OnMultiButtonPopupLister() {
                @Override
                public void onClickContinue() {
                    PkAudioLiveUserRoot.UsersItem.AudioRoomConfig audioRoomConfig = new PkAudioLiveUserRoot.UsersItem.AudioRoomConfig();
                    audioRoomConfig.setHostMute(viewModel.isMuted ? 1 : 0);
                    if (rtcEngine() != null) {
                        rtcEngine().muteLocalAudioStream(viewModel.isMuted);
                    }
                    Log.d(TAG, "onClickCancel: === isHostMute" + viewModel.isMuted);
                    confirmedEndLive();
                }

                @Override
                public void onClickCancel() {
                    if (checkOverlayDisplayPermission()) {
                        sessionManager.saveBooleanValue("isHostKeep", true);
                        setRoomActiveStatus(true, true);
                        startService(new Intent(HostLiveAudioActivity.this, FloatingButtonService.class).putExtra("image", sessionManager.getUser().getImage()));
                        finish();
                    } else {
                        requestOverlayDisplayPermission();
                    }
                    if (rtcEngine() != null) {
                        rtcEngine().muteLocalAudioStream(viewModel.isMuted);
                    }
                    PkAudioLiveUserRoot.UsersItem.AudioRoomConfig audioRoomConfig = new PkAudioLiveUserRoot.UsersItem.AudioRoomConfig();
                    audioRoomConfig.setHostMute(viewModel.isMuted ? 1 : 0);
                    Log.d(TAG, "onClickCancel: === isHostMute" + viewModel.isMuted);
                    liveUser.setAudioRoomConfig(audioRoomConfig);
                    sessionManager.saveLiveUserForBackground(liveUser);
                    sessionManager.setIsAudioRoomBackground(true);
                    sessionManager.setIsAudioRoomExit(false);
                }
            });
        }
    }

    private void setRoomActiveStatus(boolean isActive) {
        setRoomActiveStatus(isActive, null);
    }

    private void setRoomActiveStatus(boolean isActive, @Nullable Boolean isHostExists) {
        if (liveUser == null) return;
        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("liveUserId", liveUser.getId());
        jsonObject.addProperty("isActive", isActive);
        if (isHostExists != null) {
            jsonObject.addProperty("isHostExists", isHostExists);
        }

        Call<RestResponse> call = RetrofitBuilder.create().toggleRoomStatus(jsonObject);
        call.enqueue(new Callback<RestResponse>() {
            @Override
            public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    Log.d(TAG, "Room status toggled to: " + isActive + " hostExists=" + isHostExists);
                } else {
                    Log.d(TAG, "Failed to toggle room status, response error");
                }
            }

            @Override
            public void onFailure(Call<RestResponse> call, Throwable t) {
                Log.d(TAG, "Failed to toggle room status: " + t.getMessage());
            }
        });
    }

    private void confirmedEndLive() {
        JSONObject jsonObject = new JSONObject();
        try {
            jsonObject.put("liveUserId", liveUser.getId());
            jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
        } catch (JSONException e) {
            throw new RuntimeException(e);
        }
        MySocketManager.getInstance().getSocket().emit("audioLiveHostRemove", jsonObject);
        Log.d(TAG, "confirmedEndLive: ===audioLiveHostRemove");
        
        // ✅ CRITICAL: Only leave Agora if NOT keeping in background
        if (!sessionManager.getBooleanValue("isHostKeep")) {
            if (rtcEngine() != null) {
                rtcEngine().leaveChannel();
            }
        }

        sessionManager.saveBooleanValue("isHostKeep", false);
        sessionManager.saveLiveUserForBackground(liveUser);
        sessionManager.setIsAudioRoomBackground(false);
        sessionManager.setIsAudioRoomExit(true);
        
        BaseActivity.STATUS_LIVE = false;
        finish();
    }

    // ✅ NEW: Delete audio room permanently
    private void deleteAudioRoom() {
        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("liveUserId", liveUser.getLiveUserId());
        
        Call<RestResponse> call = RetrofitBuilder.create().deleteAudioRoom(jsonObject);
        call.enqueue(new Callback<RestResponse>() {
            @Override
            public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    // ✅ Room deleted successfully
                    sessionManager.setIsAudioRoomExit(true);  // Hide video icon
                    sessionManager.saveLiveUserForBackground(null);
                    sessionManager.saveBooleanValue("isHostKeep", false);
                    sessionManager.setIsAudioRoomBackground(false);
                    
                    // Leave channel and emit socket event
                    if (rtcEngine() != null) {
                        rtcEngine().leaveChannel();
                    }
                    
                    BaseActivity.STATUS_LIVE = false;
                    
                    Toast.makeText(HostLiveAudioActivity.this, 
                        getString(R.string.your_room_deleted_successfully), Toast.LENGTH_SHORT).show();
                    Log.d(TAG, "✅ Room deleted successfully.");
                    finish();
                } else {
                    Log.w(TAG, "Failed to delete room: " + (response.body() != null ? response.body().getMessage() : "No message"));
                    Toast.makeText(HostLiveAudioActivity.this, 
                        getString(R.string.failed_to_delete_room), Toast.LENGTH_SHORT).show();
                }
            }
            
            @Override
            public void onFailure(Call<RestResponse> call, Throwable t) {
                Log.e(TAG, "Error deleting room", t);
                Toast.makeText(HostLiveAudioActivity.this, 
                    getString(R.string.something_went_wrong_text), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void joinChannel() {
        try {
            // #region debug-point C:host-join-channel-start
            JSONObject hostJoinStartData = new JSONObject();
            try {
                hostJoinStartData.put("elapsedSinceRoomOpenStart", System.currentTimeMillis() - roomOpenStartMs);
                hostJoinStartData.put("hasRtcEngine", rtcEngine() != null);
                hostJoinStartData.put("agoraUid", liveUser != null ? liveUser.getAgoraUID() : -1);
            } catch (JSONException ignored) {
            }
            reportAudioRoomLagDebug("C", "HostLiveAudioActivity.joinChannel.start",
                    "[DEBUG] Host room joinChannel started", hostJoinStartData);
            // #endregion
            if (rtcEngine() != null) {
                rtcEngine().setChannelProfile(Constants.CHANNEL_PROFILE_LIVE_BROADCASTING);

                // ✅ FIX: Voice effects (KTV/Studio/Karaoke/pitch etc.) only apply when the
                // audio profile is high-quality music. Without this, the host's selected voice
                // effect was silently ignored while seat users (who set this profile in
                // becomeHost) heard their effects working. Match the seat-user profile so the
                // host seat gets the same voice-effect support.
                rtcEngine().setAudioProfile(
                        Constants.AUDIO_PROFILE_MUSIC_HIGH_QUALITY_STEREO,
                        Constants.AUDIO_SCENARIO_GAME_STREAMING
                );

                String tkn = RtcTokenBuilderSample.mainWithUid(liveUser.getChannel() + "audio",
                        sessionManager.getSetting().getAgoraKey(),
                        sessionManager.getSetting().getAgoraCertificate(),
                        liveUser.getAgoraUID());
                rtcEngine().joinChannel(tkn, liveUser.getChannel() + "audio", "", liveUser.getAgoraUID());
                rtcEngine().muteAllRemoteAudioStreams(isRemoteAudioMuted);
                // #region debug-point C:host-join-channel-requested
                JSONObject hostJoinRequestedData = new JSONObject();
                try {
                    hostJoinRequestedData.put("elapsedSinceRoomOpenStart", System.currentTimeMillis() - roomOpenStartMs);
                    hostJoinRequestedData.put("channel", liveUser != null ? liveUser.getChannel() + "audio" : "");
                } catch (JSONException ignored) {
                }
                reportAudioRoomLagDebug("C", "HostLiveAudioActivity.joinChannel.requested",
                        "[DEBUG] Host room rtc join requested", hostJoinRequestedData);
                // #endregion
                Log.d("fatal", "onCreate: audio live" + liveUser.getChannel());
                rtcEngine().enableAudioVolumeIndication(1000, 3, true);

                // ✅ CRITICAL FIX: Set audio routing based on connected devices
                new Handler().postDelayed(() -> {
                    if (audioRouteManager != null) {
                        if (audioRouteManager.isHeadphonesConnected()) {
                            // Route to wired headphones
                            Log.d(TAG, "joinChannel: Routing to wired headphones");
                            rtcEngine().setEnableSpeakerphone(false);
                            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
                            if (am != null) {
                                am.setMode(AudioManager.MODE_IN_COMMUNICATION);
                                am.setSpeakerphoneOn(false);
                            }
                        } else if (audioRouteManager.isBluetoothConnected()) {
                            Log.d(TAG, "joinChannel: Routing to Bluetooth");
                            setAudioToBluetooth();
                        } else {
                            // Default to speaker
                            Log.d(TAG, "joinChannel: Routing to speaker");
                            rtcEngine().setEnableSpeakerphone(true);
                            AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
                            if (am != null) {
                                am.setMode(AudioManager.MODE_IN_COMMUNICATION);
                                am.setSpeakerphoneOn(true);
                            }
                        }
                    } else {
                        // Fallback if audioRouteManager is null
                        rtcEngine().setEnableSpeakerphone(true);
                    }
                }, 300);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void startBroadcast() {

        Log.d(TAG, "startBroadcast: ");
        try {
            if (rtcEngine() != null) {
                rtcEngine().setClientRole(Constants.CLIENT_ROLE_BROADCASTER);
                rtcEngine().enableAudio();
                rtcEngine().disableVideo();
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private String buildAbsoluteEntryUrl(String entryLink) {
        if (TextUtils.isEmpty(entryLink)) {
            return "";
        }
        if (entryLink.startsWith("http://") || entryLink.startsWith("https://")) {
            return entryLink;
        }
        return BuildConfig.BASE_URL + entryLink;
    }

    private void triggerLocalHostEntryEffectWhenReady() {
        if (sessionManager == null || sessionManager.getUser() == null || audioRoomHandler == null) {
            return;
        }
        try {
            String entrySvga = sessionManager.getUser().getSvgaImage();
            String avatarFrame = sessionManager.getUser().getAvatarFrameImage();
            if (TextUtils.isEmpty(entrySvga) && TextUtils.isEmpty(avatarFrame)) {
                return;
            }

            JSONObject selfEntry = new JSONObject();
            selfEntry.put("userId", sessionManager.getUser().getId());
            selfEntry.put("userName", sessionManager.getUser().getName() != null ? sessionManager.getUser().getName() : "");
            selfEntry.put("image", sessionManager.getUser().getImage() != null ? sessionManager.getUser().getImage() : "");
            selfEntry.put("avatarFrame", avatarFrame != null ? avatarFrame : "");
            selfEntry.put("entrySvga", entrySvga != null ? entrySvga : "");
            selfEntry.put("isUserBackgroundLive", sessionManager.getIsUserBackgroundLive());
            final String selfEntryPayload = selfEntry.toString();
            final String absoluteEntryUrl = buildAbsoluteEntryUrl(entrySvga);

            Runnable enqueueSelfEntry = new Runnable() {
                @Override
                public void run() {
                    if (isFinishing() || isDestroyed()) {
                        return;
                    }
                    if (!hasWindowFocus()) {
                        Log.d(TAG, "triggerLocalHostEntryEffectWhenReady waiting for window focus");
                        new Handler(Looper.getMainLooper()).postDelayed(this, 350);
                        return;
                    }
                    Log.d(TAG, "triggerLocalHostEntryEffectWhenReady enqueue self entry");
                    audioRoomHandler.onView(new Object[]{null, selfEntryPayload});
                }
            };

            if (!TextUtils.isEmpty(absoluteEntryUrl)) {
                Log.d(TAG, "triggerLocalHostEntryEffectWhenReady prewarm " + absoluteEntryUrl);
                SvgaCacheManager.ensureCached(
                        absoluteEntryUrl,
                        HostLiveAudioActivity.this,
                        () -> runOnUiThread(enqueueSelfEntry),
                        () -> runOnUiThread(enqueueSelfEntry)
                );
            } else {
                runOnUiThread(enqueueSelfEntry);
            }
        } catch (JSONException e) {
            Log.e(TAG, "triggerLocalHostEntryEffectWhenReady failed", e);
        }
    }

    private void scheduleDeferredHostRoomOpenWork(ReactionsViewModel reactionsViewModel) {
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            if (isFinishing() || isDestroyed()) {
                return;
            }
            try {
                if (sessionManager != null && sessionManager.getUser() != null) {
                    fetchHostBadgesAndTags(sessionManager.getUser().getUniqueId());
                }
                if (giftViewModel != null) {
                    giftViewModel.initEmojiSheet(this);
                    giftViewModel.getGiftCategory();
                }
                if (bottomSheetReactions != null && reactionsViewModel != null) {
                    reactionsViewModel.loadReactions(bottomSheetReactions::loadData);
                }
                initializeAudioRouteManager();
                setAudioOutputRoute();
                restoreHostMusicState();
            } catch (Exception e) {
                Log.e(TAG, "scheduleDeferredHostRoomOpenWork failed", e);
            }
        }, 350);
    }

    private void restoreHostMusicState() {
        try {
            SharedPreferences pref = getSharedPreferences("lup_music", MODE_PRIVATE);
            String savedJson = pref.getString("saved_playlist", null);
            if (savedJson != null && !savedJson.isEmpty()) {
                java.lang.reflect.Type type = new com.google.gson.reflect.TypeToken<ArrayList<MusicModel>>(){}.getType();
                ArrayList<MusicModel> cachedList = new Gson().fromJson(savedJson, type);
                if (cachedList != null) {
                    addedMusicList.clear();
                    addedMusicList.addAll(cachedList);
                }
            }

            currentPlayingMusicId = pref.getString("current_playing_id", null);
            isMusicPaused = pref.getBoolean("is_music_paused", true);

            if (currentPlayingMusicId != null && !addedMusicList.isEmpty()) {
                new Handler(Looper.getMainLooper()).postDelayed(() -> {
                    if (activeMixerSheet != null && activeMixerSheet.isAdded()) {
                        MusicModel currentTrack = null;
                        for (MusicModel m : addedMusicList) {
                            if (m.getId().equals(currentPlayingMusicId)) {
                                currentTrack = m;
                                break;
                            }
                        }
                        if (currentTrack != null) {
                            activeMixerSheet.setCurrentTrack(currentTrack);
                            activeMixerSheet.setPlaying(!isMusicPaused);
                        }
                    }
                }, 200);
            }
        } catch (Exception e) {
            Log.e(TAG, "Playlist restore error: " + e.getMessage());
        }
    }

    @SuppressLint("SetTextI18n")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        overridePendingTransition(0, 0);
        if (getWindow() != null) {
            getWindow().setWindowAnimations(0);
        }
        roomOpenStartMs = System.currentTimeMillis();
        // #region debug-point C:host-create
        JSONObject hostCreateData = new JSONObject();
        try {
            hostCreateData.put("activity", "HostLiveAudioActivity");
            hostCreateData.put("savedInstanceStateNull", savedInstanceState == null);
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("C", "HostLiveAudioActivity.onCreate",
                "[DEBUG] Host room onCreate entered", hostCreateData);
        // #endregion

        binding = DataBindingUtil.setContentView(this, R.layout.activity_host_live_audio);
        KeyboardUtil.liftBottomBarForIme(binding.lytCommentInputPanel, 0f);
        registerCommentImagePicker();
        initCommentInputPanel();
        updateSpeakerMuteUi();
        
        // Host can see music button - keep it visible in more sheet, not main screen
        binding.btnMusic.setVisibility(GONE);
        
        MySocketManager.getInstance().addAudioRoomHandler(audioRoomHandler);
        MySocketManager.getInstance().addSocketConnectHandler(socketConnectHandler);
        

        
        giftReceiveAdapter = new GiftReceiveAdapter(HostLiveAudioActivity.this);

        viewModel = new ViewModelProvider(this, new ViewModelFactory(new HostLiveViewModel()).createFor()).get(HostLiveViewModel.class);
        giftViewModel = new ViewModelProvider(this, new ViewModelFactory(new EmojiSheetViewModel()).createFor()).get(EmojiSheetViewModel.class);
        ReactionsViewModel reactionsViewModel = new ViewModelProvider(this, new ViewModelFactory(new ReactionsViewModel()).createFor()).get(ReactionsViewModel.class);
        sessionManager = new SessionManager(this);
        LuckyBagUiHelper.refreshBroadcastBanners(sessionManager);
        BroadcastBannerSwipeHelper.attach(binding.lytLuckyGift,
                () -> audioRoomHandler.dismissBroadcastBannerImmediate());
        hostAPICall = new HostAPICall(this, "audio");
        binding.setViewModel(viewModel);

        emojiBottomsheetFragment = new EmojiBottomSheetFragment(true);

        bottomSheetReactions = new BottomSheetReactions(this);

        LinearLayoutManager layoutManager = new LinearLayoutManager(this);
        layoutManager.setStackFromEnd(false);   // anchor at bottom
        layoutManager.setReverseLayout(true); // natural order
        binding.rvComments.setLayoutManager(layoutManager);

        userProfileBottomSheet = new UserProfileBottomSheet(this);
        userProfileBottomSheet.setOnUserTapListener(new UserProfileBottomSheet.OnUserTapListener() {
            @Override
            public void onSetAdminClick(GuestProfileRoot.User user) {
                if (liveUser == null || adminPermissionManager == null || user == null) {
                    Toast.makeText(HostLiveAudioActivity.this, "Cannot set admin right now.", Toast.LENGTH_SHORT).show();
                    return;
                }
                String targetUserId = user.getUserId();
                if (targetUserId == null || targetUserId.isEmpty()) {
                    targetUserId = user.getId();
                }
                if (targetUserId == null || targetUserId.isEmpty()) {
                    Toast.makeText(HostLiveAudioActivity.this, "Cannot set admin for this user.", Toast.LENGTH_SHORT).show();
                    return;
                }
                final String adminTargetId = targetUserId;
                captureAdminPermissionRollback(adminTargetId);
                try {
                    new com.live.luplive.live.bottomsheet.BottomSheetAdminSetting(HostLiveAudioActivity.this, liveUser.getLiveStreamingId(), adminTargetId, user.getName(), adminPermissionManager, permissions -> {
                        Log.d(TAG, "onSaved called - userId: " + adminTargetId + ", permissions: " + (permissions != null ? permissions.size() : 0));
                        emitAdminPermissionUpdate(adminTargetId, permissions);
                    });
                } catch (Exception e) {
                    Log.e(TAG, "Failed to open admin settings", e);
                    Toast.makeText(HostLiveAudioActivity.this, "Cannot open admin settings.", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onRemoveAdminClick(GuestProfileRoot.User user) {
                Log.d(TAG, "🔥 onRemoveAdminClick called - userId: " + user.getUserId());
                if (liveUser != null && adminPermissionManager != null) {
                    String targetUserId = resolveProfileUserId(user);
                    captureAdminPermissionRollback(targetUserId);
                    adminPermissionManager.removeAdminRole(liveUser.getLiveStreamingId(), targetUserId);
                    Toast.makeText(HostLiveAudioActivity.this, user.getName() + " is no longer an Admin.", Toast.LENGTH_SHORT).show();
                    emitAdminPermissionUpdate(targetUserId, new java.util.ArrayList<>());
                }
            }

            @Override
            public void onSeatActionClick(GuestProfileRoot.User user) {
                // Host profile sheet does not use the admin-only seat action shortcut.
            }

            @Override
            public void onMuteClick(GuestProfileRoot.User user) {
                if (liveUser == null) return;
                int pos = findSeatPositionForProfileUser(user);
                PkAudioLiveUserRoot.UsersItem.SeatItem targetSeat = pos >= 0 ? liveUser.getSeat().get(pos) : null;

                if (targetSeat != null) {
                    int currentMute = targetSeat.isMute();
                    if (currentMute == 1) {
                        Toast.makeText(HostLiveAudioActivity.this, "User has muted themselves. You cannot unmute them.", Toast.LENGTH_SHORT).show();
                        return;
                    }

                    JsonObject jsonObject = new JsonObject();
                    jsonObject.addProperty("position", pos);
                    jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                    jsonObject.addProperty("liveUserId", liveUser.getLiveUserId());
                    jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                    jsonObject.addProperty("agoraId", targetSeat.getAgoraUid());
                    jsonObject.addProperty("mutedUserId", targetSeat.getUserId());

                    if (currentMute == 2) {
                        jsonObject.addProperty("mute", 0);
                        targetSeat.setMute(0);
                        Toast.makeText(HostLiveAudioActivity.this, "User unmuted.", Toast.LENGTH_SHORT).show();
                    } else {
                        jsonObject.addProperty("mute", 2);
                        targetSeat.setMute(2);
                        Toast.makeText(HostLiveAudioActivity.this, "User muted.", Toast.LENGTH_SHORT).show();
                    }
                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_MUTE_SEAT, jsonObject);
                } else {
                    Toast.makeText(HostLiveAudioActivity.this, "User is not on a seat.", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onKickClick(GuestProfileRoot.User user) {
                if (liveUser == null) return;
                
                int pos = findSeatPositionForProfileUser(user);
                String targetId = resolveProfileUserId(user);

                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", pos);
                jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.addProperty("removedUserID", targetId);
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, jsonObject);
                Toast.makeText(HostLiveAudioActivity.this, user.getName() + " kicked out.", Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onLockClick(GuestProfileRoot.User user) {
                int pos = findSeatPositionForProfileUser(user);
                if (pos < 0 || liveUser == null || liveUser.getSeat() == null) {
                    Toast.makeText(HostLiveAudioActivity.this, "User is not on a seat.", Toast.LENGTH_SHORT).show();
                    return;
                }
                PkAudioLiveUserRoot.UsersItem.SeatItem seatItem = liveUser.getSeat().get(pos);
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", pos);
                jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                jsonObject.addProperty("lock", !seatItem.isLock());
                jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LOCK_SEAT, jsonObject);
                Toast.makeText(HostLiveAudioActivity.this, seatItem.isLock() ? "Seat unlocked." : "Seat locked.", Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onBanRoomClick(GuestProfileRoot.User user) {
                if (liveUser == null || user == null) return;
                String targetId = resolveProfileUserId(user);
                if (targetId == null || targetId.isEmpty()) return;
                int pos = findSeatPositionForProfileUser(user);
                JsonObject kick = new JsonObject();
                kick.addProperty("position", pos);
                kick.addProperty("liveUserMongoId", liveUser.getId());
                kick.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                kick.addProperty("removedUserID", targetId);
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, kick);
                blockedUsersList.put(targetId);
                try {
                    JSONObject jsonObject1 = new JSONObject();
                    jsonObject1.put("blocked", blockedUsersList);
                    jsonObject1.put("type", "block");
                    jsonObject1.put("liveStreamingId", liveUser.getLiveStreamingId());
                    jsonObject1.put("blockedUserId", targetId);
                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_UPDATE_BLOCKED_LIST, jsonObject1);
                    Toast.makeText(HostLiveAudioActivity.this, user.getName() + " banned from room.", Toast.LENGTH_SHORT).show();
                } catch (JSONException e) {
                    e.printStackTrace();
                }
            }

            @Override
            public void onRemoveFromSeatClick(GuestProfileRoot.User user) {
                if (liveUser == null || user == null) return;
                int pos = findSeatPositionForProfileUser(user);
                if (pos < 0) {
                    Toast.makeText(HostLiveAudioActivity.this, "User is not on a seat.", Toast.LENGTH_SHORT).show();
                    return;
                }
                String targetId = resolveProfileUserId(user);
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", pos);
                jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.addProperty("userId", sessionManager.getUser().getId());
                jsonObject.addProperty("removedUserID", targetId);
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, jsonObject);
                Toast.makeText(HostLiveAudioActivity.this, user.getName() + " removed from seat.", Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onBlockClick(GuestProfileRoot.User user) {
                // Already handled by UserProfileBottomSheet if listener is null,
                // but we can implement it here if needed.
                String targetId = user.getUserId();
                new com.live.luplive.retrofit.UserApiCall(HostLiveAudioActivity.this).blockUnblock(targetId, new com.live.luplive.retrofit.UserApiCall.OnBlockUnblockListener() {
                    @Override
                    public void onBlockSuccess() {
                        Toast.makeText(HostLiveAudioActivity.this, "Blocked successfully", Toast.LENGTH_SHORT).show();
                    }
                    @Override
                    public void onUnblockSuccess() {
                        Toast.makeText(HostLiveAudioActivity.this, "Unblocked successfully", Toast.LENGTH_SHORT).show();
                    }
                });
            }
        });
        binding.rvComments.scrollToPosition(
                viewModel.liveStramCommentAdapter.getItemCount() - 1
        );
        viewModel.initLister();

        gridLayoutManager = new GridLayoutManager(this, 4);
        binding.rvSeat.setLayoutManager(gridLayoutManager);
        adminPermissionManager = new com.live.luplive.live.model.AdminPermissionManager(this);
        seatAdapter = new SeatAdapter(HostLiveAudioActivity.this, sessionManager);
        audioRoomCoupleController = new AudioRoomCoupleController(this, sessionManager, binding.rvSeat, binding.coupleOverlay);
        audioRoomCoupleController.setCoupleInsetListener(seatAdapter::setCouplePartnerImages);
        audioRoomCoupleController.setMainHostAnchor(binding.imgUser1, sessionManager.getUser().getId(), hostSeatPosition == -1);
        binding.rvSeat.setAdapter(seatAdapter);
        updateSeatGridLayout(liveUser != null && liveUser.getSeat() != null ? liveUser.getSeat().size() : 0);
        updateSeatGridLayout(liveUser != null && liveUser.getSeat() != null ? liveUser.getSeat().size() : 0);
        
        // ✅ Update music control visibility based on permissions
        updateMusicControlVisibility();

        if (isMyServiceRunning()) {
            stopService(new Intent(HostLiveAudioActivity.this, FloatingButtonService.class));
        }

        Intent intent = getIntent();

        if (intent != null) {
            String data = intent.getStringExtra(Const.DATA);
            String privacy = intent.getStringExtra(Const.PRIVACY);

            if (data != null && !data.isEmpty() && !data.equals("null")) {
                liveUser = new Gson().fromJson(data, PkAudioLiveUserRoot.UsersItem.class);
                // Admin permission manager is already initialized
            }
        }

        if (liveUser == null) {
            liveUser = sessionManager.getLiveUserForBackground();
        }

        if (liveUser == null) {
            Toast.makeText(this, "Error loading room data", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }

        liveUser.setAudio(true);
        sessionManager.saveLiveUserForBackground(liveUser);
        sessionManager.setIsAudioRoomBackground(true);
        sessionManager.setIsAudioRoomExit(false);

        liveUser.setAgoraUID(1);
        binding.tvRcoins.setText(RayziUtils.formatCoin(liveUser.getRCoin()));

        if (sessionManager.getIsAudioRoomExit()) {
                    Call<RestResponse> call = RetrofitBuilder.create().getNotification(sessionManager.getUser().getId());
                    call.enqueue(new Callback<>() {
                        @Override
                        public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                            if (response.isSuccessful() && response.body() != null) {
                                RestResponse responseBody = response.body();
                                if (responseBody.isStatus()) {
                                    Log.d(TAG, "Notifications retrieved successfully.");
                                } else {
                                    Log.w(TAG, "Failed to fetch notifications: " + responseBody.getMessage());
                                }
                            } else {
                                Log.w(TAG, "Unsuccessful response, code: " + response.code());
                            }
                        }

                        @Override
                        public void onFailure(Call<RestResponse> call, Throwable t) {
                            Log.e(TAG, "Error fetching notifications", t);
                        }
                    });

                }

                assert liveUser != null;
                Log.d(TAG, "onCreate: live room id " + liveUser.getLiveStreamingId());
                JSONObject jsonObject = new JSONObject();
                try {
                    jsonObject.put("liveUserId", sessionManager.getUser().getId());
                    jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_HOST_JOIN_AUDIO_ROOM, jsonObject);
                    new Handler(Looper.getMainLooper()).postDelayed(this::fetchActiveLuckyBagIfAny, 500);
                    new Handler(Looper.getMainLooper()).postDelayed(() -> fetchActiveLuckyBagIfAny(true), 1200);
                    new Handler(Looper.getMainLooper()).postDelayed(this::triggerLocalHostEntryEffectWhenReady, 900);
                    Log.d(TAG, "onCreate: liveRoomConnect emitted...");
                    Log.d(TAG, "onCreate: hostJoinAudioRoom emitted...");
                } catch (JSONException e) {
                    throw new RuntimeException(e);
                }


                binding.tvName.setText(liveUser.getRoomName());
                RayziUtils.marqueeText(binding.tvName);

                binding.tvUniqueId.setText(getString(R.string.id) + sessionManager.getUser().getUniqueId());
                Glide.with(this).load(liveUser.getRoomImage()).apply(MainApplication.requestOptions).circleCrop().into(binding.imgProfile);

                binding.mainHostProfileImage.setUserImage(sessionManager.getUser().getImage(), sessionManager.getUser().getAvatarFrameImage(), 20);

                // Show couple partner inside the host's CP frame ring (when applicable).
                binding.mainHostProfileImage.setCouplePartner(null);
                com.live.luplive.utils.CoupleFrameResolver.resolve(
                        sessionManager.getUser().getId(),
                        sessionManager.getUser().getAvatarFrameImage(),
                        partnerImage -> {
                            if (!isFinishing() && !isDestroyed()) {
                                binding.mainHostProfileImage.setCouplePartner(partnerImage);
                            }
                        });
                
                // Load host avatar frame
                if (sessionManager.getUser().getAvatarFrameImage() != null && !sessionManager.getUser().getAvatarFrameImage().isEmpty()) {
                    Glide.with(this).load(BuildConfig.BASE_URL + sessionManager.getUser().getAvatarFrameImage()).into(binding.mainHostAvatarFrame);
                    binding.mainHostAvatarFrame.setVisibility(View.VISIBLE);
                } else {
                    binding.mainHostAvatarFrame.setVisibility(View.GONE);
                }
                
                binding.mainHostnameCount.setText(liveUser.getName());
                bindRoomOwnerStrip();
                bookedSeatItemList = liveUser.getSeat();
                if (audioRoomCoupleController != null) {
                    audioRoomCoupleController.setMainHostAnchor(binding.imgUser1, sessionManager.getUser().getId(), true);
                }

                //TODO Blocklist
                JSONObject jsonObject1 = new JSONObject();
                try {
                    jsonObject1.put("liveStreamingId", liveUser.getLiveStreamingId());
                } catch (JSONException e) {
                    throw new RuntimeException(e);
                }
                MySocketManager.getInstance().getSocket().emit(Const.LIVE_BLOCKLIST_UPDATED, jsonObject1);
                Log.d(TAG, "onCreate: LIVE_BLOCKLIST_UPDATED emitted.. " + jsonObject1.toString());

                // ✅ Set admin permission manager for badge display
                if (adminPermissionManager != null && liveUser != null) {
                    seatAdapter.setAdminPermissionManager(adminPermissionManager, liveUser.getLiveStreamingId(), liveUser.getLiveUserId());
                }
                
                seatAdapter.addData(liveUser.getSeat());
                if (audioRoomCoupleController != null) {
                    audioRoomCoupleController.onSeatDataChanged(liveUser.getSeat());
                }

        rtcStatsView = findViewById(R.id.single_host_rtc_stats);
        initLister();
        joinChannel();
        BaseActivity.STATUS_LIVE = true;
        startBroadcast();
        setRoomActiveStatus(true, true); // Activate room when host joins
        scheduleDeferredHostRoomOpenWork(reactionsViewModel);
        if (liveUser.getBackground() != null && !liveUser.getBackground().isEmpty()) {
            Log.d(TAG, "onCreate:  ====> " + liveUser.getBackground());
            Glide.with(HostLiveAudioActivity.this).load(liveUser.getBackground()).thumbnail(Glide.with(HostLiveAudioActivity.this).load(BuildConfig.BASE_URL + liveUser.getBackground())).placeholder(R.drawable.default_bg_audioroom).into(binding.mainImg);
        } else {
            Glide.with(HostLiveAudioActivity.this).load(R.drawable.default_bg_audioroom).into(binding.mainImg);
        }

        binding.rvGift.setAdapter(giftReceiveAdapter);
        binding.tvViewUserCount.setText("1");
        binding.tvNoOneJoined.setVisibility(View.GONE);

        if (liveUser.getRoomWelcome() != null) {
            viewModel.liveStramCommentAdapter.addSingleComment(null);
            LiveStramComment liveStreamComment1 = new LiveStramComment("Announcement : " + liveUser.getRoomWelcome(), sessionManager.getUser(), true, liveUser.getLiveStreamingId(), "", "comment", "");
            viewModel.liveStramCommentAdapter.addSingleComment(liveStreamComment1);
        } else {
            viewModel.liveStramCommentAdapter.addSingleComment(null);
            LiveStramComment liveStreamComment1 = new LiveStramComment(getString(R.string.announcement_welcome_to_room), sessionManager.getUser(), true, liveUser.getLiveStreamingId(), "", "comment", "");
            viewModel.liveStramCommentAdapter.addSingleComment(liveStreamComment1);
        }

        if (rtcEngine() != null) {
            rtcEngine().muteLocalAudioStream(false);
        }

        if (sessionManager.getLiveUserForBackground() != null && sessionManager.getLiveUserForBackground().getAudioRoomConfig() != null) {
            int isMuted = sessionManager.getLiveUserForBackground().getAudioRoomConfig().isHostMute();
            viewModel.isMuted = isMuted != 0;
            if (rtcEngine() != null) {
                rtcEngine().muteLocalAudioStream(viewModel.isMuted);
            }
            Log.e(TAG, "initLister: >>>>>>>>>>>>>  " + viewModel.isMuted);
            JsonObject muteObj = new JsonObject();
            muteObj.addProperty("position", -1);
            muteObj.addProperty("liveUserMongoId", liveUser.getId());
            muteObj.addProperty("liveUserId", liveUser.getLiveUserId());
            Log.d(TAG, "onMuteMic: liveUser.getLiveStreamingId() === " + liveUser.getLiveStreamingId());
            muteObj.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
            muteObj.addProperty("agoraId", liveUser.getAgoraUID());

            muteObj.addProperty("mute", (viewModel.isMuted) ? 1 : 0);
            muteObj.addProperty("mutedUserId", sessionManager.getUser().getId());
            MySocketManager.getInstance().getSocket().emit(Const.EVENT_MUTE_SEAT, muteObj);
            Log.d(TAG, "onCreate: hostMute===" + viewModel.isMuted);
            if (viewModel.isMuted) {
                binding.ivMute.setVisibility(View.VISIBLE);
                binding.btnMute.setImageDrawable(ContextCompat.getDrawable(HostLiveAudioActivity.this, R.drawable.ic_mute));
            } else {
                setAudioOutputRoute();
                binding.ivMute.setVisibility(GONE);
                binding.btnMute.setImageDrawable(ContextCompat.getDrawable(HostLiveAudioActivity.this, R.drawable.ic_unmute));
            }
            // ✅ FIX: Don't null out background data here — we still need it if the
            // activity is recreated. Clear the audioRoomConfig so mute is NOT re-applied
            // on next start. Let confirmedEndLive() handle the full cleanup.
            liveUser.setAudioRoomConfig(null);
            sessionManager.saveLiveUserForBackground(liveUser);

        }

    }


// Replace your initializeAudioRouteManager() method with this:

    private void initializeAudioRouteManager() {
        // ✅ FIX: Request BLUETOOTH_CONNECT permission at runtime (required for Android 12+)
        // Without this, AudioRouteManager cannot detect Bluetooth devices
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            if (ActivityCompat.checkSelfPermission(this, Manifest.permission.BLUETOOTH_CONNECT)
                    != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(this,
                        new String[]{Manifest.permission.BLUETOOTH_CONNECT}, 9999);
            }
        }

        // Initialize Audio Route Manager (silent background routing — no toast/TTS)
        audioRouteManager = new AudioRouteManager(this, new AudioRouteManager.AudioRouteListener() {

            @Override
            public void onBluetoothConnected(String deviceName) {
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    Log.d(TAG, "Bluetooth connected silently: " + deviceName);
                    scheduleDebouncedAudioRoute(HostLiveAudioActivity.this::setAudioOutputRoute);
                });
            }

            @Override
            public void onBluetoothDisconnected() {
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    Log.d(TAG, "Bluetooth disconnected, scheduling speaker route");
                    scheduleDebouncedAudioRoute(HostLiveAudioActivity.this::setAudioToSpeaker);
                });
            }

            @Override
            public void onHeadphonesConnected() {
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    Log.d(TAG, "Headphones connected, routing silently");
                    scheduleDebouncedAudioRoute(HostLiveAudioActivity.this::setAudioToHeadphones);
                });
            }

            @Override
            public void onHeadphonesDisconnected() {
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    Log.d(TAG, "Headphones disconnected, scheduling fallback route");
                    scheduleDebouncedAudioRoute(HostLiveAudioActivity.this::applyPostHeadphoneDisconnectRoute);
                });
            }

            @Override
            public void onSpeakerMode() {
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    scheduleDebouncedAudioRoute(HostLiveAudioActivity.this::setAudioToSpeaker);
                });
            }
        });

        audioRouteManager.registerReceivers();
    }

    private void scheduleDebouncedAudioRoute(Runnable routeTask) {
        if (pendingAudioRouteApply != null) {
            audioRouteHandler.removeCallbacks(pendingAudioRouteApply);
        }
        pendingAudioRouteApply = () -> {
            if (isFinishing() || isDestroyed()) return;
            routeTask.run();
        };
        audioRouteHandler.postDelayed(pendingAudioRouteApply, AUDIO_ROUTE_DEBOUNCE_MS);
    }

    private void cancelPendingAudioRoute() {
        if (pendingAudioRouteApply != null) {
            audioRouteHandler.removeCallbacks(pendingAudioRouteApply);
            pendingAudioRouteApply = null;
        }
    }

    private void applyPostHeadphoneDisconnectRoute() {
        if (audioRouteManager != null && audioRouteManager.isBluetoothConnected()) {
            setAudioToBluetooth();
        } else {
            setAudioToSpeaker();
        }
    }

    private void setAudioOutputRoute() {
        if (audioRouteManager == null) {
            setAudioToSpeaker();
            return;
        }

        if (audioRouteManager.isBluetoothConnected()) {
            Log.d(TAG, "setAudioOutputRoute: Routing to Bluetooth");
            setAudioToBluetooth();
        } else if (audioRouteManager.isHeadphonesConnected()) {
            Log.d(TAG, "setAudioOutputRoute: Routing to Headphones");
            setAudioToHeadphones();
        } else {
            Log.d(TAG, "setAudioOutputRoute: Routing to Speaker");
            setAudioToSpeaker();
        }
    }

    private void setAudioToBluetooth() {
        if (rtcEngine() != null) {
            rtcEngine().setEnableSpeakerphone(false);
        }

        AudioManager audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (audioManager != null) {
            audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);

            // Seamless routing: if a Bluetooth SCO link is already active and
            // routed to a BT device, do NOT stop/restart it. Restarting SCO tears
            // the Bluetooth link down and rebuilds it, which is heard as a
            // disconnect/reconnect every time the room is minimized or resumed.
            if (isBluetoothRouteStable(audioManager)) {
                audioManager.setSpeakerphoneOn(false);
                return;
            }

            audioManager.stopBluetoothSco();  // Stop first
            audioManager.startBluetoothSco();  // Then start
            audioManager.setBluetoothScoOn(true);
            audioManager.setSpeakerphoneOn(false);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                for (AudioDeviceInfo deviceInfo : audioManager.getAvailableCommunicationDevices()) {
                    int type = deviceInfo.getType();
                    if (type == AudioDeviceInfo.TYPE_BLUETOOTH_SCO
                            || type == AudioDeviceInfo.TYPE_BLE_HEADSET
                            || type == AudioDeviceInfo.TYPE_BLE_SPEAKER) {
                        if (audioManager.setCommunicationDevice(deviceInfo)) {
                            break;
                        }
                    }
                }
            }

            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                if (audioRouteManager != null && audioRouteManager.isBluetoothConnected()) {
                    audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);
                    audioManager.setBluetoothScoOn(true);
                    audioManager.setSpeakerphoneOn(false);
                    if (rtcEngine() != null) {
                        rtcEngine().setEnableSpeakerphone(false);
                    }
                }
            }, 500);
        }
    }

    /**
     * Returns true when the Bluetooth audio link is already established and
     * routed to a Bluetooth device, so it does not need to be torn down and
     * rebuilt. This keeps the connection seamless across background/resume.
     */
    private boolean isBluetoothRouteStable(AudioManager am) {
        if (am == null || !am.isBluetoothScoOn()) {
            return false;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            AudioDeviceInfo current = am.getCommunicationDevice();
            if (current == null) {
                return false;
            }
            int type = current.getType();
            return type == AudioDeviceInfo.TYPE_BLUETOOTH_SCO
                    || type == AudioDeviceInfo.TYPE_BLE_HEADSET
                    || type == AudioDeviceInfo.TYPE_BLE_SPEAKER;
        }
        return true;
    }

    private void setAudioToHeadphones() {
        if (rtcEngine() != null) {
            rtcEngine().setEnableSpeakerphone(false);
        }

        AudioManager audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (audioManager != null) {
            audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                audioManager.clearCommunicationDevice();
            }
            audioManager.setSpeakerphoneOn(false);
            audioManager.stopBluetoothSco();
            audioManager.setBluetoothScoOn(false);
        }
    }

    private void setAudioToSpeaker() {
        if (rtcEngine() != null) {
            rtcEngine().setEnableSpeakerphone(true);
        }

        AudioManager audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (audioManager != null) {
            audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                audioManager.clearCommunicationDevice();
            }
            audioManager.setSpeakerphoneOn(true);
            audioManager.stopBluetoothSco();
            audioManager.setBluetoothScoOn(false);
        }
    }

    private void initCommentInputPanel() {
        if (binding.btnOpenComment != null) {
            binding.btnOpenComment.setOnClickListener(v -> showCommentInput(true));
        }
        if (binding.btnBottomMessage != null) {
            binding.btnBottomMessage.setOnClickListener(v ->
                    new com.live.luplive.live.bottomsheet.BottomSheetMessageList(HostLiveAudioActivity.this));
        }
        if (binding.vCommentDimmer != null) {
            binding.vCommentDimmer.setOnClickListener(v -> showCommentInput(false));
        }
        // Wire up rich emoji keyboard panel
        if (binding.btnCommentEmoji != null && binding.lytCommentEmojiGrid != null
                && binding.rvCommentEmojis != null && binding.btnCommentBackspace != null) {
            com.live.luplive.utils.CommentEmojiHelper.setup(
                    this,
                    binding.etComment,
                    binding.btnCommentEmoji,
                    binding.lytCommentEmojiGrid,
                    binding.rvCommentEmojis,
                    binding.btnCommentBackspace
            );
        }
        // Gallery button: pick image and upload to live chat
        if (binding.btnCommentGallery != null) {
            binding.btnCommentGallery.setOnClickListener(v -> openGalleryForComment());
        }
        if (binding.etComment != null) {
            binding.etComment.setOnEditorActionListener((v, actionId, event) -> {
                if (actionId == EditorInfo.IME_ACTION_SEND) {
                    onClickSendComment(binding.btnSend);
                    return true;
                }
                return false;
            });
        }
    }

    /** Registers the ActivityResult launcher for gallery picks (call once in onCreate) */
    private void registerCommentImagePicker() {
        commentImagePickerLauncher = registerForActivityResult(
                new ActivityResultContracts.StartActivityForResult(),
                result -> {
                    if (result.getResultCode() == RESULT_OK && result.getData() != null) {
                        android.net.Uri uri = result.getData().getData();
                        handleCommentImageResult(uri);
                    }
                });
    }

    /** Opens the photo picker to select an image for live chat comment */
    private void openGalleryForComment() {
        if (commentImagePickerLauncher == null) return;
        Intent intent = new Intent(Intent.ACTION_GET_CONTENT);
        intent.setType("image/*");
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        commentImagePickerLauncher.launch(Intent.createChooser(intent, "Select Picture"));
    }

    private void showCommentInput(boolean show) {
        if (binding.lytCommentInputPanel == null) return;
        if (show) {
            if (binding.vCommentDimmer != null) binding.vCommentDimmer.setVisibility(View.VISIBLE);
            binding.lytCommentInputPanel.setVisibility(View.VISIBLE);
            binding.etComment.requestFocus();
            binding.etComment.post(() -> {
                InputMethodManager imm = (InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
                if (imm != null) {
                    imm.showSoftInput(binding.etComment, InputMethodManager.SHOW_IMPLICIT);
                }
            });
        } else {
            InputMethodManager imm = (InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE);
            if (imm != null) {
                imm.hideSoftInputFromWindow(binding.etComment.getWindowToken(), 0);
            }
            com.live.luplive.utils.CommentEmojiHelper.hideEmojiPanel(binding.lytCommentEmojiGrid, binding.btnCommentEmoji);
            binding.etComment.clearFocus();
            binding.lytCommentInputPanel.setVisibility(View.GONE);
            if (binding.vCommentDimmer != null) binding.vCommentDimmer.setVisibility(View.GONE);
        }
    }

    /** Called from onActivityResult when user picks an image for chat comment */
    private void handleCommentImageResult(android.net.Uri imageUri) {
        if (imageUri == null || liveUser == null) return;
        try {
            java.io.InputStream inputStream = getContentResolver().openInputStream(imageUri);
            if (inputStream == null) return;
            java.io.ByteArrayOutputStream byteBuffer = new java.io.ByteArrayOutputStream();
            byte[] buffer = new byte[16384];
            int len;
            while ((len = inputStream.read(buffer)) != -1) {
                byteBuffer.write(buffer, 0, len);
            }
            inputStream.close();
            byte[] bytes = byteBuffer.toByteArray();

            String mimeType = getContentResolver().getType(imageUri);
            if (mimeType == null) mimeType = "image/jpeg";
            String extension = mimeType.contains("png") ? ".png" : ".jpg";
            String fileName = "live_chat_img_" + System.currentTimeMillis() + extension;

            RequestBody fileBody = RequestBody.create(bytes, MediaType.parse(mimeType));
            MultipartBody.Part filePart = MultipartBody.Part.createFormData("image", fileName, fileBody);

            java.util.Map<String, RequestBody> params = new java.util.HashMap<>();
            params.put("userId", RequestBody.create(sessionManager.getUser().getId(), MediaType.parse("text/plain")));
            params.put("liveStreamingId", RequestBody.create(liveUser.getLiveStreamingId(), MediaType.parse("text/plain")));

            Toast.makeText(this, "Uploading image...", Toast.LENGTH_SHORT).show();

            RetrofitBuilder.create().uploadChatImage(params, filePart)
                    .enqueue(new Callback<com.live.luplive.chat.modelclass.UploadImageRoot>() {
                        @Override
                        public void onResponse(Call<com.live.luplive.chat.modelclass.UploadImageRoot> call,
                                               Response<com.live.luplive.chat.modelclass.UploadImageRoot> response) {
                            if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                                String imageUrl = BuildConfig.BASE_URL + response.body().getChat().getImage();
                                sendImageComment(imageUrl);
                            } else {
                                runOnUiThread(() -> Toast.makeText(HostLiveAudioActivity.this, "Image upload failed", Toast.LENGTH_SHORT).show());
                            }
                        }
                        @Override
                        public void onFailure(Call<com.live.luplive.chat.modelclass.UploadImageRoot> call, Throwable t) {
                            runOnUiThread(() -> Toast.makeText(HostLiveAudioActivity.this, "Upload error: " + t.getMessage(), Toast.LENGTH_SHORT).show());
                        }
                    });
        } catch (Exception e) {
            Log.e(TAG, "handleCommentImageResult error: " + e.getMessage());
            Toast.makeText(this, "Could not read image", Toast.LENGTH_SHORT).show();
        }
    }

    /** Emits an image comment via socket to the live room */
    private void sendImageComment(String imageUrl) {
        if (imageUrl == null || imageUrl.isEmpty() || liveUser == null) return;
        LiveStramComment liveStramComment = new LiveStramComment(
                "", sessionManager.getUser(), false,
                liveUser.getLiveStreamingId(), "", "image", "", imageUrl);
        MySocketManager.getInstance().getSocket().emit(
                Const.EVENT_COMMENT_AUDIO, new Gson().toJson(liveStramComment));
    }

    public void onClickSendComment(View view) {
        String comment = binding.etComment.getText().toString().trim();
        if (!comment.isEmpty()) {
            binding.etComment.setText("");
            showCommentInput(false);
            JSONObject jsonObject = new JSONObject();
            try {
                jsonObject.put("comment", comment);
                jsonObject.put("user", new Gson().toJson(sessionManager.getUser()));
                jsonObject.put("isJoined", false);
                jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.put("userId", sessionManager.getUser().getId());
            } catch (JSONException e) {
                throw new RuntimeException(e);
            }
            LiveStramComment liveStramComment = new LiveStramComment(comment, sessionManager.getUser(), false, liveUser.getLiveStreamingId(), "", "comment", "");
            MySocketManager.getInstance().getSocket().emit(Const.EVENT_COMMENT_AUDIO, new Gson().toJson(liveStramComment));
        }
    }

    /**
     * Opens the Room Info BottomSheet when the room icon is clicked (Host side).
     * Host is always the owner, so isOwner = true.
     */
    private void bindRoomOwnerStrip() {
        binding.layoutRoomOwnerStrip.setVisibility(View.GONE);
    }

    private void openRoomInfoBottomSheet() {
        if (liveUser == null) return;
        new BottomSheetRoomInfo(
                this,
                liveUser,
                true, // Host is always the owner
                adminPermissionManager,
                sessionManager,
                () -> binding.btnSetting.performClick(),
                userId -> getUser2(userId, -1, null),
                this::collectActiveLiveUserIds
        );
    }

    private Set<String> collectActiveLiveUserIds() {
        Set<String> activeUsers = new HashSet<>();
        if (liveUser != null && liveUser.getLiveUserId() != null) {
            activeUsers.add(liveUser.getLiveUserId());
        }
        if (bookedSeatItemList != null) {
            for (PkAudioLiveUserRoot.UsersItem.SeatItem seat : bookedSeatItemList) {
                if (seat.isReserved() && seat.getUserId() != null && !seat.getUserId().isEmpty()) {
                    activeUsers.add(seat.getUserId());
                }
            }
        }
        if (viewModel != null && viewModel.liveViewUserAdapter != null) {
            List<JSONObject> audiences = viewModel.liveViewUserAdapter.getCurrentList();
            if (audiences != null) {
                for (JSONObject user : audiences) {
                    String userId = user.optString("userId");
                    if (userId != null && !userId.isEmpty()) {
                        activeUsers.add(userId);
                    }
                }
            }
        }
        return activeUsers;
    }

    private JSONArray buildActiveUserBottomSheetData() {
        java.util.LinkedHashMap<String, JSONObject> orderedUsers = new java.util.LinkedHashMap<>();
        String hostId = (sessionManager.getUser() != null) ? sessionManager.getUser().getId() : null;
        JSONObject hostJson = findUserJsonById(jsonArray, hostId);

        if (hostJson == null && sessionManager.getUser() != null) {
            com.live.luplive.modelclass.UserRoot.User currentUser = sessionManager.getUser();
            hostJson = new JSONObject();
            try {
                hostJson.put("userId", currentUser.getId() != null ? currentUser.getId() : "");
                hostJson.put("name", currentUser.getName() != null ? currentUser.getName() : "");
                hostJson.put("image", currentUser.getImage() != null ? currentUser.getImage() : "");
                hostJson.put("gender", currentUser.getGender() != null ? currentUser.getGender() : "Male");
                hostJson.put("country", currentUser.getCountry() != null ? currentUser.getCountry() : "");
                hostJson.put("uniqueId", currentUser.getUniqueId() != null ? currentUser.getUniqueId() : "");
                hostJson.put("avatarFrameImage", currentUser.getAvatarFrameImage() != null ? currentUser.getAvatarFrameImage() : "");
                hostJson.put("isAdd", true);
                hostJson.put("isHost", true);
                hostJson.put("isVIP", currentUser.isIsVIP());
                hostJson.put("isCoinSeller", currentUser.isCoinSeller());
                hostJson.put("isAgency", currentUser.isAgency());
                if (currentUser.getLevel() != null) {
                    JSONObject lvl = new JSONObject();
                    lvl.put("name", currentUser.getLevel().getName());
                    lvl.put("image", currentUser.getLevel().getImage());
                    hostJson.put("level", lvl);
                }
            } catch (JSONException e) {
                e.printStackTrace();
            }
        }

        if (hostJson != null) {
            try {
                if (hostTags != null && !hasNonEmptyJsonArray(hostJson, "tags")) {
                    hostJson.put("tags", hostTags);
                }
                if (hostBadges != null && !hasNonEmptyJsonArray(hostJson, "badges")) {
                    hostJson.put("badges", hostBadges);
                }
            } catch (JSONException e) {
                e.printStackTrace();
            }
            putUserForBottomSheet(orderedUsers, hostJson, false);
        }

        if (bookedSeatItemList != null) {
            for (PkAudioLiveUserRoot.UsersItem.SeatItem seat : bookedSeatItemList) {
                if (seat == null || !seat.isReserved() || TextUtils.isEmpty(seat.getUserId())) {
                    continue;
                }
                if (hostId != null && hostId.equals(seat.getUserId())) {
                    continue;
                }

                JSONObject seatUserJson = findUserJsonById(finalArray, seat.getUserId());
                if (seatUserJson == null) {
                    seatUserJson = findUserJsonById(jsonArray, seat.getUserId());
                }
                if (seatUserJson == null) {
                    seatUserJson = new JSONObject();
                    try {
                        seatUserJson.put("userId", seat.getUserId());
                        seatUserJson.put("name", seat.getName() != null ? seat.getName() : "");
                        seatUserJson.put("image", seat.getImage() != null ? seat.getImage() : "");
                        seatUserJson.put("country", seat.getCountry() != null ? seat.getCountry() : "");
                        seatUserJson.put("uniqueId", "");
                        seatUserJson.put("avatarFrameImage", seat.getAvatarFrame() != null ? seat.getAvatarFrame() : "");
                        seatUserJson.put("isAdd", true);
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                }
                putUserForBottomSheet(orderedUsers, seatUserJson, false);
            }
        }

        if (finalArray != null) {
            for (int i = 0; i < finalArray.length(); i++) {
                try {
                    putUserForBottomSheet(orderedUsers, finalArray.getJSONObject(i), true);
                } catch (JSONException e) {
                    e.printStackTrace();
                }
            }
        }

        JSONArray allUsers = new JSONArray();
        String roomId = liveUser != null ? liveUser.getLiveStreamingId() : null;
        for (JSONObject user : orderedUsers.values()) {
            applyActiveUserRoleFlags(user, hostId, roomId);
            allUsers.put(user);
        }
        return allUsers;
    }

    private void applyActiveUserRoleFlags(JSONObject user, String hostId, String roomId) {
        if (user == null) {
            return;
        }
        String userId = user.optString("userId");
        try {
            if (!TextUtils.isEmpty(hostId) && hostId.equals(userId)) {
                user.put("isHost", true);
            }
            if (adminPermissionManager != null
                    && !TextUtils.isEmpty(roomId)
                    && adminPermissionManager.isAdmin(roomId, userId, user.optString("_id"))) {
                user.put("isAdmin", true);
            }
        } catch (JSONException e) {
            e.printStackTrace();
        }
    }

    private JSONObject findUserJsonById(JSONArray source, String userId) {
        if (source == null || TextUtils.isEmpty(userId)) {
            return null;
        }

        for (int i = 0; i < source.length(); i++) {
            JSONObject item = source.optJSONObject(i);
            if (item != null && userId.equals(item.optString("userId"))) {
                return item;
            }
        }
        return null;
    }

    private void putUserForBottomSheet(java.util.LinkedHashMap<String, JSONObject> orderedUsers, JSONObject userJson, boolean overwrite) {
        if (orderedUsers == null || userJson == null) {
            return;
        }

        String userId = userJson.optString("userId");
        if (TextUtils.isEmpty(userId)) {
            return;
        }

        JSONObject existingUser = orderedUsers.get(userId);
        if (existingUser == null) {
            orderedUsers.put(userId, cloneJsonObject(userJson));
            return;
        }
        orderedUsers.put(userId, mergeUserJson(existingUser, userJson, overwrite));
    }

    private JSONObject mergeUserJson(JSONObject baseUser, JSONObject incomingUser, boolean preferIncoming) {
        JSONObject merged = cloneJsonObject(baseUser);
        if (incomingUser == null) {
            return merged;
        }

        java.util.Iterator<String> keys = incomingUser.keys();
        while (keys.hasNext()) {
            String key = keys.next();
            Object incomingValue = incomingUser.opt(key);
            if (incomingValue == null || JSONObject.NULL.equals(incomingValue)) {
                continue;
            }

            boolean shouldReplace = preferIncoming
                    ? shouldPreferIncomingValue(incomingValue)
                    : !shouldPreferExistingValue(merged, key);
            if (!shouldReplace) {
                continue;
            }

            try {
                if (incomingValue instanceof JSONObject || incomingValue instanceof JSONArray) {
                    merged.put(key, new org.json.JSONTokener(String.valueOf(incomingValue)).nextValue());
                } else {
                    merged.put(key, incomingValue);
                }
            } catch (JSONException e) {
                Log.e(TAG, "mergeUserJson: failed to merge key=" + key, e);
            }
        }
        return merged;
    }

    private boolean shouldPreferExistingValue(JSONObject jsonObject, String key) {
        if (jsonObject == null || !jsonObject.has(key) || jsonObject.isNull(key)) {
            return false;
        }
        Object value = jsonObject.opt(key);
        return shouldPreferIncomingValue(value);
    }

    private boolean shouldPreferIncomingValue(Object value) {
        if (value == null || JSONObject.NULL.equals(value)) {
            return false;
        }
        if (value instanceof String) {
            return !TextUtils.isEmpty(((String) value).trim());
        }
        if (value instanceof JSONArray) {
            return ((JSONArray) value).length() > 0;
        }
        if (value instanceof JSONObject) {
            return ((JSONObject) value).length() > 0;
        }
        return true;
    }

    private boolean hasNonEmptyJsonArray(JSONObject jsonObject, String key) {
        if (jsonObject == null) {
            return false;
        }
        JSONArray jsonArray = jsonObject.optJSONArray(key);
        return jsonArray != null && jsonArray.length() > 0;
    }

    private JSONObject cloneJsonObject(JSONObject source) {
        if (source == null) {
            return new JSONObject();
        }
        try {
            return new JSONObject(source.toString());
        } catch (JSONException e) {
            Log.e(TAG, "cloneJsonObject: clone failed", e);
            return source;
        }
    }

    private void clearOwnVoiceChat() {
        if (viewModel == null || viewModel.liveStramCommentAdapter == null) {
            return;
        }
        viewModel.liveStramCommentAdapter.clearComments();
        Toast.makeText(this, R.string.chat_cleared, Toast.LENGTH_SHORT).show();
    }

    private void openBackgroundSettings() {
        new BottomSheetOptions(HostLiveAudioActivity.this, image -> {
            Glide.with(HostLiveAudioActivity.this).load(BuildConfig.BASE_URL + image).into(binding.mainImg);
            JSONObject jsonObject = new JSONObject();
            try {
                jsonObject.put("liveUserMongoId", liveUser.getId());
                jsonObject.put("background", image);
                jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.put("isDefault", true);

                Log.d(TAG, "onRoomBackgroundChanged:  ====> " + image);

                liveUser.setBackground(image);
            } catch (JSONException e) {
                e.printStackTrace();
            }
            MySocketManager.getInstance().getSocket().emit(Const.EVENT_CHANGE_THEME, jsonObject);
        });
    }

    private void syncMembersFromRoomState(JSONObject roomState) {
        if (roomState == null || liveUser == null) return;

        org.json.JSONArray membersArray = roomState.optJSONArray("members");
        if (membersArray == null) return;

        java.util.List<String> memberIds = new java.util.ArrayList<>();
        for (int i = 0; i < membersArray.length(); i++) {
            Object item = membersArray.opt(i);
            if (item instanceof JSONObject) {
                JSONObject memberObj = (JSONObject) item;
                String memberId = memberObj.optString("_id", memberObj.optString("userId", ""));
                if (!memberId.isEmpty()) {
                    memberIds.add(memberId);
                }
            } else if (item != null) {
                String memberId = item.toString();
                if (!memberId.isEmpty() && !"null".equalsIgnoreCase(memberId)) {
                    memberIds.add(memberId);
                }
            }
        }
        liveUser.setMembers(memberIds);
    }

    private boolean isUserInMembersList(java.util.List<String> members, GuestProfileRoot.User user) {
        if (members == null || user == null) return false;
        if (isUserInMembersList(members, user.getUserId())) return true;
        return isUserInMembersList(members, user.getId());
    }

    private boolean isRoomOwner(GuestProfileRoot.User user, String ownerId) {
        if (user == null || ownerId == null) return false;
        if (user.getUserId() != null && user.getUserId().equals(ownerId)) return true;
        return user.getId() != null && user.getId().equals(ownerId);
    }

    private String resolveProfileUserId(GuestProfileRoot.User user) {
        if (user == null) return "";
        if (user.getUserId() != null && !user.getUserId().isEmpty()) return user.getUserId();
        return user.getId() != null ? user.getId() : "";
    }

    private int findSeatPositionForProfileUser(GuestProfileRoot.User user) {
        if (liveUser == null || liveUser.getSeat() == null || user == null) return -1;
        String userId = user.getUserId();
        String id = user.getId();
        for (int i = 0; i < liveUser.getSeat().size(); i++) {
            PkAudioLiveUserRoot.UsersItem.SeatItem seat = liveUser.getSeat().get(i);
            if (seat == null || !seat.isReserved() || seat.getUserId() == null) {
                continue;
            }
            if (seat.getUserId().equals(userId) || seat.getUserId().equals(id)) {
                return i;
            }
        }
        return -1;
    }

    private boolean isUserInMembersList(java.util.List<String> members, String userId) {
        if (members == null || userId == null) return false;
        for (String memberId : members) {
            if (memberId != null && memberId.equalsIgnoreCase(userId)) {
                return true;
            }
        }
        return false;
    }

    private void initLister() {
        setupMusicSocketListener();
        setupHostAdminSocketListeners();
        requestRoomInfo();
        
        binding.lytHost.setOnClickListener(v -> openRoomInfoBottomSheet());
        binding.mainHostProfileImage.setOnClickListener(v -> {
            if (liveUser != null && liveUser.getLiveUserId() != null) {
                getUser2(liveUser.getLiveUserId(), -1, null);
            }
        });
        
        binding.mainHostAvatarFrame.setOnClickListener(v -> {
            if (liveUser != null && liveUser.getLiveUserId() != null) {
                getUser2(liveUser.getLiveUserId(), -1, null);
            }
        });
        
        // Add click listener for main host seat icon (visible when host is on seat 1-8)
        // This allows host to return to main seat from any position
        binding.mainHostSeatIcon.setOnClickListener(v -> {
            Log.d(TAG, "========== HOST SEAT ICON CLICKED ==========");
            Log.d(TAG, "Current hostSeatPosition: " + hostSeatPosition);
            
            // Check if host is currently on a seat (position 0-7)
            if (hostSeatPosition >= 0) {
                Log.d(TAG, "Host is on seat " + hostSeatPosition + ", showing bottom sheet");
                
                // Host is on a seat, show bottom sheet with "Sit Here" option to return to main host seat
                // Create a dummy seat item for the main host seat with all required parameters
                PkAudioLiveUserRoot.UsersItem.SeatItem mainHostSeat = new PkAudioLiveUserRoot.UsersItem.SeatItem(
                    sessionManager.getUser().getImage(),  // image
                    sessionManager.getUser().getCountry(), // country
                    false,  // reserved (empty seat)
                    "Host Seat",  // name
                    false,  // lock
                    0,  // agoraUid
                    0,  // mute
                    false,  // isSpeaking
                    "",  // id
                    -1,  // position (main host seat)
                    false,  // invite
                    ""  // userId
                );
                
                new BottomSheetHostMic(HostLiveAudioActivity.this, mainHostSeat, false, new BottomSheetHostMic.OnClickListener() {
                    @Override
                    public void onTakeMic() {
                        // Remove host from current seat and return to main host seat
                        JsonObject jsonObject = new JsonObject();
                        jsonObject.addProperty("position", hostSeatPosition);
                        jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                        jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                        jsonObject.addProperty("userId", sessionManager.getUser().getId());
                        jsonObject.addProperty("removedUserID", sessionManager.getUser().getId());
                        
                        MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, jsonObject);
                        
                        Log.d(TAG, "Host returning to main seat from position: " + hostSeatPosition);
                        hostSeatPosition = -1; // Reset to main seat
                    }

                    @Override
                    public void onGiveMic() {
                        // Not applicable for main host seat
                    }

                    @Override
                    public void onLockMic() {
                        // Not applicable for main host seat
                    }

                    @Override
                    public void onMuteMic() {
                        // Not applicable for main host seat
                    }

                    @Override
                    public void onCancelClick() {
                        // Just dismiss the bottom sheet
                    }

                    @Override
                    public void onClickRemove() {
                        // Not applicable for main host seat
                    }
                });
            } else {
                Log.d(TAG, "Host is already on main seat, no action needed");
            }
        });
        
        binding.btnMusic.setOnClickListener(v -> {
            try {
                if (isFinishing() || isDestroyed()) return;
                showMusicPlayerDialog();
            } catch (Exception e) {
                Log.e(TAG, "btnMusic click error: " + e.getMessage());
                Toast.makeText(this, "Unable to open mixer: " + e.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });



        binding.btnMore.setOnClickListener(v -> {
            boolean showSeatMode = true; // Host always can change seat mode
            boolean showMusic = true; // Host always can play music
            boolean showTheme = true; // Host always can change background theme
            new BottomSheetMore(this, showMusic, showSeatMode, showTheme, new BottomSheetMore.OnClickListener() {
                @Override
                public void onGameClick() {
                    binding.imgGame.performClick();
                }

                @Override
                public void onMusicClick() {
                    binding.btnMusic.performClick();
                }

                @Override
                public void onStoreClick() {
                    startActivity(new Intent(HostLiveAudioActivity.this, StoreActivity.class));
                }

                @Override
                public void onLuckyBagClick() {
                    new com.live.luplive.live.bottomsheet.BottomSheetLuckyBagCreate(
                            HostLiveAudioActivity.this,
                            liveUser.getLiveStreamingId(),
                            liveUser.getId()
                    );
                }

                @Override
                public void onSeatModeClick() {
                    new BottomSheetAudioRoomWheatMode(HostLiveAudioActivity.this, liveUser.getSeat().size(), seatCount -> {
                        JSONObject jsonObject = new JSONObject();
                        try {
                            jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
                            jsonObject.put("seatCount", seatCount);
                        } catch (JSONException e) {
                            throw new RuntimeException(e);
                        }
                        MySocketManager.getInstance().getSocket().emit(Const.EVENT_UPDATE_SEAT_COUNT, jsonObject);
                        Toast.makeText(HostLiveAudioActivity.this, getString(R.string.seat_update), Toast.LENGTH_SHORT).show();
                    });
                }

                @Override
                public void onThemeClick() {
                    openBackgroundSettings();
                }

                @Override
                public void onShareClick() {
                    new com.live.luplive.share.BottomSheetShare(
                            HostLiveAudioActivity.this,
                            "voice_room",
                            liveUser != null ? liveUser.getLiveStreamingId() : "",
                            liveUser != null ? liveUser.getRoomName() : "Audio Room",
                            liveUser != null ? liveUser.getName() : "Host",
                            liveUser != null ? liveUser.getImage() : ""
                    ).show();
                }

                @Override
                public void onMessageClick() {
                    new com.live.luplive.live.bottomsheet.BottomSheetMessageList(HostLiveAudioActivity.this);
                }

                @Override
                public void onCleanerClick() {
                    clearOwnVoiceChat();
                }
            });
        });
        
        viewModel.clickedComment.observe(this, user -> {
            // Get user profile from comment - position and seatItem not available in this context
            getUser2(user.getId(), -1, null);
        });

        viewModel.clickedUser.observe(this, user -> {
            try {
                // Get user profile from user click - position and seatItem not available in this context
                getUser2(user.get("userId").toString(), -1, null);
            } catch (JSONException e) {
                e.printStackTrace();
            }
        });

        binding.lytViewCount.setOnClickListener(v -> {
            JSONArray allUsers = buildActiveUserBottomSheetData();
            new BottomSheetViewersUsers(HostLiveAudioActivity.this, allUsers, userDummy -> {
                try {
                    getUser2(userDummy.getString("userId"), -1, null);
                } catch (JSONException e) {
                    e.printStackTrace();
                }
            });
        });

        binding.imgGame.setOnClickListener(v -> {
            new BottomSheetGameList(this, (gameItem, position) -> {
                String gameName = gameItem.getName() != null ? gameItem.getName().toLowerCase() : "";
                if (gameName.contains("teen patti") || gameName.contains("teenpatti")) {
                    new BottomSheetGameTeenPatti(this, gameItem.getLink(), () -> {
                        MySocketManager.getInstance().getSocket().emit(Const.USER_COIN_UPDATE, sessionManager.getUser().getId());
                        Log.d(TAG, "onDismiss: counts:..." + sessionManager.getUser().getDiamond());
                    });
                } else if (gameName.contains("casino") || position == 0) { // Fallback for position 0 if name is empty
                    new BottomSheetGameCasino(this, gameItem.getLink(), () -> {
                        MySocketManager.getInstance().getSocket().emit(Const.USER_COIN_UPDATE, sessionManager.getUser().getId());
                        Log.d(TAG, "onDismiss: counts:..." + sessionManager.getUser().getDiamond());
                    });
                } else {
                    new DialogGame(this, gameItem.getLink(), () ->
                            MySocketManager.getInstance().getSocket().emit(Const.USER_COIN_UPDATE, sessionManager.getUser().getId()));
                }
            });
        });

        if (binding.btnAudioMenu != null) {
            binding.btnAudioMenu.setOnClickListener(this::showAudioControlPopup);
        }

        binding.btnSpeakerMute.setOnClickListener(v -> toggleRemoteAudioMute());
        binding.btnFloatingSpeaker.setOnClickListener(v -> toggleRemoteAudioMute());

        binding.btnMute.setOnClickListener(v -> {
            if (rtcEngine() != null) {
                viewModel.isMuted = !viewModel.isMuted;
                rtcEngine().muteLocalAudioStream(viewModel.isMuted);
                Log.e(TAG, "initLister: >>>>>>>>>>>>>  " + viewModel.isMuted);
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", hostSeatPosition); // Use actual seat position
                jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                jsonObject.addProperty("liveUserId", liveUser.getLiveUserId());
                Log.d(TAG, "onMuteMic: liveUser.getLiveStreamingId() === " + liveUser.getLiveStreamingId());
                jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.addProperty("agoraId", liveUser.getAgoraUID());
                jsonObject.addProperty("mute", (viewModel.isMuted) ? 1 : 0);
                jsonObject.addProperty("mutedUserId", sessionManager.getUser().getId());
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_MUTE_SEAT, jsonObject);
                if (viewModel.isMuted) {
                    // Only show mute icon on main seat if host is NOT on a seat
                    if (hostSeatPosition == -1) {
                        binding.ivMute.setVisibility(View.VISIBLE);
                    }
                    binding.btnMute.setImageDrawable(ContextCompat.getDrawable(HostLiveAudioActivity.this, R.drawable.ic_mute));
                } else {
                    setAudioOutputRoute();
                    binding.ivMute.setVisibility(GONE);
                    binding.btnMute.setImageDrawable(ContextCompat.getDrawable(HostLiveAudioActivity.this, R.drawable.ic_unmute));
                }
            }
        });

        binding.btnSetting.setOnClickListener(v -> {
            if (HostLiveAudioActivity.this.isFinishing() || HostLiveAudioActivity.this.isDestroyed()) {
                return;
            }

            new BottomSheetAudioRoomSetting(HostLiveAudioActivity.this, liveUser, new BottomSheetAudioRoomSetting.RoomSettingListener() {
                @Override
                public void onRoomNameChanged(BottomSheetAudioroomSettingsBinding audioRoomSettingsBinding) {
                    new BottomSheetAudioRoomName(HostLiveAudioActivity.this, liveUser, audioRoomSettingsBinding.tvName::setText);
                }

                @Override
                public void onRoomImageChanged(BottomSheetAudioroomSettingsBinding audioRoomSettingsBinding) {
                    launchPhotoPicker();
                }

                @Override
                public void onSeatSizeChanged(BottomSheetAudioroomSettingsBinding audioRoomSettingsBinding) {
                    new BottomSheetAudioRoomWheatMode(HostLiveAudioActivity.this, liveUser.getSeat().size(), new BottomSheetAudioRoomWheatMode.OnSeatClickListener() {
                        @SuppressLint("SetTextI18n")
                        @Override
                        public void onSeatClick(int seatCount) {
                            JSONObject jsonObject = new JSONObject();
                            try {
                                jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
                                jsonObject.put("seatCount", seatCount);
                            } catch (JSONException e) {
                                throw new RuntimeException(e);
                            }
                            MySocketManager.getInstance().getSocket().emit(Const.EVENT_UPDATE_SEAT_COUNT, jsonObject);
                            Toast.makeText(HostLiveAudioActivity.this, getString(R.string.seat_update), Toast.LENGTH_SHORT).show();
                            audioRoomSettingsBinding.tvSeatCount.setText(BottomSheetAudioRoomWheatMode.getDisplaySeatCount(seatCount) + getString(R.string.people));
                        }
                    });
                }

                @Override
                public void onRoomWelcomeMessageChanged(BottomSheetAudioroomSettingsBinding audioRoomSettings) {
                    new BottomSheetAudioRoomWelcomeMsg(HostLiveAudioActivity.this, liveUser, text -> {
                        audioRoomSettings.tvWelcomeMsg.setText(text);
                        liveUser.setRoomWelcome(text);
                    });
                }

                @Override
                public void onRoomPasscodeChanged(BottomSheetAudioroomSettingsBinding audioRoomSettings) {
                    new BottomSheetAudioRoomChangePasscode(HostLiveAudioActivity.this, liveUser, RoomPasscode -> {
                        int code = Integer.parseInt(RoomPasscode);
                        liveUser.setPrivateCode(code);
                        BottomSheetAudioRoomSetting.updateLockUi(HostLiveAudioActivity.this, audioRoomSettings, true, code);
                    }, () -> {
                        if (liveUser.getPrivateCode() == 0) {
                            BottomSheetAudioRoomSetting.updateLockUi(HostLiveAudioActivity.this, audioRoomSettings, false, 0);
                        }
                    });
                }

                @Override
                public void onRoomLockChanged(int privateCode) {
                    liveUser.setPrivateCode(privateCode);
                }

                @Override
                public void onRoomBackgroundChanged() {
                    openBackgroundSettings();
                }

                @Override
                public void onBannedUser() {
                    Log.d(TAG, "Blocked Users List: " + blockUserList.toString());

                    new BottomSheetBannedList(HostLiveAudioActivity.this, blockUserList, new BottomSheetBannedList.OnclickListener() {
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
                }

                @Override
                public void onRoomClose() {
                    new PopupBuilder(HostLiveAudioActivity.this).deletePopup(getString(R.string.are_you_sure_you_want_to_delete_your_room), new PopupBuilder.OnMultiButtonPopupLister() {
                        @Override
                        public void onClickContinue() {
                            // ✅ FIX: Use new deleteAudioRoom API
                            deleteAudioRoom();
                        }

                        @Override
                        public void onClickCancel() {
                            // Do nothing
                        }
                    });
                }
            });
        });

        binding.btnClose.setOnClickListener(v -> endLive());

        binding.ivShare.setOnClickListener(v -> {
            new com.live.luplive.share.BottomSheetShare(
                    HostLiveAudioActivity.this,
                    "voice_room",
                    liveUser != null ? liveUser.getLiveStreamingId() : "",
                    liveUser != null ? liveUser.getRoomName() : "Audio Room",
                    liveUser != null ? liveUser.getName() : (sessionManager.getUser() != null ? sessionManager.getUser().getName() : "Host"),
                    liveUser != null ? liveUser.getImage() : (sessionManager.getUser() != null ? sessionManager.getUser().getImage() : "")
            ).show();
        });

        binding.btnReaction.setOnClickListener(view -> bottomSheetReactions.show());
        bottomSheetReactions.setOnReactionClickListener(reaction -> {
            Log.d(TAG, "========== HOST REACTION BUTTON CLICKED ==========");
            Log.d(TAG, "Reaction image: " + reaction.getImage());
            Log.d(TAG, "Host seat position: " + hostSeatPosition);
            try {
                JSONObject jsonObject = new JSONObject();
                jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
                // Use actual seat position if host is sitting on a seat, otherwise use -2 for main host position
                int position = hostSeatPosition >= 0 ? hostSeatPosition : -2;
                jsonObject.put("position", position);
                jsonObject.put("image", reaction.getImage());
                jsonObject.put("user", new Gson().toJson(sessionManager.getUser()));
                
                Log.d(TAG, "Emitting reaction with data: " + jsonObject.toString());
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_SEND_REACTION, jsonObject);
                
                // EXTRA FEATURE: Also add to comment section locally for host
                LiveStramComment liveStramComment = new LiveStramComment("", sessionManager.getUser(), false, liveUser.getLiveStreamingId(), reaction.getImage(), "reaction", "");
                viewModel.liveStramCommentAdapter.addSingleComment(liveStramComment);
                scrollAdapterLogic();
                
                Log.d(TAG, "Host reaction sent successfully with position: " + position + " AND added to comment section");
            } catch (Exception o) {
                Log.e(TAG, "Error sending host reaction", o);
                o.printStackTrace();
            }
        });

        giftViewModel.finalGift.observe(this, giftItem -> {
            if (giftItem != null) {
                double totalCoin = giftItem.getCoin() * giftItem.getCount();
                if (sessionManager.getUser().getDiamond() < totalCoin) {
                    Toast.makeText(HostLiveAudioActivity.this, getString(R.string.you_not_have_enough_diamonds_to_send_gift), Toast.LENGTH_SHORT).show();
                    return;
                }
                try {
                    if (!giftViewModel.userListAdapter.getCurrentList().isEmpty()) {
                        List<String> selectedUsers = giftViewModel.userListAdapter.getCurrentList().stream().filter(UserSelectableClass::isSelected).map(user -> user.getSeatItem().getUserId()).collect(Collectors.toList());

                        List<String> selectedUsersName = giftViewModel.userListAdapter.getCurrentList().stream()
                                .filter(UserSelectableClass::isSelected)
                                .map(user -> user.getSeatItem().getName())
                                .collect(Collectors.toList());
                        if (selectedUsers.isEmpty()) {
                            Toast.makeText(this, getString(R.string.select_at_least_one_user), Toast.LENGTH_SHORT).show();
                            return;
                        }
                        JSONObject jsonObject = new JSONObject();
                        jsonObject.put("senderUserId", sessionManager.getUser().getId());
                        jsonObject.put("receiverUserId", new JSONArray(selectedUsers).toString());
                        jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
                        jsonObject.put("hostId", liveUser.getLiveUserId());
                        jsonObject.put("userName", sessionManager.getUser().getName());
                        jsonObject.put("receiverUserName", new JSONArray(selectedUsersName).toString());
                        jsonObject.put("coin", giftItem.getCoin() * giftItem.getCount());
                        jsonObject.put("gift", new Gson().toJson(giftItem));
                        jsonObject.put("giftCount", giftItem.getCount());
                        jsonObject.put("timeStamp", System.currentTimeMillis());
                        jsonObject.put("liveType", "audio");
                        int i = selectedUsers.size();
                        double totalGiftCoin = giftItem.getCoin() * giftItem.getCount() * i;
                        double totalDiamond = sessionManager.getUser().getDiamond();

                        Log.d(TAG, "receiverUserId: " + i);
                        Log.d(TAG, "totalGiftCoin: " + totalGiftCoin);
                        Log.d(TAG, "totalDiamond: " + totalDiamond);
                        if (totalDiamond >= totalGiftCoin) {
                            showOptimisticGiftSend(giftItem, selectedUsersName, totalGiftCoin);
                            MySocketManager.getInstance().getSocket().emit(Const.EVENT_NORMAL_USER_GIFT, jsonObject);
                            if (isLuckyGift(giftItem)) {
                                showComboButton(jsonObject, totalGiftCoin);
                                triggerLuckyGiftSeatEffect(jsonObject, giftItem);
                            }
                        } else {
                            Toast.makeText(HostLiveAudioActivity.this, getString(R.string.you_not_have_enough_diamonds_to_send_gift), Toast.LENGTH_SHORT).show();
                        }
                    } else {
                        Toast.makeText(this, getString(R.string.don_t_have_user_to_sent_a_gift_wait_for_user), Toast.LENGTH_SHORT).show();
                    }
                } catch (JSONException e) {
                    e.printStackTrace();
                }
            }
        });

        seatAdapter.setOnSeatClick((seatItem, position) -> {
            doWork(seatItem, position);
            selfPosition = position;
        });

        // userProfileBottomSheet listener is already set in onCreate.
        
        binding.options.setOnClickListener(v -> {
            new BottomSheetOptions(HostLiveAudioActivity.this, image -> {
                Glide.with(HostLiveAudioActivity.this).load(BuildConfig.BASE_URL + image).into(binding.mainImg);

                JSONObject jsonObject = new JSONObject();
                try {
                    jsonObject.put("liveUserMongoId", liveUser.getId());
                    jsonObject.put("background", image);
                    jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
                    sessionManager.saveStringValue(Const.THEME_STR, image);
                } catch (JSONException e) {
                    e.printStackTrace();
                }

                MySocketManager.getInstance().getSocket().emit(Const.EVENT_CHANGE_THEME, jsonObject);
                Log.d(TAG, "onGalleryClick: " + jsonObject.toString());

            });

        });

    }

    private void showOptimisticGiftSend(GiftRoot.GiftItem giftItem, List<String> receiverNames, double totalGiftCoin) {
        if (giftItem == null || sessionManager.getUser() == null) {
            return;
        }

        if (!isLuckyGift(giftItem)) {
            try {
                GiftRoot.GiftItem quickGift = new Gson().fromJson(new Gson().toJson(giftItem), GiftRoot.GiftItem.class);
                if (quickGift != null) {
                    String giftName = quickGift.getName();
                    quickGift.setName(sessionManager.getUser().getName());
                    quickGift.setReceiverUserName(receiverNames);
                    String joinedNames = receiverNames == null || receiverNames.isEmpty() ? "" : TextUtils.join(", ", receiverNames);
                    quickGift.setMessage(sessionManager.getUser().getName() + " sent " + giftName + " Gift to " + joinedNames);
                    giftReceiveAdapter.addGift(quickGift);
                    binding.rvGift.scrollToPosition(0);
                }
            } catch (Exception exception) {
                Log.e(TAG, "showOptimisticGiftSend failed", exception);
            }
        }

        UserRoot.User currentUser = sessionManager.getUser();
        currentUser.setDiamond(Math.max(0, currentUser.getDiamond() - totalGiftCoin));
        sessionManager.saveUser(currentUser);
        giftViewModel.localUserCoin.setValue(currentUser.getDiamond());
    }

    private void showComboButton(JSONObject giftPayload, double totalGiftCoin) {
        long now = SystemClock.uptimeMillis();
        comboExpiryUptime = now + COMBO_WINDOW_MS;

        final int myToken = ++comboToken;
        binding.layCombo.setVisibility(View.VISIBLE);
        binding.btnCombo.setOnClickListener(view -> handleComboClick(giftPayload, totalGiftCoin));

        long remaining = Math.max(0L, comboExpiryUptime - now);
        RoundProgressBar roundProgressBar = binding.ivCombo;

        if (comboProgressAnimator != null) {
            comboProgressAnimator.cancel();
        }

        comboProgressAnimator = ObjectAnimator.ofFloat(roundProgressBar, "sweepAngle", 360f, 0f);
        comboProgressAnimator.setDuration(remaining);
        comboProgressAnimator.start();

        comboHandler.postDelayed(() -> {
            long tNow = SystemClock.uptimeMillis();
            if (myToken == comboToken && tNow >= comboExpiryUptime) {
                binding.layCombo.setVisibility(View.GONE);
                if (comboProgressAnimator != null) {
                    comboProgressAnimator.cancel();
                }
            }
        }, remaining);
    }

    private void handleComboClick(JSONObject giftPayload, double totalGiftCoin) {
        if (sessionManager.getUser().getDiamond() < totalGiftCoin) {
            Toast.makeText(this, getString(R.string.insufficient_coins), Toast.LENGTH_SHORT).show();
            return;
        }

        try {
            JSONObject clonedPayload = new JSONObject(giftPayload.toString());
            clonedPayload.put("timeStamp", System.currentTimeMillis());

            GiftRoot.GiftItem giftItem = new Gson().fromJson(clonedPayload.getString("gift"), GiftRoot.GiftItem.class);
            if (giftItem == null) {
                return;
            }

            List<String> receiverNames = parseJsonStringArray(clonedPayload.optString("receiverUserName"));
            showOptimisticGiftSend(giftItem, receiverNames, totalGiftCoin);
            MySocketManager.getInstance().getSocket().emit(Const.EVENT_NORMAL_USER_GIFT, clonedPayload);
            showComboButton(clonedPayload, totalGiftCoin);
            triggerLuckyGiftSeatEffect(clonedPayload, giftItem);
        } catch (JSONException exception) {
            Log.e(TAG, "handleComboClick failed", exception);
        }
    }

    private List<String> parseJsonStringArray(String rawValue) {
        List<String> values = new ArrayList<>();
        if (TextUtils.isEmpty(rawValue)) {
            return values;
        }

        try {
            JSONArray array = new JSONArray(rawValue);
            for (int index = 0; index < array.length(); index++) {
                values.add(array.getString(index));
            }
        } catch (JSONException exception) {
            Log.e(TAG, "parseJsonStringArray failed", exception);
        }

        return values;
    }

    private void triggerLuckyGiftSeatEffect(JSONObject giftJson, GiftRoot.GiftItem giftItem) {
        String giftImageUrl = resolveGiftFlightLink(giftItem);
        //region debug-point host-lucky-seat-trigger
        Log.d(TAG, "[debug-host-lucky-seat] triggerLuckyGiftSeatEffect imageUrl=" + giftImageUrl
                + " receiverRaw=" + giftJson.optString("receiverUserId")
                + " giftCount=" + giftJson.optInt("giftCount", 1));
        //endregion
        if (TextUtils.isEmpty(giftImageUrl)) {
            return;
        }

        List<String> receiverUserIds = parseReceiverIds(giftJson);
        //region debug-point host-lucky-seat-receivers
        Log.d(TAG, "[debug-host-lucky-seat] parsed receivers=" + receiverUserIds
                + " liveUserId=" + (liveUser != null ? liveUser.getLiveUserId() : "null")
                + " liveMongoId=" + (liveUser != null ? liveUser.getId() : "null"));
        //endregion
        if (receiverUserIds.isEmpty()) {
            return;
        }

        moveGiftToMultipleSeats(receiverUserIds, giftImageUrl, Math.max(1, giftJson.optInt("giftCount", 1)));
    }

    private List<String> parseReceiverIds(JSONObject obj) {
        List<String> list = new ArrayList<>();
        try {
            Object receiverIds = obj.opt("receiverUserId");
            if (receiverIds instanceof JSONArray) {
                JSONArray arr = (JSONArray) receiverIds;
                for (int i = 0; i < arr.length(); i++) {
                    String value = arr.optString(i);
                    if (!TextUtils.isEmpty(value)) {
                        list.add(value.replace("\"", "").trim());
                    }
                }
            } else {
                String raw = obj.optString("receiverUserId", "")
                        .replace("[", "")
                        .replace("]", "")
                        .replace(" ", "");
                if (!raw.isEmpty()) {
                    for (String value : raw.split(",")) {
                        String cleanedValue = value.replace("\"", "").trim();
                        if (!TextUtils.isEmpty(cleanedValue)) {
                            list.add(cleanedValue);
                        }
                    }
                }
            }
        } catch (Exception exception) {
            Log.e(TAG, "parseReceiverIds failed", exception);
        }
        return list;
    }

    private String resolveGiftFlightLink(GiftRoot.GiftItem giftData) {
        String previewPath = giftData.getPreviewMediaPath();
        if (!TextUtils.isEmpty(previewPath)) {
            return previewPath.startsWith("http://") || previewPath.startsWith("https://")
                    ? previewPath
                    : BuildConfig.BASE_URL + previewPath;
        }

        List<GiftRoot.GiftItem> giftItemList = sessionManager.getGiftsList(giftData.getCategory());
        for (GiftRoot.GiftItem item : giftItemList) {
            if (giftData.getId().equals(item.getId()) && !TextUtils.isEmpty(item.getPreviewMediaPath())) {
                return BuildConfig.BASE_URL + item.getPreviewMediaPath();
            }
        }

        return "";
    }

    private void moveGiftToMultipleSeats(List<String> receiverUserIds, String giftImageUrl, int cloneCount) {
        if (receiverUserIds == null || receiverUserIds.isEmpty() || TextUtils.isEmpty(giftImageUrl)) {
            return;
        }

        Glide.with(this)
                .load(giftImageUrl)
                .into(new CustomTarget<Drawable>() {
                    @Override
                    public void onResourceReady(@NonNull Drawable resource, @Nullable Transition<? super Drawable> transition) {
                        animateGiftToReceiversNow(receiverUserIds, resource, cloneCount);
                    }

                    @Override
                    public void onLoadCleared(@Nullable Drawable placeholder) {
                    }
                });
    }

    private @Nullable View getSeatViewForUser(String userId) {
        if (bookedSeatItemList == null || binding.rvSeat == null) {
            return null;
        }

        for (int i = 0; i < bookedSeatItemList.size(); i++) {
            PkAudioLiveUserRoot.UsersItem.SeatItem seatItem = bookedSeatItemList.get(i);
            if (seatItem != null && userId != null && userId.equals(seatItem.getUserId())) {
                androidx.recyclerview.widget.RecyclerView.ViewHolder vh = binding.rvSeat.findViewHolderForAdapterPosition(i);
                if (vh != null) {
                    return vh.itemView;
                }
            }
        }

        return null;
    }

    private @Nullable View getHostViewIfMatch(String userId) {
        //region debug-point host-lucky-seat-host-match
        Log.d(TAG, "[debug-host-lucky-seat] getHostViewIfMatch userId=" + userId
                + " liveMongoId=" + (liveUser != null ? liveUser.getId() : "null")
                + " liveUserId=" + (liveUser != null ? liveUser.getLiveUserId() : "null"));
        //endregion
        if (liveUser != null && !TextUtils.isEmpty(userId)
                && (TextUtils.equals(userId, liveUser.getId())
                || TextUtils.equals(userId, String.valueOf(liveUser.getLiveUserId())))) {
            //region debug-point host-lucky-seat-host-match-hit
            Log.d(TAG, "[debug-host-lucky-seat] getHostViewIfMatch HIT width="
                    + binding.mainHostProfileImage.getWidth() + " height=" + binding.mainHostProfileImage.getHeight());
            //endregion
            return binding.mainHostProfileImage;
        }
        return null;
    }

    private PointF getViewCenterInParent(View parent, View child) {
        int[] p = new int[2];
        int[] c = new int[2];
        parent.getLocationOnScreen(p);
        child.getLocationOnScreen(c);
        return new PointF(
                c[0] - p[0] + child.getWidth() / 2f,
                c[1] - p[1] + child.getHeight() / 2f
        );
    }

    private PointF getGiftStartCenter(FrameLayout container) {
        float density = getResources().getDisplayMetrics().density;
        float bottomOffset = 120f * density;
        float safeY = Math.max(container.getHeight() * 0.72f, container.getHeight() - bottomOffset);
        return new PointF(container.getWidth() / 2f, safeY);
    }

    private ImageView createGiftClone(FrameLayout container, Drawable gift, int giftPx, PointF startCenter) {
        ImageView iv = new ImageView(this);
        iv.setImageDrawable(gift.getConstantState() != null ? gift.getConstantState().newDrawable().mutate() : gift.mutate());
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(giftPx, giftPx);
        iv.setLayoutParams(lp);
        iv.setX(startCenter.x - (giftPx / 2f));
        iv.setY(startCenter.y - (giftPx / 2f));
        iv.setScaleX(0.3f);
        iv.setScaleY(0.3f);
        iv.setAlpha(0f);
        container.addView(iv);
        return iv;
    }

    private void playSingleGiftFlow(ImageView iv, PointF startCenter, float centerY, float targetX, float targetY, long startDelayMs) {
        ObjectAnimator upY = ObjectAnimator.ofFloat(iv, View.Y, iv.getY(), centerY);
        ObjectAnimator fade = ObjectAnimator.ofFloat(iv, View.ALPHA, 0f, 1f);
        upY.setInterpolator(new AccelerateDecelerateInterpolator());
        fade.setInterpolator(new AccelerateDecelerateInterpolator());
        upY.setDuration(480);
        fade.setDuration(360);

        PropertyValuesHolder sX = PropertyValuesHolder.ofFloat(View.SCALE_X, ZOOM_START, ZOOM_PEAK, ZOOM_SETTLE);
        PropertyValuesHolder sY = PropertyValuesHolder.ofFloat(View.SCALE_Y, ZOOM_START, ZOOM_PEAK, ZOOM_SETTLE);
        ObjectAnimator zoom = ObjectAnimator.ofPropertyValuesHolder(iv, sX, sY);
        zoom.setInterpolator(new AccelerateDecelerateInterpolator());
        zoom.setDuration(320);

        float midX = (startCenter.x + targetX) / 2f;
        float midY = Math.min(centerY, targetY) - 120f;
        Path path = new Path();
        path.moveTo(iv.getX(), centerY);
        path.quadTo(midX, midY, targetX, targetY);
        ObjectAnimator fly = ObjectAnimator.ofFloat(iv, View.X, View.Y, path);
        fly.setInterpolator(new AccelerateDecelerateInterpolator());
        fly.setDuration(700);

        AnimatorSet first = new AnimatorSet();
        first.playTogether(upY, fade);
        AnimatorSet full = new AnimatorSet();
        full.playSequentially(first, zoom, fly);
        full.setStartDelay(startDelayMs);
        iv.setLayerType(View.LAYER_TYPE_HARDWARE, null);
        full.addListener(new AnimatorListenerAdapter() {
            @Override
            public void onAnimationEnd(Animator animation) {
                iv.setLayerType(View.LAYER_TYPE_NONE, null);
                ViewParent parent = iv.getParent();
                if (parent instanceof ViewGroup) {
                    ((ViewGroup) parent).removeView(iv);
                }
            }
        });
        full.start();
    }

    private void animateGiftToReceiversNow(List<String> receiverUserIds, Drawable giftDrawable, int cloneCount) {
        FrameLayout container = binding.giftAnimationContainer;
        if (container == null || giftDrawable == null) {
            return;
        }

        container.post(() -> {
            int w = container.getWidth();
            int h = container.getHeight();
            //region debug-point host-lucky-seat-container
            Log.d(TAG, "[debug-host-lucky-seat] animateGiftToReceiversNow container=" + w + "x" + h
                    + " cloneCount=" + cloneCount + " receivers=" + receiverUserIds);
            //endregion
            if (w == 0 || h == 0) {
                return;
            }

            int centerY = h / 2;
            int giftPx = Math.round(Math.min(w, h) * 0.12f * GIFT_SIZE_FACTOR);
            long perCloneStagger = 65L;
            PointF startCenter = getGiftStartCenter(container);

            for (String uid : receiverUserIds) {
                View targetView = getSeatViewForUser(uid);
                if (targetView == null) {
                    targetView = getHostViewIfMatch(uid);
                }
                //region debug-point host-lucky-seat-target
                Log.d(TAG, "[debug-host-lucky-seat] target uid=" + uid
                        + " targetNull=" + (targetView == null)
                        + (targetView == null ? "" : " targetSize=" + targetView.getWidth() + "x" + targetView.getHeight()
                        + " targetClass=" + targetView.getClass().getSimpleName()));
                //endregion
                if (targetView == null || targetView.getWidth() == 0 || targetView.getHeight() == 0) {
                    continue;
                }

                PointF seatCenter = getViewCenterInParent(container, targetView);
                float targetX = seatCenter.x - (giftPx / 2f);
                float targetY = seatCenter.y - (giftPx / 2f);

                for (int i = 0; i < Math.max(1, cloneCount); i++) {
                    ImageView iv = createGiftClone(container, giftDrawable, giftPx, startCenter);
                    playSingleGiftFlow(iv, startCenter, centerY, targetX, targetY, i * perCloneStagger);
                }
            }
        });
    }

    private void updateSeatGridLayout(int seatCount) {
        if (gridLayoutManager == null || binding == null || binding.rvSeat == null) {
            return;
        }
        gridLayoutManager.setSpanCount(seatCount >= 16 ? 5 : 4);
        ViewGroup.LayoutParams lp = binding.rvSeat.getLayoutParams();
        lp.height = ViewGroup.LayoutParams.WRAP_CONTENT;
        binding.rvSeat.setLayoutParams(lp);
        binding.rvSeat.setNestedScrollingEnabled(false);
    }

    private boolean isLuckyGift(GiftRoot.GiftItem giftItem) {
        if (giftItem == null || TextUtils.isEmpty(giftItem.getCategory())) {
            return false;
        }

        String categoryValue = giftItem.getCategory().trim();
        if ("lucky".equalsIgnoreCase(categoryValue)) {
            return true;
        }

        for (GiftCategoryRoot.CategoryItem categoryItem : sessionManager.getGiftCategoriesList()) {
            if (categoryItem != null
                    && categoryValue.equals(categoryItem.getId())
                    && "lucky".equalsIgnoreCase(categoryItem.getName())) {
                return true;
            }
        }

        return false;
    }

    private void launchPhotoPicker() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            pickMedia.launch(new PickVisualMediaRequest.Builder()
                    .setMediaType(ActivityResultContracts.PickVisualMedia.ImageOnly.INSTANCE)
                    .build());
        } else {
            // Fallback for pre-Android 13
            Intent intent = new Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI);
            startActivityForResult(intent, REQUEST_CODE_PICK_IMAGE);
        }
    }

    private void doWork(PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, int i) {
        Log.e(TAG, "doWork: >>>>>>>>>>  " + i);

        // If host clicks on their own seat, show option to remove/change seat
        if (seatItem.isReserved() && seatItem.getUserId() != null && seatItem.getUserId().equalsIgnoreCase(sessionManager.getUser().getId())) {
            new PopupBuilder(this).showRemovePopup(() -> {
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", i);
                jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.addProperty("userId", sessionManager.getUser().getId());
                jsonObject.addProperty("removedUserID", sessionManager.getUser().getId());

                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, jsonObject);

                Log.d(TAG, "doWork: remove sit by it self" + jsonObject.toString());

            }, v -> {
                getUser2(sessionManager.getUser().getId(), -1, null);
            });
            return;
        }

        // If seat is occupied by another user, show user profile with remove option
        if (seatItem.isReserved()) {
            // Use getUser2 → EVENT_GET_USER_2 → onGetUser2() → userProfileBottomSheet with Admin buttons
            getUser2(seatItem.getUserId(), i, seatItem);
            return;
        }

        // If seat is empty, show all options including "Sit here" so host can change seats
        new BottomSheetHostMic(HostLiveAudioActivity.this, seatItem, false, new BottomSheetHostMic.OnClickListener() {
            @Override
            public void onTakeMic() {
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", i);
                jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.addProperty("userId", sessionManager.getUser().getId());
                jsonObject.addProperty("name", sessionManager.getUser().getName());
                jsonObject.addProperty("country", sessionManager.getUser().getCountry());
                jsonObject.addProperty("agoraUid", liveUser.getAgoraUID());
                jsonObject.addProperty("image", sessionManager.getUser().getImage());
                jsonObject.addProperty("avatarFrame", sessionManager.getUser().getAvatarFrameImage());
                jsonObject.addProperty("mute", viewModel.isMuted ? 1 : 0);
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_ADD_PARTICIPATED, jsonObject);
            }

            @Override
            public void onGiveMic() {
                if (finalArray != null && finalArray.length() > 0) {
                    Log.e(TAG, "onGiveMic: Click>>>>>>>>>>>>>>>>>>>>>> if condition");

                    new BottomSheetViewersUsers(HostLiveAudioActivity.this, finalArray, userDummy -> {
                        try {
                            Log.e(TAG, "onGiveMic: >>>>>>>>>>>>>>>try catch");
                            Log.d(TAG, "onGiveMic: userDummy.toString() ==  " + userDummy.toString());
                            Log.d(TAG, "onGiveMic: userDummy.toString() ==  i " + i);
                            Log.d(TAG, "onGiveMic: userDummy.toString() ==  liveUser.getId() " + liveUser.getId());
                            Log.d(TAG, "onGiveMic: userDummy.toString() ==  liveUser.getLiveStreamingId() " + liveUser.getLiveStreamingId());
                            JsonObject jsonObject = new JsonObject();
                            jsonObject.addProperty("position", i);
                            jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                            jsonObject.addProperty("userId", userDummy.get("userId").toString());
                            jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                            jsonObject.addProperty("name", userDummy.get("name").toString());
                            jsonObject.addProperty("country", userDummy.get("country").toString());
                            jsonObject.addProperty("agoraUid", -1);
                            jsonObject.addProperty("image", userDummy.get("image").toString());
                            jsonObject.addProperty("avatarFrame", userDummy.get("avatarFrameImage").toString());
                            MySocketManager.getInstance().getSocket().emit(Const.EVENT_ADD_REQUESTED, jsonObject);
                            Log.d(TAG, "onGiveMic: emit(Const.EVENT_ADD_REQUESTED=== " + jsonObject.toString());
                        } catch (JSONException e) {
                            e.printStackTrace();
                            Log.d(TAG, "onGiveMic: catch  == " + e.getMessage());
                        }
                    });
                } else {
                    Toast.makeText(HostLiveAudioActivity.this, getString(R.string.there_s_no_user_to_invite_on_mic), Toast.LENGTH_SHORT).show();
                }

            }

            @Override
            public void onLockMic() {
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", i);
                jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                jsonObject.addProperty("lock", !seatItem.isLock());
                jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LOCK_SEAT, jsonObject);
            }

            @Override
            public void onMuteMic() {
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", i);
                jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                jsonObject.addProperty("liveUserId", liveUser.getLiveUserId());
                Log.d(TAG, "onMuteMic: liveUser.getLiveStreamingId() === " + liveUser.getLiveStreamingId());
                jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.addProperty("agoraId", seatItem.getAgoraUid());
                jsonObject.addProperty("mute", (seatItem.isMute() == 1 || seatItem.isMute() == 2) ? 0 : 2);
                jsonObject.addProperty("mutedUserId", seatItem.getUserId());
                if (rtcEngine() != null) {
                    rtcEngine().muteRemoteAudioStream(seatItem.getAgoraUid(), true);
                }
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_MUTE_SEAT, jsonObject);
            }

            @Override
            public void onCancelClick() {

            }

            @Override
            public void onClickRemove() {
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", i);
                jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.addProperty("userId", sessionManager.getUser().getId());
                if (seatItem.getUserId() != null) {
                    jsonObject.addProperty("removedUserID", seatItem.getUserId());
                }

                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, jsonObject);

            }
        });
    }

    private void setupMusicSocketListener() {
        // Remove any existing listener first to avoid duplicates
        MySocketManager.getInstance().getSocket().off("roomMusicUpdate");
        
        // Listen for music updates from socket
        MySocketManager.getInstance().getSocket().on("roomMusicUpdate", args -> {
            runOnUiThread(() -> {
                try {
                    org.json.JSONObject data = (org.json.JSONObject) args[0];
                    String action = data.getString("action");
                    String musicName = data.getString("musicName");
                    
                    if (action.equals("add")) {
                        currentPlayingMusicName = musicName;
                        Toast.makeText(this, "Music playing: " + musicName, Toast.LENGTH_SHORT).show();
                    } else {
                        if (currentPlayingMusicName.equals(musicName)) {
                            currentPlayingMusicName = "";
                        }
                        Toast.makeText(this, "Music stopped: " + musicName, Toast.LENGTH_SHORT).show();
                    }
                } catch (org.json.JSONException e) {
                    e.printStackTrace();
                }
            });
        });
    }

    private void emitMusicUpdate(MusicModel music) {
        try {
            org.json.JSONObject jsonObject = new org.json.JSONObject();
            jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
            jsonObject.put("musicId", music.getId());
            jsonObject.put("musicName", music.getName());
            jsonObject.put("musicPath", music.getPath());
            jsonObject.put("action", music.isAdded() ? "add" : "remove");
            
            MySocketManager.getInstance().getSocket().emit("roomMusicUpdate", jsonObject);

            // NOTE: Do NOT start/stop Agora audio mixing here. This method is
            // called from playMusic() right AFTER startAudioMixing() has already
            // begun playback. Re-invoking startAudioMixing() restarted the track
            // from the beginning (causing the "music doesn't play properly /
            // glitches" behavior). Here we only broadcast the change and keep the
            // current-track label in sync; mixing is owned by playMusic().
            if (music.isAdded()) {
                currentPlayingMusicName = music.getName();
            } else if (currentPlayingMusicName.equals(music.getName())) {
                currentPlayingMusicName = "";
            }
        } catch (org.json.JSONException e) {
            e.printStackTrace();
        }
    }
    // ✅ Keep reference to active music dialog adapter so we can update icon from callbacks
    private AddedMusicAdapter activeMusicAdapter = null;
    
    // ✅ Keep reference to device music adapter for permission callback
    private MusicAdapter deviceMusicAdapter = null;

    private AudioMixerBottomSheet activeMixerSheet = null;
    private long cachedAudioDuration = 0; // ✅ Changed to long for milliseconds
    private boolean pendingSeekToSavedPosition = false;
    private boolean hasAppliedSeek = false; // ✅ Guard against duplicate seek
    
    // ✅ Position smoothing variables
    private long lastRawPosition = 0;
    private long lastDisplayPosition = 0;
    private long lastPositionUpdateTime = 0;
    private static final float POSITION_SMOOTHING_FACTOR = 0.3f;

    // ✅ DEPRECATED: No longer needed - using metadata duration directly
    // private int parseDurationToMs(String durationStr) {
    //     if (durationStr == null || !durationStr.contains(":")) return 0;
    //     String[] parts = durationStr.split(":");
    //     try {
    //         if (parts.length == 2) {
    //             return (Integer.parseInt(parts[0]) * 60 + Integer.parseInt(parts[1])) * 1000;
    //         } else if (parts.length == 3) {
    //             return (Integer.parseInt(parts[0]) * 3600 + Integer.parseInt(parts[1]) * 60 + Integer.parseInt(parts[2])) * 1000;
    //         }
    //     } catch (Exception ignored) {}
    //     return 0;
    // }

    /**
     * Emit admin permission update to all participants
     */
    private void emitAdminPermissionUpdate(String userId, java.util.List<String> permissions) {
        android.util.Log.d(TAG, "FIRE emitAdminPermissionUpdate called - userId: " + userId + ", permissions: " + (permissions != null ? permissions.size() : 0));
        
        if (liveUser == null) {
            android.util.Log.e(TAG, "ERROR liveUser is NULL - cannot emit admin permission update");
            return;
        }
        
        android.util.Log.d(TAG, "FIRE liveUser is NOT null, proceeding with emit");
        android.util.Log.d(TAG, "FIRE liveStreamingId: " + liveUser.getLiveStreamingId());
        
        try {
            org.json.JSONObject data = new org.json.JSONObject();
            data.put("liveStreamingId", liveUser.getLiveStreamingId());
            data.put("userId", userId);
            data.put("isAdmin", permissions != null && !permissions.isEmpty());
            
            android.util.Log.d(TAG, "FIRE JSON object created successfully");
            
            if (permissions != null && !permissions.isEmpty()) {
                org.json.JSONArray permsArray = new org.json.JSONArray();
                for (String perm : permissions) {
                    permsArray.put(perm);
                }
                data.put("permissions", permsArray);
            } else {
                data.put("permissions", new org.json.JSONArray());
            }
            
            android.util.Log.d(TAG, "FIRE About to emit socket event");
            android.util.Log.d(TAG, "FIRE Socket instance: " + (MySocketManager.getInstance().getSocket() != null ? "NOT NULL" : "NULL"));
            
            // ✅ Emit to socket - backend will broadcast to entire room
            MySocketManager.getInstance().getSocket().emit(Const.EVENT_ADMIN_PERMISSION_UPDATE, data);
            
            android.util.Log.d(TAG, "SUCCESS Emitted adminPermissionUpdate to room: " + liveUser.getLiveStreamingId());
            android.util.Log.d(TAG, "   userId: " + userId + ", isAdmin: " + (permissions != null && !permissions.isEmpty()));
            android.util.Log.d(TAG, "   Data: " + data.toString());
            
        } catch (org.json.JSONException e) {
            android.util.Log.e(TAG, "ERROR JSON Error emitting admin permission update", e);
            e.printStackTrace();
        } catch (Exception e) {
            android.util.Log.e(TAG, "ERROR Unexpected error in emitAdminPermissionUpdate", e);
            e.printStackTrace();
        }
        
        android.util.Log.d(TAG, "FIRE emitAdminPermissionUpdate finished");
    }

    private void showMusicPlayerDialog() {
        if (isFinishing() || isDestroyed()) return;
        
        try {
            // ✅ Clean up any existing sheet reference to avoid "not associated with manager" error
            if (activeMixerSheet != null) {
                if (activeMixerSheet.isAdded()) {
                    activeMixerSheet.dismissAllowingStateLoss();
                }
                activeMixerSheet = null;
            }
            
            if (addedMusicList == null) {
                addedMusicList = new ArrayList<>();
            }

            // ✅ Create FRESH instance every time for stability
            activeMixerSheet = com.live.luplive.live.bottomsheet.AudioMixerBottomSheet.Companion
                    .newInstance(addedMusicList);

        activeMixerSheet.setOnPlayPauseClicked(music -> {
            if (music != null) {
                playMusic(music);
                if (activeMixerSheet != null) {
                    activeMixerSheet.setPlaying(!isMusicPaused);
                }
            }
        });

        activeMixerSheet.setOnPlayNextClicked(() -> {
            playNextMusic();
        });

        activeMixerSheet.setOnPlayPreviousClicked(() -> {
            playPreviousMusic();
        });

        activeMixerSheet.setOnAddMusicClicked(() -> {
            // Repurposed: Just a placeholder or used to trigger something else if needed
        });

        activeMixerSheet.setOnMusicPicked(music -> {
            if (music == null) return;
            
            boolean found = false;
            for (int i = 0; i < addedMusicList.size(); i++) {
                if (addedMusicList.get(i).getId().equals(music.getId())) {
                    addedMusicList.remove(i);
                    music.setAdded(false);
                    found = true;
                    break;
                }
            }
            if (!found) {
                music.setAdded(true);
                addedMusicList.add(music);
            }
            
            // ✅ Sync back to sheet IMMEDIATELY
            if (activeMixerSheet != null) {
                activeMixerSheet.updatePlaylist(addedMusicList);
            }
            
            // ✅ PERSIST PLAYLIST CACHE
            try {
                String json = new Gson().toJson(addedMusicList);
                getSharedPreferences("lup_music", MODE_PRIVATE).edit().putString("saved_playlist", json).apply();
            } catch (Exception e) {
                Log.e(TAG, "Playlist save error: " + e.getMessage());
            }
            
            // Log for debug
            Log.d(TAG, "Music picked: " + music.getName() + " | Added: " + music.isAdded());
        });

        activeMixerSheet.setOnSeekToRequested(progress -> {
            long totalDuration = cachedAudioDuration > 0 ? cachedAudioDuration : (rtcEngine() != null ? rtcEngine().getAudioMixingDuration() : 0);
            if (totalDuration > 0) {
                int seekPos = (int) (totalDuration * (progress / 100f));
                
                if (rtcEngine() != null) rtcEngine().setAudioMixingPosition(seekPos);
                
                SharedPreferences prefs = getSharedPreferences("audio_player", MODE_PRIVATE);
                prefs.edit().putInt(currentPlayingMusicId, seekPos).apply();
            }
        });

        // Mic volume
        activeMixerSheet.setOnMicVolumeChanged(vol -> {
            if (rtcEngine() != null) {
                rtcEngine().adjustRecordingSignalVolume(vol);
            }
        });

        // Music volume
        activeMixerSheet.setOnMusicVolumeChanged(vol -> {
            if (rtcEngine() != null) {
                rtcEngine().adjustAudioMixingVolume((int) vol);
            }
        });

        // Effect selection
        activeMixerSheet.setOnEffectSelected(effectName -> {
            if (rtcEngine() == null) return;
            Log.d(TAG, "Effect selected: " + effectName);
            
            // Reset to default first to avoid overlapping effects
            rtcEngine().setAudioEffectPreset(io.agora.rtc2.Constants.AUDIO_EFFECT_OFF);
            rtcEngine().setVoiceBeautifierPreset(io.agora.rtc2.Constants.VOICE_BEAUTIFIER_OFF);

            if (effectName == null) return;

            switch (effectName.toLowerCase()) {
                case "ktv":
                    rtcEngine().setAudioEffectPreset(io.agora.rtc2.Constants.ROOM_ACOUSTICS_KTV);
                    break;
                case "studio":
                    rtcEngine().setAudioEffectPreset(io.agora.rtc2.Constants.ROOM_ACOUSTICS_STUDIO);
                    break;
                case "phonograph":
                    rtcEngine().setAudioEffectPreset(io.agora.rtc2.Constants.ROOM_ACOUSTICS_PHONOGRAPH);
                    break;
                case "karaoke":
                    rtcEngine().setVoiceBeautifierPreset(io.agora.rtc2.Constants.SINGING_BEAUTIFIER);
                    break;
                case "magnetic":
                    rtcEngine().setVoiceBeautifierPreset(io.agora.rtc2.Constants.CHAT_BEAUTIFIER_MAGNETIC);
                    break;
            }
        });

        activeMixerSheet.setOnIntelligentAudioToggled(enabled -> {
            if (rtcEngine() == null) return;
            // ✅ Enable AI Noise Suppression and Auto Gain Control
            rtcEngine().setParameters("{\"che.audio.enable.nsng\":" + enabled + "}");
            rtcEngine().setParameters("{\"che.audio.enable.agc\":" + enabled + "}");
            Log.d(TAG, "Intelligent Audio: " + enabled);
        });

        activeMixerSheet.setOnPitchChanged(pitch -> {
            if (rtcEngine() == null) return;
            // Agora pitch range is 0.5 to 2.0 (1.0 is normal)
            // Our UI pitch level is -4 to +4
            double agoraPitch = 1.0 + (pitch * 0.125); // Maps -4..4 to 0.5..1.5
            rtcEngine().setLocalVoicePitch(agoraPitch);
            Log.d(TAG, "Pitch changed: " + agoraPitch);
        });

        // ✅ SHOW FIRST, then set state if needed
        if (!activeMixerSheet.isAdded()) {
            activeMixerSheet.show(getSupportFragmentManager(),
                    com.live.luplive.live.bottomsheet.AudioMixerBottomSheet.TAG);
            
            // ✅ Use post with a slightly longer delay to ensure fragment is attached before calling its methods
            new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                try {
                    if (activeMixerSheet != null && activeMixerSheet.isAdded()) {
                        if (!currentPlayingMusicId.isEmpty()) {
                            MusicModel current = null;
                            for (MusicModel m : addedMusicList) {
                                if (m.getId().equals(currentPlayingMusicId)) {
                                    current = m;
                                    break;
                                }
                            }
                            if (current != null) {
                                activeMixerSheet.setCurrentTrack(current);
                                activeMixerSheet.setPlaying(!isMusicPaused);
                            }
                        }
                    }
                } catch (Exception e) {
                    Log.e(TAG, "Failed to restore mixer state: " + e.getMessage());
                }
            }, 350);
        }
    } catch (Exception e) {
        Log.e(TAG, "showMusicPlayerDialog error: " + e.getMessage());
    }
}

    // ─── Add Music (device picker) — opened from the mixer sheet ─────────────

    private void showAddMusicDialog(AddedMusicAdapter addedAdapter, TextView tvEmptyMessage, RecyclerView rvAddedMusicList) {
        Dialog dialog = new Dialog(this);
        dialog.setContentView(R.layout.dialog_add_music);
        dialog.getWindow().setLayout(android.view.ViewGroup.LayoutParams.MATCH_PARENT, 
                                      android.view.ViewGroup.LayoutParams.WRAP_CONTENT);
        dialog.getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        
        RecyclerView rvMusicList = dialog.findViewById(R.id.rvMusicList);
        SearchView searchView = dialog.findViewById(R.id.searchView);
        ImageView btnBack = dialog.findViewById(R.id.btnBack);
        TextView btnDone = dialog.findViewById(R.id.btnDone);
        
        // Setup adapter for device music
        final MusicAdapter[] adapterHolder = new MusicAdapter[1];
        adapterHolder[0] = new MusicAdapter(new MusicAdapter.OnMusicClickListener() {
            @Override
            public void onMusicClick(MusicModel music, int position) {
                // Toggle add/remove
                if (music.isAdded()) {
                    // Remove from added list
                    music.setAdded(false);
                    // Remove by ID match to handle list reference issues
                    addedMusicList.removeIf(m -> m.getId().equals(music.getId()));
                } else {
                    // Add to added list
                    music.setAdded(true);
                    // Avoid duplicates
                    boolean alreadyAdded = false;
                    for (MusicModel m : addedMusicList) {
                        if (m.getId().equals(music.getId())) { alreadyAdded = true; break; }
                    }
                    if (!alreadyAdded) addedMusicList.add(music);
                }
                if (adapterHolder[0] != null) {
                    adapterHolder[0].notifyItemChanged(position);
                }
            }
        });
        
        MusicAdapter adapter = adapterHolder[0];
        
        // ✅ Store reference for permission callback
        deviceMusicAdapter = adapter;
        
        rvMusicList.setLayoutManager(new LinearLayoutManager(this));
        rvMusicList.setAdapter(adapter);
        
        // Load device music files and restore isAdded state from addedMusicList
        loadDeviceMusicWithState(adapter);
        
        // Search functionality
        searchView.setOnQueryTextListener(new SearchView.OnQueryTextListener() {
            @Override
            public boolean onQueryTextSubmit(String query) {
                return false;
            }
            
            @Override
            public boolean onQueryTextChange(String newText) {
                adapter.filter(newText);
                return true;
            }
        });
        
        // Back button
        btnBack.setOnClickListener(v -> {
            dialog.dismiss();
            showMusicPlayerDialog();
        });
        
        // Done button
        btnDone.setOnClickListener(v -> {
            dialog.dismiss();
            
            // Update added music adapter (for old UI if still active)
            if (addedAdapter != null) {
                addedAdapter.setAddedMusicList(addedMusicList);
            }
            
            // Show/hide empty message (for old UI if still active)
            if (addedMusicList.isEmpty()) {
                if (tvEmptyMessage != null) tvEmptyMessage.setVisibility(View.VISIBLE);
                if (rvAddedMusicList != null) rvAddedMusicList.setVisibility(View.GONE);
            } else {
                if (tvEmptyMessage != null) tvEmptyMessage.setVisibility(View.GONE);
                if (rvAddedMusicList != null) rvAddedMusicList.setVisibility(View.VISIBLE);
            }

            // Sync with new Mixer BottomSheet if open
            if (activeMixerSheet != null && activeMixerSheet.isAdded()) {
                activeMixerSheet.updatePlaylist(addedMusicList);
            }
        });
        
        dialog.show();
    }
    
    private void playNextMusic() {
        try {
            if (addedMusicList == null || addedMusicList.isEmpty()) {
                Log.d(TAG, "playNextMusic: List empty");
                return;
            }
            int nextIndex = 0;
            if (currentPlayingMusicId != null && !currentPlayingMusicId.isEmpty()) {
                for (int i = 0; i < addedMusicList.size(); i++) {
                    if (addedMusicList.get(i).getId() != null && addedMusicList.get(i).getId().equals(currentPlayingMusicId)) {
                        nextIndex = (i + 1) % addedMusicList.size();
                        break;
                    }
                }
            }
            
            final int finalNextIndex = nextIndex;
            runOnUiThread(() -> {
                playMusic(addedMusicList.get(finalNextIndex));
                if (activeMixerSheet != null && activeMixerSheet.isAdded()) {
                    activeMixerSheet.setCurrentTrack(addedMusicList.get(finalNextIndex));
                    activeMixerSheet.setPlaying(true);
                }
            });
        } catch (Exception e) {
            Log.e(TAG, "playNextMusic error: " + e.getMessage());
        }
    }

    private void playPreviousMusic() {
        if (addedMusicList == null || addedMusicList.isEmpty()) return;
        int prevIndex = addedMusicList.size() - 1;
        if (currentPlayingMusicId != null && !currentPlayingMusicId.isEmpty()) {
            for (int i = 0; i < addedMusicList.size(); i++) {
                if (addedMusicList.get(i).getId() != null && addedMusicList.get(i).getId().equals(currentPlayingMusicId)) {
                    prevIndex = (i - 1 + addedMusicList.size()) % addedMusicList.size();
                    break;
                }
            }
        }
        playMusic(addedMusicList.get(prevIndex));
        if (activeMixerSheet != null) {
            activeMixerSheet.setCurrentTrack(addedMusicList.get(prevIndex));
            activeMixerSheet.setPlaying(true);
        }
    }

    // ============================================
    // 🎵 MUSIC PERMISSION SYSTEM
    // ============================================
    
    /**
     * Update music control button visibility based on permissions
     */
    private void updateMusicControlVisibility() {
        if (binding == null || liveUser == null || sessionManager == null) {
            return;
        }
        
        boolean isHost = sessionManager.getUser().getId().equals(liveUser.getLiveUserId());
        boolean canControlMusic = false;
        
        if (isHost) {
            // Host always has music control
            canControlMusic = true;
        } else if (adminPermissionManager != null) {
            // Check if user is admin with music permission
            canControlMusic = adminPermissionManager.hasPermission(
                liveUser.getLiveStreamingId(),
                sessionManager.getUser().getId(),
                com.live.luplive.live.model.AdminPermissionManager.PERM_MUSIC
            );
        }
        
        // Show/hide music button
        if (binding.btnMusic != null) {
            binding.btnMusic.setVisibility(View.GONE);
        }
        
        Log.d(TAG, "Music control visibility: " + (canControlMusic ? "VISIBLE" : "GONE"));
    }
    
    /**
     * Check if user has permission to control music
     */
    private boolean canControlMusic() {
        if (liveUser == null || sessionManager == null) {
            return false;
        }
        
        boolean isHost = sessionManager.getUser().getId().equals(liveUser.getLiveUserId());
        
        if (isHost) {
            return true;
        }
        
        if (adminPermissionManager == null) {
            return false;
        }
        
        return adminPermissionManager.hasPermission(
            liveUser.getLiveStreamingId(),
            sessionManager.getUser().getId(),
            com.live.luplive.live.model.AdminPermissionManager.PERM_MUSIC
        );
    }
    
    /**
     * Check if host is currently playing music
     */
    private boolean isHostMusicPlaying() {
        if (liveUser == null || sessionManager == null) {
            return false;
        }
        
        // If no music is playing, return false
        if (currentPlayingMusicId == null || currentPlayingMusicId.isEmpty()) {
            return false;
        }
        
        // Check if current user is host
        boolean isHost = sessionManager.getUser().getId().equals(liveUser.getLiveUserId());
        
        // If current user is host and music is playing, return true
        return isHost;
    }
    
    /**
     * Handle music change request with permission check
     */
    private void onMusicChangeRequest(MusicModel music) {
        if (music == null) {
            Toast.makeText(this, "Invalid music selection", Toast.LENGTH_SHORT).show();
            return;
        }
        
        // Check permission first
        if (!canControlMusic()) {
            Toast.makeText(this, "You don't have permission to control music", Toast.LENGTH_SHORT).show();
            return;
        }
        
        boolean isHost = sessionManager.getUser().getId().equals(liveUser.getLiveUserId());
        
        if (isHost) {
            // Host can change music directly
            playMusicDirectly(music);
            return;
        }
        
        // Admin with permission - check if host music is playing
        if (isHostMusicPlaying()) {
            // Show permission dialog
            showHostMusicPermissionDialog(music);
        } else {
            // No host music playing - change directly
            playMusicDirectly(music);
        }
    }
    
    /**
     * Show dialog asking for host permission to change music
     */
    private void showHostMusicPermissionDialog(MusicModel music) {
        new AlertDialog.Builder(this)
            .setTitle("Host Music Playing")
            .setMessage("The host is currently playing music. Do you want to change it anyway?")
            .setPositiveButton("Yes, Change", (dialog, which) -> {
                playMusicDirectly(music);
            })
            .setNegativeButton("Cancel", null)
            .setCancelable(true)
            .show();
    }
    
    /**
     * Play music directly without additional permission checks
     */
    private void playMusicDirectly(MusicModel music) {
        playMusic(music);
    }
    
    private void playMusic(MusicModel music) {
        try {
            // ✅ Resume if same song was paused
            if (isMusicPaused && currentPlayingMusicId != null && currentPlayingMusicId.equals(music.getId())) {
                isMusicPaused = false;
                if (rtcEngine() != null) rtcEngine().resumeAudioMixing();
                
                // Restart tracker
                musicTrackerHandler.removeCallbacks(musicTrackerRunnable);
                musicTrackerHandler.post(musicTrackerRunnable);

                Log.d(TAG, "playMusic: Resumed -> " + music.getName());
                Toast.makeText(this, "Resumed: " + music.getName(), Toast.LENGTH_SHORT).show();
                return;
            }

            // ✅ Pause if same song is currently playing
            if (!isMusicPaused && currentPlayingMusicId != null && !currentPlayingMusicId.isEmpty() && currentPlayingMusicId.equals(music.getId())) {
                isMusicPaused = true;
                if (rtcEngine() != null) rtcEngine().pauseAudioMixing();
                
                // Save current position on pause
                int currentPos = rtcEngine() != null ? rtcEngine().getAudioMixingCurrentPosition() : 0;
                if (currentPos > 0) {
                    SharedPreferences prefs = getSharedPreferences("audio_player", MODE_PRIVATE);
                    prefs.edit().putInt(currentPlayingMusicId, currentPos).apply();
                }

                musicTrackerHandler.removeCallbacks(musicTrackerRunnable);

                Log.d(TAG, "playMusic: Paused -> " + music.getName());
                Toast.makeText(this, "Paused: " + music.getName(), Toast.LENGTH_SHORT).show();
                return;
            }

            // ✅ Stop any different song 
            if (currentPlayingMusicId != null && !currentPlayingMusicId.isEmpty()) {
                if (rtcEngine() != null) rtcEngine().stopAudioMixing();
            }

            // ✅ Set state immediately so UI can update
            currentPlayingMusicId = music.getId() != null ? music.getId() : "";
            currentPlayingMusicName = music.getName() != null ? music.getName() : "";
            isMusicPaused = false;
            
            // ✅ PERSIST CURRENT PLAYING STATE
            getSharedPreferences("lup_music", MODE_PRIVATE).edit()
                .putString("current_playing_id", music.getId())
                .putBoolean("is_music_paused", false)
                .apply();

            // ✅ RESTORED: Metadata duration and seek guards
            cachedAudioDuration = music.getDurationMs();
            pendingSeekToSavedPosition = true;
            hasAppliedSeek = false;
            
            lastRawPosition = 0;
            lastDisplayPosition = 0;
            lastPositionUpdateTime = System.currentTimeMillis();

            final String musicPath = music.getPath();
            final String musicName = music.getName();

            // ✅ CRITICAL: Validate file path before playing
            if (musicPath == null || musicPath.isEmpty()) {
                runOnUiThread(() -> Toast.makeText(this, "Invalid music path", Toast.LENGTH_SHORT).show());
                return;
            }

            File musicFile = new File(musicPath);
            if (!musicFile.exists()) {
                runOnUiThread(() -> Toast.makeText(this, "Music file not found on device", Toast.LENGTH_SHORT).show());
                return;
            }

            if (rtcEngine() != null) {
                int result = rtcEngine().startAudioMixing(musicPath, false, -1, 1);
                Log.d(TAG, "playMusic: startAudioMixing result=" + result + " path=" + musicPath);
                
                if (result == 0) {
                    runOnUiThread(() -> {
                        Toast.makeText(this, "Playing: " + musicName, Toast.LENGTH_SHORT).show();
                        emitMusicUpdate(music);
                        
                        // Start tracker
                        musicTrackerHandler.removeCallbacks(musicTrackerRunnable);
                        musicTrackerHandler.post(musicTrackerRunnable);
                    });
                } else {
                    runOnUiThread(() -> Toast.makeText(this, "Agora mixing error: " + result, Toast.LENGTH_SHORT).show());
                    currentPlayingMusicId = "";
                    isMusicPaused = false;
                    pendingSeekToSavedPosition = false;
                }
            }

        } catch (Exception e) {
            e.printStackTrace();
            Log.e(TAG, "playMusic: Exception -> " + e.getMessage());
            Toast.makeText(this, "Error playing music: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }
    
    private void stopMusic() {
        try {
            if (rtcEngine() != null) {
                rtcEngine().stopAudioMixing();
            }
            
            // Clear saved position if stopped completely
            if (currentPlayingMusicId != null && !currentPlayingMusicId.isEmpty()) {
                SharedPreferences prefs = getSharedPreferences("audio_player", MODE_PRIVATE);
                prefs.edit().remove(currentPlayingMusicId).apply();
            }
            
            currentPlayingMusicId = "";
            currentPlayingMusicName = "";
            isMusicPaused = false;
            pendingSeekToSavedPosition = false;
            
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
    
    private void loadDeviceMusic(MusicAdapter adapter) {
        loadDeviceMusicWithState(adapter);
    }

    private void loadDeviceMusicWithState(MusicAdapter adapter) {
        Log.d(TAG, "loadDeviceMusicWithState: Starting music load");
        
        // Check permission
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this,
                    Manifest.permission.READ_MEDIA_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                Log.w(TAG, "loadDeviceMusicWithState: READ_MEDIA_AUDIO permission not granted");
                ActivityCompat.requestPermissions(this,
                        new String[]{Manifest.permission.READ_MEDIA_AUDIO}, 101);
                return;
            }
        } else {
            if (ContextCompat.checkSelfPermission(this,
                    Manifest.permission.READ_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                Log.w(TAG, "loadDeviceMusicWithState: READ_EXTERNAL_STORAGE permission not granted");
                ActivityCompat.requestPermissions(this,
                        new String[]{Manifest.permission.READ_EXTERNAL_STORAGE}, 101);
                return;
            }
        }

        Log.d(TAG, "loadDeviceMusicWithState: Permission granted, querying MediaStore");
        List<MusicModel> musicList = new ArrayList<>();

        Uri uri = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI;
        String[] projection = {
                MediaStore.Audio.Media._ID,
                MediaStore.Audio.Media.TITLE,
                MediaStore.Audio.Media.DATA,
                MediaStore.Audio.Media.DURATION
        };

        String selection = MediaStore.Audio.Media.IS_MUSIC + "!= 0";
        Cursor cursor = null;
        try {
            cursor = getContentResolver().query(uri, projection, selection, null, MediaStore.Audio.Media.TITLE + " ASC");
            
            if (cursor == null) {
                Log.e(TAG, "loadDeviceMusicWithState: Cursor is null");
                Toast.makeText(this, "Unable to load music files", Toast.LENGTH_SHORT).show();
                return;
            }
            
            Log.d(TAG, "loadDeviceMusicWithState: Found " + cursor.getCount() + " music files");

            while (cursor.moveToNext()) {
                String id = cursor.getString(0);
                String name = cursor.getString(1);
                String path = cursor.getString(2);
                long durationMs = cursor.getLong(3);

                // Skip very short files (less than 1 sec) or invalid paths
                if (durationMs < 1000 || path == null || path.isEmpty()) continue;

                String duration = String.format(java.util.Locale.ENGLISH, "%02d:%02d",
                        TimeUnit.MILLISECONDS.toMinutes(durationMs),
                        TimeUnit.MILLISECONDS.toSeconds(durationMs) % 60);

                MusicModel model = new MusicModel(id, name, path, duration, durationMs);
                
                // ✅ Check if this music is already in our playlist
                for (MusicModel added : addedMusicList) {
                    if (added.getId().equals(id)) {
                        model.setAdded(true);
                        break;
                    }
                }
                musicList.add(model);
            }
        } catch (Exception e) {
            Log.e(TAG, "loadDeviceMusicWithState: Exception -> " + e.getMessage(), e);
            Toast.makeText(this, "Error loading music: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        } finally {
            if (cursor != null) {
                cursor.close();
            }
        }

        Log.d(TAG, "loadDeviceMusicWithState: Setting " + musicList.size() + " items to adapter");
        adapter.setMusicList(musicList);
        
        if (musicList.isEmpty()) {
            Toast.makeText(this, "No music files found on device", Toast.LENGTH_SHORT).show();
        }
    }

    public void onclickGiftIcon(View view) {
        if (!emojiBottomsheetFragment.isAdded()) {
            giftViewModel.users.clear();
            giftViewModel.users.add(new UserSelectableClass(new PkAudioLiveUserRoot.UsersItem.SeatItem(liveUser.getImage(), liveUser.getCountry(), true, "Host", false, liveUser.getAgoraUID(), 0, true, liveUser.getId(), -1, false, liveUser.getLiveUserId())));

            liveUser.getSeat().stream()
                    .filter(seat -> seat.isReserved() && (seat.getUserId() == null || !seat.getUserId().equalsIgnoreCase(liveUser.getLiveUserId())))
                    .map(UserSelectableClass::new)
                    .forEach(giftViewModel.users::add);
            emojiBottomsheetFragment.show(getSupportFragmentManager(), "emojifragfmetn");
        }
    }

    private void getUser(String userId, int postion, PkAudioLiveUserRoot.UsersItem.SeatItem seatItem) {
        customDialogClass.show();
        userListPosition = postion;
        viewerListItem = seatItem;
        Log.d(TAG, "getUser: userListPosition ======" + userListPosition);
        Log.d(TAG, "getUser: viewerListItem ======" + viewerListItem);
        try {
            JSONObject jsonObject = new JSONObject();
            jsonObject.put("fromUserId", sessionManager.getUser().getId());
            jsonObject.put("toUserId", userId);
            Log.d(TAG, "getUser:request  " + jsonObject);
            MySocketManager.getInstance().getSocket().emit(Const.EVENT_GET_USER, jsonObject);

        } catch (JSONException e) {
            e.printStackTrace();
            customDialogClass.dismiss();
        }
    }

    private void getUser2(String userId, int position, PkAudioLiveUserRoot.UsersItem.SeatItem seatItem) {
        customDialogClass.show();
        userListPosition = position;
        viewerListItem = seatItem;
        pendingProfileUserId = userId;
        try {
            JSONObject jsonObject = new JSONObject();
            jsonObject.put("fromUserId", sessionManager.getUser().getId());
            jsonObject.put("toUserId", userId);
            Log.d(TAG, "getUser2:request  " + jsonObject);
            MySocketManager.getInstance().getSocket().emit(Const.EVENT_GET_USER_2, jsonObject);

        } catch (JSONException e) {
            e.printStackTrace();
            customDialogClass.dismiss();
        }
    }

    private void doUserTask(GuestProfileRoot.User userData, int position, PkAudioLiveUserRoot.UsersItem.SeatItem seatItem) {

        new BottomSheetViewersUserProfile(this, seatItem, userData, new BottomSheetViewersUserProfile.OnClickListener() {
            @Override
            public void onUnMute(BottomSheetOnlineProfileBinding sheetDialogBinding) {

                int currentMute = seatItem.isMute(); // 0=none, 1=self, 2=host

                if (currentMute == 1) {
                    // User muted themselves → host cannot unmute
//                    Toast.makeText(HostLiveAudioActivity.this,
//                            getString(R.string.user_self_muted_only_user_can_unmute),
//                            Toast.LENGTH_SHORT).show();

                    new PopupBuilder(HostLiveAudioActivity.this)
                            .showPopUpWithVector(R.drawable.vector_info,
                                    getString(R.string.cannot_unmute_user),
                                    getString(R.string.this_user_has_muted_themselves_only_they_can_unmute),
                                    getString(R.string.okay), new PopupBuilder.OnPopupClickListener() {
                                        @Override
                                        public void onClickContinue() {

                                        }
                                    });

                    // Keep UI reflecting "muted"
                    sheetDialogBinding.txtMic.setText(getString(R.string.unmute_mic));
                    Glide.with(HostLiveAudioActivity.this)
                            .load(R.drawable.speaker_off)
                            .into(sheetDialogBinding.mute);
                    return;
                }

                // Build payload
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", position);
                jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                jsonObject.addProperty("liveUserId", liveUser.getLiveUserId());
                jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.addProperty("agoraId", seatItem.getAgoraUid());
                jsonObject.addProperty("mutedUserId", seatItem.getUserId());

                if (currentMute == 2) {
                    // Host-muted → host may unmute (set to 0)
                    jsonObject.addProperty("mute", 0);
                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_MUTE_SEAT, jsonObject);

                    seatItem.setMute(0); // update local state if you have a setter
                    sheetDialogBinding.txtMic.setText(getString(R.string.mute_mic));
                    Glide.with(HostLiveAudioActivity.this)
                            .load(R.drawable.speaker)
                            .into(sheetDialogBinding.mute);

                } else { // currentMute == 0 (unmuted) → host mutes (set to 2)
                    jsonObject.addProperty("mute", 2);
                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_MUTE_SEAT, jsonObject);

                    seatItem.setMute(2);
                    sheetDialogBinding.txtMic.setText(getString(R.string.unmute_mic));
                    Glide.with(HostLiveAudioActivity.this)
                            .load(R.drawable.speaker_off)
                            .into(sheetDialogBinding.mute);
                }
            }


            @Override
            public void onRemoveSeat() {
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", position);
                jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                jsonObject.addProperty("userId", seatItem.getUserId());
                jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.addProperty("name", sessionManager.getUser().getName());
                jsonObject.addProperty("country", sessionManager.getUser().getCountry());
                jsonObject.addProperty("agoraUid", liveUser.getAgoraUID());
                jsonObject.addProperty("removedUserID", seatItem.getUserId());
                jsonObject.addProperty("image", sessionManager.getUser().getImage());
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, jsonObject);

            }

            @Override
            public void onKickOut() {

                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", position);
                jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.addProperty("removedUserID", seatItem.getUserId());
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, jsonObject);
                blockedUsersList.put(seatItem.getUserId());
                Log.d(TAG, "initLister: blocked " + blockedUsersList.toString());
                try {
                    JSONObject jsonObject1 = new JSONObject();
                    jsonObject1.put("blocked", blockedUsersList);
                    jsonObject1.put("type", "block");
                    jsonObject1.put("liveStreamingId", liveUser.getLiveStreamingId());
                    jsonObject1.put("blockedUserId", seatItem.getUserId());
                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_UPDATE_BLOCKED_LIST, jsonObject1);
                } catch (JSONException e) {
                    e.printStackTrace();
                }
            }

            @Override
            public void inviteUser() {
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", position);
                jsonObject.addProperty("liveUserMongoId", liveUser.getId());
                jsonObject.addProperty("userId", userData.getUserId());
                jsonObject.addProperty("liveStreamingId", liveUser.getLiveStreamingId());
                jsonObject.addProperty("name", userData.getName());
                jsonObject.addProperty("country", userData.getCountry());
                jsonObject.addProperty("agoraUid", -1);
                jsonObject.addProperty("image", userData.getImage());
                jsonObject.addProperty("avatarFrame", userData.getAvatarFrameImage());
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_ADD_REQUESTED, jsonObject);
            }
        });
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        
        // Handle music permission callback (requestCode 101)
        if (requestCode == 101) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                Log.d(TAG, "onRequestPermissionsResult: Music permission granted, reloading music");
                // Reload music after permission is granted
                if (deviceMusicAdapter != null) {
                    loadDeviceMusicWithState(deviceMusicAdapter);
                }
            } else {
                Log.w(TAG, "onRequestPermissionsResult: Music permission denied");
                Toast.makeText(this, "Permission denied. Cannot load music files.", Toast.LENGTH_SHORT).show();
            }
            return;
        }

        if (requestCode == 9999 && audioRouteManager != null) {
            audioRouteManager.refresh();
            setAudioOutputRoute();
            return;
        }

        if (requestCode == REQUEST_CODE_RECORD_AUDIO) {
            if (grantResults.length > 0 && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                Log.d(TAG, "onRequestPermissionsResult: Microphone permission granted");
            } else {
                Toast.makeText(this,
                        "Microphone access is required for audio live. Please allow \"While using the app\".",
                        Toast.LENGTH_LONG).show();
            }
            return;
        }
        
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            return;
        }

    }

    @Override
    public void onErr(int err) {
        Log.d(TAG, "onErr: " + err);
    }

    @Override
    public void onConnectionLost() {
        Log.d(TAG, "onConnectionLost: ");
        // #region debug-point F:host-connection-lost
        JSONObject connectionLostData = new JSONObject();
        try {
            connectionLostData.put("isFinishing", isFinishing());
            connectionLostData.put("isDestroyed", isDestroyed());
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("F", "HostLiveAudioActivity.onConnectionLost",
                "[DEBUG] host RTC connection lost", connectionLostData);
        // #endregion
    }

    @Override
    public void onVideoStopped() {
        Log.d(TAG, "onVideoStopped: ");
    }


    // Duplicated onDestroy removed for background stability.

    @Override
    public void onFirstRemoteVideoDecoded(int uid, int width, int height, int elapsed) {
    }

    @Override
    public void onLeaveChannel(IRtcEngineEventHandler.RtcStats stats) {
        Log.d(TAG, "onLeaveChannel: stts " + stats);
        // #region debug-point F:host-rtc-leave
        JSONObject leaveData = new JSONObject();
        try {
            leaveData.put("stats", String.valueOf(stats));
            leaveData.put("isFinishing", isFinishing());
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("F", "HostLiveAudioActivity.onLeaveChannel",
                "[DEBUG] host RTC leave channel", leaveData);
        // #endregion
    }

    @Override
    public void onJoinChannelSuccess(String channel, int uid, int elapsed) {
        Log.d(TAG, "onJoinChannelSuccess: chanel " + channel + " uid" + uid + "  elapsed " + elapsed);
        this.uuid = uid;
    }

    @Override
    public void onUserOffline(int uid, int reason) {
        Log.d(TAG, "onUserOffline: " + uid + " reason" + reason);

    }

    @Override
    public void onUserJoined(int uid, int elapsed) {
        Log.d(TAG, "onUserJoined: " + uid + "  elapsed" + elapsed);
    }

    @Override
    public void onLastmileQuality(int quality) {
        Log.d(TAG, "onLastmileQuality: ");
    }

    @Override
    public void onLastmileProbeResult(IRtcEngineEventHandler.LastmileProbeResult result) {
        Log.d(TAG, "onLastmileProbeResult: ");
    }

    @Override
    public void onLocalVideoStats(IRtcEngineEventHandler.LocalVideoStats stats) {
        Log.d(TAG, "onLocalVideoStats: ");
        if (!statsManager().isEnabled()) return;

    }

    @Override
    public void onRtcStats(IRtcEngineEventHandler.RtcStats stats) {
        runOnUiThread(() -> {
            if (rtcStatsView != null && rtcStatsView.getVisibility() == View.VISIBLE) {
                rtcStatsView.setLocalStats(stats.rxKBitRate, stats.rxPacketLossRate, stats.txKBitRate, stats.txPacketLossRate);
            }
        });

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

        RemoteStatsData data = (RemoteStatsData) statsManager().getStatsData(stats.uid);
        if (data == null) return;

        data.setWidth(stats.width);
        data.setHeight(stats.height);
        data.setFramerate(stats.rendererOutputFrameRate);
        data.setVideoDelay(stats.delay);
    }

    @Override
    public void onAudioVolumeIndication(IRtcEngineEventHandler.AudioVolumeInfo[] speakers, int totalVolume) {

//        Log.d(TAG, "onAudioVolumeIndication: speakers.length  " + speakers.length);
//        Log.d(TAG, "onAudioVolumeIndication: totalVolume  " + totalVolume);
//        Log.d(TAG, "onAudioVolumeIndication: host.getAgoraUID()  " + liveUser.getAgoraUID());
        runOnUiThread(() -> {

            if (totalVolume <= 0) return;
            for (IRtcEngineEventHandler.AudioVolumeInfo info : speakers) {
                if (info.uid == 0) {
                    info.uid = liveUser.getAgoraUID();
//                    info.channelId = liveUser.getChannel();
                    
                    // If host is on main seat, show main seat animation
                    if (hostSeatPosition == -1) {
                        new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
                            @Override
                            public void run() {
                                binding.animationView1.setVisibility(View.GONE);
                            }
                        }, 1500);
                        binding.animationView1.setVisibility(View.VISIBLE);
                    } else {
                        // Host is on a specific seat, animate only that seat
                        if (hostSeatPosition >= 0 && hostSeatPosition < liveUser.getSeat().size()) {
                            liveUser.getSeat().get(hostSeatPosition).setAnimate(true);
                            seatAdapter.notifyItemChanged(hostSeatPosition);
                        }
                    }

                } else {
                    seatAdapter.onAudioVolumeIndication(speakers);
                }
            }


            for (IRtcEngineEventHandler.AudioVolumeInfo speaker : speakers) {
//                Log.d(TAG, "onAudioVolumeIndication: uid " + speaker.uid);
//                Log.d(TAG, "onAudioVolumeIndication: channelid" + speaker.channelId);
//                Log.d(TAG, "onAudioVolumeIndication: volumne" + speaker.volume);
//                Log.d(TAG, "onAudioVolumeIndication: vad" + speaker.vad);
            }

        });
    }

    @Override
    public void onActiveSpeaker(int uid) {
        Log.d(TAG, "onActiveSpeaker: " + uid);
    }

    private android.os.Handler musicTrackerHandler = new android.os.Handler(android.os.Looper.getMainLooper());
    private Runnable musicTrackerRunnable = new Runnable() {
        @Override
        public void run() {
            if (!isMusicPaused && currentPlayingMusicId != null && !currentPlayingMusicId.isEmpty() && rtcEngine() != null) {
                // ✅ Get raw position from Agora
                long rawPos = rtcEngine().getAudioMixingCurrentPosition();
                long now = System.currentTimeMillis();
                
                // ✅ Apply position smoothing to handle jitter/jumps
                long smoothedPos;
                if (lastPositionUpdateTime > 0 && Math.abs(rawPos - lastRawPosition) < 5000) {
                    // Small change → smooth interpolation
                    smoothedPos = (long) (lastDisplayPosition + (rawPos - lastDisplayPosition) * POSITION_SMOOTHING_FACTOR);
                } else {
                    // Large jump (seek/start) → use raw value
                    smoothedPos = rawPos;
                }
                
                lastRawPosition = rawPos;
                lastDisplayPosition = smoothedPos;
                lastPositionUpdateTime = now;
                
                long totalDuration = cachedAudioDuration;

                // ✅ Validate duration
                if (totalDuration <= 0) {
                    totalDuration = rtcEngine().getAudioMixingDuration();
                }
                
                // ✅ End-bound check: stop if within 500ms of end
                if (totalDuration > 0 && smoothedPos >= (totalDuration - 500)) {
                    Log.d(TAG, "musicTracker: Reached end, playing next");
                    runOnUiThread(() -> playNextMusic());
                    return;
                }
                
                if (totalDuration > 0 && activeMixerSheet != null && activeMixerSheet.isAdded()) {
                    int progress = (int) ((smoothedPos / (float) totalDuration) * 100);
                    String currentStr = formatMusicTime((int) smoothedPos);
                    String totalStr = formatMusicTime((int) totalDuration);
                    activeMixerSheet.updateProgress(progress, currentStr, totalStr);
                }

                // Current position save (for resume)
                if (smoothedPos > 0) {
                    SharedPreferences prefs = getSharedPreferences("audio_player", MODE_PRIVATE);
                    prefs.edit().putInt(currentPlayingMusicId, (int) smoothedPos).apply();
                }

                musicTrackerHandler.postDelayed(this, 500); // ✅ Faster update for smoother UI
            }
        }
    };

    private String formatMusicTime(int millis) {
        int minutes = (millis / 1000) / 60;
        int seconds = (millis / 1000) % 60;
        return String.format(java.util.Locale.ENGLISH, "%02d:%02d", minutes, seconds);
    }

    @Override
    public void onAudioMixingStateChanged(int state, int reason) {
        // state 710 = AUDIO_MIXING_STATE_STOPPED (finished naturally)
        // state 713 = AUDIO_MIXING_STATE_FAILED
        // state 714 = AUDIO_MIXING_STATE_PLAYING
        Log.d(TAG, "onAudioMixingStateChanged: state=" + state + " reason=" + reason);
        if (state == 710 || state == 713) {
            runOnUiThread(() -> {
                // Remove saved position since it finished naturally
                if (currentPlayingMusicId != null && !currentPlayingMusicId.isEmpty()) {
                    SharedPreferences prefs = getSharedPreferences("audio_player", MODE_PRIVATE);
                    prefs.edit().remove(currentPlayingMusicId).apply();
                }

                currentPlayingMusicId = "";
                currentPlayingMusicName = "";
                isMusicPaused = false;
                musicTrackerHandler.removeCallbacks(musicTrackerRunnable);
                
                if (activeMixerSheet != null && activeMixerSheet.isAdded()) {
                    activeMixerSheet.setCurrentTrack(null);
                }
                
                if (activeMusicAdapter != null) {
                    activeMusicAdapter.onMusicCompleted();
                }
            });
        } else if (state == 714) { // PLAYING
            runOnUiThread(() -> {
                // ✅ Guard against duplicate seek application
                if (pendingSeekToSavedPosition && !hasAppliedSeek) {
                    pendingSeekToSavedPosition = false;
                    hasAppliedSeek = true; // ✅ Mark as applied
                    
                    SharedPreferences prefs = getSharedPreferences("audio_player", MODE_PRIVATE);
                    int savedPos = prefs.getInt(currentPlayingMusicId, 0);
                    if (savedPos > 0 && rtcEngine() != null) {
                        rtcEngine().setAudioMixingPosition(savedPos);
                        Log.d(TAG, "onAudioMixingStateChanged: Seeking to saved position " + savedPos);
                    }
                }
                musicTrackerHandler.removeCallbacks(musicTrackerRunnable);
                musicTrackerHandler.post(musicTrackerRunnable);
            });
        }
    }

    @Override
    public void onTokenPrivilegeWillExpire(String token) {
        Log.d(TAG, "onTokenPrivilegeWillExpire: ");
        try {
            if (rtcEngine() != null) {
                // ✅ FIX: The audio room joins channel "<channel>audio" (see joinChannel()),
                // so the renewal token MUST be built for the SAME channel. Previously it used
                // getChannel() WITHOUT the "audio" suffix, producing a token for a different
                // channel. Agora then rejected it (error 110 INVALID_TOKEN) and the host could
                // no longer publish audio, so other users stopped hearing them.
                String tkn = RtcTokenBuilderSample.mainWithUid(liveUser.getChannel() + "audio",
                        sessionManager.getSetting().getAgoraKey(),
                        sessionManager.getSetting().getAgoraCertificate(),
                        liveUser.getAgoraUID());
                rtcEngine().renewToken(tkn);
            }
        } catch (Exception e) {
            Log.e(TAG, "onTokenPrivilegeWillExpire: renew failed", e);
        }

    }

    @Override
    public void onRequestToken() {
        Log.d(TAG, "onRequestToken: ");
        // ✅ FIX: Agora fires this when the current token is invalid/expired (error 110).
        // Previously this was empty, so the invalid token was never replaced and the host
        // could not publish audio (others heard nothing). Generate a fresh token for the
        // correct "<channel>audio" channel AND the host's join uid, then renew it.
        try {
            if (rtcEngine() != null && liveUser != null) {
                String tkn = RtcTokenBuilderSample.mainWithUid(liveUser.getChannel() + "audio",
                        sessionManager.getSetting().getAgoraKey(),
                        sessionManager.getSetting().getAgoraCertificate(),
                        liveUser.getAgoraUID());
                rtcEngine().renewToken(tkn);
            }
        } catch (Exception e) {
            Log.e(TAG, "onRequestToken: renew failed", e);
        }
    }

    @RequiresPermission(Manifest.permission.BLUETOOTH_CONNECT)
    @Override
    public void onAudioRouteChanged(int routing) {
        if (audioRouteManager == null) return;

        // Log current route
        String currentRoute = audioRouteManager.getCurrentRoute();
        Log.d(TAG, "Agora audio route changed. Current route: " + currentRoute);

        // Detailed checks
        if (audioRouteManager.isBluetoothConnected()) {
            Log.d(TAG, "Bluetooth earphones connected");
        } else if (audioRouteManager.isHeadphonesConnected()) {
            Log.d(TAG, "Wired headphones connected");
        } else {
            Log.d(TAG, "Using phone speaker");
        }

        // Re-apply physical route when Agora SDK changes routing
        scheduleDebouncedAudioRoute(() -> {
            if (audioRouteManager == null) return;
            if (!audioRouteManager.isBluetoothConnected() && !audioRouteManager.isHeadphonesConnected()) {
                setAudioToSpeaker();
            } else {
                setAudioOutputRoute();
            }
        });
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
        Log.d(TAG, "onFirstLocalAudioFramePublished: " + elapsed);
    }

    @Override
    public void onFirstRemoteAudioFrame(int uid, int elapsed) {
        Log.d(TAG, "onFirstRemoteAudioFrame: " + uid);
    }

    @Override
    public void onUserMuteAudio(int uid, boolean muted) {
        Log.d(TAG, "onUserMuteAudio: " + uid);
    }

    private Handler reactionHandler = new Handler();
    private Runnable currentReactionRunnable;
    private boolean isReactionRunning = false;

    public void setUpReaction(String image, ImageView imgHostReaction, int duration) {
        // If a reaction is already running, cancel it
        if (isReactionRunning && currentReactionRunnable != null) {
            reactionHandler.removeCallbacks(currentReactionRunnable);
            imgHostReaction.setImageDrawable(null); // Clear the current reaction
            isReactionRunning = false;
        }

        // Set up the new reaction
        isReactionRunning = true;
        Glide.with(this).load(image).listener(new RequestListener<Drawable>() {
            @Override
            public boolean onLoadFailed(@Nullable GlideException e, Object model, Target<Drawable> target, boolean isFirstResource) {
                isReactionRunning = false;
                return false;
            }

            @Override
            public boolean onResourceReady(Drawable resource, Object model, Target<Drawable> target, DataSource dataSource, boolean isFirstResource) {
                // Define a new runnable for the current reaction
                currentReactionRunnable = new Runnable() {
                    @Override
                    public void run() {
                        imgHostReaction.setImageDrawable(null); // Clear the reaction after the duration
                        isReactionRunning = false;
                    }
                };

                // Schedule the runnable to execute after the specified duration
                reactionHandler.postDelayed(currentReactionRunnable, duration);
                return false;
            }
        }).into(imgHostReaction);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode == REQUEST_CODE_PICK_IMAGE && resultCode == RESULT_OK) {

            RequestOptions requestOptions = new RequestOptions();
            requestOptions = requestOptions.transforms(new CenterCrop(), new RoundedCorners(16));

            Glide.with(this).load(data.getData()).apply(requestOptions).into(binding.imgProfile);
            String[] filePathColumn = {DATA};
            Cursor cursor = this.getContentResolver().query(data.getData(), filePathColumn, null, null, null);
            cursor.moveToFirst();
            int columnIndex = cursor.getColumnIndex(filePathColumn[0]);
            picturePath = cursor.getString(columnIndex);
            cursor.close();

            RequestBody liveUserIdBody = RequestBody.create(MediaType.parse("text/plain"), liveUser.getLiveUserId());

            HashMap<String, RequestBody> map = new HashMap<>();
            MultipartBody.Part body = null;

            if (picturePath != null) {
                File file = new File(picturePath);
                RequestBody requestFile = RequestBody.create(MediaType.parse("multipart/form-data"), file);
                body = MultipartBody.Part.createFormData("roomImage", file.getName(), requestFile);
            }
            map.put("liveUserId", liveUserIdBody);

            Call<RestResponse> call = RetrofitBuilder.create().updateRoomImage(map, body);
            call.enqueue(new Callback<>() {
                @Override
                public void onResponse(@NonNull Call<RestResponse> call, Response<RestResponse> response) {
                    if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                        Toast.makeText(HostLiveAudioActivity.this, getString(R.string.room_image_updated), Toast.LENGTH_SHORT).show();
                        Log.d(TAG, "Room image updated successfully.");
                    } else {
                        Log.w(TAG, "Failed to update room image: " + (response.body() != null ? response.body().getMessage() : "No message"));
                        Toast.makeText(HostLiveAudioActivity.this, getString(R.string.update_failed), Toast.LENGTH_SHORT).show();
                    }
                }

                @Override
                public void onFailure(Call<RestResponse> call, Throwable t) {
                    Log.e(TAG, "Error updating room image", t);
                    Toast.makeText(HostLiveAudioActivity.this, getString(R.string.upload_failed), Toast.LENGTH_SHORT).show();
                }
            });

        }

    }

    @Override
    public void finish() {
        // #region debug-point F:host-finish
        JSONObject finishData = new JSONObject();
        try {
            finishData.put("isDestroyed", isDestroyed());
            finishData.put("isGiftDisplaying", isGiftDisplaying);
            finishData.put("giftQueueSize", giftQueue != null ? giftQueue.size() : -1);
            finishData.put("isHostKeep", sessionManager != null && sessionManager.getBooleanValue("isHostKeep"));
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("F", "HostLiveAudioActivity.finish",
                "[DEBUG] host finish invoked", finishData);
        // #endregion
        super.finish();
        statsManager().clearAllData();

    }

    @Override
    protected void onStop() {
        // #region debug-point F:host-stop
        JSONObject stopData = new JSONObject();
        try {
            stopData.put("isFinishing", isFinishing());
            stopData.put("isDestroyed", isDestroyed());
            stopData.put("isHostKeep", sessionManager != null && sessionManager.getBooleanValue("isHostKeep"));
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("F", "HostLiveAudioActivity.onStop",
                "[DEBUG] host onStop", stopData);
        // #endregion
        super.onStop();
        Log.d(TAG, "onStop: isFinishing ===== " + isFinishing());
    }
    @Override
    protected void onResume() {
        super.onResume();
        ensureLiveAudioPermission();
        if (sessionManager.getUser().isHost()) {
            hostAPICall.startApiCallLoop();
        }
        if (audioRoomCoupleController != null) {
            audioRoomCoupleController.start();
        }
    }

    private void ensureLiveAudioPermission() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO)
                == PackageManager.PERMISSION_GRANTED) {
            return;
        }
        Toast.makeText(this,
                "Microphone permission required. Please select \"Allow while using the app\".",
                Toast.LENGTH_LONG).show();
        ActivityCompat.requestPermissions(this,
                new String[]{Manifest.permission.RECORD_AUDIO},
                REQUEST_CODE_RECORD_AUDIO);
    }

    @Override
    protected void onPause() {
        // #region debug-point F:host-pause
        JSONObject pauseData = new JSONObject();
        try {
            pauseData.put("isFinishing", isFinishing());
            pauseData.put("isDestroyed", isDestroyed());
            pauseData.put("isGiftDisplaying", isGiftDisplaying);
            pauseData.put("giftQueueSize", giftQueue != null ? giftQueue.size() : -1);
            pauseData.put("isHostKeep", sessionManager != null && sessionManager.getBooleanValue("isHostKeep"));
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("F", "HostLiveAudioActivity.onPause",
                "[DEBUG] host onPause", pauseData);
        // #endregion
        if (audioRoomCoupleController != null) {
            audioRoomCoupleController.stop();
        }
        super.onPause();
    }

    private void showAdminSettingsDialog(GuestProfileRoot.User user) {
        // Create a bottom sheet dialog to show admin settings
        com.google.android.material.bottomsheet.BottomSheetDialog bottomSheetDialog = new com.google.android.material.bottomsheet.BottomSheetDialog(this, R.style.CustomBottomSheetDialogTheme);
        bottomSheetDialog.setContentView(R.layout.bottom_sheet_admin_setting);
        
        if (bottomSheetDialog.getWindow() != null) {
            bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        bottomSheetDialog.findViewById(R.id.btnSet).setOnClickListener(v -> {
            Toast.makeText(this, "Admin Settings updated for " + user.getName(), Toast.LENGTH_SHORT).show();
            bottomSheetDialog.dismiss();
        });

        bottomSheetDialog.show();
    }

    private void applyActiveLuckyBag(JSONObject json) {
        if (isFinishing() || isDestroyed() || liveUser == null || json == null) {
            return;
        }
        String myUserId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : "";
        if (json.optBoolean("alreadyClaimed", false)) {
            Log.d(LUCKY_BAG_FLOAT_TAG, "hide: alreadyClaimed userId=" + myUserId);
            hideLuckyBagFloatingIcon();
            return;
        }
        int remainingSeconds = com.live.luplive.utils.LuckyBagUiHelper.resolveRemainingSeconds(json);
        int graceRemainingSeconds = json.optInt("graceRemainingSeconds", 0);
        if (remainingSeconds <= 0 && graceRemainingSeconds <= 0) {
            Log.d(LUCKY_BAG_FLOAT_TAG, "hide: expired userId=" + myUserId);
            hideLuckyBagFloatingIcon();
            return;
        }

        activeLuckyBagId = json.optString("_id", json.optString("luckyBagId", ""));
        activeLuckyBagCreatorId = json.optString("creatorId", "");
        activeLuckyBagCreatorName = json.optString("creatorName", "");
        activeLuckyBagCreatorAvatar = json.optString("creatorAvatar", "");
        activeLuckyBagMessage = json.optString("message", "");
        activeLuckyBagClaimedCount = json.optInt("claimedCount", 0);
        activeLuckyBagRecipientsCount = json.optInt("recipientsCount", 0);
        activeLuckyBagDuration = remainingSeconds;
        // During the countdown the server reports graceRemainingSeconds = 0, so
        // fall back to the full claim window the server honors after countdown
        // end rather than a hardcoded 6s.
        int claimWindowSeconds = json.optInt("claimWindowSeconds", 0);
        activeLuckyBagGraceSeconds = graceRemainingSeconds > 0
                ? graceRemainingSeconds
                : (claimWindowSeconds > 0
                        ? claimWindowSeconds
                        : LuckyBagUiHelper.LUCKY_BAG_CLAIM_GRACE_SECONDS);
        luckyBagAutoOpenedAtEnd = false;

        Log.d(LUCKY_BAG_FLOAT_TAG, "show: userId=" + myUserId + " bagId=" + activeLuckyBagId
                + " remaining=" + remainingSeconds + " grace=" + graceRemainingSeconds
                + " claimed=" + activeLuckyBagClaimedCount + "/" + activeLuckyBagRecipientsCount);

        binding.lytLuckyBagFloating.setVisibility(View.VISIBLE);
        binding.tvLuckyBagFloatingTimer.setText(remainingSeconds > 0 ? activeLuckyBagDuration + "s" : "Open");
        com.live.luplive.utils.LuckyBagUiHelper.startSparkle(binding.ivLuckyBagFloatingIcon);

        binding.lytLuckyBagFloating.setOnClickListener(v -> openActiveLuckyBagDialog());

        if (luckyBagCountdownTimer != null) {
            luckyBagCountdownTimer.cancel();
        }

        if (remainingSeconds <= 0) {
            maybeAutoOpenLuckyBagDialog(0);
            return;
        }

        luckyBagCountdownTimer = new CountDownTimer(activeLuckyBagDuration * 1000L, 1000) {
            @Override
            public void onTick(long millisUntilFinished) {
                activeLuckyBagDuration = (int) (millisUntilFinished / 1000);
                binding.tvLuckyBagFloatingTimer.setText(activeLuckyBagDuration + "s");
            }

            @Override
            public void onFinish() {
                activeLuckyBagDuration = 0;
                binding.tvLuckyBagFloatingTimer.setText("Open");
                Log.d(LUCKY_BAG_FLOAT_TAG, "countdown finished: userId=" + myUserId
                        + " bagId=" + activeLuckyBagId);
                maybeAutoOpenLuckyBagDialog(0);
            }
        };
        luckyBagCountdownTimer.start();
    }

    private void maybeAutoOpenLuckyBagDialog(int remainingSeconds) {
        if (isFinishing() || isDestroyed() || TextUtils.isEmpty(activeLuckyBagId)) {
            return;
        }
        if (activeLuckyBagOpenDialog != null && activeLuckyBagOpenDialog.isShowing()) {
            return;
        }
        if (remainingSeconds <= 0 && !luckyBagAutoOpenedAtEnd) {
            luckyBagAutoOpenedAtEnd = true;
            openActiveLuckyBagDialog();
        }
    }

    private void openActiveLuckyBagDialog() {
        if (TextUtils.isEmpty(activeLuckyBagId) || liveUser == null) {
            return;
        }
        if (activeLuckyBagOpenDialog != null && activeLuckyBagOpenDialog.isShowing()) {
            return;
        }
        activeLuckyBagOpenDialog = new com.live.luplive.live.bottomsheet.DialogLuckyBagOpen(
                HostLiveAudioActivity.this,
                activeLuckyBagId,
                activeLuckyBagCreatorId,
                activeLuckyBagCreatorName,
                activeLuckyBagCreatorAvatar,
                activeLuckyBagDuration,
                activeLuckyBagGraceSeconds,
                liveUser.getLiveStreamingId(),
                this::hideLuckyBagFloatingIcon,
                () -> activeLuckyBagOpenDialog = null
        );
    }

    private void dismissActiveLuckyBagDialog() {
        if (activeLuckyBagOpenDialog != null) {
            activeLuckyBagOpenDialog.dismiss();
            activeLuckyBagOpenDialog = null;
        }
    }

    private void hideLuckyBagFloatingIcon() {
        if (luckyBagCountdownTimer != null) {
            luckyBagCountdownTimer.cancel();
            luckyBagCountdownTimer = null;
        }
        if (binding != null && binding.lytLuckyBagFloating != null) {
            binding.lytLuckyBagFloating.setVisibility(View.GONE);
        }
    }

    private void clearLuckyBagState() {
        // #region debug-point E:host-clear-state
        JSONObject debugData = new JSONObject();
        try {
            debugData.put("activity", HostLiveAudioActivity.this.getClass().getSimpleName());
            debugData.put("activeLuckyBagId", activeLuckyBagId);
            debugData.put("lastShownId", lastLuckyBagResultShownId);
            debugData.put("isFinishing", isFinishing());
            debugData.put("isDestroyed", isDestroyed());
        } catch (Exception ignored) {
        }
        reportLuckyBagDebug("E", "HostLiveAudioActivity.clearLuckyBagState",
                "[DEBUG] Host clearing lucky bag state", debugData);
        // #endregion
        dismissActiveLuckyBagDialog();
        hideLuckyBagFloatingIcon();
        activeLuckyBagId = null;
        activeLuckyBagCreatorId = null;
        activeLuckyBagCreatorName = null;
        activeLuckyBagCreatorAvatar = null;
        activeLuckyBagMessage = null;
        activeLuckyBagClaimedCount = 0;
        activeLuckyBagRecipientsCount = 0;
        activeLuckyBagDuration = 0;
        activeLuckyBagGraceSeconds = LuckyBagUiHelper.LUCKY_BAG_CLAIM_GRACE_SECONDS;
        luckyBagAutoOpenedAtEnd = false;
    }

    private void fetchActiveLuckyBagIfAny() {
        fetchActiveLuckyBagIfAny(false);
    }

    public void refreshActiveLuckyBag() {
        fetchActiveLuckyBagIfAny(true);
    }

    public void markLuckyBagResultShown(String luckyBagId) {
        lastLuckyBagResultShownId = luckyBagId;
    }

    public void creditWalletForLuckyBagOnce(String luckyBagId, int coins) {
        if (coins <= 0 || TextUtils.isEmpty(luckyBagId)
                || luckyBagId.equals(lastLuckyBagWalletCreditedId)) {
            return;
        }
        lastLuckyBagWalletCreditedId = luckyBagId;
        com.live.luplive.modelclass.UserRoot.User user = sessionManager.getUser();
        if (user != null) {
            user.setDiamond(user.getDiamond() + coins);
            sessionManager.saveUser(user);
        }
    }

    private void handleLuckyBagResultPayload(JSONObject json) throws org.json.JSONException {
        JSONArray winners = json.optJSONArray("winners");
        if (winners == null) return;

        String luckyBagId = json.optString("luckyBagId", "");
        String currentUserId = sessionManager.getUser().getId();
        String currentUid = sessionManager.getUser().getUniqueId() != null
                ? sessionManager.getUser().getUniqueId() : "";
        for (int i = 0; i < winners.length(); i++) {
            JSONObject winner = winners.getJSONObject(i);
            String wUserId = winner.optString("userId");
            String wUid = winner.optString("uid");
            if (currentUserId.equals(wUserId) || (!TextUtils.isEmpty(currentUid) && currentUid.equals(wUid))) {
                int wonCoins = winner.optInt("coins", 0);
                // #region debug-point D:host-result-match
                JSONObject matchData = new JSONObject();
                matchData.put("activity", HostLiveAudioActivity.this.getClass().getSimpleName());
                matchData.put("luckyBagId", luckyBagId);
                matchData.put("winnerUserId", wUserId);
                matchData.put("winnerUid", wUid);
                matchData.put("wonCoins", wonCoins);
                matchData.put("lastShownId", lastLuckyBagResultShownId);
                reportLuckyBagDebug("D", "HostLiveAudioActivity.handleLuckyBagResultPayload.match",
                        "[DEBUG] Host matched lucky bag winner", matchData);
                // #endregion
                if (TextUtils.isEmpty(luckyBagId) || luckyBagId.equals(lastLuckyBagResultShownId)) {
                    // #region debug-point D:host-result-skip
                    JSONObject skipData = new JSONObject();
                    skipData.put("activity", HostLiveAudioActivity.this.getClass().getSimpleName());
                    skipData.put("luckyBagId", luckyBagId);
                    skipData.put("lastShownId", lastLuckyBagResultShownId);
                    reportLuckyBagDebug("D", "HostLiveAudioActivity.handleLuckyBagResultPayload.skip",
                            "[DEBUG] Host skipped lucky bag result dialog", skipData);
                    // #endregion
                    return;
                }
                creditWalletForLuckyBagOnce(luckyBagId, wonCoins);
                showCoinRain();
                lastLuckyBagResultShownId = luckyBagId;
                String creatorName = !TextUtils.isEmpty(activeLuckyBagCreatorName)
                        ? activeLuckyBagCreatorName : json.optString("creatorName", "");
                String bagMessage = json.optString("bagMessage",
                        !TextUtils.isEmpty(activeLuckyBagMessage) ? activeLuckyBagMessage : "");
                new Handler(Looper.getMainLooper()).postDelayed(() -> {
                    // #region debug-point D:host-result-show
                    JSONObject showData = new JSONObject();
                    try {
                        showData.put("activity", HostLiveAudioActivity.this.getClass().getSimpleName());
                        showData.put("luckyBagId", luckyBagId);
                        showData.put("wonCoins", wonCoins);
                        showData.put("lastShownId", lastLuckyBagResultShownId);
                    } catch (Exception ignored) {
                    }
                    reportLuckyBagDebug("D", "HostLiveAudioActivity.handleLuckyBagResultPayload.show",
                            "[DEBUG] Host showing lucky bag result dialog", showData);
                    // #endregion
                    new com.live.luplive.live.bottomsheet.DialogLuckyBagResult(
                            HostLiveAudioActivity.this,
                            luckyBagId,
                            creatorName,
                            wonCoins,
                            bagMessage
                    );
                }, 1500);
                break;
            }
        }
    }

    private void fetchActiveLuckyBagIfAny(boolean forceRefresh) {
        if (liveUser == null || sessionManager == null || sessionManager.getUser() == null) {
            return;
        }
        if (!forceRefresh && !TextUtils.isEmpty(activeLuckyBagId)) {
            return;
        }
        RetrofitBuilder.create()
                .getActiveLuckyBag(liveUser.getLiveStreamingId(), sessionManager.getUser().getId())
                .enqueue(new Callback<com.google.gson.JsonObject>() {
                    @Override
                    public void onResponse(Call<com.google.gson.JsonObject> call, Response<com.google.gson.JsonObject> response) {
                        if (!response.isSuccessful() || response.body() == null || isFinishing() || isDestroyed()) {
                            return;
                        }
                        com.google.gson.JsonObject body = response.body();
                        if (!body.has("status") || !body.get("status").getAsBoolean() || body.get("data") == null || body.get("data").isJsonNull()) {
                            return;
                        }
                        try {
                            applyActiveLuckyBag(new JSONObject(body.get("data").toString()));
                        } catch (Exception e) {
                            Log.e(TAG, "fetchActiveLuckyBagIfAny parse failed", e);
                        }
                    }

                    @Override
                    public void onFailure(Call<com.google.gson.JsonObject> call, Throwable t) {
                        Log.e(TAG, "fetchActiveLuckyBagIfAny failed", t);
                    }
                });
    }

    private void toggleRemoteAudioMute() {
        isRemoteAudioMuted = !isRemoteAudioMuted;
        if (rtcEngine() != null) {
            rtcEngine().muteAllRemoteAudioStreams(isRemoteAudioMuted);
        }
        updateSpeakerMuteUi();
    }

    private void updateSpeakerMuteUi() {
        int drawableRes = isRemoteAudioMuted ? R.drawable.ic_speaker_mute : R.drawable.ic_speaker_unmute;
        if (binding.btnSpeakerMute != null) {
            binding.btnSpeakerMute.setImageResource(drawableRes);
        }
        if (binding.btnFloatingSpeaker != null) {
            binding.btnFloatingSpeaker.setImageResource(drawableRes);
        }
    }

    private void showAudioControlPopup(View anchorView) {
        if (isFinishing() || isDestroyed() || anchorView == null) return;

        View popupView = LayoutInflater.from(this).inflate(R.layout.popup_room_audio_control, null);
        final PopupWindow popupWindow = new PopupWindow(
                popupView,
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
                true
        );

        popupWindow.setOutsideTouchable(true);
        popupWindow.setFocusable(true);
        popupWindow.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.LOLLIPOP) {
            popupWindow.setElevation(dpToPx(10));
        }

        LinearLayout btnMenuMuteMic = popupView.findViewById(R.id.btnMenuMuteMic);
        ImageView ivMenuMicIcon = popupView.findViewById(R.id.ivMenuMicIcon);
        TextView tvMenuMicText = popupView.findViewById(R.id.tvMenuMicText);

        LinearLayout btnMenuMuteRoom = popupView.findViewById(R.id.btnMenuMuteRoom);
        ImageView ivMenuSpeakerIcon = popupView.findViewById(R.id.ivMenuSpeakerIcon);
        TextView tvMenuSpeakerText = popupView.findViewById(R.id.tvMenuSpeakerText);

        // Populate current states
        if (viewModel.isMuted) {
            ivMenuMicIcon.setImageResource(R.drawable.ic_mute);
            tvMenuMicText.setText("Unmute Mic");
        } else {
            ivMenuMicIcon.setImageResource(R.drawable.ic_unmute);
            tvMenuMicText.setText("Mute Mic");
        }

        if (isRemoteAudioMuted) {
            ivMenuSpeakerIcon.setImageResource(R.drawable.ic_speaker_mute);
            tvMenuSpeakerText.setText("Unmute Room");
        } else {
            ivMenuSpeakerIcon.setImageResource(R.drawable.ic_speaker_unmute);
            tvMenuSpeakerText.setText("Mute Room");
        }

        btnMenuMuteMic.setOnClickListener(v -> {
            if (binding.btnMute != null) {
                binding.btnMute.performClick();
            }
            popupWindow.dismiss();
        });

        btnMenuMuteRoom.setOnClickListener(v -> {
            toggleRemoteAudioMute();
            popupWindow.dismiss();
        });

        popupView.measure(View.MeasureSpec.UNSPECIFIED, View.MeasureSpec.UNSPECIFIED);
        int popupHeight = popupView.getMeasuredHeight();
        int[] location = new int[2];
        anchorView.getLocationOnScreen(location);
        int x = location[0];
        int y = location[1] - popupHeight - dpToPx(8);

        popupWindow.showAtLocation(anchorView, Gravity.NO_GRAVITY, x, y);
    }

    private int dpToPx(int dp) {
        return (int) (dp * getResources().getDisplayMetrics().density + 0.5f);
    }

    @Override
    protected void onDestroy() {
        // #region debug-point E:host-destroy
        JSONObject debugData = new JSONObject();
        try {
            debugData.put("activity", HostLiveAudioActivity.this.getClass().getSimpleName());
            debugData.put("activeLuckyBagId", activeLuckyBagId);
            debugData.put("lastShownId", lastLuckyBagResultShownId);
            debugData.put("isFinishing", isFinishing());
            debugData.put("isDestroyed", isDestroyed());
            debugData.put("isHostKeep", sessionManager != null && sessionManager.getBooleanValue("isHostKeep"));
        } catch (Exception ignored) {
        }
        reportLuckyBagDebug("E", "HostLiveAudioActivity.onDestroy",
                "[DEBUG] Host onDestroy cleanup start", debugData);
        // #endregion
        // ✅ CRITICAL: If "Keep" mode is active, do NOT stop audio or leave channel
        if (sessionManager != null && sessionManager.getBooleanValue("isHostKeep")) {
            Log.d(TAG, "onDestroy: Background mode ACTIVE, skipping cleanup");
        } else {
            Log.d(TAG, "onDestroy: Exiting room, cleaning up resources");
            if (rtcEngine() != null) {
                rtcEngine().leaveChannel();
                rtcEngine().stopAudioMixing();
            }
            if (musicTrackerHandler != null) {
                musicTrackerHandler.removeCallbacks(musicTrackerRunnable);
            }
        }

        try {
            if (audioRoomHandler != null) MySocketManager.getInstance().removeAudioRoomHandler(audioRoomHandler);
            if (socketConnectHandler != null) MySocketManager.getInstance().removeSocketConnectHandler(socketConnectHandler);
        } catch (Exception e) {
            Log.e(TAG, "Cleanup error: " + e.getMessage());
        }

        if (audioRoomCoupleController != null) {
            audioRoomCoupleController.destroy();
        }

        comboHandler.removeCallbacksAndMessages(null);
        if (comboProgressAnimator != null) {
            comboProgressAnimator.cancel();
        }

        if (sessionManager == null || !sessionManager.getBooleanValue("isHostKeep")) {
            clearLuckyBagState();
        }

        try {
            MySocketManager.getInstance().getSocket().off(Const.EVENT_ADMIN_PERMISSION_UPDATE);
            MySocketManager.getInstance().getSocket().off("adminPermissionSuccess");
            MySocketManager.getInstance().getSocket().off("adminPermissionError");
        } catch (Exception e) {
            Log.e(TAG, "Error removing admin socket listeners", e);
        }

        cancelPendingAudioRoute();
        super.onDestroy();
    }

    private void showCoinRain() {
        com.live.luplive.utils.LuckyBagUiHelper.showCoinRain(this, (android.view.ViewGroup) binding.getRoot());
    }

    private void fetchHostBadgesAndTags(String hostUserId) {
        if (hostUserId == null || hostUserId.isEmpty()) return;
        
        com.live.luplive.retrofit.RetrofitBuilder.create().getBadges(hostUserId)
                .enqueue(new retrofit2.Callback<com.live.luplive.TagsResponse>() {
                    @Override
                    public void onResponse(@NonNull retrofit2.Call<com.live.luplive.TagsResponse> call,
                                           @NonNull retrofit2.Response<com.live.luplive.TagsResponse> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            com.live.luplive.TagsResponse res = response.body();
                            if (res.isStatus() && res.getTags() != null) {
                                try {
                                    hostTags = new JSONArray(new com.google.gson.Gson().toJson(res.getTags()));
                                } catch (Exception e) {
                                    e.printStackTrace();
                                }
                            }
                        }
                    }

                    @Override
                    public void onFailure(@NonNull retrofit2.Call<com.live.luplive.TagsResponse> call,
                                          @NonNull Throwable throwable) {
                    }
                });

        com.live.luplive.retrofit.RetrofitBuilder.create().getUserBadges(hostUserId)
                .enqueue(new retrofit2.Callback<com.live.luplive.modelclass.BadgeResponse>() {
                    @Override
                    public void onResponse(@NonNull retrofit2.Call<com.live.luplive.modelclass.BadgeResponse> call,
                                           @NonNull retrofit2.Response<com.live.luplive.modelclass.BadgeResponse> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            com.live.luplive.modelclass.BadgeResponse res = response.body();
                            if (res.isStatus() && res.getBadges() != null) {
                                try {
                                    hostBadges = new JSONArray(new com.google.gson.Gson().toJson(res.getBadges()));
                                } catch (Exception e) {
                                    e.printStackTrace();
                                }
                            }
                        }
                    }

                    @Override
                    public void onFailure(@NonNull retrofit2.Call<com.live.luplive.modelclass.BadgeResponse> call,
                                          @NonNull Throwable t) {
                    }
                });
    }

    private void openLuckyBagCreate() {
        if (liveUser == null) return;
        new com.live.luplive.live.bottomsheet.BottomSheetLuckyBagCreate(
                HostLiveAudioActivity.this,
                liveUser.getLiveStreamingId(),
                liveUser.getId()
        );
    }

    private void setupHostAdminSocketListeners() {
        MySocketManager.getInstance().getSocket().off("newRoomMember");
        MySocketManager.getInstance().getSocket().on("newRoomMember", args -> handleRoomMemberJoined(args));
        MySocketManager.getInstance().getSocket().off("memberJoined");
        MySocketManager.getInstance().getSocket().on("memberJoined", args -> handleRoomMemberJoined(args));
        MySocketManager.getInstance().getSocket().off("roomMemberLeft");
        MySocketManager.getInstance().getSocket().on("roomMemberLeft", args -> handleRoomMemberLeft(args));
        MySocketManager.getInstance().getSocket().off("memberLeft");
        MySocketManager.getInstance().getSocket().on("memberLeft", args -> handleRoomMemberLeft(args));

        MySocketManager.getInstance().getSocket().off(Const.EVENT_ADMIN_PERMISSION_UPDATE);
        MySocketManager.getInstance().getSocket().on(Const.EVENT_ADMIN_PERMISSION_UPDATE, args -> {
            runOnUiThread(() -> {
                try {
                    if (args == null || args.length == 0) {
                        return;
                    }
                    JSONObject data = com.live.luplive.live.model.AdminPermissionManager.parseSocketJson(args[0]);
                    if (data == null || liveUser == null || adminPermissionManager == null) {
                        return;
                    }
                    String roomId = data.optString("liveStreamingId");
                    if (!liveUser.getLiveStreamingId().equals(roomId)) {
                        return;
                    }
                    String userId = data.optString("userId");
                    boolean isAdmin = data.optBoolean("isAdmin");
                    if (isAdmin) {
                        org.json.JSONArray permsArray = data.optJSONArray("permissions");
                        java.util.List<String> permissionsList = new java.util.ArrayList<>();
                        if (permsArray != null) {
                            for (int i = 0; i < permsArray.length(); i++) {
                                permissionsList.add(permsArray.optString(i));
                            }
                        }
                        adminPermissionManager.updatePermissions(roomId, userId, permissionsList);
                    } else {
                        adminPermissionManager.removeAdminRole(roomId, userId);
                    }
                    if (com.live.luplive.live.model.AdminPermissionManager.idsMatch(userId, pendingAdminRollbackUserId)) {
                        clearPendingAdminPermissionRollback();
                    }
                    updateMusicControlVisibility();
                    if (seatAdapter != null) {
                        seatAdapter.notifyDataSetChanged();
                    }
                } catch (Exception e) {
                    Log.e(TAG, "Error applying adminPermissionUpdate", e);
                }
            });
        });

        MySocketManager.getInstance().getSocket().off("adminPermissionSuccess");
        MySocketManager.getInstance().getSocket().on("adminPermissionSuccess", args -> {
            runOnUiThread(() -> {
                JSONObject data = args != null && args.length > 0
                        ? com.live.luplive.live.model.AdminPermissionManager.parseSocketJson(args[0])
                        : null;
                String userId = data != null ? data.optString("userId") : pendingAdminRollbackUserId;
                if (com.live.luplive.live.model.AdminPermissionManager.idsMatch(userId, pendingAdminRollbackUserId)) {
                    clearPendingAdminPermissionRollback();
                }
            });
        });

        MySocketManager.getInstance().getSocket().off("adminPermissionError");
        MySocketManager.getInstance().getSocket().on("adminPermissionError", args -> {
            runOnUiThread(() -> {
                try {
                    if (args == null || args.length == 0 || args[0] == null) {
                        rollbackPendingAdminPermissionUpdate();
                        Toast.makeText(this, "Failed to save admin settings.", Toast.LENGTH_LONG).show();
                        return;
                    }
                    JSONObject data = args[0] instanceof JSONObject
                            ? (JSONObject) args[0]
                            : new JSONObject(String.valueOf(args[0]));
                    String message = data.optString("message", "Failed to save admin settings.");
                    rollbackPendingAdminPermissionUpdate();
                    Toast.makeText(this, message, Toast.LENGTH_LONG).show();
                } catch (Exception e) {
                    Log.e(TAG, "Error in adminPermissionError listener", e);
                    rollbackPendingAdminPermissionUpdate();
                    Toast.makeText(this, "Failed to save admin settings.", Toast.LENGTH_LONG).show();
                }
            });
        });
    }

    private void captureAdminPermissionRollback(String userId) {
        if (liveUser == null || adminPermissionManager == null || userId == null) {
            return;
        }
        pendingAdminRollbackUserId = userId;
        pendingAdminRollbackWasAdmin = adminPermissionManager.isAdmin(liveUser.getLiveStreamingId(), userId);
        pendingAdminRollbackPermissions = adminPermissionManager.getPermissions(liveUser.getLiveStreamingId(), userId);
    }

    private void clearPendingAdminPermissionRollback() {
        pendingAdminRollbackUserId = null;
        pendingAdminRollbackPermissions = null;
    }

    private void rollbackPendingAdminPermissionUpdate() {
        if (pendingAdminRollbackUserId == null || liveUser == null || adminPermissionManager == null) {
            return;
        }
        String roomId = liveUser.getLiveStreamingId();
        if (pendingAdminRollbackWasAdmin) {
            adminPermissionManager.updatePermissions(roomId, pendingAdminRollbackUserId, new java.util.ArrayList<>(pendingAdminRollbackPermissions));
        } else {
            adminPermissionManager.removeAdminRole(roomId, pendingAdminRollbackUserId);
        }
        clearPendingAdminPermissionRollback();
        updateMusicControlVisibility();
        if (seatAdapter != null) {
            seatAdapter.notifyDataSetChanged();
        }
    }

    private void handleRoomMemberJoined(Object[] args) {
        runOnUiThread(() -> {
            try {
                JSONObject data = (JSONObject) args[0];
                String userId = data.getString("userId");
                String roomId = data.getString("liveStreamingId");

                if (liveUser != null && roomId.equals(liveUser.getLiveStreamingId())) {
                    if (liveUser.getMembers() == null) {
                        liveUser.setMembers(new java.util.ArrayList<>());
                    }
                    if (!isUserInMembersList(liveUser.getMembers(), userId)) {
                        liveUser.getMembers().add(userId);
                    }

                    JSONObject userObj = data.optJSONObject("user");
                    if (userObj != null) {
                        addRealtimeUserToActiveList(userObj);
                    }
                }
            } catch (Exception e) {
                Log.e(TAG, "Error in room member joined listener", e);
            }
        });
    }

    private void handleRoomMemberLeft(Object[] args) {
        runOnUiThread(() -> {
            try {
                JSONObject data = (JSONObject) args[0];
                String userId = data.getString("userId");
                String roomId = data.getString("liveStreamingId");

                if (liveUser != null && roomId.equals(liveUser.getLiveStreamingId()) && liveUser.getMembers() != null) {
                    java.util.List<String> updatedMembers = new java.util.ArrayList<>();
                    for (String memberId : liveUser.getMembers()) {
                        if (!userId.equalsIgnoreCase(memberId)) {
                            updatedMembers.add(memberId);
                        }
                    }
                    liveUser.setMembers(updatedMembers);

                    removeRealtimeUserFromActiveList(userId);
                }
            } catch (Exception e) {
                Log.e(TAG, "Error in room member left listener", e);
            }
        });
    }

    private void addRealtimeUserToActiveList(JSONObject userObj) {
        try {
            String userId = userObj.optString("_id", userObj.optString("userId"));
            if (userId.isEmpty()) return;

            String avatarFrameImage = userObj.optString("avatarFrameImage");
            if (TextUtils.isEmpty(avatarFrameImage)) {
                JSONObject avatarFrameObj = userObj.optJSONObject("avatarFrame");
                if (avatarFrameObj != null) {
                    avatarFrameImage = avatarFrameObj.optString("image", "");
                }
            }

            JSONObject entry = new JSONObject();
            entry.put("userId", userId);
            entry.put("name", userObj.optString("name"));
            entry.put("image", userObj.optString("image"));
            entry.put("country", userObj.optString("country"));
            entry.put("gender", userObj.optString("gender"));
            entry.put("uniqueId", userObj.optString("uniqueId"));
            entry.put("avatarFrameImage", avatarFrameImage);
            entry.put("isAdd", true);
            entry.put("isVIP", userObj.optBoolean("isVIP"));
            entry.put("isCoinSeller", userObj.optBoolean("isCoinSeller"));
            entry.put("isAgency", userObj.optBoolean("isAgency"));
            String hostId = sessionManager != null && sessionManager.getUser() != null ? sessionManager.getUser().getId() : "";
            entry.put("isHost", userObj.optBoolean("isHost") || userId.equals(hostId));
            if (userObj.has("level") && !userObj.isNull("level")) {
                Object levelObj = userObj.opt("level");
                if (levelObj instanceof JSONObject) {
                    entry.put("level", levelObj);
                } else if (levelObj != null) {
                    entry.put("level", String.valueOf(levelObj));
                }
            }
            if (userObj.has("tags") && !userObj.isNull("tags")) {
                Object tagsObj = userObj.opt("tags");
                if (tagsObj instanceof JSONArray) {
                    entry.put("tags", tagsObj);
                } else if (tagsObj != null) {
                    entry.put("tags", new JSONArray(String.valueOf(tagsObj)));
                }
            }
            if (userObj.has("badges") && !userObj.isNull("badges")) {
                Object badgesObj = userObj.opt("badges");
                if (badgesObj instanceof JSONArray) {
                    entry.put("badges", badgesObj);
                } else if (badgesObj != null) {
                    entry.put("badges", new JSONArray(String.valueOf(badgesObj)));
                }
            }

            if (jsonArray == null) {
                jsonArray = new JSONArray();
            }
            boolean replaced = false;
            for (int i = 0; i < jsonArray.length(); i++) {
                if (userId.equals(jsonArray.optJSONObject(i).optString("userId"))) {
                    jsonArray.put(i, mergeUserJson(jsonArray.optJSONObject(i), entry, true));
                    replaced = true;
                    break;
                }
            }
            if (!replaced) {
                jsonArray.put(cloneJsonObject(entry));
            }
            rebuildActiveUserListFromJsonArray();
        } catch (Exception e) {
            Log.e(TAG, "Error adding realtime user to active list", e);
        }
    }

    private void removeRealtimeUserFromActiveList(String userId) {
        try {
            if (jsonArray == null || userId == null) return;
            JSONArray updated = new JSONArray();
            for (int i = 0; i < jsonArray.length(); i++) {
                JSONObject obj = jsonArray.optJSONObject(i);
                if (obj != null && !userId.equals(obj.optString("userId"))) {
                    updated.put(obj);
                }
            }
            jsonArray = updated;
            rebuildActiveUserListFromJsonArray();
        } catch (Exception e) {
            Log.e(TAG, "Error removing realtime user from active list", e);
        }
    }

    private void rebuildActiveUserListFromJsonArray() {
        try {
            if (jsonArray == null) return;
            finalArray = new JSONArray();
            String hostId = sessionManager != null && sessionManager.getUser() != null
                    ? sessionManager.getUser().getId() : "";
            List<JSONObject> userList = new ArrayList<>();
            for (int i = 0; i < jsonArray.length(); i++) {
                JSONObject jsonObject = jsonArray.getJSONObject(i);
                if (jsonObject.optBoolean("isAdd") && !jsonObject.optString("userId").equals(hostId)) {
                    JSONObject snapshot = cloneJsonObject(jsonObject);
                    finalArray.put(snapshot);
                    userList.add(snapshot);
                }
            }
            if (viewModel != null && viewModel.liveViewUserAdapter != null) {
                viewModel.liveViewUserAdapter.submitList(userList);
            }
            refreshActiveUserCountUi();
        } catch (Exception e) {
            Log.e(TAG, "Error rebuilding active user list", e);
        }
    }

    private void refreshActiveUserCountUi() {
        if (isFinishing() || isDestroyed() || binding == null) {
            return;
        }
        JSONArray allUsers = buildActiveUserBottomSheetData();
        String hostId = sessionManager != null && sessionManager.getUser() != null
                ? sessionManager.getUser().getId() : "";
        java.util.List<JSONObject> audiences = new java.util.ArrayList<>();
        for (int i = 0; i < allUsers.length(); i++) {
            JSONObject user = allUsers.optJSONObject(i);
            if (user != null && !hostId.equals(user.optString("userId"))) {
                audiences.add(user);
            }
        }

        int totalCount = allUsers.length();
        binding.tvViewUserCount.setText(String.valueOf(totalCount));
        binding.tvNoOneJoined.setVisibility(totalCount >= 1 ? View.GONE : View.VISIBLE);

        if (!audiences.isEmpty()) {
            binding.lytOverlappingAvatars.setVisibility(View.VISIBLE);
            int size = audiences.size();

            if (size >= 1) {
                binding.ivViewer1.setVisibility(View.VISIBLE);
                JSONObject user1 = audiences.get(0);
                binding.ivViewer1.setUserImage(user1.optString("image", ""), user1.optString("avatarFrameImage", ""));
            } else {
                binding.ivViewer1.setVisibility(View.GONE);
            }

            if (size >= 2) {
                binding.ivViewer2.setVisibility(View.VISIBLE);
                JSONObject user2 = audiences.get(1);
                binding.ivViewer2.setUserImage(user2.optString("image", ""), user2.optString("avatarFrameImage", ""));
            } else {
                binding.ivViewer2.setVisibility(View.GONE);
            }

            if (size >= 3) {
                binding.ivViewer3.setVisibility(View.VISIBLE);
                JSONObject user3 = audiences.get(2);
                binding.ivViewer3.setUserImage(user3.optString("image", ""), user3.optString("avatarFrameImage", ""));
            } else {
                binding.ivViewer3.setVisibility(View.GONE);
            }
        } else {
            binding.lytOverlappingAvatars.setVisibility(View.GONE);
            binding.ivViewer1.setVisibility(View.GONE);
            binding.ivViewer2.setVisibility(View.GONE);
            binding.ivViewer3.setVisibility(View.GONE);
        }
    }

    private void requestRoomInfo() {
        if (liveUser == null || liveUser.getLiveStreamingId() == null) return;
        try {
            org.json.JSONObject data = new org.json.JSONObject();
            data.put("liveStreamingId", liveUser.getLiveStreamingId());
            MySocketManager.getInstance().getSocket().emit("getRoomInfo", data, (io.socket.client.Ack) args -> {
                if (args.length > 0 && args[0] instanceof org.json.JSONObject) {
                    org.json.JSONObject response = (org.json.JSONObject) args[0];
                    runOnUiThread(() -> handleRoomInfoResponse(response));
                }
            });
        } catch (Exception e) {
            Log.e(TAG, "Error requesting room info", e);
        }
    }

    private void handleRoomInfoResponse(org.json.JSONObject response) {
        try {
            if (response.has("members") && liveUser != null) {
                org.json.JSONArray membersArray = response.optJSONArray("members");
                java.util.List<String> memberIds = new java.util.ArrayList<>();
                if (membersArray != null) {
                    for (int i = 0; i < membersArray.length(); i++) {
                        org.json.JSONObject memberObj = membersArray.optJSONObject(i);
                        if (memberObj != null) {
                            String memberId = memberObj.optString("_id", memberObj.optString("userId", ""));
                            if (!memberId.isEmpty()) {
                                memberIds.add(memberId);
                            }
                        } else {
                            String memberId = membersArray.optString(i);
                            if (memberId != null && !memberId.isEmpty()) {
                                memberIds.add(memberId);
                            }
                        }
                    }
                }
                liveUser.setMembers(memberIds);
            }
            syncAdminPermissionsFromRoomState(response);
        } catch (Exception e) {
            Log.e(TAG, "Error handling room info response", e);
        }
    }

    private void syncAdminPermissionsFromRoomState(JSONObject roomState) {
        if (roomState == null || adminPermissionManager == null || liveUser == null) {
            return;
        }
        JSONArray adminPermissionsArray = roomState.optJSONArray("adminPermissions");
        if (adminPermissionsArray == null) {
            return;
        }
        String roomId = roomState.optString("liveStreamingId", liveUser.getLiveStreamingId());
        adminPermissionManager.applyFromRoomState(roomId, adminPermissionsArray);
        if (seatAdapter != null) {
            seatAdapter.setAdminPermissionManager(adminPermissionManager, liveUser.getLiveStreamingId(), liveUser.getLiveUserId());
            seatAdapter.notifyDataSetChanged();
        }
        updateMusicControlVisibility();
    }

}
