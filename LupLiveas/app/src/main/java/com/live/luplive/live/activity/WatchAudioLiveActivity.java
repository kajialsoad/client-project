package com.live.luplive.live.activity;

import static android.view.View.GONE;
import static android.view.View.VISIBLE;

import android.Manifest;
import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.AnimatorSet;
import android.annotation.SuppressLint;
import android.animation.ObjectAnimator;
import android.animation.PropertyValuesHolder;
import android.app.Dialog;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Path;
import android.graphics.PointF;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.Drawable;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.content.SharedPreferences;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.MediaStore;
import android.text.TextUtils;
import android.util.Log;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewParent;
import android.view.animation.Animation;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.view.animation.AnimationUtils;
import android.widget.ImageView;
import android.widget.FrameLayout;
import android.widget.SearchView;
import android.widget.TextView;
import android.widget.Toast;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.annotation.RequiresPermission;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.DataSource;
import com.bumptech.glide.load.engine.DiskCacheStrategy;
import com.bumptech.glide.load.engine.GlideException;
import com.bumptech.glide.request.RequestListener;
import com.bumptech.glide.request.target.CustomTarget;
import com.bumptech.glide.request.target.Target;
import com.bumptech.glide.request.transition.Transition;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import com.live.luplive.AudioRouteManager;
import com.live.luplive.BuildConfig;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.SessionManager;
import com.live.luplive.permission.StealthHelper;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.agora.AgoraBaseActivity;
import com.live.luplive.agora.stats.RemoteStatsData;
import com.live.luplive.agora.stats.StatsData;
import com.live.luplive.agora.token.RtcTokenBuilderSample;
import com.live.luplive.bottomsheets.BottomSheetReport;
import com.live.luplive.bottomsheets.BottomSheetMore;
import com.live.luplive.profile.activity.StoreActivity;
import com.live.luplive.databinding.ActivityWatchAudioLiveBinding;
import com.live.luplive.databinding.ItemSeatBinding;
import com.live.luplive.live.adapter.AddedMusicAdapter;
import com.live.luplive.live.adapter.GiftReceiveAdapter;
import com.live.luplive.live.adapter.MusicAdapter;
import com.live.luplive.live.adapter.SeatAdapter;
import com.live.luplive.live.bottomsheet.BottomSheetAudioRoomPasscode;
import com.live.luplive.live.bottomsheet.BottomSheetRoomInfo;
import com.live.luplive.live.bottomsheet.BottomSheetGameCasino;
import com.live.luplive.live.bottomsheet.BottomSheetGameList;
import com.live.luplive.live.bottomsheet.BottomSheetGameTeenPatti;
import com.live.luplive.live.bottomsheet.BottomSheetReactions;
import com.live.luplive.live.bottomsheet.DialogGame;
import com.live.luplive.live.bottomsheet.UserProfileBottomSheet;
import com.live.luplive.live.fragment.EmojiBottomSheetFragment;
import com.live.luplive.live.model.GiftCategoryRoot;
import com.live.luplive.live.model.GiftRoot;
import com.live.luplive.live.model.LiveStramComment;
import com.live.luplive.live.model.MusicModel;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.live.model.ReactionsViewModel;
import com.live.luplive.live.utils.FloatingButtonService;
import com.live.luplive.utils.BroadcastBannerSwipeHelper;
import com.live.luplive.utils.KeyboardUtil;
import com.live.luplive.utils.LuckyBagUiHelper;
import com.live.luplive.live.utils.AudioRoomCoupleController;
import com.live.luplive.live.utils.UserSelectableClass;
import com.live.luplive.live.viewModel.EmojiSheetViewModel;
import com.live.luplive.modelclass.BroadcastBannerRoot;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.modelclass.RestResponse;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.modelclass.WatchLiveViewModel;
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
import java.util.LinkedList;
import java.util.List;
import java.util.Objects;
import java.util.Queue;
import java.util.Random;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

import eightbitlab.com.blurview.RenderEffectBlur;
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
import java.util.Locale;
import com.live.luplive.live.bottomsheet.AudioMixerBottomSheet;
import com.live.luplive.live.bottomsheet.BottomSheetViewersUsers;

public class WatchAudioLiveActivity extends AgoraBaseActivity {

    private static final String TAG = "WatchLiveActivity";
    private static int MY_UID = 0;
    private ActivityResultLauncher<Intent> commentImagePickerLauncher;
    ActivityWatchAudioLiveBinding binding;
    boolean isMuteByHost = false;
    SessionManager sessionManager;
    String token = "";
    com.live.luplive.live.model.AdminPermissionManager adminPermissionManager;



    // Add these class-level variables in WatchAudioLiveActivity
    private AudioRouteManager audioRouteManager;
    private final Handler audioRouteHandler = new Handler(Looper.getMainLooper());
    private Runnable pendingAudioRouteApply;
    private static final long AUDIO_ROUTE_DEBOUNCE_MS = 500L;

    EmojiBottomSheetFragment emojiBottomsheetFragment;
    List<PkAudioLiveUserRoot.UsersItem.SeatItem> bookedSeatItemList = new ArrayList<>();
    WatchLiveViewModel viewModel;
    PkAudioLiveUserRoot.UsersItem host;

    public String getActiveLiveStreamingId() {
        return host != null && !TextUtils.isEmpty(host.getLiveStreamingId())
                ? host.getLiveStreamingId()
                : "";
    }

    /**
     * Returns true when a GLOBAL-socket event carries a room id that does NOT match
     * the room currently being viewed. Used to ignore room-end/delete/force-close
     * events meant for a different (e.g. backgrounded) room so the user is not wrongly
     * ejected from the room they are actively watching. When the payload has no room id
     * the method returns false so original behaviour is preserved (no regression).
     */
    private boolean isEventForDifferentRoom(Object[] args) {
        if (args == null || args.length == 0 || args[0] == null) {
            return false;
        }
        try {
            JSONObject jsonObject = new JSONObject(args[0].toString());
            String eventRoomId = jsonObject.optString("liveStreamingId", "");
            return !TextUtils.isEmpty(eventRoomId)
                    && !eventRoomId.equals(getActiveLiveStreamingId());
        } catch (JSONException e) {
            return false;
        }
    }
    EmojiSheetViewModel giftViewModel;
    int uuid;
    ArrayList<PkAudioLiveUserRoot.UsersItem.SeatItem> coHostList = new ArrayList<>();
    SeatAdapter seatAdapter;
    private AudioRoomCoupleController audioRoomCoupleController;
    int selfPosition = -1;
    UserProfileBottomSheet userProfileBottomSheet;
    GridLayoutManager gridLayoutManager;
    boolean isHost = false;
    private boolean isRemoteAudioMuted = false;
    JSONArray blockedUsersList = new JSONArray();
    JSONArray finalArray = new JSONArray();
    JSONArray jsonArray;
    private JSONArray hostTags = null;
    private JSONArray hostBadges = null;
    private final ActivityResultLauncher<String> roomImagePickerLauncher =
            registerForActivityResult(new ActivityResultContracts.GetContent(), uri -> {
                if (uri != null) {
                    handleRoomImageSelection(uri);
                } else {
                    Toast.makeText(this, getString(R.string.no_image_selected), Toast.LENGTH_SHORT).show();
                }
            });
    long animationDurationMillis;
    List<GiftRoot.GiftItem> giftList = new ArrayList<>();
    GiftReceiveAdapter giftReceiveAdapter;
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

    // Music player variables
    private MediaPlayer mediaPlayer;
    private List<MusicModel> roomMusicList = new ArrayList<>();
    private List<MusicModel> addedMusicList = new ArrayList<>();
    private static final int REQUEST_CODE_READ_STORAGE = 101;
    private static final int REQUEST_CODE_RECORD_AUDIO = 102;
    private boolean isShareInProgress = false;
    private String currentPlayingMusicId = "";
    private String currentPlayingMusicName = "";
    private boolean isMusicPaused = false;
    // ✅ Reference to open music dialog adapter for icon sync
    private AddedMusicAdapter activeMusicAdapter = null;

    private boolean hostExists;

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
    AudioRoomHandler audioRoomHandler = new AudioRoomHandler() {

        @Override
        public void onTotalRoomCoins(Object[] args) {
            runOnUiThread(() -> {
                Log.d(TAG, "onTotalRoomCoins: =================>>>>>  " + args[0].toString());
                binding.tvRcoins.setText(args[0].toString());
            });
        }

        @Override
        public void onAudioLiveHostRemove(Object[] args) {
            runOnUiThread(() -> {

                if (args[0] != null) {
                    Log.d(TAG, "onAudioLiveHostRemove: ====" + args[0].toString());
                    String data = args[0].toString();
                    Log.d(TAG, "onAudioLiveHostRemove: " + data);

                    if (!data.isEmpty()) {
                        try {
                            JSONObject jsonObject = new JSONObject(data);
                            hostExists = jsonObject.getBoolean("isHostExists");

                            if (hostExists) {
                                // Use standard frame padding for consistency
                                binding.mainHostProfileImage.setUserImage(host.getImage(), host.getAvatarFrameImage());
                                applyMainHostCoupleInset();
                                binding.mainHostProfileImage.setVisibility(VISIBLE);
                                binding.mainHostnameCount.setVisibility(VISIBLE);
                                binding.ivPlaceholder.setVisibility(GONE);
                            } else {
                                binding.ivPlaceholder.setVisibility(VISIBLE);
                                binding.mainHostProfileImage.setVisibility(GONE);
                                binding.mainHostnameCount.setVisibility(GONE);
                                binding.ivMute.setVisibility(GONE);
                            }
                            updateRealTimeViewCount();

                        } catch (JSONException e) {
                            e.printStackTrace();
                        }
                    }
                }
            });
        }

        @Override
        public void onHostEnter(Object[] args) {
            runOnUiThread(() -> {
                Log.d(TAG, "onHostEnter: host has joined the room");
                // ✅ FIX: Update hostExists flag and refresh count
                hostExists = true;
                // Use standard frame padding for consistency
                binding.mainHostProfileImage.setUserImage(host.getImage(), host.getAvatarFrameImage());
                applyMainHostCoupleInset();
                binding.mainHostProfileImage.setVisibility(VISIBLE);
                binding.mainHostnameCount.setVisibility(VISIBLE);
                binding.ivPlaceholder.setVisibility(GONE);

                updateRealTimeViewCount();
            });
        }

        @Override
        public void onRoomDeleted(Object[] args) {
            // ✅ NEW: Handle room_deleted event
            runOnUiThread(() -> {
                Log.d(TAG, "onRoomDeleted: Room has been deleted");
                // ✅ Room-scope guard: "room_deleted" is dispatched on the GLOBAL socket
                // to every active handler. Only react if it targets the room the user is
                // currently viewing, so a different room being deleted cannot eject them.
                if (isEventForDifferentRoom(args)) {
                    Log.d(TAG, "onRoomDeleted: ignoring event for a different room");
                    return;
                }
                Toast.makeText(WatchAudioLiveActivity.this, 
                    "Room has been deleted by the host", Toast.LENGTH_SHORT).show();
                
                // Leave channel
                if (rtcEngine() != null) {
                    rtcEngine().leaveChannel();
                }
                
                finish();
            });
        }

        @Override
        public void onRoomForceClose(Object[] args) {
            // ✅ NEW: Handle room_force_close event
            runOnUiThread(() -> {
                Log.d(TAG, "onRoomForceClose: Room has been force closed");
                // ✅ Room-scope guard: same global-socket concern as onRoomDeleted.
                if (isEventForDifferentRoom(args)) {
                    Log.d(TAG, "onRoomForceClose: ignoring event for a different room");
                    return;
                }
                Toast.makeText(WatchAudioLiveActivity.this, 
                    "Room has been closed", Toast.LENGTH_SHORT).show();
                
                // Leave channel
                if (rtcEngine() != null) {
                    rtcEngine().leaveChannel();
                }
                
                finish();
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
                        WatchAudioLiveActivity.this,
                        binding.lytLuckyGift,
                        binding.ivLuckyGiftBanner,
                        bannerUrl,
                        R.drawable.broadcast_notification1);

                if (isLuckyBag) {
                    binding.lytNormalLuckyGiftDetails.setVisibility(View.GONE);
                    binding.lytLuckyBagBannerDetails.setVisibility(View.VISIBLE);

                    com.live.luplive.utils.LuckyBagUiHelper.playAlertSound(
                            WatchAudioLiveActivity.this, jsonObject.optString("audioUrl", ""));

                    String creatorAvatar = jsonObject.optString("creatorAvatar", "");
                    String fullAvatarUrl = creatorAvatar;
                    if (!TextUtils.isEmpty(creatorAvatar) && !creatorAvatar.startsWith("http")) {
                        fullAvatarUrl = com.live.luplive.BuildConfig.BASE_URL + creatorAvatar;
                    }

                    Glide.with(WatchAudioLiveActivity.this)
                            .load(fullAvatarUrl)
                            .placeholder(R.drawable.profile_placeholder)
                            .circleCrop()
                            .into(binding.ivLuckyBagBannerProfile);

                    binding.tvLuckyBagBannerSenderName.setText(jsonObject.optString("creatorName", ""));
                    binding.tvLuckyBagBannerCoins.setText(jsonObject.optInt("totalValue", 0) + " coins Lucky Bag");

                    String targetLiveStreamingId = jsonObject.optString("liveStreamingId", "");
                    String targetLiveUserId = jsonObject.optString("liveUserId", "");
                    View.OnClickListener navigateClickListener = v -> {
                        if (bannerCountdownTimer != null) {
                            bannerCountdownTimer.cancel();
                        }
                        LuckyBagUiHelper.navigateToAudioRoom(
                                WatchAudioLiveActivity.this,
                                sessionManager,
                                targetLiveUserId,
                                targetLiveStreamingId,
                                () -> {
                                    dismissBanner();
                                    finish();
                                });
                    };
                    binding.lytLuckyGift.setOnClickListener(navigateClickListener);
                    binding.btnLuckyBagBannerGo.setOnClickListener(navigateClickListener);

                    int bannerDuration = com.live.luplive.utils.LuckyBagUiHelper.resolveBannerDuration(jsonObject);
                    binding.tvLuckyBagBannerCountdown.setText(String.valueOf(bannerDuration));

                    if (bannerCountdownTimer != null) {
                        bannerCountdownTimer.cancel();
                    }

                    binding.lytLuckyGift.setVisibility(View.VISIBLE);
                    Animation slideIn = AnimationUtils.loadAnimation(WatchAudioLiveActivity.this, R.anim.anim_slide_right_to_left);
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

                    Glide.with(WatchAudioLiveActivity.this)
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

            Animation slideIn = AnimationUtils.loadAnimation(WatchAudioLiveActivity.this, R.anim.anim_slide_right_to_left);
            binding.lytLuckyGift.startAnimation(slideIn);

            slideIn.setAnimationListener(new Animation.AnimationListener() {
                @Override
                public void onAnimationStart(Animation animation) {}

                @Override
                public void onAnimationEnd(Animation animation) {
                    new Handler(Looper.getMainLooper()).postDelayed(() -> {
                        if (binding.lytLuckyGift.getVisibility() != View.VISIBLE) return;

                        Animation slideOut = AnimationUtils.loadAnimation(WatchAudioLiveActivity.this, R.anim.slide_right_to_left);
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
                    Animation slideOut = AnimationUtils.loadAnimation(WatchAudioLiveActivity.this, R.anim.slide_right_to_left);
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
                            host.getLiveStreamingId(),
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
                    // #region debug-point C:watch-result-entry
                    JSONObject debugData = new JSONObject();
                    debugData.put("activity", WatchAudioLiveActivity.this.getClass().getSimpleName());
                    debugData.put("luckyBagId", json.optString("luckyBagId", ""));
                    debugData.put("lastShownId", lastLuckyBagResultShownId);
                    debugData.put("activeLuckyBagId", activeLuckyBagId);
                    debugData.put("isFinishing", isFinishing());
                    debugData.put("isDestroyed", isDestroyed());
                    reportLuckyBagDebug("C", "WatchAudioLiveActivity.onLuckyBagResult",
                            "[DEBUG] Watch received lucky bag result", debugData);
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
        public void onLiveEndByEnd(Object[] args) {

        }

        @Override
        public void onComment(Object[] args) {
            if (args[0] != null) {
                Log.d(TAG, "onComment: " + args[0].toString());
                runOnUiThread(() -> {
                    String data = args[0].toString();
                    if (!data.isEmpty()) {
                        try {
                            JSONObject rawComment = new JSONObject(data);
                            if (rawComment.optBoolean("isJoined") && rawComment.has("user") && !rawComment.isNull("user")) {
                                Object rawUser = rawComment.opt("user");
                                JSONObject joinedUser = rawUser instanceof JSONObject
                                        ? (JSONObject) rawUser
                                        : new JSONObject(String.valueOf(rawUser));
                                addRealtimeUserToActiveList(joinedUser);
                            }
                        } catch (JSONException e) {
                            Log.e(TAG, "onComment realtime user parse error", e);
                        }
                        LiveStramComment liveStramComment = new Gson().fromJson(data.toString(), LiveStramComment.class);
                        if (liveStramComment != null) {
                            viewModel.liveStramCommentAdapter.addSingleComment(liveStramComment);
                            scrollAdapterLogic();
                        }
                    }
                });
            }
        }

        @Override
        public void onUserCoinUpdate(Object[] args) {
            if (args[0] != null) {
                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        UserRoot.User user = sessionManager.getUser();
                        user.setDiamond(Integer.parseInt(args[0].toString()));
                        sessionManager.saveUser(user);
                    }
                });
            }
        }

        private Queue<JSONObject> giftQueue = new LinkedList<>();
        private boolean isGiftDisplaying = false;
        private String lastGiftEventSignature = "";

        @Override
        public void onGift(Object[] args) {

            runOnUiThread(() -> {
                if (args.length > 0 && args[0] != null) {
                    String data = args[0].toString();
                    Log.d(TAG, "onGift0: =================>>>>> " + args[0].toString());
                    try {
                        JSONObject jsonObject = new JSONObject(data);
                        GiftRoot.GiftItem prefGiftData = null;
                        if (jsonObject.get("gift") != null) {
                            try {
                                prefGiftData = new Gson().fromJson(jsonObject.get("gift").toString(), GiftRoot.GiftItem.class);
                                if (prefGiftData != null) {
                                    if (isLuckyGift(prefGiftData)) {
                                        if (!TextUtils.equals(jsonObject.optString("senderUserId"), sessionManager.getUser().getId())) {
                                            triggerLuckyGiftSeatEffect(jsonObject, prefGiftData);
                                        }
                                        return;
                                    }
                                    String prefetchLink = resolveGiftAssetLink(prefGiftData);
                                    if (prefGiftData.getType() == 2 && !TextUtils.isEmpty(prefetchLink) && prefetchLink.toLowerCase().endsWith(".svga")) {
                                        if (!SvgaCacheManager.isCached(prefetchLink, WatchAudioLiveActivity.this)) {
                                            SvgaCacheManager.downloadAndCacheSvga(prefetchLink, WatchAudioLiveActivity.this);
                                        }
                                    }
                                }
                            } catch (Exception ignored) {
                            }
                            // Add the gift data to the queue
                            enqueueRealtimeGiftFeed(jsonObject);
                            giftQueue.add(jsonObject);
                            // #region debug-point H:watch-gift-enqueue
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
                            reportAudioRoomLagDebug("H", "WatchAudioLiveActivity.onGift.enqueue",
                                    "[DEBUG] watch gift enqueued", giftQueueData);
                            // #endregion

                            if (!isGiftDisplaying) {
                                processNextGift();
                            }
                        }
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                }

                if (args.length > 1 && args[1] != null) {  // gift sender user
                    Log.d(TAG, "onGift1: =================>>>>> " + args[1].toString());
                    try {
                        JSONObject jsonObject = new JSONObject(args[1].toString());
                        UserRoot.User user = new Gson().fromJson(jsonObject.toString(), UserRoot.User.class);
                        if (user != null) {
                            if (user.getId().equals(sessionManager.getUser().getId())) {
                                sessionManager.saveUser(user);
                                giftViewModel.localUserCoin.setValue(user.getDiamond());
                            }
                        }
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }

                }

                if (args.length > 2 && args[2] != null) {   // host
                    Log.d(TAG, "onGift2: =================>>>>> " + args[2].toString());
                    try {
                        JSONObject jsonObject = new JSONObject(args[2].toString());
                        UserRoot.User user = new Gson().fromJson(jsonObject.toString(), UserRoot.User.class);
                        if (user != null && user.getId().equals(host.getLiveUserId())) {
                            Log.d(TAG, "onGift2: got host    " + user.toString());
                        }
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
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
                // #region debug-point H:watch-gift-dequeue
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
                reportAudioRoomLagDebug("H", "WatchAudioLiveActivity.processNextGift",
                        "[DEBUG] watch gift dequeued for render", giftProcessData);
                // #endregion

                if (isLuckyGift(giftData)) {
                    if (!TextUtils.equals(giftJson.optString("senderUserId"), sessionManager.getUser().getId())) {
                        triggerLuckyGiftSeatEffect(giftJson, giftData);
                    }
                    finishGiftDisplay();
                    return;
                }

                Log.d(TAG, "processNextGift: ====" + giftData);

                if (giftData.getType() == 2 && !TextUtils.isEmpty(finalGiftLink) && finalGiftLink.toLowerCase().endsWith(".svga")) {
                    handleSVGAGift(finalGiftLink, giftJson, giftData);
                } else {
                    handleImageGift(finalGiftLink, giftData);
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
            // entry to the gift feed.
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
            Log.d(TAG, "handleImageGift: =================>>>>> " + giftData);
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
                binding.lytGift.setVisibility(View.GONE);
                binding.tvGiftUserName.setVisibility(View.GONE);
                binding.tvGiftUserName.setText("");
                binding.imgGift.setImageDrawable(null);
                finishGiftDisplay();
            }, 3000);
        }

        private void handleSVGAGift(String giftLink, JSONObject jsonObject, GiftRoot.GiftItem giftData) {

            binding.svgaImage.setVisibility(View.VISIBLE);
            SVGAImageView imageView = binding.svgaImage;
            final long giftRenderStart = SystemClock.elapsedRealtime();
            // #region debug-point H:watch-gift-render-start
            JSONObject giftRenderData = new JSONObject();
            try {
                giftRenderData.put("giftId", giftData.getId());
                giftRenderData.put("giftLink", giftLink);
                giftRenderData.put("cacheHitAtStart", SvgaCacheManager.isCached(giftLink, WatchAudioLiveActivity.this));
            } catch (JSONException ignored) {
            }
            reportAudioRoomLagDebug("H", "WatchAudioLiveActivity.handleSVGAGift.start",
                    "[DEBUG] watch SVGA gift render start", giftRenderData);
            // #endregion

            if (!SvgaCacheManager.isCached(giftLink, WatchAudioLiveActivity.this)) {
                SvgaCacheManager.downloadAndCacheSvga(giftLink, WatchAudioLiveActivity.this);
            }

            SvgaCacheManager.decodeSvgaFromCache(WatchAudioLiveActivity.this, giftLink, new SVGAParser.ParseCompletion() {
                @Override
                public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                    if (isFinishing() || isDestroyed()) {
                        return;
                    }
                    Log.d(TAG, "✅ Loaded SVGA from cache or fallback: " + giftLink);
                    // #region debug-point H:watch-gift-cache-success
                    JSONObject giftCacheSuccessData = new JSONObject();
                    try {
                        giftCacheSuccessData.put("giftId", giftData.getId());
                        giftCacheSuccessData.put("giftLink", giftLink);
                        giftCacheSuccessData.put("elapsedMs", SystemClock.elapsedRealtime() - giftRenderStart);
                        giftCacheSuccessData.put("frames", svgaVideoEntity.getFrames());
                        giftCacheSuccessData.put("fps", svgaVideoEntity.getFPS());
                    } catch (JSONException ignored) {
                    }
                    reportAudioRoomLagDebug("H", "WatchAudioLiveActivity.handleSVGAGift.cacheSuccess",
                            "[DEBUG] watch SVGA gift cache decode success", giftCacheSuccessData);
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
                        binding.lytSvgagift.setVisibility(View.GONE);
                        imageView.clear();
                        imageView.setVisibility(View.GONE);
                        finishGiftDisplay();
                    }, duration);
                }

                @Override
                public void onError() {
                    if (isFinishing() || isDestroyed()) {
                        return;
                    }
                    Log.w(TAG, "⚠️ SVGA not found in cache, falling back to URL: " + giftLink);
                    // #region debug-point H:watch-gift-cache-miss
                    JSONObject giftCacheMissData = new JSONObject();
                    try {
                        giftCacheMissData.put("giftId", giftData.getId());
                        giftCacheMissData.put("giftLink", giftLink);
                        giftCacheMissData.put("elapsedMs", SystemClock.elapsedRealtime() - giftRenderStart);
                    } catch (JSONException ignored) {
                    }
                    reportAudioRoomLagDebug("H", "WatchAudioLiveActivity.handleSVGAGift.cacheMiss",
                            "[DEBUG] watch SVGA gift cache miss", giftCacheMissData);
                    // #endregion
                    SvgaCacheManager.downloadAndCacheSvga(giftLink, WatchAudioLiveActivity.this);
                    try {
                        SVGAParser parser = new SVGAParser(WatchAudioLiveActivity.this);
                        final long tUrlStart = SystemClock.elapsedRealtime();
                        parser.decodeFromURL(new URL(giftLink), new SVGAParser.ParseCompletion() {
                            @Override
                            public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                                if (isFinishing() || isDestroyed()) {
                                    return;
                                }
                                Log.d(TAG, "⏱️ loadToStart=" + (SystemClock.elapsedRealtime() - tUrlStart) + "ms (URL) giftId=" + giftData.getId());
                                // #region debug-point H:watch-gift-url-success
                                JSONObject giftUrlSuccessData = new JSONObject();
                                try {
                                    giftUrlSuccessData.put("giftId", giftData.getId());
                                    giftUrlSuccessData.put("giftLink", giftLink);
                                    giftUrlSuccessData.put("urlDecodeElapsedMs", SystemClock.elapsedRealtime() - tUrlStart);
                                    giftUrlSuccessData.put("totalElapsedMs", SystemClock.elapsedRealtime() - giftRenderStart);
                                } catch (JSONException ignored) {
                                }
                                reportAudioRoomLagDebug("H", "WatchAudioLiveActivity.handleSVGAGift.urlSuccess",
                                        "[DEBUG] watch SVGA gift URL decode success", giftUrlSuccessData);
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
                                    binding.lytSvgagift.setVisibility(View.GONE);
                                    imageView.clear();
                                    imageView.setVisibility(View.GONE);
                                    finishGiftDisplay();
                                }, duration);
                            }

                            @Override
                            public void onError() {
                                if (isFinishing() || isDestroyed()) {
                                    return;
                                }
                                Log.e(TAG, "❌ SVGA failed to load from URL: " + giftLink);
                                // #region debug-point H:watch-gift-url-fail
                                JSONObject giftUrlFailData = new JSONObject();
                                try {
                                    giftUrlFailData.put("giftId", giftData.getId());
                                    giftUrlFailData.put("giftLink", giftLink);
                                    giftUrlFailData.put("urlDecodeElapsedMs", SystemClock.elapsedRealtime() - tUrlStart);
                                } catch (JSONException ignored) {
                                }
                                reportAudioRoomLagDebug("H", "WatchAudioLiveActivity.handleSVGAGift.urlFail",
                                        "[DEBUG] watch SVGA gift URL decode failed", giftUrlFailData);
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
            runOnUiThread(() -> {
                if (args[0] != null) {
                    Object args1 = args[0];
                    Log.d(TAG, "viewListener : " + args1.toString());

                    try {
                        jsonArray = new JSONArray(args1.toString());
                        finalArray = new JSONArray();
                        String hostId = host.getLiveUserId();
                        for (int i = 0; i < jsonArray.length(); i++) {
                            JSONObject jsonObject = jsonArray.getJSONObject(i);
                            if (jsonObject.getBoolean("isAdd") && !jsonObject.optString("userId").equals(hostId)) {
                                finalArray.put(jsonObject);
                            }
                        }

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
                        updateRealTimeViewCount();
                        Log.d(TAG, "views2 : " + jsonArray);
                    } catch (JSONException e) {
                        Log.d(TAG, "207: ");
                        e.printStackTrace();
                    }

                    try {
                        JSONObject jsonObject = new JSONObject();
                        jsonObject.put("blocked", blockedUsersList);
                        jsonObject.put("liveStreamingId", host.getLiveStreamingId());
                        Log.d(TAG, "onView: data send " + jsonObject);
                        MySocketManager.getInstance().getSocket().emit(Const.EVENT_BLOCK, jsonObject);

                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                }

                if (args[1] != null) {
                    try {
                        JSONObject jsonObject = new JSONObject(args[1].toString());
                        if (jsonObject.has("entrySvga") && jsonObject.has("avatarFrame") && jsonObject.has("image")) {
                            Log.d(TAG, "onView: New Entry Detected: " + jsonObject.toString());
                            enqueueEntryEffect(jsonObject);
                        }
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                }
            });
        }

        private void enqueueEntryEffect(@NonNull JSONObject jsonObject) {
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
                SvgaCacheManager.downloadAndCacheSvga(absoluteEntryLink, WatchAudioLiveActivity.this);
            }
            entryQueue.add(jsonObject);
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

        private void updateRealTimeViewCount() {
            if (isFinishing() || isDestroyed() || binding == null) {
                return;
            }
            JSONArray sourceUsers = buildActiveUserBottomSheetData();
            java.util.LinkedHashMap<String, JSONObject> uniqueUserMap = new java.util.LinkedHashMap<>();
            for (int i = 0; i < sourceUsers.length(); i++) {
                JSONObject user = sourceUsers.optJSONObject(i);
                if (user == null) {
                    continue;
                }
                String userId = user.optString("userId");
                if (!TextUtils.isEmpty(userId)) {
                    uniqueUserMap.put(userId, user);
                }
            }
            String currentUserId = sessionManager != null && sessionManager.getUser() != null
                    ? sessionManager.getUser().getId() : "";
            String hostId = hostExists && host != null ? host.getLiveUserId() : "";

            if (!TextUtils.isEmpty(currentUserId) && !uniqueUserMap.containsKey(currentUserId) && sessionManager != null && sessionManager.getUser() != null) {
                JSONObject selfUser = new JSONObject();
                try {
                    selfUser.put("userId", currentUserId);
                    selfUser.put("name", sessionManager.getUser().getName() != null ? sessionManager.getUser().getName() : "");
                    selfUser.put("image", sessionManager.getUser().getImage() != null ? sessionManager.getUser().getImage() : "");
                    selfUser.put("country", sessionManager.getUser().getCountry() != null ? sessionManager.getUser().getCountry() : "");
                    selfUser.put("gender", sessionManager.getUser().getGender() != null ? sessionManager.getUser().getGender() : "");
                    selfUser.put("avatarFrameImage", sessionManager.getUser().getAvatarFrameImage() != null ? sessionManager.getUser().getAvatarFrameImage() : "");
                    uniqueUserMap.put(currentUserId, selfUser);
                } catch (JSONException e) {
                    Log.e(TAG, "Error building self user for count", e);
                }
            }

            java.util.List<JSONObject> audiences = new java.util.ArrayList<>();
            for (JSONObject user : uniqueUserMap.values()) {
                if (user != null && !hostId.equals(user.optString("userId"))) {
                    audiences.add(user);
                }
            }

            int totalCount = uniqueUserMap.size();
            // #region debug-point B:count-source
            Log.d(TAG, "[DEBUG] updateRealTimeViewCount hostExists=" + hostExists
                    + " seatCount=" + (bookedSeatItemList != null ? bookedSeatItemList.size() : -1)
                    + " adapterAudienceCount=" + (viewModel != null && viewModel.liveViewUserAdapter != null ? viewModel.liveViewUserAdapter.getCurrentList().size() : -1)
                    + " finalArrayCount=" + (finalArray != null ? finalArray.length() : -1)
                    + " realtimeAudienceCount=" + audiences.size()
                    + " totalCount=" + totalCount);
            // #endregion
            binding.tvViewUserCount.setText(String.valueOf(totalCount));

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
                // #region debug-point G:watch-entry-dequeue
                JSONObject entryData = new JSONObject();
                try {
                    entryData.put("queueSizeAfterPoll", entryQueue.size());
                    entryData.put("entrySvga", entrySvga);
                    entryData.put("userName", userName);
                    entryData.put("isUserBackgroundLive", isUserBackgroundLive);
                } catch (JSONException ignored) {
                }
                reportAudioRoomLagDebug("G", "WatchAudioLiveActivity.triggerNextEntryEffect",
                        "[DEBUG] watch entry effect dequeued", entryData);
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
                    Glide.with(WatchAudioLiveActivity.this).load(userImage).circleCrop().into(binding.userImage);
                    Glide.with(WatchAudioLiveActivity.this).load(avatarFrame != null && !avatarFrame.isEmpty() ? BuildConfig.BASE_URL + avatarFrame : "").into(binding.avatarFrameImage);

                    Animation animation = AnimationUtils.loadAnimation(WatchAudioLiveActivity.this, R.anim.slide_in_right);
                    animation.setFillAfter(true);
                    binding.nameLyt.startAnimation(animation);
                } else {
                    binding.layEntry.setVisibility(GONE);
                }

            } catch (JSONException e) {
                e.printStackTrace();
                isEntryEffectRunning = false;
                binding.layEntry.setVisibility(GONE);
                binding.svgaImage.clear();
                triggerNextEntryEffect();  // Proceed even if something fails
            }
        }

        private void displaySVGAEntry(String entryLink, long entryRenderStart) {

            binding.svgImage.clear();
            binding.layEntry.setVisibility(View.VISIBLE);
            SVGAImageView imageView = binding.svgImage;
            // #region debug-point G:watch-entry-render-start
            JSONObject entryStartData = new JSONObject();
            try {
                entryStartData.put("entryLink", entryLink);
                entryStartData.put("cacheHitAtStart", SvgaCacheManager.isCached(BuildConfig.BASE_URL + entryLink, WatchAudioLiveActivity.this));
            } catch (JSONException ignored) {
            }
            reportAudioRoomLagDebug("G", "WatchAudioLiveActivity.displaySVGAEntry.start",
                    "[DEBUG] watch entry render start", entryStartData);
            // #endregion

            String entryUrl = resolveEntrySvgaUrl(entryLink);
            SvgaCacheManager.decodeSvgaFromCache(WatchAudioLiveActivity.this, entryUrl, new SVGAParser.ParseCompletion() {
                @Override
                public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                    if (isFinishing() || isDestroyed()) {
                        return;
                    }
                    Log.d(TAG, "✅ Loaded SVGA from cache or fallback: " + entryLink);
                    // #region debug-point G:watch-entry-cache-success
                    JSONObject entryCacheSuccessData = new JSONObject();
                    try {
                        entryCacheSuccessData.put("entryLink", entryLink);
                        entryCacheSuccessData.put("elapsedMs", SystemClock.elapsedRealtime() - entryRenderStart);
                    } catch (JSONException ignored) {
                    }
                    reportAudioRoomLagDebug("G", "WatchAudioLiveActivity.displaySVGAEntry.cacheSuccess",
                            "[DEBUG] watch entry cache decode success", entryCacheSuccessData);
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
                    SVGAParser parser = new SVGAParser(WatchAudioLiveActivity.this);
                    // #region debug-point G:watch-entry-cache-miss
                    JSONObject entryCacheMissData = new JSONObject();
                    try {
                        entryCacheMissData.put("entryLink", entryLink);
                        entryCacheMissData.put("elapsedMs", SystemClock.elapsedRealtime() - entryRenderStart);
                    } catch (JSONException ignored) {
                    }
                    reportAudioRoomLagDebug("G", "WatchAudioLiveActivity.displaySVGAEntry.cacheMiss",
                            "[DEBUG] watch entry cache miss", entryCacheMissData);
                    // #endregion
                    try {
                        final long entryUrlStart = SystemClock.elapsedRealtime();
                        parser.decodeFromURL(new URL(entryUrl), new SVGAParser.ParseCompletion() {
                            @Override
                            public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                                if (isFinishing() || isDestroyed()) {
                                    return;
                                }
                                // #region debug-point G:watch-entry-url-success
                                JSONObject entryUrlSuccessData = new JSONObject();
                                try {
                                    entryUrlSuccessData.put("entryLink", entryLink);
                                    entryUrlSuccessData.put("urlDecodeElapsedMs", SystemClock.elapsedRealtime() - entryUrlStart);
                                    entryUrlSuccessData.put("totalElapsedMs", SystemClock.elapsedRealtime() - entryRenderStart);
                                } catch (JSONException ignored) {
                                }
                                reportAudioRoomLagDebug("G", "WatchAudioLiveActivity.displaySVGAEntry.urlSuccess",
                                        "[DEBUG] watch entry URL decode success", entryUrlSuccessData);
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
                                // #region debug-point G:watch-entry-url-fail
                                JSONObject entryUrlFailData = new JSONObject();
                                try {
                                    entryUrlFailData.put("entryLink", entryLink);
                                    entryUrlFailData.put("urlDecodeElapsedMs", SystemClock.elapsedRealtime() - entryUrlStart);
                                } catch (JSONException ignored) {
                                }
                                reportAudioRoomLagDebug("G", "WatchAudioLiveActivity.displaySVGAEntry.urlFail",
                                        "[DEBUG] watch entry URL decode failed", entryUrlFailData);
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
            if (args[0] != null) {

                runOnUiThread(() -> {
                    String data = args[0].toString();
                    Log.d(TAG, "onLessParticipants: data ==== " + data);
                    if (data.equals(MY_UID)) {
                        if (rtcEngine() != null) {
                            rtcEngine().setClientRole(Constants.CLIENT_ROLE_AUDIENCE);
                        }
                        selfPosition = -1;
                    }
                });

            }
        }

        @Override
        public void onMuteSeat(Object[] args) {
            Log.d(TAG, "onMuteSeat: " + args[0].toString());
            if (args[0] != null) {
                runOnUiThread(() -> {
                    String data = args[0].toString();
                    try {
                        JSONObject json = new JSONObject(data);
                        int seatPosition = json.getInt("position");

                        if (json.getInt("position") == -1) {
                            int mute = json.getInt("mute");
                            Log.d("mute======", "onMuteSeat: ====" + mute);
                            if (json.getInt("mute") == 1 || json.getInt("mute") == 2) {
                                binding.ivMute.setVisibility(View.VISIBLE);
                            } else {
                                applyCurrentAudioRoute();
                                binding.ivMute.setVisibility(View.GONE);
                            }
                        }

                        if (json.getInt("position") != -1) {
                            if (json.has("agoraId")) {
                                if (bookedSeatItemList.get(json.getInt("position")).getAgoraUid() == json.getInt("agoraId")) {
                                    int mute = json.getInt("mute");
                                    String seatUserId = bookedSeatItemList.get(seatPosition).getUserId();
                                    String localUserId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : null;
                                    if (seatUserId != null && seatUserId.equals(localUserId)) {
                                        if (mute == 2) {
                                            isMuteByHost = true;
                                            viewModel.isMuted = true;
                                            binding.btnMute.setEnabled(false);
                                            binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.mute_blocked));
                                        } else if (mute == 1) {
                                            isMuteByHost = false;
                                            viewModel.isMuted = true;
                                            binding.btnMute.setEnabled(true);
                                            binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.ic_mute));
                                        } else {
                                            isMuteByHost = false;
                                            viewModel.isMuted = false;
                                            binding.btnMute.setEnabled(true);
                                            binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.ic_unmute));
                                        }
                                        if (rtcEngine() != null) {
                                            rtcEngine().muteLocalAudioStream(viewModel.isMuted);
                                        }
                                        Log.d(TAG, "onMuteSeat: isMute isMuteByHost===== " + isMuteByHost);
                                        Log.d(TAG, "onMuteSeat: isMute viewModel.isMuted===== " + viewModel.isMuted);
                                    }
                                }
                            }
                        } else {
                            boolean isHostOnSeat = false;
                            if (host != null && host.getSeat() != null) {
                                for (PkAudioLiveUserRoot.UsersItem.SeatItem seat : host.getSeat()) {
                                    if (seat.isReserved() && seat.getUserId() != null && seat.getUserId().equals(host.getLiveUserId())) {
                                        isHostOnSeat = true;
                                        break;
                                    }
                                }
                            }

                            if (json.getInt("mute") == 1 || json.getInt("mute") == 2) {
                                if (!isHostOnSeat) {
                                    binding.ivMute.setVisibility(VISIBLE);
                                }
                            } else {
                                applyCurrentAudioRoute();
                                binding.ivMute.setVisibility(GONE);
                            }
                        }
                    } catch (JSONException e) {
                        // A malformed mute payload must not crash the app and eject the user.
                        Log.e(TAG, "onMute: failed to parse payload, ignoring", e);
                    }
                });
            }
        }
        @Override
        public void onLockSeat(Object[] args) {

        }

        @Override
        public void onChangeTheme(Object[] args) {
            runOnUiThread(() -> {
                if (args[0] != null) {
                    Log.d(TAG, "call: changetheme" + args[0]);
                    try {
                        JSONObject jsonObject = new JSONObject(args[0].toString());
                        String image = jsonObject.getString("background");
                        host.setBackground(image);
                        Glide.with(WatchAudioLiveActivity.this)
                                .load(BuildConfig.BASE_URL + image)
                                .diskCacheStrategy(DiskCacheStrategy.ALL)
                                .placeholder(R.drawable.default_bg_audioroom)
                                .into(binding.mainImg);
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                }
            });
        }

        @Override
        public void onSeat(Object[] args) {
            if (args[0] != null) {
                Log.d(TAG, "onSeat: listen =================" + args[0].toString());
                Log.d("onAudioVolumeIndication", ": seat listener" + args[0]);

                runOnUiThread(new Runnable() {
                    @Override
                    public void run() {
                        String data = args[0].toString();
                        Gson gson = new Gson();

                        // ⚠️ On a fresh install / first time an audio room is opened, a
                        // "seat" event can arrive before the host object (and the logged-in
                        // user / user id) is fully loaded. Previously the parsing below threw
                        // and the uncaught crash ejected the user from the WHOLE app — not
                        // just the room. Guard against an un-ready state instead.
                        if (host == null || isFinishing() || isDestroyed()) {
                            Log.w(TAG, "onSeat: host/user not ready yet — ignoring early seat event");
                            return;
                        }

                        JSONObject jsonObject = null;
                        try {
                            jsonObject = new JSONObject(data);
                            syncAdminPermissionsFromRoomState(jsonObject);
                            syncMembersFromRoomState(jsonObject);
                            hostExists = jsonObject.optBoolean("isHostExists", hostExists);

                            JSONObject audioConfig = jsonObject.optJSONObject("audioConfig");
                            int isHostMute = (audioConfig != null) ? audioConfig.optInt("isHostMute", 0) : 0;

                            Log.d("mute======", "seat: ========" + isHostMute);

                            // The local listener's audio OUTPUT route (speaker/BT/headphones) is
                            // unrelated to whether the HOST's microphone is muted. Previously this
                            // route was only applied when isHostMute != 1, so whenever the host had
                            // their mic muted the viewer was left on the wrong audio route and could
                            // not hear the other speakers. Always apply the route; isHostMute is used
                            // solely to toggle the mute icon below.
                            applyCurrentAudioRoute();
                            Log.d(TAG, "run: === watch set isHostMute + " + isHostMute);
                            
                            boolean isHostOnSeat = false;
                            JSONArray jsonArray = jsonObject.optJSONArray("seat");
                            if (jsonArray != null) {
                                for (int i = 0; i < jsonArray.length(); i++) {
                                    JSONObject seatJson = jsonArray.optJSONObject(i);
                                    if (seatJson != null && seatJson.optBoolean("reserved", false) &&
                                            seatJson.has("userId") && !seatJson.isNull("userId") &&
                                            seatJson.optString("userId").equals(host.getLiveUserId())) {
                                        isHostOnSeat = true;
                                        break;
                                    }
                                }
                            }

                            if (hostExists && !isHostOnSeat) {
                                // Use standard frame padding for consistency
                                binding.mainHostProfileImage.setUserImage(host.getImage(), host.getAvatarFrameImage());
                                applyMainHostCoupleInset();
                                binding.mainHostProfileImage.setVisibility(VISIBLE);
                                binding.mainHostnameCount.setVisibility(VISIBLE);
                                if (isHostMute == 1) {
                                    binding.ivMute.setVisibility(VISIBLE);
                                } else {
                                    binding.ivMute.setVisibility(GONE);
                                }
                                binding.ivPlaceholder.setVisibility(GONE);
                            } else {
                                binding.ivPlaceholder.setVisibility(VISIBLE);
                                binding.mainHostProfileImage.setVisibility(GONE);
                                binding.mainHostnameCount.setVisibility(GONE);
                                binding.ivMute.setVisibility(GONE);
                            }
                        } catch (JSONException e) {
                            // Do NOT throw — an early or malformed seat payload must never
                            // crash the activity and kick the user out of the entire app.
                            Log.e(TAG, "onSeat: failed to parse room state, ignoring", e);
                            return;
                        }

                        PkAudioLiveUserRoot.UsersItem userData;
                        try {
                            userData = gson.fromJson(data, PkAudioLiveUserRoot.UsersItem.class);
                        } catch (Exception e) {
                            Log.e(TAG, "onSeat: gson parse failed, ignoring", e);
                            return;
                        }
                        if (userData == null || userData.getSeat() == null) {
                            Log.w(TAG, "onSeat: no seat data in payload, ignoring");
                            return;
                        }
                        host.setSeat(userData.getSeat());
                        binding.tvRcoins.setText(RayziUtils.formatCoin(userData.getRCoin()));
                        bookedSeatItemList = userData.getSeat();
                        runOnUiThread(() -> {
                            if (isFinishing() || isDestroyed()) {
                                return;
                            }
                            updateSeatGridLayout(userData.getSeat().size());
                            seatAdapter.updateData(userData.getSeat());
                            if (audioRoomCoupleController != null) {
                                audioRoomCoupleController.onSeatDataChanged(userData.getSeat());
                            }
                            updateRealTimeViewCount();
                            refreshAdminViews();
                        });
                        coHostList.clear();
                        for (int i = 0; i < userData.getSeat().size(); i++) {
                            if (userData.getSeat().get(i).getUserId() != null) {
                                coHostList.add(userData.getSeat().get(i));
                            }
                        }

                        Log.d(TAG, "doWork: ======> Position " + selfPosition);
                        Log.d(TAG, "doWork: ======> Seat Size " + host.getSeat().size());

                        if (selfPosition >= 0 && selfPosition >= host.getSeat().size()) {
                            JsonObject leaveSeatPayload = new JsonObject();
                            leaveSeatPayload.addProperty("position", selfPosition);
                            leaveSeatPayload.addProperty("liveUserMongoId", host.getId());
                            leaveSeatPayload.addProperty("liveStreamingId", host.getLiveStreamingId());
                            leaveSeatPayload.addProperty("userId", sessionManager.getUser().getId());
                            leaveSeatPayload.addProperty("removedUserID", sessionManager.getUser().getId());
                            MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, leaveSeatPayload);
                            Log.d(TAG, "doWork: become audence");
                            if (rtcEngine() != null) {
                                rtcEngine().setClientRole(Constants.CLIENT_ROLE_AUDIENCE);
                                rtcEngine().disableVideo();
                            }
                            isHost = false;
                            selfPosition = -1;
                        }
                    }
                });
            }
        }
        @Override
        public void onBlock(Object[] args) {
            Log.d(TAG, "onBlock: " + args[0].toString());
            runOnUiThread(() -> {
                if (args[0] != null) {
                    Object data = args[0];
                    try {
                        JSONObject jsonObject = new JSONObject(data.toString());
                        // #region debug-point F:watch-onblock
                        reportAudioRoomLagDebug("F", "WatchAudioLiveActivity.onBlock",
                                "[DEBUG] watch onBlock received", jsonObject);
                        // #endregion
                        // ✅ Room-scope guard: "blockedList" is dispatched on the GLOBAL
                        // socket to every active handler. Ignore events that belong to a
                        // different room (e.g. a room kept in background) so the user is
                        // not wrongly ejected from the room they are currently viewing.
                        String eventRoomId = jsonObject.optString("liveStreamingId", "");
                        if (!TextUtils.isEmpty(eventRoomId)
                                && !eventRoomId.equals(getActiveLiveStreamingId())) {
                            Log.d(TAG, "onBlock: ignoring event for different room " + eventRoomId);
                            return;
                        }
                        JSONArray blockedList = jsonObject.getJSONArray("blocked");
                        blockedUsersList = blockedList;
                        Log.d(TAG, "onBlock: blocklist " + blockedList.length());
                        for (int i = 0; i < blockedList.length(); i++) {
                            Log.d(TAG, "block user : " + blockedList.get(i).toString());
                            if (blockedList.get(i).toString().equals(sessionManager.getUser().getId())) {
                                Toast.makeText(WatchAudioLiveActivity.this, getString(R.string.you_are_blocked_by_host), Toast.LENGTH_SHORT).show();
                                new Handler(Looper.myLooper()).postDelayed(() -> confirmEndLive(), 500);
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
            Log.d(TAG, "onBlock:onBanned " + args[0].toString());
            runOnUiThread(() -> {
                if (args[0] != null) {
                    Object data = args[0];
                    try {
                        JSONObject jsonObject = new JSONObject(data.toString());
                        // #region debug-point F:watch-onbanned
                        reportAudioRoomLagDebug("F", "WatchAudioLiveActivity.onBanned",
                                "[DEBUG] watch onBanned received", jsonObject);
                        // #endregion
                        // ✅ Room-scope guard: only react to a ban that targets the room
                        // the user is currently viewing. Without this, a ban issued in a
                        // different (e.g. backgrounded) room ejects the user from the room
                        // they are actively watching.
                        String eventRoomId = jsonObject.optString("liveStreamingId", "");
                        if (!TextUtils.isEmpty(eventRoomId)
                                && !eventRoomId.equals(getActiveLiveStreamingId())) {
                            Log.d(TAG, "onBanned: ignoring event for different room " + eventRoomId);
                            return;
                        }
                        JSONArray blockedList = jsonObject.getJSONArray("blocked");
                        blockedUsersList = blockedList;
                        Log.d(TAG, "onBlock: BBKK blocklist " + blockedList.length());
                        for (int i = 0; i < blockedList.length(); i++) {
                            String blockedId = blockedList.optString(i, "");

                            Log.d(TAG, "onBanned: " + blockedId.toString());
                            String blockedUserId = jsonObject.optString("blockedUserId", "");
                            String currentUserId = sessionManager.getUser().getId();

                            if (blockedUserId.equals(currentUserId)) {
                                if (binding != null && !isFinishing()) {
//                                        Toast.makeText(WatchAudioLiveActivity.this, R.string.you_are_blocked_by_host, Toast.LENGTH_SHORT).show();
                                    new Handler(Looper.myLooper()).postDelayed(() -> confirmEndLive(), 500);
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

        }

        @Override
        public void onBlockUserAlert(Object[] args) {
            Log.d(TAG, "onBlockUserAlert " + (args != null && args.length > 0 && args[0] != null ? args[0].toString() : "no payload"));
            // ⚠️ Do NOT force-exit here.
            // The server emits "blockUserAlert" to the user's PERSONAL global channel
            // (globalRoom:<userId>) with no room/user context (payload is just "Success").
            // Because the global socket stays subscribed regardless of which screen the
            // user is on, ejecting here kicks the user out of whatever room they happen
            // to be viewing — even when the block was for a different (backgrounded) room.
            // The correct, room-scoped + user-targeted eject is performed in onBanned().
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
                        // Guard against stale/mismatched responses: when several
                        // profiles are opened quickly the generic "data" channel
                        // can deliver another user's profile. Only show the one we
                        // actually requested.
                        if (pendingProfileUserId != null
                                && userData.getUserId() != null
                                && !pendingProfileUserId.equals(userData.getUserId())) {
                            Log.d(TAG, "onGetUser: ignoring mismatched profile response for "
                                    + userData.getUserId() + " (expected " + pendingProfileUserId + ")");
                            return;
                        }

                        boolean isTargetHost = isRoomOwner(userData, host.getLiveUserId());
                        boolean isTargetAdmin = adminPermissionManager != null
                                && adminPermissionManager.isAdmin(host.getLiveStreamingId(), userData.getUserId(), userData.getId());
                        boolean isCurrentUserHost = sessionManager.getUser().getId().equals(host.getLiveUserId());
                        
                        boolean isCurrentUserAdmin = adminPermissionManager != null
                                && adminPermissionManager.isAdmin(host.getLiveStreamingId(), sessionManager.getUser().getId());
                        boolean canMute = isCurrentUserHost || (adminPermissionManager != null && adminPermissionManager.hasPermission(host.getLiveStreamingId(), sessionManager.getUser().getId(), com.live.luplive.live.model.AdminPermissionManager.PERM_USER_MUTE));
                        boolean canKick = isCurrentUserHost || (adminPermissionManager != null && adminPermissionManager.hasPermission(host.getLiveStreamingId(), sessionManager.getUser().getId(), com.live.luplive.live.model.AdminPermissionManager.PERM_USER_KICK));
                        boolean canSeatAction = isCurrentUserHost || (adminPermissionManager != null && (
                                adminPermissionManager.hasPermission(host.getLiveStreamingId(), sessionManager.getUser().getId(), com.live.luplive.live.model.AdminPermissionManager.PERM_SEAT_CONTROL) ||
                                adminPermissionManager.hasPermission(host.getLiveStreamingId(), sessionManager.getUser().getId(), com.live.luplive.live.model.AdminPermissionManager.PERM_SEAT_SHARE)
                        ));

                        boolean isTargetMember = isUserInMembersList(host.getMembers(), userData);

                        if (isTargetHost) {
                            userProfileBottomSheet.show(false, userData, host.getLiveStreamingId(), true, isCurrentUserHost, isTargetAdmin, isTargetHost, canMute, canKick, isCurrentUserAdmin, canSeatAction, isTargetMember);
                        } else {
                            userProfileBottomSheet.show(false, userData, "", true, isCurrentUserHost, isTargetAdmin, isTargetHost, canMute, canKick, isCurrentUserAdmin, canSeatAction, isTargetMember);
                        }
                    }
                    customDialogClass.dismiss();
                }
            });

        }

        @Override
        public void onGetUser2(Object[] args) {

        }

        @Override
        public void onInvite(Object[] args) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {

                    if (args[0] != null) {
                        try {
                            JSONObject jsonObject1 = new JSONObject(args[0].toString());

                            Log.d(TAG, "call:inviteListener " + args[0]);
                            String id = jsonObject1.getString("userId");
                            if (id.equalsIgnoreCase(sessionManager.getUser().getId())) {
                                new PopupBuilder(WatchAudioLiveActivity.this).showPkRequestPopup(getString(R.string.audio_request_received_from) + host.getName(), host.getImage(), host.getAvatarFrameImage(), "Accept", "Decline", new PopupBuilder.OnMultiButtonPopupLister() {
                                    @Override
                                    public void onClickContinue() {
                                        JsonObject jsonObject = new JsonObject();
                                        try {
                                            jsonObject.addProperty("position", jsonObject1.getInt("position"));
                                            jsonObject.addProperty("liveUserMongoId", host.getId());
                                            jsonObject.addProperty("userId", sessionManager.getUser().getId());
                                            jsonObject.addProperty("name", sessionManager.getUser().getName());
                                            jsonObject.addProperty("country", sessionManager.getUser().getCountry());
                                            jsonObject.addProperty("agoraUid", MY_UID);
                                            jsonObject.addProperty("liveStreamingId", host.getLiveStreamingId());
                                            jsonObject.addProperty("image", sessionManager.getUser().getImage());
                                            jsonObject.addProperty("avatarFrame", sessionManager.getUser().getAvatarFrameImage());
                                            MySocketManager.getInstance().getSocket().emit(Const.EVENT_ADD_PARTICIPATED, jsonObject);

                                            int mute = jsonObject1.getInt("mute");

                                            int currentState = mute;
                                            if (currentState == 0) {
                                                currentState = viewModel.isMuted ? 1 : 0;
                                            }
                                            PkAudioLiveUserRoot.UsersItem.SeatItem selfPos = getSelfPositionFromSeat();
                                            if (selfPos != null && selfPos.isMute() == 2) {
                                                currentState = 2;
                                            }

                                            becomeHost(selfPos, true);
                                            selfPosition = jsonObject1.getInt("position");
                                            if (currentState == 2) {
                                                isMuteByHost = true;
                                                viewModel.isMuted = true;
                                                binding.btnMute.setEnabled(false);
                                                binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.mute_blocked));
                                            } else if (currentState == 1) {
                                                isMuteByHost = false;
                                                viewModel.isMuted = true;
                                                binding.btnMute.setEnabled(true);
                                                binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.ic_mute));
                                            } else {
                                                isMuteByHost = false;
                                                viewModel.isMuted = false;
                                                binding.btnMute.setEnabled(true);
                                                binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.ic_unmute));
                                            }
                                            if (rtcEngine() != null) {
                                                rtcEngine().muteLocalAudioStream(viewModel.isMuted);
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

            });

        }

        @Override
        public void onLiveEnd(Object[] argr) {
            if (argr[0] != null) {
                // ✅ Room-scope guard: HOST_LIVE_END is dispatched on the GLOBAL socket
                // to every active handler. Only react if the event belongs to the room
                // the user is currently viewing; otherwise a different (e.g. backgrounded)
                // room ending would wrongly eject the user from the room they are watching.
                try {
                    JSONObject jsonObject = new JSONObject(argr[0].toString());
                    String eventRoomId = jsonObject.optString("liveStreamingId", "");
                    if (!TextUtils.isEmpty(eventRoomId)
                            && !eventRoomId.equals(getActiveLiveStreamingId())) {
                        Log.d(TAG, "onLiveEnd: ignoring event for different room " + eventRoomId);
                        return;
                    }
                } catch (JSONException e) {
                    // Payload is not JSON / carries no room id — fall through to preserve
                    // the original behaviour (no regression).
                }
                if (!isFinishing()) {
                    confirmEndLive();
                }
            }
        }

        @Override
        public void onReactionReceived(Object[] args1) {
            Log.d(TAG, "onReactionRecived: ");
            runOnUiThread(() -> {
                if (args1[0] != null) {
                    try {
                        JSONObject jsonObject = new JSONObject(args1[0].toString());
                        if (jsonObject.getInt("position") == -1) {
                            UserRoot.User user = new Gson().fromJson(jsonObject.getString("user"), UserRoot.User.class);
                            LiveStramComment liveStramComment = new LiveStramComment("", user, false, host.getLiveStreamingId(), jsonObject.getString("image"), "reaction", "");

                            viewModel.liveStramCommentAdapter.addSingleComment(liveStramComment);
                            scrollAdapterLogic();

                        } else if (jsonObject.getInt("position") == -2) {
                            setUpReaction(jsonObject.getString("image"), binding.imgHostReaction, 7000);
                        } else {
                            RecyclerView.LayoutManager layoutManager = binding.rvSeat.getLayoutManager();
                            if (layoutManager instanceof LinearLayoutManager) {
                                LinearLayoutManager linearLayoutManager = (LinearLayoutManager) layoutManager;
                                int position = jsonObject.getInt("position"); // Replace 0 with the position of the item you want
                                // Get the View at the specified position from the LayoutManager
                                View itemView = linearLayoutManager.findViewByPosition(position);
                                // Now you can use itemView to access the ViewBinding object if you have one
                                if (itemView != null) {
                                    @NonNull ItemSeatBinding seatBinding = DataBindingUtil.bind(itemView);
                                    PkAudioLiveUserRoot.UsersItem.SeatItem seatItem = seatAdapter.getList().get(position);
                                    setUpReaction(jsonObject.getString("image"), seatItem, seatBinding.imgHostReaction, 7000);
                                }
                            }

                        }

                    } catch (JSONException e) {
                        // A malformed reaction payload must not crash the app and eject the user.
                        Log.e(TAG, "onReactionReceived: failed to parse payload, ignoring", e);
                    }
                }
            });
        }

        @Override
        public void onRoomNameChange(Object[] args) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        JSONObject jsonObject = new JSONObject(args[0].toString());
                        if (jsonObject.has("adminUpdate") && jsonObject.getBoolean("adminUpdate")) {
                            String liveStreamingId = jsonObject.optString("liveStreamingId");
                            String targetUserId = jsonObject.optString("userId");
                            if (host != null && liveStreamingId.equals(host.getLiveStreamingId())) {
                                if (jsonObject.has("permissions")) {
                                    org.json.JSONArray permsArray = jsonObject.getJSONArray("permissions");
                                    java.util.List<String> permissionsList = new java.util.ArrayList<>();
                                    for (int i = 0; i < permsArray.length(); i++) {
                                        permissionsList.add(permsArray.getString(i));
                                    }
                                    adminPermissionManager.updatePermissions(liveStreamingId, targetUserId, permissionsList);
                                } else {
                                    adminPermissionManager.removeAdminRole(liveStreamingId, targetUserId);
                                }
                                
                                if (sessionManager.getUser() != null && targetUserId.equals(sessionManager.getUser().getId())) {
                                    checkAdminUI();
                                }
                                
                                // ✅ FIX: Preserve audio state after admin permission change
                                // Without this, permission updates would disrupt audio transmission
                                if (selfPosition != -1 && isHost) {
                                    new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                                        if (rtcEngine() != null) {
                                            rtcEngine().muteLocalAudioStream(viewModel.isMuted);
                                            Log.d(TAG, "onRoomNameChange: Re-applied audio mute state after admin update: isMuted=" + viewModel.isMuted);
                                        }
                                    }, 200);
                                }
                                
                                if (seatAdapter != null) {
                                    seatAdapter.notifyDataSetChanged();
                                }
                            }
                            return;
                        }
                        binding.tvName.setText(jsonObject.getString("roomName"));
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                }
            });
        }

        @Override
        public void onRoomImageChange(Object[] args) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    host.setRoomImage(args[0].toString());
                    Glide.with(WatchAudioLiveActivity.this).load(args[0].toString()).into(binding.imgProfile);
                }
            });
        }

    };

    private Handler reactionHandler = new Handler();
    private Runnable currentReactionRunnable;
    private boolean isReactionRunning = false;

    public void setUpReaction(String image, PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, ImageView imgHostReaction, int duration) {
        // Update the dataset
        seatItem.setReactionImage(image);
        seatItem.setReactionRunning(true);

        Glide.with(this).load(image).into(imgHostReaction);

        // Clear the reaction after the duration
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            seatItem.setReactionRunning(false);
            seatItem.setReactionImage(null);
            imgHostReaction.setImageDrawable(null);
            seatAdapter.notifyItemChanged(seatAdapter.getList().indexOf(seatItem)); // Update UI for the item
        }, duration);
    }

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
//    public void setUpReaction(String image,PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, ImageView imgHostReaction) {
//        Glide.with(this).load(image).into(imgHostReaction);
//        new Handler().postDelayed(() -> {
//            imgHostReaction.setImageDrawable(null);
//        }, 8000);
//    }


    /**
     * Shows the couple partner inside the main host avatar's CP frame ring (when applicable).
     */
    private void applyMainHostCoupleInset() {
        binding.mainHostProfileImage.setCouplePartner(null);
        if (host == null) {
            return;
        }
        com.live.luplive.utils.CoupleFrameResolver.resolve(
                host.getId(),
                host.getAvatarFrameImage(),
                partnerImage -> {
                    if (!isFinishing() && !isDestroyed()) {
                        binding.mainHostProfileImage.setCouplePartner(partnerImage);
                    }
                });
    }

    private PkAudioLiveUserRoot.UsersItem.SeatItem getSelfPositionFromSeat() {
        List<PkAudioLiveUserRoot.UsersItem.SeatItem> seatList = seatAdapter.getList();
        for (PkAudioLiveUserRoot.UsersItem.SeatItem seatItem : seatList) {
            if (seatItem.isReserved()
                    && seatItem.getUserId() != null
                    && seatItem.getUserId().equals(sessionManager.getUser().getId())) {
                return seatItem;
            }
        }
        return null;
    }

    private void ensureSelfSeatAudioState(boolean allowJoinChannel) {
        if (seatAdapter == null || sessionManager == null || sessionManager.getUser() == null) return;

        PkAudioLiveUserRoot.UsersItem.SeatItem selfSeat = getSelfPositionFromSeat();
        if (selfSeat == null) return;

        MY_UID = selfSeat.getAgoraUid();
        selfPosition = selfSeat.getPosition();

        if (allowJoinChannel && !isRtcJoined) {
            joinChannel();
        }

        becomeHost(selfSeat, false);

        if (selfSeat.isMute() == 2) {
            isMuteByHost = true;
            viewModel.isMuted = true;
            binding.btnMute.setEnabled(false);
            binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.mute_blocked));
        } else if (selfSeat.isMute() == 1) {
            isMuteByHost = false;
            viewModel.isMuted = true;
            binding.btnMute.setEnabled(true);
            binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.ic_mute));
        } else {
            isMuteByHost = false;
            viewModel.isMuted = false;
            binding.btnMute.setEnabled(true);
            binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.ic_unmute));
        }

        if (rtcEngine() != null) {
            rtcEngine().muteLocalAudioStream(viewModel.isMuted);
        }
    }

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
            Log.d(TAG, "onReconnected: " + ((args != null && args.length > 0 && args[0] != null) ? args[0].toString() : "no payload"));
            JSONObject jsonObject = new JSONObject();
            try {
                jsonObject.put("liveStreamingId", host.getLiveStreamingId());
                jsonObject.put("userId", sessionManager.getUser().getId());
                MySocketManager.getInstance().getSocket().emit(Const.LIVE_REJOIN, jsonObject);
                
                // ✅ Rejoin socket room for cross-network sync after reconnection
                joinSocketRoom();
                Log.d(TAG, "🔄 Socket reconnected, rejoined room for admin permission sync");
                runOnUiThread(() -> new Handler(Looper.getMainLooper()).postDelayed(() -> ensureSelfSeatAudioState(true), 400));
                
            } catch (JSONException e) {
                throw new RuntimeException(e);
            }
        }
    };

    private BottomSheetReactions bottomSheetReactions;
    private boolean isUserJoined = false;
    private boolean firstTime = false;
    private boolean isRtcJoined = false;

    private void scrollAdapterLogic() {
        binding.rvComments.scrollToPosition(0);
    }

    private void updateSeatFunction(PkAudioLiveUserRoot.UsersItem.SeatItem seat) {
        if (rtcEngine() == null || seat == null) return;
        // Only the current user's OWN seat mute state may toggle their microphone.
        // Previously enableLocalAudio(false) ran for ANY muted seat, which disabled
        // this device's mic whenever someone else was muted, so others could not
        // hear this user. There was also no path to re-enable the mic on unmute.
        boolean isSelfSeat = seat.getUserId() != null
                && seat.getUserId().equalsIgnoreCase(sessionManager.getUser().getId());
        if (!isSelfSeat) return;

        boolean muted = seat.isMute() == 1;
        rtcEngine().muteLocalAudioStream(muted);
        rtcEngine().enableLocalAudio(!muted);
        if (muted) {
            Toast.makeText(this, getString(R.string.muted), Toast.LENGTH_SHORT).show();
        }
    }

    private void checkAdminUI() {
        if (host == null || sessionManager == null || sessionManager.getUser() == null || adminPermissionManager == null) return;
        
        String currentUserId = sessionManager.getUser().getId();
        String liveStreamingId = host.getLiveStreamingId();
        boolean isCurrentUserHost = currentUserId.equals(host.getLiveUserId());
        boolean isAdmin = adminPermissionManager.isAdmin(liveStreamingId, currentUserId);
        
        Log.d(TAG, "checkAdminUI: isHost=" + isCurrentUserHost + " isAdmin=" + isAdmin);
        
        // Music Icon: Keep hidden on main screen, accessible via more sheet
        binding.btnMusic.setVisibility(GONE);
        
        // Setting Icon: Show for Host OR Admin with ANY room setting permission
        if (isCurrentUserHost) {
            binding.ivSetting.setVisibility(VISIBLE);
            Log.d(TAG, "checkAdminUI: Settings icon VISIBLE (Host)");
        } else if (isAdmin && hasAnyRoomSettingPermission(liveStreamingId, currentUserId)) {
            binding.ivSetting.setVisibility(VISIBLE);
            Log.d(TAG, "checkAdminUI: Settings icon VISIBLE (Admin with permission)");
        } else {
            binding.ivSetting.setVisibility(GONE);
            Log.d(TAG, "checkAdminUI: Settings icon GONE");
        }
    }

    private void refreshAdminViews() {
        checkAdminUI();

        if (seatAdapter != null) {
            seatAdapter.notifyDataSetChanged();
        }
    }

    private void syncAdminPermissionsFromRoomState(JSONObject roomState) {
        if (roomState == null || adminPermissionManager == null || host == null) return;

        JSONArray adminPermissionsArray = roomState.optJSONArray("adminPermissions");
        if (adminPermissionsArray == null) return;

        String roomId = roomState.optString("liveStreamingId", host.getLiveStreamingId());
        adminPermissionManager.applyFromRoomState(roomId, adminPermissionsArray);
    }
    
    /**
     * Check if admin has ANY room setting related permission
     */
    private boolean hasAnyRoomSettingPermission(String roomId, String userId) {
        return adminPermissionManager.hasPermission(roomId, userId, com.live.luplive.live.model.AdminPermissionManager.PERM_ROOM_NAME) ||
               adminPermissionManager.hasPermission(roomId, userId, com.live.luplive.live.model.AdminPermissionManager.PERM_ROOM_PHOTO) ||
               adminPermissionManager.hasPermission(roomId, userId, com.live.luplive.live.model.AdminPermissionManager.PERM_CHANGE_BG) ||
               adminPermissionManager.hasPermission(roomId, userId, com.live.luplive.live.model.AdminPermissionManager.PERM_BLOCK_LIST) ||
               adminPermissionManager.hasPermission(roomId, userId, com.live.luplive.live.model.AdminPermissionManager.PERM_SEAT_MODE) ||
               adminPermissionManager.hasPermission(roomId, userId, com.live.luplive.live.model.AdminPermissionManager.PERM_ROOM_CLOSE) ||
               adminPermissionManager.hasPermission(roomId, userId, com.live.luplive.live.model.AdminPermissionManager.PERM_ROOM_SETTINGS);
    }

    private boolean isCurrentUserHostInRoom() {
        return host != null
                && sessionManager != null
                && sessionManager.getUser() != null
                && sessionManager.getUser().getId().equals(host.getLiveUserId());
    }

    private boolean hasCurrentUserPermission(String permissionKey) {
        return host != null
                && adminPermissionManager != null
                && sessionManager != null
                && sessionManager.getUser() != null
                && adminPermissionManager.hasPermission(host.getLiveStreamingId(), sessionManager.getUser().getId(), permissionKey);
    }

    private boolean canCurrentUserManageAdvancedRoomSettings() {
        return isCurrentUserHostInRoom()
                || hasCurrentUserPermission(com.live.luplive.live.model.AdminPermissionManager.PERM_ROOM_SETTINGS);
    }

    private boolean ensurePermission(String permissionKey, String deniedMessage) {
        if (isCurrentUserHostInRoom() || hasCurrentUserPermission(permissionKey)) {
            return true;
        }

        Toast.makeText(this, deniedMessage, Toast.LENGTH_SHORT).show();
        return false;
    }

    /**
     * Opens the Room Info BottomSheet when the room icon (lytHost/mainHostProfileImage) is clicked.
     * Shows Room Level, Room Rewards, and Member list (Owner, Admin, Member sections).
     */
    private void bindRoomOwnerStrip() {
        binding.layoutRoomOwnerStrip.setVisibility(View.GONE);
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

    private void openRoomInfoBottomSheet() {
        if (host == null) return;
        boolean isOwner = host.getLiveUserId() != null
                && host.getLiveUserId().equals(sessionManager.getUser().getId());
        new BottomSheetRoomInfo(
                this,
                host,
                isOwner,
                adminPermissionManager,
                sessionManager,
                () -> {
                    if (binding.ivSetting.getVisibility() == View.VISIBLE) {
                        binding.ivSetting.performClick();
                    } else {
                        Toast.makeText(this, "You don't have room settings permission.", Toast.LENGTH_SHORT).show();
                    }
                },
                userId -> getUser(userId, -1, null),
                this::collectActiveLiveUserIds
        );
    }

    private Set<String> collectActiveLiveUserIds() {
        Set<String> activeUsers = new HashSet<>();
        if (hostExists && host != null && host.getLiveUserId() != null) {
            activeUsers.add(host.getLiveUserId());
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
        // Add current user (watcher themselves)
        if (sessionManager != null && sessionManager.getUser() != null) {
            String currentUserId = sessionManager.getUser().getId();
            if (currentUserId != null) {
                activeUsers.add(currentUserId);
            }
        }
        return activeUsers;
    }

    private JSONArray buildActiveUserBottomSheetData() {
        java.util.LinkedHashMap<String, JSONObject> orderedUsers = new java.util.LinkedHashMap<>();
        String hostId = (host != null) ? host.getLiveUserId() : null;
        JSONObject hostJson = findUserJsonById(jsonArray, hostId);

        if (hostJson == null && host != null) {
            hostJson = new JSONObject();
            try {
                hostJson.put("userId", host.getLiveUserId() != null ? host.getLiveUserId() : "");
                hostJson.put("name", host.getName() != null ? host.getName() : "");
                hostJson.put("image", host.getImage() != null ? host.getImage() : "");
                hostJson.put("gender", "Male");
                hostJson.put("country", host.getCountry() != null ? host.getCountry() : "");
                hostJson.put("uniqueId", host.getUniqueId() != null ? host.getUniqueId() : "");
                hostJson.put("avatarFrameImage", host.getAvatarFrameImage() != null ? host.getAvatarFrameImage() : "");
                hostJson.put("isAdd", true);
                hostJson.put("isHost", true);
                hostJson.put("isVIP", host.isIsVIP());
                hostJson.put("level", String.valueOf(host.getRoomLevel()));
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

        // Add the watcher themselves if they are not already in the list
        if (sessionManager != null && sessionManager.getUser() != null) {
            String currentUserId = sessionManager.getUser().getId();
            if (currentUserId != null && !currentUserId.equals(hostId) && !orderedUsers.containsKey(currentUserId)) {
                JSONObject watcherJson = new JSONObject();
                try {
                    watcherJson.put("userId", currentUserId);
                    watcherJson.put("name", sessionManager.getUser().getName() != null ? sessionManager.getUser().getName() : "");
                    watcherJson.put("image", sessionManager.getUser().getImage() != null ? sessionManager.getUser().getImage() : "");
                    watcherJson.put("gender", sessionManager.getUser().getGender() != null ? sessionManager.getUser().getGender() : "Male");
                    watcherJson.put("country", sessionManager.getUser().getCountry() != null ? sessionManager.getUser().getCountry() : "");
                    watcherJson.put("uniqueId", sessionManager.getUser().getUniqueId() != null ? sessionManager.getUser().getUniqueId() : "");
                    watcherJson.put("avatarFrameImage", sessionManager.getUser().getAvatarFrameImage() != null ? sessionManager.getUser().getAvatarFrameImage() : "");
                    watcherJson.put("isAdd", true);
                } catch (JSONException e) {
                    e.printStackTrace();
                }
                putUserForBottomSheet(orderedUsers, watcherJson, false);
            }
        }

        JSONArray allUsers = new JSONArray();
        String roomId = host != null ? host.getLiveStreamingId() : null;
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

    private void openBackgroundSettings() {
        new com.live.luplive.bottomsheets.BottomSheetOptions(WatchAudioLiveActivity.this, image -> {
            Glide.with(WatchAudioLiveActivity.this).load(BuildConfig.BASE_URL + image).into(binding.mainImg);
            JSONObject jsonObject = new JSONObject();
            try {
                jsonObject.put("liveUserMongoId", host.getId());
                jsonObject.put("background", image);
                jsonObject.put("liveStreamingId", host.getLiveStreamingId());
                jsonObject.put("isDefault", true);
                host.setBackground(image);
            } catch (JSONException e) {
                e.printStackTrace();
            }
            MySocketManager.getInstance().getSocket().emit(Const.EVENT_CHANGE_THEME, jsonObject);
        });
    }

    private void syncMembersFromRoomState(JSONObject roomState) {
        if (roomState == null || host == null) return;

        JSONArray membersArray = roomState.optJSONArray("members");
        if (membersArray == null) return;

        List<String> memberIds = new ArrayList<>();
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
        host.setMembers(memberIds);
        updateJoinButtonVisibility();
    }

    private boolean isUserInMembersList(List<String> members, GuestProfileRoot.User user) {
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
        if (host == null || host.getSeat() == null || user == null) return -1;
        String userId = user.getUserId();
        String id = user.getId();
        for (int i = 0; i < host.getSeat().size(); i++) {
            PkAudioLiveUserRoot.UsersItem.SeatItem seat = host.getSeat().get(i);
            if (seat == null || !seat.isReserved() || seat.getUserId() == null) {
                continue;
            }
            if (seat.getUserId().equals(userId) || seat.getUserId().equals(id)) {
                return i;
            }
        }
        return -1;
    }

    private void emitAdminPermissionUpdate(String userId, java.util.List<String> permissions) {
        if (host == null || userId == null || userId.isEmpty()) {
            return;
        }
        try {
            JSONObject data = new JSONObject();
            data.put("liveStreamingId", host.getLiveStreamingId());
            data.put("userId", userId);
            data.put("isAdmin", permissions != null && !permissions.isEmpty());
            JSONArray permsArray = new JSONArray();
            if (permissions != null) {
                for (String perm : permissions) {
                    permsArray.put(perm);
                }
            }
            data.put("permissions", permsArray);
            MySocketManager.getInstance().getSocket().emit(Const.EVENT_ADMIN_PERMISSION_UPDATE, data);
        } catch (JSONException e) {
            Log.e(TAG, "ERROR emitting admin permission update", e);
        }
    }

    private boolean isUserInMembersList(List<String> members, String userId) {
        if (members == null || userId == null) return false;
        for (String memberId : members) {
            if (memberId != null && memberId.equalsIgnoreCase(userId)) {
                return true;
            }
        }
        return false;
    }

    private void launchRoomPhotoPicker() {
        roomImagePickerLauncher.launch("image/*");
    }

    private void handleRoomImageSelection(Uri uri) {
        if (host == null) return;

        try {
            File file = new File(RayziUtils.getPathFromUri(this, uri));
            if (!file.exists()) {
                Toast.makeText(this, getString(R.string.update_failed), Toast.LENGTH_SHORT).show();
                return;
            }

            RequestBody requestFile = RequestBody.create(MediaType.parse(getContentResolver().getType(uri)), file);
            MultipartBody.Part body = MultipartBody.Part.createFormData("roomImage", file.getName(), requestFile);

            RequestBody liveUserIdBody = RequestBody.create(MediaType.parse("text/plain"), host.getLiveUserId());
            java.util.HashMap<String, RequestBody> map = new java.util.HashMap<>();
            map.put("liveUserId", liveUserIdBody);

            RetrofitBuilder.create().updateRoomImage(map, body).enqueue(new Callback<RestResponse>() {
                @Override
                public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                    if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                        Toast.makeText(WatchAudioLiveActivity.this, getString(R.string.room_image_updated), Toast.LENGTH_SHORT).show();
                    } else {
                        Toast.makeText(WatchAudioLiveActivity.this, getString(R.string.update_failed), Toast.LENGTH_SHORT).show();
                    }
                }

                @Override
                public void onFailure(Call<RestResponse> call, Throwable t) {
                    Log.e(TAG, "handleRoomImageSelection: upload failed", t);
                    Toast.makeText(WatchAudioLiveActivity.this, getString(R.string.upload_failed), Toast.LENGTH_SHORT).show();
                }
            });
        } catch (Exception e) {
            Log.e(TAG, "handleRoomImageSelection: failed", e);
            Toast.makeText(this, getString(R.string.update_failed), Toast.LENGTH_SHORT).show();
        }
    }

    private void deleteRoomAsAdmin() {
        if (host == null) return;

        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("liveUserId", host.getLiveUserId());

        RetrofitBuilder.create().deleteAudioRoom(jsonObject).enqueue(new Callback<RestResponse>() {
            @Override
            public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    sessionManager.setIsAudioRoomExit(true);
                    sessionManager.saveLiveUserForBackground(null);
                    sessionManager.saveBooleanValue("isHostKeep", false);
                    sessionManager.setIsAudioRoomBackground(false);

                    if (rtcEngine() != null) {
                        rtcEngine().leaveChannel();
                    }

                    BaseActivity.STATUS_LIVE = false;
                    Toast.makeText(WatchAudioLiveActivity.this, getString(R.string.your_room_deleted_successfully), Toast.LENGTH_SHORT).show();
                    finish();
                } else {
                    Toast.makeText(WatchAudioLiveActivity.this, getString(R.string.failed_to_delete_room), Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<RestResponse> call, Throwable t) {
                Log.e(TAG, "deleteRoomAsAdmin: failed", t);
                Toast.makeText(WatchAudioLiveActivity.this, getString(R.string.something_went_wrong_text), Toast.LENGTH_SHORT).show();
            }
        });
    }
    /**
     * Join socket room for real-time updates
     * CRITICAL: This ensures cross-network socket events are received
     */
    private void joinSocketRoom() {
        if (host == null) return;
        
        try {
            JSONObject joinData = new JSONObject();
            joinData.put("liveStreamingId", host.getLiveStreamingId());
            joinData.put("userId", sessionManager.getUser().getId());
            
            MySocketManager.getInstance().getSocket().emit("liveRoomConnect", joinData);
            Log.d(TAG, "✅ Joined socket room: " + host.getLiveStreamingId());
            requestRoomInfo();
            new Handler(Looper.getMainLooper()).postDelayed(this::fetchActiveLuckyBagIfAny, 500);
            new Handler(Looper.getMainLooper()).postDelayed(() -> fetchActiveLuckyBagIfAny(true), 1500);
            
        } catch (JSONException e) {
            Log.e(TAG, "❌ Error joining socket room", e);
        }
    }

    private void applyActiveLuckyBag(JSONObject json) {
        if (isFinishing() || isDestroyed() || host == null || json == null) {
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
        // While the countdown is still running the server reports
        // graceRemainingSeconds = 0, so fall back to the full claim window the
        // server will honor once the countdown ends (instead of a hardcoded 6s,
        // which made the popup expire long before the backend stopped accepting
        // claims).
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
        if (TextUtils.isEmpty(activeLuckyBagId) || host == null) {
            return;
        }
        if (activeLuckyBagOpenDialog != null && activeLuckyBagOpenDialog.isShowing()) {
            return;
        }
        activeLuckyBagOpenDialog = new com.live.luplive.live.bottomsheet.DialogLuckyBagOpen(
                WatchAudioLiveActivity.this,
                activeLuckyBagId,
                activeLuckyBagCreatorId,
                activeLuckyBagCreatorName,
                activeLuckyBagCreatorAvatar,
                activeLuckyBagDuration,
                activeLuckyBagGraceSeconds,
                host.getLiveStreamingId(),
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
            binding.lytLuckyBagFloating.setVisibility(GONE);
        }
    }

    private void clearLuckyBagState() {
        // #region debug-point E:watch-clear-state
        JSONObject debugData = new JSONObject();
        try {
            debugData.put("activity", WatchAudioLiveActivity.this.getClass().getSimpleName());
            debugData.put("activeLuckyBagId", activeLuckyBagId);
            debugData.put("lastShownId", lastLuckyBagResultShownId);
            debugData.put("isFinishing", isFinishing());
            debugData.put("isDestroyed", isDestroyed());
        } catch (Exception ignored) {
        }
        reportLuckyBagDebug("E", "WatchAudioLiveActivity.clearLuckyBagState",
                "[DEBUG] Watch clearing lucky bag state", debugData);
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
                // #region debug-point D:watch-result-match
                JSONObject matchData = new JSONObject();
                matchData.put("activity", WatchAudioLiveActivity.this.getClass().getSimpleName());
                matchData.put("luckyBagId", luckyBagId);
                matchData.put("winnerUserId", wUserId);
                matchData.put("winnerUid", wUid);
                matchData.put("wonCoins", wonCoins);
                matchData.put("lastShownId", lastLuckyBagResultShownId);
                reportLuckyBagDebug("D", "WatchAudioLiveActivity.handleLuckyBagResultPayload.match",
                        "[DEBUG] Watch matched lucky bag winner", matchData);
                // #endregion
                if (TextUtils.isEmpty(luckyBagId) || luckyBagId.equals(lastLuckyBagResultShownId)) {
                    // #region debug-point D:watch-result-skip
                    JSONObject skipData = new JSONObject();
                    skipData.put("activity", WatchAudioLiveActivity.this.getClass().getSimpleName());
                    skipData.put("luckyBagId", luckyBagId);
                    skipData.put("lastShownId", lastLuckyBagResultShownId);
                    reportLuckyBagDebug("D", "WatchAudioLiveActivity.handleLuckyBagResultPayload.skip",
                            "[DEBUG] Watch skipped lucky bag result dialog", skipData);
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
                    // #region debug-point D:watch-result-show
                    JSONObject showData = new JSONObject();
                    try {
                        showData.put("activity", WatchAudioLiveActivity.this.getClass().getSimpleName());
                        showData.put("luckyBagId", luckyBagId);
                        showData.put("wonCoins", wonCoins);
                        showData.put("lastShownId", lastLuckyBagResultShownId);
                    } catch (Exception ignored) {
                    }
                    reportLuckyBagDebug("D", "WatchAudioLiveActivity.handleLuckyBagResultPayload.show",
                            "[DEBUG] Watch showing lucky bag result dialog", showData);
                    // #endregion
                    new com.live.luplive.live.bottomsheet.DialogLuckyBagResult(
                            WatchAudioLiveActivity.this,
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
        if (host == null || sessionManager == null || sessionManager.getUser() == null) {
            return;
        }
        if (!forceRefresh && !TextUtils.isEmpty(activeLuckyBagId)) {
            return;
        }
        RetrofitBuilder.create()
                .getActiveLuckyBag(host.getLiveStreamingId(), sessionManager.getUser().getId())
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
    
    /**
     * Setup socket listener for admin permission updates
     */
    private void setupAdminPermissionListener() {
        android.util.Log.d(TAG, "SETUP setupAdminPermissionListener called - setting up socket listener");
        android.util.Log.d(TAG, "SETUP Event name: " + Const.EVENT_ADMIN_PERMISSION_UPDATE);

        // Prevent duplicate listeners after activity recreation/re-entry.
        MySocketManager.getInstance().getSocket().off(Const.EVENT_ADMIN_PERMISSION_UPDATE);

        MySocketManager.getInstance().getSocket().on(Const.EVENT_ADMIN_PERMISSION_UPDATE, args -> {
            android.util.Log.d(TAG, "RECEIVED adminPermissionUpdate event! Args length: " + args.length);
            
            runOnUiThread(() -> {
                try {
                    JSONObject data = com.live.luplive.live.model.AdminPermissionManager.parseSocketJson(
                            args != null && args.length > 0 ? args[0] : null);
                    if (data == null || adminPermissionManager == null) {
                        return;
                    }
                    String roomId = data.getString("liveStreamingId");
                    String userId = data.getString("userId");
                    boolean isAdmin = data.getBoolean("isAdmin");
                    
                    android.util.Log.d(TAG, "RECEIVED Parsed data - roomId=" + roomId + " userId=" + userId + " isAdmin=" + isAdmin);
                    
                    // Always process the data, regardless of who it is for
                    if (isAdmin) {
                        JSONArray permsArray = data.optJSONArray("permissions");
                        Set<String> permissions = new HashSet<>();
                        if (permsArray != null) {
                            for (int i = 0; i < permsArray.length(); i++) {
                                permissions.add(permsArray.getString(i));
                            }
                        }
                        adminPermissionManager.setAdmin(roomId, userId, permissions);
                        android.util.Log.d(TAG, "RECEIVED Admin permissions updated for " + userId + ": " + permissions.toString());
                        
                        if (sessionManager.getUser() != null
                                && com.live.luplive.live.model.AdminPermissionManager.idsMatch(userId, sessionManager.getUser().getId())) {
                            Toast.makeText(this, "Your admin permissions have been updated", Toast.LENGTH_SHORT).show();
                            ensureSelfSeatAudioState(true);
                        }
                    } else {
                        adminPermissionManager.removeAdmin(roomId, userId);
                        android.util.Log.d(TAG, "RECEIVED Admin role removed for " + userId);
                        
                        if (sessionManager.getUser() != null
                                && com.live.luplive.live.model.AdminPermissionManager.idsMatch(userId, sessionManager.getUser().getId())) {
                            Toast.makeText(this, "You are no longer an admin", Toast.LENGTH_SHORT).show();
                            ensureSelfSeatAudioState(true);
                        }
                    }
                    
                    refreshAdminViews();
                    
                } catch (JSONException e) {
                    android.util.Log.e(TAG, "ERROR parsing admin permission update", e);
                    e.printStackTrace();
                }
            });
        });

        MySocketManager.getInstance().getSocket().off("newRoomMember");
        MySocketManager.getInstance().getSocket().on("newRoomMember", args -> handleRoomMemberJoined(args));
        MySocketManager.getInstance().getSocket().off("memberJoined");
        MySocketManager.getInstance().getSocket().on("memberJoined", args -> handleRoomMemberJoined(args));
        MySocketManager.getInstance().getSocket().off("roomMemberLeft");
        MySocketManager.getInstance().getSocket().on("roomMemberLeft", args -> handleRoomMemberLeft(args));
        MySocketManager.getInstance().getSocket().off("memberLeft");
        MySocketManager.getInstance().getSocket().on("memberLeft", args -> handleRoomMemberLeft(args));

        MySocketManager.getInstance().getSocket().off("adminPermissionError");
        MySocketManager.getInstance().getSocket().on("adminPermissionError", args -> {
            runOnUiThread(() -> {
                try {
                    if (args == null || args.length == 0 || args[0] == null) {
                        Toast.makeText(this, "Failed to save admin settings.", Toast.LENGTH_LONG).show();
                        return;
                    }
                    JSONObject data = args[0] instanceof JSONObject
                            ? (JSONObject) args[0]
                            : new JSONObject(String.valueOf(args[0]));
                    String message = data.optString("message", "Failed to save admin settings.");
                    Toast.makeText(this, message, Toast.LENGTH_LONG).show();
                } catch (Exception e) {
                    Log.e(TAG, "Error in adminPermissionError listener", e);
                    Toast.makeText(this, "Failed to save admin settings.", Toast.LENGTH_LONG).show();
                }
            });
        });
        
        android.util.Log.d(TAG, "SETUP setupAdminPermissionListener finished - listener registered");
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
        // #region debug-point B:watch-create
        JSONObject watchCreateData = new JSONObject();
        try {
            watchCreateData.put("activity", "WatchAudioLiveActivity");
            watchCreateData.put("savedInstanceStateNull", savedInstanceState == null);
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("B", "WatchAudioLiveActivity.onCreate",
                "[DEBUG] Watch room onCreate entered", watchCreateData);
        // #endregion
        setVolumeControlStream(AudioManager.STREAM_VOICE_CALL);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_watch_audio_live);
        KeyboardUtil.liftBottomBarForIme(binding.lytCommentInputPanel, 0f);
        registerCommentImagePicker();
        initCommentInputPanel();

        // Hide music button for visitors - only host should see it
        binding.btnMusic.setVisibility(GONE);

        MySocketManager.getInstance().addAudioRoomHandler(audioRoomHandler);
        MySocketManager.getInstance().addSocketConnectHandler(socketConnectHandler);
        

        giftReceiveAdapter = new GiftReceiveAdapter(WatchAudioLiveActivity.this);

        giftViewModel = new ViewModelProvider(this, new ViewModelFactory(new EmojiSheetViewModel()).createFor()).get(EmojiSheetViewModel.class);
        ReactionsViewModel reactionsViewModel = new ViewModelProvider(this, new ViewModelFactory(new ReactionsViewModel()).createFor()).get(ReactionsViewModel.class);
        viewModel = new ViewModelProvider(this, new ViewModelFactory(new WatchLiveViewModel()).createFor()).get(WatchLiveViewModel.class);

        sessionManager = new SessionManager(this);
        LuckyBagUiHelper.refreshBroadcastBanners(sessionManager);
        BroadcastBannerSwipeHelper.attach(binding.lytLuckyGift,
                () -> audioRoomHandler.dismissBroadcastBannerImmediate());
        adminPermissionManager = new com.live.luplive.live.model.AdminPermissionManager(this);
        adminPermissionManager.setOnAdminChangeListener(new com.live.luplive.live.model.AdminPermissionManager.OnAdminChangeListener() {
            @Override
            public void onAdminAdded(String userId, Set<String> permissions) {
                runOnUiThread(WatchAudioLiveActivity.this::refreshAdminViews);
            }

            @Override
            public void onAdminRemoved(String userId) {
                runOnUiThread(WatchAudioLiveActivity.this::refreshAdminViews);
            }

            @Override
            public void onAdminPermissionsUpdated(String userId, Set<String> permissions) {
                runOnUiThread(WatchAudioLiveActivity.this::refreshAdminViews);
            }
        });

        binding.setViewModel(viewModel);
        viewModel.initLister();

        bottomSheetReactions = new BottomSheetReactions(this);

        Intent intent = getIntent();
        String userStr = intent.getStringExtra(Const.DATA);
        boolean isNotification = intent.getBooleanExtra(Const.isNotification, false);

        if (isNotification) {
            ((MainApplication) getApplication()).initAgora(WatchAudioLiveActivity.this);
        }

        if (userStr != null && !userStr.isEmpty()) {
            host = new Gson().fromJson(userStr, PkAudioLiveUserRoot.UsersItem.class);
            token = host.getToken();

            binding.tvRcoins.setText(RayziUtils.formatCoin(host.getRCoin()));
            binding.tvName.setText(host.getRoomName());
            RayziUtils.marqueeText(binding.tvName);
            binding.tvUniqueId.setText(getString(R.string.id) + host.getUniqueId());
            Glide.with(this).load(host.getRoomImage()).apply(MainApplication.requestOptions).circleCrop().into(binding.imgProfile);

            gridLayoutManager = new GridLayoutManager(this, 4);
            binding.rvSeat.setLayoutManager(gridLayoutManager);
            seatAdapter = new SeatAdapter(WatchAudioLiveActivity.this, sessionManager);
            audioRoomCoupleController = new AudioRoomCoupleController(this, sessionManager, binding.rvSeat, binding.coupleOverlay);
            audioRoomCoupleController.setCoupleInsetListener(seatAdapter::setCouplePartnerImages);
            
            // ✅ Set admin permission manager for badge display
            if (adminPermissionManager != null && host != null) {
                seatAdapter.setAdminPermissionManager(adminPermissionManager, host.getLiveStreamingId(), host.getLiveUserId());
            }
            
            binding.rvSeat.setAdapter(seatAdapter);
            binding.mainHostnameCount.setText(host.getName());
            bindRoomOwnerStrip();
            
            // Assume host exists initially if they created the room
            hostExists = true;

            // Check if host is already on a bottom seat initially
            boolean isHostOnSeatInitially = false;
            if (host.getSeat() != null) {
                for (PkAudioLiveUserRoot.UsersItem.SeatItem seat : host.getSeat()) {
                    if (seat.isReserved() && seat.getUserId() != null && seat.getUserId().equals(host.getLiveUserId())) {
                        isHostOnSeatInitially = true;
                        break;
                    }
                }
            }

            if (isHostOnSeatInitially) {
                binding.ivPlaceholder.setVisibility(VISIBLE);
                binding.mainHostProfileImage.setVisibility(GONE);
                binding.mainHostnameCount.setVisibility(GONE);
                binding.ivMute.setVisibility(GONE);
            } else {
                binding.mainHostProfileImage.setUserImage(host.getImage(), host.getAvatarFrameImage(), 20);
                applyMainHostCoupleInset();
                binding.mainHostProfileImage.setVisibility(VISIBLE);
                binding.mainHostnameCount.setVisibility(VISIBLE);
                binding.ivPlaceholder.setVisibility(GONE);
            }

            // ✅ FIX: Display at least 1 (the host) even if backend returns 0
            int initialCount = Math.max(1, host.getView());
            binding.tvViewUserCount.setText(String.valueOf(initialCount));

            if (host.getBackground() != null && !host.getBackground().isEmpty()) {
                Glide.with(WatchAudioLiveActivity.this).load(host.getBackground()).thumbnail(Glide.with(WatchAudioLiveActivity.this).load(BuildConfig.BASE_URL + host.getBackground())).placeholder(R.drawable.default_bg_audioroom).into(binding.mainImg);
            } else {
                Glide.with(WatchAudioLiveActivity.this).load(R.drawable.default_bg_audioroom).into(binding.mainImg);
            }

            if (isMyServiceRunning()) {
                stopService(new Intent(WatchAudioLiveActivity.this, FloatingButtonService.class));
            }
            java.util.List<PkAudioLiveUserRoot.UsersItem.SeatItem> initialSeats =
                    host.getSeat() != null ? host.getSeat() : new java.util.ArrayList<>();
            updateSeatGridLayout(initialSeats.size());
            seatAdapter.addData(initialSeats);
            audioRoomCoupleController.onSeatDataChanged(initialSeats);
            audioRoomCoupleController.start();

            seatAdapter.registerAdapterDataObserver(new RecyclerView.AdapterDataObserver() {
                @Override
                public void onItemRangeInserted(int positionStart, int itemCount) {
                    super.onItemRangeInserted(positionStart, itemCount);
                    binding.rvSeat.post(() -> {
                        if (seatAdapter.getItemCount() > 0) {
                            binding.rvSeat.scrollToPosition(seatAdapter.getItemCount() - 1);
                        }
                    });
                }
            });

            PkAudioLiveUserRoot.UsersItem.SeatItem selfPos = getSelfPositionFromSeat();

            if (selfPos != null) {
                MY_UID = selfPos.getAgoraUid();
            } else {
                MY_UID = new Random().nextInt(500) + 2;
            }


            initView();
            // #region debug-point B:watch-init-view-done
            JSONObject watchInitViewData = new JSONObject();
            try {
                watchInitViewData.put("elapsedSinceRoomOpenStart", System.currentTimeMillis() - roomOpenStartMs);
                watchInitViewData.put("hasHost", host != null);
                watchInitViewData.put("seatCount", host != null && host.getSeat() != null ? host.getSeat().size() : -1);
            } catch (JSONException ignored) {
            }
            reportAudioRoomLagDebug("B", "WatchAudioLiveActivity.onCreate.afterInitView",
                    "[DEBUG] Watch room initView completed", watchInitViewData);
            // #endregion
            initLister();

            // Register listener BEFORE joining so initial sync is not missed.
            setupAdminPermissionListener();

            // ✅ Join socket room for cross-network sync
            joinSocketRoom();
            
            // Check Admin UI state
            refreshAdminViews();
            
            binding.ivSetting.setOnClickListener(v -> {
                if (host != null && sessionManager.getUser() != null && adminPermissionManager != null) {
                    boolean canEditRoomPhoto = isCurrentUserHostInRoom()
                            || hasCurrentUserPermission(com.live.luplive.live.model.AdminPermissionManager.PERM_ROOM_PHOTO);
                    boolean canEditRoomName = isCurrentUserHostInRoom()
                            || hasCurrentUserPermission(com.live.luplive.live.model.AdminPermissionManager.PERM_ROOM_NAME);
                    boolean canChangeSeatMode = isCurrentUserHostInRoom()
                            || hasCurrentUserPermission(com.live.luplive.live.model.AdminPermissionManager.PERM_SEAT_MODE);
                    boolean canOpenBlockList = isCurrentUserHostInRoom()
                            || hasCurrentUserPermission(com.live.luplive.live.model.AdminPermissionManager.PERM_BLOCK_LIST);
                    boolean canChangeBackground = isCurrentUserHostInRoom()
                            || hasCurrentUserPermission(com.live.luplive.live.model.AdminPermissionManager.PERM_CHANGE_BG);
                    boolean canCloseRoom = isCurrentUserHostInRoom()
                            || hasCurrentUserPermission(com.live.luplive.live.model.AdminPermissionManager.PERM_ROOM_CLOSE);
                    boolean canManageAdvancedSettings = canCurrentUserManageAdvancedRoomSettings();

                    new com.live.luplive.live.bottomsheet.BottomSheetAudioRoomSetting(
                            WatchAudioLiveActivity.this,
                            host,
                            canEditRoomPhoto,
                            canEditRoomName,
                            canManageAdvancedSettings,
                            canChangeSeatMode,
                            canOpenBlockList,
                            canCloseRoom,
                            canChangeBackground,
                            canManageAdvancedSettings,
                            new com.live.luplive.live.bottomsheet.BottomSheetAudioRoomSetting.RoomSettingListener() {
                        @Override
                        public void onRoomNameChanged(com.live.luplive.databinding.BottomSheetAudioroomSettingsBinding audioRoomSettingsBinding) {
                            if (!ensurePermission(com.live.luplive.live.model.AdminPermissionManager.PERM_ROOM_NAME, "You don't have Room Name permission")) {
                                return;
                            }
                            new com.live.luplive.live.bottomsheet.BottomSheetAudioRoomName(WatchAudioLiveActivity.this, host, audioRoomSettingsBinding.tvName::setText);
                        }

                        @Override
                        public void onRoomImageChanged(com.live.luplive.databinding.BottomSheetAudioroomSettingsBinding audioRoomSettingsBinding) {
                            if (!ensurePermission(com.live.luplive.live.model.AdminPermissionManager.PERM_ROOM_PHOTO, "You don't have Room Photo permission")) {
                                return;
                            }
                            launchRoomPhotoPicker();
                        }

                        @Override
                        public void onSeatSizeChanged(com.live.luplive.databinding.BottomSheetAudioroomSettingsBinding audioRoomSettingsBinding) {
                            if (!ensurePermission(com.live.luplive.live.model.AdminPermissionManager.PERM_SEAT_MODE, "You don't have Seat Mode permission")) {
                                return;
                            }
                            new com.live.luplive.live.bottomsheet.BottomSheetAudioRoomWheatMode(WatchAudioLiveActivity.this, host.getSeat().size(), new com.live.luplive.live.bottomsheet.BottomSheetAudioRoomWheatMode.OnSeatClickListener() {
                                @SuppressLint("SetTextI18n")
                                @Override
                                public void onSeatClick(int seatCount) {
                                    JSONObject jsonObject = new JSONObject();
                                    try {
                                        jsonObject.put("liveStreamingId", host.getLiveStreamingId());
                                        jsonObject.put("seatCount", seatCount);
                                    } catch (JSONException e) {
                                        throw new RuntimeException(e);
                                    }
                                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_UPDATE_SEAT_COUNT, jsonObject);
                                    Toast.makeText(WatchAudioLiveActivity.this, getString(R.string.seat_update), Toast.LENGTH_SHORT).show();
                                    audioRoomSettingsBinding.tvSeatCount.setText(com.live.luplive.live.bottomsheet.BottomSheetAudioRoomWheatMode.getDisplaySeatCount(seatCount) + getString(R.string.people));
                                }
                            });
                        }

                        @Override
                        public void onRoomWelcomeMessageChanged(com.live.luplive.databinding.BottomSheetAudioroomSettingsBinding audioRoomSettings) {
                            if (!ensurePermission(com.live.luplive.live.model.AdminPermissionManager.PERM_ROOM_SETTINGS, "You don't have Room Settings permission")) {
                                return;
                            }
                            new com.live.luplive.live.bottomsheet.BottomSheetAudioRoomWelcomeMsg(WatchAudioLiveActivity.this, host, text -> {
                                audioRoomSettings.tvWelcomeMsg.setText(text);
                                host.setRoomWelcome(text);
                            });
                        }

                        @Override
                        public void onRoomPasscodeChanged(com.live.luplive.databinding.BottomSheetAudioroomSettingsBinding audioRoomSettings) {
                            if (!ensurePermission(com.live.luplive.live.model.AdminPermissionManager.PERM_ROOM_SETTINGS, "You don't have Room Settings permission")) {
                                return;
                            }
                            new com.live.luplive.live.bottomsheet.BottomSheetAudioRoomChangePasscode(WatchAudioLiveActivity.this, host, RoomPasscode -> {
                                int code = Integer.parseInt(RoomPasscode);
                                host.setPrivateCode(code);
                                com.live.luplive.live.bottomsheet.BottomSheetAudioRoomSetting.updateLockUi(
                                        WatchAudioLiveActivity.this, audioRoomSettings, true, code);
                            }, () -> {
                                if (host.getPrivateCode() == 0) {
                                    com.live.luplive.live.bottomsheet.BottomSheetAudioRoomSetting.updateLockUi(
                                            WatchAudioLiveActivity.this, audioRoomSettings, false, 0);
                                }
                            });
                        }

                        @Override
                        public void onRoomLockChanged(int privateCode) {
                            host.setPrivateCode(privateCode);
                        }

                        @Override
                        public void onRoomBackgroundChanged() {
                            if (!ensurePermission(com.live.luplive.live.model.AdminPermissionManager.PERM_CHANGE_BG, "You don't have Change Background permission")) {
                                return;
                            }
                            openBackgroundSettings();
                        }

                        @Override
                        public void onBannedUser() {
                            if (!ensurePermission(com.live.luplive.live.model.AdminPermissionManager.PERM_BLOCK_LIST, "You don't have Block List permission")) {
                                return;
                            }

                            new com.live.luplive.live.bottomsheet.BottomSheetBannedList(WatchAudioLiveActivity.this, blockedUsersList, id -> {
                                try {
                                    JSONObject jsonObject = new JSONObject();
                                    jsonObject.put("blocked", blockedUsersList);
                                    jsonObject.put("type", "unblock");
                                    jsonObject.put("liveStreamingId", host.getLiveStreamingId());
                                    jsonObject.put("blockedUserId", id);
                                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_UPDATE_BLOCKED_LIST, jsonObject);
                                } catch (JSONException e) {
                                    Log.e(TAG, "onBannedUser: failed to unblock", e);
                                }
                            });
                        }

                        @Override
                        public void onRoomClose() {
                            if (!ensurePermission(com.live.luplive.live.model.AdminPermissionManager.PERM_ROOM_CLOSE, "You don't have Delete Room permission")) {
                                return;
                            }

                            new PopupBuilder(WatchAudioLiveActivity.this).deletePopup(
                                    getString(R.string.are_you_sure_you_want_to_delete_your_room),
                                    new PopupBuilder.OnMultiButtonPopupLister() {
                                        @Override
                                        public void onClickContinue() {
                                            deleteRoomAsAdmin();
                                        }

                                        @Override
                                        public void onClickCancel() {
                                        }
                                    }
                            );
                        }
                    });
                }
            });

            setupMusicSocketListener();
            if (host.getPrivateCode() != 0) {

                float radius = 1f;
                View decorView = getWindow().getDecorView();
                ViewGroup rootView = decorView.findViewById(android.R.id.content);
                Drawable windowBackground = decorView.getBackground();

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    binding.blurView.setupWith(rootView, new RenderEffectBlur()) // or RenderEffectBlur
                            .setFrameClearDrawable(windowBackground) // Optional
                            .setBlurRadius(radius);
                }

                new BottomSheetAudioRoomPasscode(this, host, new BottomSheetAudioRoomPasscode.OnWelcomeMessageSubmittedListener() {
                    @Override
                    public void OnWelcomeMessageSubmitted(int privateCode) {
                        if (privateCode != 0) {
                            addLessView(true);
                            if (selfPos == null) {
                                joinChannel();
                            } else if (!isRtcJoined) {
                                joinChannel();
                            }
                            binding.blurView.setVisibility(GONE);
                        } else {
                            if (rtcEngine() != null) {
                                rtcEngine().leaveChannel();
                            }
                            finish();
                        }
                    }
                });
            } else {
                addLessView(true);
                if (selfPos == null) {
                    joinChannel();
                } else if (!isRtcJoined) {
                    joinChannel();
                }
            }

            BaseActivity.STATUS_LIVE = true;
            scheduleDeferredWatchRoomOpenWork(reactionsViewModel);
            binding.rvGift.setAdapter(giftReceiveAdapter);

            if (host.getRoomWelcome() != null) {
                viewModel.liveStramCommentAdapter.addSingleComment(null);
                LiveStramComment liveStreamComment1 = new LiveStramComment("Announcement : " + host.getRoomWelcome(), sessionManager.getUser(), true, host.getLiveStreamingId(), "", "comment", "");
                viewModel.liveStramCommentAdapter.addSingleComment(liveStreamComment1);
            } else {
                viewModel.liveStramCommentAdapter.addSingleComment(null);
                LiveStramComment liveStreamComment1 = new LiveStramComment(getString(R.string.announcement_welcome_to_room), sessionManager.getUser(), true, host.getLiveStreamingId(), "", "comment", "");
                viewModel.liveStramCommentAdapter.addSingleComment(liveStreamComment1);
            }
            boolean isRoomHost = host != null
                    && sessionManager.getUser() != null
                    && sessionManager.getUser().getId() != null
                    && sessionManager.getUser().getId().equals(host.getLiveUserId());
            LiveStramComment liveStramComment = new LiveStramComment("", StealthHelper.publicJoinUser(sessionManager.getUser(), isRoomHost), true, host.getLiveStreamingId(), "", "comment", "");
            if (!sessionManager.getBooleanValue("isUserKeep")) {
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_COMMENT_AUDIO, new Gson().toJson(liveStramComment));
            }

            LinearLayoutManager layoutManager = new LinearLayoutManager(this);
            layoutManager.setStackFromEnd(false);   // anchor at bottom
            layoutManager.setReverseLayout(true); // natural order
            binding.rvComments.setLayoutManager(layoutManager);

            binding.rvComments.scrollToPosition(viewModel.liveStramCommentAdapter.getItemCount() - 1);

            if (host.getAudioRoomConfig() != null && host.getAudioRoomConfig().isHostMute() == 1) {
                if (!isHostOnSeatInitially) {
                    binding.ivMute.setVisibility(VISIBLE);
                }
            } else {
                applyCurrentAudioRoute();
                binding.ivMute.setVisibility(GONE);
            }

            handleIfIamHost(selfPos);
            ensureSelfSeatAudioState(false);
        }

    }

    private void scheduleDeferredWatchRoomOpenWork(ReactionsViewModel reactionsViewModel) {
        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            if (isFinishing() || isDestroyed()) {
                return;
            }
            try {
                initializeAudioRouteManager();
                if (giftViewModel != null) {
                    giftViewModel.initEmojiSheet(this);
                    giftViewModel.getGiftCategory();
                }
                if (bottomSheetReactions != null && reactionsViewModel != null) {
                    reactionsViewModel.loadReactions(bottomSheetReactions::loadData);
                }
                if (host != null && host.getUniqueId() != null) {
                    fetchHostBadgesAndTags(host.getUniqueId());
                }
            } catch (Exception e) {
                Log.e(TAG, "scheduleDeferredWatchRoomOpenWork failed", e);
            }
        }, 350);
    }

    private void setupMusicSocketListener() {
        // Remove any existing listener first to avoid duplicates
        MySocketManager.getInstance().getSocket().off("roomMusicUpdate");
        
        // Listen for music updates from socket
        MySocketManager.getInstance().getSocket().on("roomMusicUpdate", args -> {
            runOnUiThread(() -> {
                try {
                    JSONObject data = (JSONObject) args[0];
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
                } catch (JSONException e) {
                    e.printStackTrace();
                }
            });
        });
    }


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
                    scheduleDebouncedAudioRoute(WatchAudioLiveActivity.this::applyBluetoothAudioRoute);
                });
            }

            @Override
            public void onBluetoothDisconnected() {
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    Log.d(TAG, "Bluetooth disconnected, scheduling speaker route");
                    scheduleDebouncedAudioRoute(WatchAudioLiveActivity.this::applySpeakerAudioRoute);
                });
            }

            @Override
            public void onHeadphonesConnected() {
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    Log.d(TAG, "Headphones connected, routing silently");
                    scheduleDebouncedAudioRoute(WatchAudioLiveActivity.this::applyHeadphoneAudioRoute);
                });
            }

            @Override
            public void onHeadphonesDisconnected() {
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    Log.d(TAG, "Headphones disconnected, scheduling fallback route");
                    scheduleDebouncedAudioRoute(WatchAudioLiveActivity.this::applyPostHeadphoneDisconnectRoute);
                });
            }

            @Override
            public void onSpeakerMode() {
                runOnUiThread(() -> {
                    if (isFinishing() || isDestroyed()) return;
                    scheduleDebouncedAudioRoute(WatchAudioLiveActivity.this::applySpeakerAudioRoute);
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
            applyBluetoothAudioRoute();
        } else {
            applySpeakerAudioRoute();
        }
    }

    private void applyCurrentAudioRoute() {
        if (audioRouteManager == null) {
            applySpeakerAudioRoute();
            return;
        }
        if (audioRouteManager.isHeadphonesConnected()) {
            applyHeadphoneAudioRoute();
        } else if (audioRouteManager.isBluetoothConnected()) {
            applyBluetoothAudioRoute();
        } else {
            applySpeakerAudioRoute();
        }
    }

    private void applyBluetoothAudioRoute() {
        if (rtcEngine() != null) {
            rtcEngine().setEnableSpeakerphone(false);
        }

        AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (am == null) return;

        am.setMode(AudioManager.MODE_IN_COMMUNICATION);

        // Seamless routing: if a Bluetooth SCO link is already active and routed
        // to a BT device, the route is already correct. Re-running
        // stopBluetoothSco()+startBluetoothSco() would tear the link down and
        // rebuild it, which the user hears as a disconnect/reconnect every time
        // the room is minimized or resumed. So only (re)start SCO when it is not
        // already on.
        if (isBluetoothRouteStable(am)) {
            am.setSpeakerphoneOn(false);
            return;
        }

        am.stopBluetoothSco();
        am.startBluetoothSco();
        am.setBluetoothScoOn(true);
        am.setSpeakerphoneOn(false);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            for (AudioDeviceInfo deviceInfo : am.getAvailableCommunicationDevices()) {
                int type = deviceInfo.getType();
                if (type == AudioDeviceInfo.TYPE_BLUETOOTH_SCO
                        || type == AudioDeviceInfo.TYPE_BLE_HEADSET
                        || type == AudioDeviceInfo.TYPE_BLE_SPEAKER) {
                    if (am.setCommunicationDevice(deviceInfo)) {
                        break;
                    }
                }
            }
        }

        new Handler(Looper.getMainLooper()).postDelayed(() -> {
            if (audioRouteManager != null && audioRouteManager.isBluetoothConnected()) {
                am.setMode(AudioManager.MODE_IN_COMMUNICATION);
                am.setBluetoothScoOn(true);
                am.setSpeakerphoneOn(false);
                if (rtcEngine() != null) {
                    rtcEngine().setEnableSpeakerphone(false);
                }
            }
        }, 500);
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

    private void applyHeadphoneAudioRoute() {
        if (rtcEngine() != null) {
            rtcEngine().setEnableSpeakerphone(false);
            new Handler(Looper.getMainLooper()).postDelayed(() -> {
                if (rtcEngine() != null) {
                    rtcEngine().setEnableSpeakerphone(false);
                }
            }, 200);
        }

        AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (am == null) return;

        am.stopBluetoothSco();
        am.setBluetoothScoOn(false);
        am.setMode(AudioManager.MODE_IN_COMMUNICATION);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            am.clearCommunicationDevice();
        }
        am.setSpeakerphoneOn(false);
    }

    private void applySpeakerAudioRoute() {
        if (rtcEngine() != null) {
            rtcEngine().setEnableSpeakerphone(true);
        }

        AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (am == null) return;

        am.setMode(AudioManager.MODE_IN_COMMUNICATION);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            am.clearCommunicationDevice();
        }
        am.stopBluetoothSco();
        am.setBluetoothScoOn(false);
        am.setSpeakerphoneOn(true);
    }

    public void onClickBack(View view) {
        onBackPressed();
    }

    private void initCommentInputPanel() {
        if (binding.btnOpenComment != null) {
            binding.btnOpenComment.setOnClickListener(v -> showCommentInput(true));
        }
        if (binding.btnBottomMessage != null) {
            binding.btnBottomMessage.setOnClickListener(v ->
                    new com.live.luplive.live.bottomsheet.BottomSheetMessageList(WatchAudioLiveActivity.this));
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
        if (imageUri == null || host == null) return;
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
            params.put("liveStreamingId", RequestBody.create(host.getLiveStreamingId(), MediaType.parse("text/plain")));

            Toast.makeText(this, "Uploading image...", Toast.LENGTH_SHORT).show();

            RetrofitBuilder.create().uploadChatImage(params, filePart)
                    .enqueue(new Callback<com.live.luplive.chat.modelclass.UploadImageRoot>() {
                        @Override
                        public void onResponse(Call<com.live.luplive.chat.modelclass.UploadImageRoot> call,
                                               Response<com.live.luplive.chat.modelclass.UploadImageRoot> response) {
                            if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                                String imagePath = response.body().getChat() != null ? response.body().getChat().getImage() : "";
                                String imageUrl = (imagePath != null && (imagePath.startsWith("http://") || imagePath.startsWith("https://")))
                                        ? imagePath
                                        : BuildConfig.BASE_URL + (imagePath != null ? imagePath : "");
                                sendImageComment(imageUrl);
                            } else {
                                runOnUiThread(() -> Toast.makeText(WatchAudioLiveActivity.this, "Image upload failed", Toast.LENGTH_SHORT).show());
                            }
                        }
                        @Override
                        public void onFailure(Call<com.live.luplive.chat.modelclass.UploadImageRoot> call, Throwable t) {
                            runOnUiThread(() -> Toast.makeText(WatchAudioLiveActivity.this, "Upload error: " + t.getMessage(), Toast.LENGTH_SHORT).show());
                        }
                    });
        } catch (Exception e) {
            Log.e(TAG, "handleCommentImageResult error: " + e.getMessage());
            Toast.makeText(this, "Could not read image", Toast.LENGTH_SHORT).show();
        }
    }

    /** Emits an image comment via socket to the live room */
    private void sendImageComment(String imageUrl) {
        if (imageUrl == null || imageUrl.isEmpty() || host == null) return;
        showCommentInput(false);
        LiveStramComment liveStramComment = new LiveStramComment(
                "", sessionManager.getUser(), false,
                host.getLiveStreamingId(), "", "image", "", imageUrl);
        MySocketManager.getInstance().getSocket().emit(
                Const.EVENT_COMMENT_AUDIO, new Gson().toJson(liveStramComment));
    }

    public void onClickSendComment(View view) {
        String comment = binding.etComment.getText().toString().trim();
        if (!comment.isEmpty()) {
            binding.etComment.setText("");
            showCommentInput(false);
            LiveStramComment liveStramComment = new LiveStramComment(comment, sessionManager.getUser(), false, host.getLiveStreamingId(), "", "comment", "");
            MySocketManager.getInstance().getSocket().emit(Const.EVENT_COMMENT_AUDIO, new Gson().toJson(liveStramComment));
        }
    }

    public void onclickShare(View view) {
        new com.live.luplive.share.BottomSheetShare(
                WatchAudioLiveActivity.this,
                "voice_room",
                host != null ? host.getLiveStreamingId() : "",
                host != null ? host.getRoomName() : "Audio Room",
                host != null ? host.getName() : "Host",
                host != null ? host.getImage() : ""
        ).show();
    }
    
    @Override
    protected void onPause() {
        super.onPause();
        // #region debug-point F:watch-pause
        JSONObject pauseData = new JSONObject();
        try {
            pauseData.put("isFinishing", isFinishing());
            pauseData.put("isDestroyed", isDestroyed());
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("F", "WatchAudioLiveActivity.onPause",
                "[DEBUG] watch onPause", pauseData);
        // #endregion
        // Reset share flag when activity goes to background
        isShareInProgress = false;
        if (audioRoomCoupleController != null) {
            audioRoomCoupleController.stop();
        }
    }
    
    @Override
    protected void onResume() {
        super.onResume();
        // Reset share flag when activity comes to foreground
        isShareInProgress = false;
        ensureLiveAudioPermission();
        if (audioRoomCoupleController != null) {
            audioRoomCoupleController.start();
        }

        // ✅ FIX: Re-apply audio routing when returning from background (Keep mode)
        // This ensures headphone/Bluetooth routing is restored after activity recreate
        if (audioRouteManager != null && rtcEngine() != null) {
            new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                if (isFinishing() || isDestroyed()) {
                    return;
                }
                applyCurrentAudioRoute();
                // Re-apply mute state for seat users
                if (selfPosition != -1 && isHost && rtcEngine() != null) {
                    rtcEngine().muteLocalAudioStream(viewModel.isMuted);
                    Log.d(TAG, "onResume: Re-applied audio state: isMuted=" + viewModel.isMuted);
                }
            }, 500);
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

    private void handleIfIamHost(PkAudioLiveUserRoot.UsersItem.SeatItem selfPos) {
        if (selfPos != null) {
            MY_UID = selfPos.getAgoraUid();
            JsonObject jsonObject = new JsonObject();
            jsonObject.addProperty("position", selfPos.getPosition());
            jsonObject.addProperty("liveUserMongoId", host.getId());
            jsonObject.addProperty("liveStreamingId", host.getLiveStreamingId());
            jsonObject.addProperty("userId", sessionManager.getUser().getId());
            jsonObject.addProperty("name", sessionManager.getUser().getName());
            jsonObject.addProperty("country", sessionManager.getUser().getCountry());
            jsonObject.addProperty("agoraUid", MY_UID);
            jsonObject.addProperty("mute", viewModel.isMuted ? 1 : 0);
            jsonObject.addProperty("image", sessionManager.getUser().getImage());
            jsonObject.addProperty("avatarFrame", sessionManager.getUser().getAvatarFrameImage());

            MySocketManager.getInstance().getSocket().emit(Const.EVENT_ADD_PARTICIPATED, jsonObject);
            Log.d(TAG, "doWork: add partiicpate emit " + jsonObject);

            becomeHost(selfPos, false);
            selfPosition = selfPos.getPosition();

            if (selfPos.isMute() == 2) {
                isMuteByHost = true;
                viewModel.isMuted = true;
                binding.btnMute.setEnabled(false);
                binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.mute_blocked));
            } else if (selfPos.isMute() == 1) {
                isMuteByHost = false;
                viewModel.isMuted = true;
                binding.btnMute.setEnabled(true);
                binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.ic_mute));
            } else {
                isMuteByHost = false;
                viewModel.isMuted = false;
                binding.btnMute.setEnabled(true);
                binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.ic_unmute));
            }
            if (rtcEngine() != null) {
                rtcEngine().muteLocalAudioStream(viewModel.isMuted);
            }
        }
    }

    private void becomeHost(PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, boolean fromOnSeatClicked) {
        if (rtcEngine() != null) {
            isHost = true;
            rtcEngine().setClientRole(Constants.CLIENT_ROLE_BROADCASTER);
            rtcEngine().enableAudio();
            rtcEngine().disableVideo();

            // Re-apply correct audio route after switching to broadcaster role
            if (audioRouteManager != null) {
                if (audioRouteManager.isHeadphonesConnected()) {
                    Log.d(TAG, "becomeHost: Routing to wired headphones");
                    new Handler().postDelayed(this::applyHeadphoneAudioRoute, 300);
                } else if (audioRouteManager.isBluetoothConnected()) {
                    Log.d(TAG, "becomeHost: Routing to Bluetooth");
                    new Handler().postDelayed(this::applyBluetoothAudioRoute, 300);
                } else {
                    Log.d(TAG, "becomeHost: Routing to speaker");
                    new Handler().postDelayed(this::applySpeakerAudioRoute, 300);
                }
            } else {
                new Handler().postDelayed(this::applySpeakerAudioRoute, 300);
            }

            rtcEngine().adjustPlaybackSignalVolume(250);
        }
    }
    private void addLessView(boolean isAdd) {
        JSONObject jsonObject = new JSONObject();
        try {
            jsonObject.put("liveStreamingId", host.getLiveStreamingId());
            jsonObject.put("liveUserMongoId", host.getId());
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
            jsonObject.put("name", sessionManager.getUser().getName());
            jsonObject.put("gender", sessionManager.getUser().getGender());
            jsonObject.put("country", sessionManager.getUser().getCountry());
            jsonObject.put("userName", sessionManager.getUser().getName());
            jsonObject.put("avatarFrame", sessionManager.getUser().getAvatarFrameImage());
            jsonObject.put("entrySvga", sessionManager.getUser().getSvgaImage());
            jsonObject.put("isUserBackgroundLive", sessionManager.getIsUserBackgroundLive());
            jsonObject.put("fcmToken", sessionManager.getUser().getFcmToken());
            jsonObject.put("notification", sessionManager.isNotificationOn());
            boolean isRoomHost = host != null
                    && sessionManager.getUser() != null
                    && sessionManager.getUser().getId() != null
                    && sessionManager.getUser().getId().equals(host.getLiveUserId());
            StealthHelper.applyToJoinPayload(jsonObject, sessionManager.getUser(), isRoomHost);
            if (isAdd) {
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_ADD_VIEW, jsonObject);
            } else {
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_VIEW, jsonObject);
            }

        } catch (JSONException e) {
            e.printStackTrace();
        }
    }

    private void joinChannel() {
        try {
            // #region debug-point B:watch-join-channel-start
            JSONObject watchJoinStartData = new JSONObject();
            try {
                watchJoinStartData.put("elapsedSinceRoomOpenStart", System.currentTimeMillis() - roomOpenStartMs);
                watchJoinStartData.put("hasRtcEngine", rtcEngine() != null);
                watchJoinStartData.put("myUid", MY_UID);
            } catch (JSONException ignored) {
            }
            reportAudioRoomLagDebug("B", "WatchAudioLiveActivity.joinChannel.start",
                    "[DEBUG] Watch room joinChannel started", watchJoinStartData);
            // #endregion
            if (TextUtils.isEmpty(token) || TextUtils.equals(token, "#YOUR ACCESS TOKEN#")) {
                token = null;
            }
            String tkn = RtcTokenBuilderSample.mainWithUid(host.getChannel() + "audio",
                    sessionManager.getSetting().getAgoraKey(),
                    sessionManager.getSetting().getAgoraCertificate(),
                    MY_UID);

            if (rtcEngine() != null) {
                rtcEngine().setChannelProfile(Constants.CHANNEL_PROFILE_LIVE_BROADCASTING);

                rtcEngine().setAudioProfile(
                        Constants.AUDIO_PROFILE_MUSIC_HIGH_QUALITY_STEREO,
                        Constants.AUDIO_SCENARIO_GAME_STREAMING
                );

                rtcEngine().disableVideo();
                rtcEngine().enableAudioVolumeIndication(1000, 3, false);

                // ✅ CRITICAL FIX: Set audio routing based on connected devices
                new Handler().postDelayed(() -> {
                    if (audioRouteManager != null) {
                        applyCurrentAudioRoute();
                    }
                }, 300);

                rtcEngine().adjustPlaybackSignalVolume(250);
                rtcEngine().joinChannel(tkn, host.getChannel() + "audio", "", MY_UID);
                rtcEngine().muteAllRemoteAudioStreams(isRemoteAudioMuted);
                // #region debug-point B:watch-join-channel-requested
                JSONObject watchJoinRequestedData = new JSONObject();
                try {
                    watchJoinRequestedData.put("elapsedSinceRoomOpenStart", System.currentTimeMillis() - roomOpenStartMs);
                    watchJoinRequestedData.put("channel", host.getChannel() + "audio");
                } catch (JSONException ignored) {
                }
                reportAudioRoomLagDebug("B", "WatchAudioLiveActivity.joinChannel.requested",
                        "[DEBUG] Watch room rtc join requested", watchJoinRequestedData);
                // #endregion
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void initView() {
        updateSpeakerMuteUi();
        emojiBottomsheetFragment = new EmojiBottomSheetFragment(true);
        userProfileBottomSheet = new UserProfileBottomSheet(this);
        userProfileBottomSheet.setOnUserTapListener(new UserProfileBottomSheet.OnUserTapListener() {
            @Override
            public void onBlockClick(GuestProfileRoot.User user) {
                String targetId = user.getUserId();
                new com.live.luplive.retrofit.UserApiCall(WatchAudioLiveActivity.this).blockUnblock(targetId, new com.live.luplive.retrofit.UserApiCall.OnBlockUnblockListener() {
                    @Override
                    public void onBlockSuccess() {
                        Toast.makeText(WatchAudioLiveActivity.this, "Blocked successfully", Toast.LENGTH_SHORT).show();
                    }
                    @Override
                    public void onUnblockSuccess() {
                        Toast.makeText(WatchAudioLiveActivity.this, "Unblocked successfully", Toast.LENGTH_SHORT).show();
                    }
                });
            }

            @Override
            public void onSetAdminClick(GuestProfileRoot.User user) {
                if (host == null || adminPermissionManager == null || user == null) {
                    Toast.makeText(WatchAudioLiveActivity.this, "Cannot set admin right now.", Toast.LENGTH_SHORT).show();
                    return;
                }
                String targetUserId = resolveProfileUserId(user);
                if (targetUserId == null || targetUserId.isEmpty()) {
                    Toast.makeText(WatchAudioLiveActivity.this, "Cannot set admin for this user.", Toast.LENGTH_SHORT).show();
                    return;
                }
                new com.live.luplive.live.bottomsheet.BottomSheetAdminSetting(WatchAudioLiveActivity.this, host.getLiveStreamingId(), targetUserId, user.getName(), adminPermissionManager, permissions -> {
                    emitAdminPermissionUpdate(targetUserId, permissions);
                });
            }

            @Override
            public void onRemoveAdminClick(GuestProfileRoot.User user) {
                if (host != null && adminPermissionManager != null) {
                    String targetUserId = resolveProfileUserId(user);
                    adminPermissionManager.removeAdminRole(host.getLiveStreamingId(), targetUserId);
                    emitAdminPermissionUpdate(targetUserId, new java.util.ArrayList<>());
                    Toast.makeText(WatchAudioLiveActivity.this, "Admin removed.", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onSeatActionClick(GuestProfileRoot.User user) {
                if (viewerListItem == null || userListPosition < 0) {
                    Toast.makeText(WatchAudioLiveActivity.this, "Seat info not found.", Toast.LENGTH_SHORT).show();
                    return;
                }

                showAdminSeatControl(viewerListItem, userListPosition);
            }

            @Override
            public void onMuteClick(GuestProfileRoot.User user) {
                if (host == null) return;
                int pos = findSeatPositionForProfileUser(user);
                PkAudioLiveUserRoot.UsersItem.SeatItem targetSeat = pos >= 0 ? host.getSeat().get(pos) : null;

                if (targetSeat != null) {
                    int currentMute = targetSeat.isMute();
                    if (currentMute == 1) {
                        Toast.makeText(WatchAudioLiveActivity.this, "User self-muted. Cannot unmute.", Toast.LENGTH_SHORT).show();
                        return;
                    }

                    JsonObject jsonObject = new JsonObject();
                    jsonObject.addProperty("position", pos);
                    jsonObject.addProperty("liveUserMongoId", host.getId());
                    jsonObject.addProperty("liveUserId", host.getLiveUserId());
                    jsonObject.addProperty("liveStreamingId", host.getLiveStreamingId());
                    jsonObject.addProperty("agoraId", targetSeat.getAgoraUid());
                    jsonObject.addProperty("mutedUserId", targetSeat.getUserId());

                    if (currentMute == 2) {
                        jsonObject.addProperty("mute", 0);
                        targetSeat.setMute(0);
                    } else {
                        jsonObject.addProperty("mute", 2);
                        targetSeat.setMute(2);
                    }
                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_MUTE_SEAT, jsonObject);
                    Toast.makeText(WatchAudioLiveActivity.this, "Mute status updated.", Toast.LENGTH_SHORT).show();
                } else {
                    Toast.makeText(WatchAudioLiveActivity.this, "User is not on a seat.", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onKickClick(GuestProfileRoot.User user) {
                if (host == null) return;
                int pos = findSeatPositionForProfileUser(user);
                String targetId = resolveProfileUserId(user);

                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", pos);
                jsonObject.addProperty("liveUserMongoId", host.getId());
                jsonObject.addProperty("liveStreamingId", host.getLiveStreamingId());
                jsonObject.addProperty("removedUserID", targetId);
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, jsonObject);
                Toast.makeText(WatchAudioLiveActivity.this, "User kicked.", Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onLockClick(GuestProfileRoot.User user) {
                int pos = findSeatPositionForProfileUser(user);
                if (pos < 0 || host == null || host.getSeat() == null) {
                    Toast.makeText(WatchAudioLiveActivity.this, "User is not on a seat.", Toast.LENGTH_SHORT).show();
                    return;
                }
                PkAudioLiveUserRoot.UsersItem.SeatItem seatItem = host.getSeat().get(pos);
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", pos);
                jsonObject.addProperty("liveUserMongoId", host.getId());
                jsonObject.addProperty("lock", !seatItem.isLock());
                jsonObject.addProperty("liveStreamingId", host.getLiveStreamingId());
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LOCK_SEAT, jsonObject);
                Toast.makeText(WatchAudioLiveActivity.this, seatItem.isLock() ? "Seat unlocked." : "Seat locked.", Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onBanRoomClick(GuestProfileRoot.User user) {
                if (host == null || user == null) return;
                String targetId = resolveProfileUserId(user);
                if (targetId == null || targetId.isEmpty()) return;
                int pos = findSeatPositionForProfileUser(user);
                JsonObject kick = new JsonObject();
                kick.addProperty("position", pos);
                kick.addProperty("liveUserMongoId", host.getId());
                kick.addProperty("liveStreamingId", host.getLiveStreamingId());
                kick.addProperty("removedUserID", targetId);
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, kick);
                blockedUsersList.put(targetId);
                try {
                    JSONObject jsonObject1 = new JSONObject();
                    jsonObject1.put("blocked", blockedUsersList);
                    jsonObject1.put("type", "block");
                    jsonObject1.put("liveStreamingId", host.getLiveStreamingId());
                    jsonObject1.put("blockedUserId", targetId);
                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_UPDATE_BLOCKED_LIST, jsonObject1);
                    Toast.makeText(WatchAudioLiveActivity.this, user.getName() + " banned from room.", Toast.LENGTH_SHORT).show();
                } catch (JSONException e) {
                    e.printStackTrace();
                }
            }

            @Override
            public void onRemoveFromSeatClick(GuestProfileRoot.User user) {
                if (host == null || user == null) return;
                int pos = findSeatPositionForProfileUser(user);
                if (pos < 0) {
                    Toast.makeText(WatchAudioLiveActivity.this, "User is not on a seat.", Toast.LENGTH_SHORT).show();
                    return;
                }
                String targetId = resolveProfileUserId(user);
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", pos);
                jsonObject.addProperty("liveUserMongoId", host.getId());
                jsonObject.addProperty("liveStreamingId", host.getLiveStreamingId());
                jsonObject.addProperty("userId", sessionManager.getUser().getId());
                jsonObject.addProperty("removedUserID", targetId);
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, jsonObject);
                Toast.makeText(WatchAudioLiveActivity.this, user.getName() + " removed from seat.", Toast.LENGTH_SHORT).show();
            }
        });

        if (rtcEngine() == null) return;

        rtcEngine().setClientRole(Constants.CLIENT_ROLE_AUDIENCE);

        // REMOVED: Don't manually set speaker - let audio route manager handle it

        rtcEngine().adjustPlaybackSignalVolume(250);
        isHost = false;
    }



    private void initLister() {

        // Remove existing listeners first to prevent duplicates
        binding.imgGame.setOnClickListener(null);
        binding.btnSpeakerMute.setOnClickListener(null);
        binding.btnFloatingSpeaker.setOnClickListener(null);
        binding.btnMute.setOnClickListener(null);
        binding.lytHost.setOnClickListener(null);
        binding.ivShare.setOnClickListener(null);
        binding.btnReaction.setOnClickListener(null);
        binding.btnGift.setOnClickListener(null);
        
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
        
        binding.btnMusic.setOnClickListener(v -> {
            showMusicPlayerDialog();
        });

        binding.ivShare.setOnClickListener(v -> onclickShare(v));



        binding.btnMore.setOnClickListener(v -> {
            if (host == null || sessionManager.getUser() == null || adminPermissionManager == null) return;
            
            String currentUserId = sessionManager.getUser().getId();
            String liveStreamingId = host.getLiveStreamingId();
            boolean isCurrentUserHost = currentUserId.equals(host.getLiveUserId());
            boolean isAdmin = adminPermissionManager.isAdmin(liveStreamingId, currentUserId);
            
            boolean showMusic = isCurrentUserHost || (isAdmin && adminPermissionManager.hasPermission(liveStreamingId, currentUserId, com.live.luplive.live.model.AdminPermissionManager.PERM_MUSIC));
            boolean showSeatMode = isCurrentUserHost || (isAdmin && adminPermissionManager.hasPermission(liveStreamingId, currentUserId, com.live.luplive.live.model.AdminPermissionManager.PERM_SEAT_MODE));
            boolean showTheme = isCurrentUserHost || (isAdmin && adminPermissionManager.hasPermission(liveStreamingId, currentUserId, com.live.luplive.live.model.AdminPermissionManager.PERM_CHANGE_BG));
            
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
                    startActivity(new Intent(WatchAudioLiveActivity.this, StoreActivity.class));
                }

                @Override
                public void onLuckyBagClick() {
                    new com.live.luplive.live.bottomsheet.BottomSheetLuckyBagCreate(
                            WatchAudioLiveActivity.this,
                            host.getLiveStreamingId(),
                            host.getId()
                    );
                }

                @Override
                public void onSeatModeClick() {
                    new com.live.luplive.live.bottomsheet.BottomSheetAudioRoomWheatMode(WatchAudioLiveActivity.this, host.getSeat().size(), seatCount -> {
                        JSONObject jsonObject = new JSONObject();
                        try {
                            jsonObject.put("liveStreamingId", host.getLiveStreamingId());
                            jsonObject.put("seatCount", seatCount);
                        } catch (JSONException e) {
                            throw new RuntimeException(e);
                        }
                        MySocketManager.getInstance().getSocket().emit(Const.EVENT_UPDATE_SEAT_COUNT, jsonObject);
                        Toast.makeText(WatchAudioLiveActivity.this, getString(R.string.seat_update), Toast.LENGTH_SHORT).show();
                    });
                }

                @Override
                public void onThemeClick() {
                    openBackgroundSettings();
                }

                @Override
                public void onShareClick() {
                    new com.live.luplive.share.BottomSheetShare(
                            WatchAudioLiveActivity.this,
                            "voice_room",
                            host != null ? host.getLiveStreamingId() : "",
                            host != null ? host.getRoomName() : "Audio Room",
                            host != null ? host.getName() : "Host",
                            host != null ? host.getImage() : ""
                    ).show();
                }

                @Override
                public void onMessageClick() {
                    new com.live.luplive.live.bottomsheet.BottomSheetMessageList(WatchAudioLiveActivity.this);
                }

                @Override
                public void onCleanerClick() {
                    clearOwnVoiceChat();
                }
            });
        });
        
        binding.btnSpeakerMute.setOnClickListener(v -> toggleRemoteAudioMute());
        binding.btnFloatingSpeaker.setOnClickListener(v -> toggleRemoteAudioMute());

        binding.btnMute.setOnClickListener(v -> {

            PkAudioLiveUserRoot.UsersItem.SeatItem selfItem = getSelfPositionFromSeat();
            if (selfItem != null && selfItem.isMute() == 2) {
                Toast.makeText(this, getString(R.string.you_cant_unmute_your_self), Toast.LENGTH_SHORT).show();
                return;
            }
            viewModel.isMuted = !viewModel.isMuted;
            if (rtcEngine() != null) {
                int kk = rtcEngine().muteLocalAudioStream(viewModel.isMuted);
                Log.e(TAG, "initLister: ==>  " + kk);
            }
            JsonObject jsonObject = new JsonObject();
            jsonObject.addProperty("position", selfPosition);
            jsonObject.addProperty("liveUserMongoId", host.getId());
            jsonObject.addProperty("liveUserId", host.getLiveUserId());
            jsonObject.addProperty("liveStreamingId", host.getLiveStreamingId());
            jsonObject.addProperty("agoraId", host.getAgoraUID());
            jsonObject.addProperty("mute", (viewModel.isMuted) ? 1 : 0);
            jsonObject.addProperty("mutedUserId", sessionManager.getUser().getId());
            if (selfPosition != -1) {
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_MUTE_SEAT, jsonObject);
            }
            if (viewModel.isMuted) {
                binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.ic_mute));
            } else {
                binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.ic_unmute));
            }
        });

        viewModel.clickedComment.observe(this, user -> {
            getUser(user.getId(), -1, null);
        });
        viewModel.clickedUser.observe(this, user -> {
            try {
                getUser(user.get("userId").toString(), -1, null);
            } catch (JSONException e) {
                e.printStackTrace();
            }
        });

        binding.lytViewCount.setOnClickListener(v -> {
            JSONArray allUsers = buildActiveUserBottomSheetData();
            new BottomSheetViewersUsers(WatchAudioLiveActivity.this, allUsers, userDummy -> {
                try {
                    getUser(userDummy.getString("userId"), -1, null);
                } catch (JSONException e) {
                    e.printStackTrace();
                }
            });
        });

        binding.lytHost.setOnClickListener(v -> openRoomInfoBottomSheet());
        
        binding.mainHostProfileImage.setOnClickListener(v -> {
            if (host != null && host.getLiveUserId() != null) {
                getUser(host.getLiveUserId(), -1, null);
            }
        });

        // ivShare listener removed - using onclickShare method from XML instead

        binding.btnReaction.setOnClickListener(view -> bottomSheetReactions.show());
        bottomSheetReactions.setOnReactionClickListener(reaction -> {
            Log.d(TAG, "initLister: " + reaction.getImage());

            try {
                JSONObject jsonObject = new JSONObject();
                jsonObject.put("liveStreamingId", host.getLiveStreamingId());
                jsonObject.put("position", selfPosition);// seatpos
                jsonObject.put("image", reaction.getImage());
                jsonObject.put("user", new Gson().toJson(sessionManager.getUser()));
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_SEND_REACTION, jsonObject);
            } catch (Exception o) {
                o.printStackTrace();
            }
        });

        giftViewModel.finalGift.observe(this, giftItem -> {
            if (giftItem != null) {
                double totalCoin = giftItem.getCoin() * giftItem.getCount();
                if (sessionManager.getUser().getDiamond() < totalCoin) {
                    Toast.makeText(WatchAudioLiveActivity.this, getString(R.string.you_not_have_enough_diamonds_to_send_gift), Toast.LENGTH_SHORT).show();
                    return;
                }
                if (!giftViewModel.userListAdapter.getCurrentList().isEmpty()) {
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
                    try {
                        JSONObject jsonObject = new JSONObject();
                        jsonObject.put("senderUserId", sessionManager.getUser().getId());
                        jsonObject.put("receiverUserId", new JSONArray(selectedUsers).toString());
                        jsonObject.put("hostId", host.getLiveUserId());
                        jsonObject.put("liveStreamingId", host.getLiveStreamingId());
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

                        if (totalDiamond >= totalGiftCoin) {
                            showOptimisticGiftSend(giftItem, selectedUsersName, totalGiftCoin);
                            MySocketManager.getInstance().getSocket().emit(Const.EVENT_NORMAL_USER_GIFT, jsonObject);
                            if (isLuckyGift(giftItem)) {
                                showComboButton(jsonObject, totalGiftCoin);
                                triggerLuckyGiftSeatEffect(jsonObject, giftItem);
                            }
                            Log.d(TAG, "GIFT Emitted: =================>>>>> " + jsonObject.toString());
                        } else {
                            Toast.makeText(WatchAudioLiveActivity.this, getString(R.string.you_not_have_enough_diamonds_to_send_gift), Toast.LENGTH_SHORT).show();
                        }
                        Log.d(TAG, "initLister: =========== gift emitted");
                        emojiBottomsheetFragment.dismiss();
                    } catch (JSONException e) {
                        e.printStackTrace();
                    }
                } else {
                    Toast.makeText(this, getString(R.string.don_t_have_user_to_sent_a_gift_wait_for_user), Toast.LENGTH_SHORT).show();
                }
            }
        });

        binding.btnGift.setOnClickListener(v -> {
            if (!emojiBottomsheetFragment.isAdded()) {
                giftViewModel.users.clear();
                giftViewModel.users.add(new UserSelectableClass(new PkAudioLiveUserRoot.UsersItem.SeatItem(host.getImage(), host.getCountry(), true,
                        "Host", false, host.getAgoraUID(), 0, true, host.getId(), -1, false, host.getLiveUserId())));
                host.getSeat().stream()
                        .filter(seat -> seat.isReserved() && (seat.getUserId() == null || !seat.getUserId().equalsIgnoreCase(host.getLiveUserId())))
                        .map(UserSelectableClass::new)
                        .forEach(giftViewModel.users::add);
                emojiBottomsheetFragment.show(getSupportFragmentManager(), "emojifragfmetn");
            }
        });

        View btnJoinMember = findViewById(R.id.btnJoinMember);
        if (btnJoinMember != null) {
            updateMemberButtonState();
        }

        seatAdapter.setOnSeatClick(new SeatAdapter.onSeatClick() {
            @Override
            public void OnClickSeat(PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, int position) {
//                Toast.makeText(WatchAudioLiveActivity.this, "" + position, Toast.LENGTH_SHORT).show();

                Log.d(TAG, "OnClickSeat: isMute ====  " + seatItem.isMute());
                if (!isMuteByHost) {
                    if (rtcEngine() != null) {
                        rtcEngine().muteLocalAudioStream(seatItem.isMute() != 0);
                    }
                }
                doWork(seatItem, position);

            }

        });
    }

    private void clearOwnVoiceChat() {
        if (viewModel == null || viewModel.liveStramCommentAdapter == null) {
            return;
        }
        viewModel.liveStramCommentAdapter.clearComments();
        Toast.makeText(this, R.string.chat_cleared, Toast.LENGTH_SHORT).show();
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
            binding.btnSpeakerMute.setVisibility(View.VISIBLE);
            binding.btnSpeakerMute.setImageResource(drawableRes);
        }
        if (binding.btnFloatingSpeaker != null) {
            binding.btnFloatingSpeaker.setImageResource(drawableRes);
        }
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
        if (TextUtils.isEmpty(giftImageUrl)) {
            return;
        }

        List<String> receiverUserIds = parseReceiverIds(giftJson);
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

    private @Nullable View getSeatViewForUser(String userId) {
        if (bookedSeatItemList == null || binding.rvSeat == null) {
            return null;
        }

        for (int i = 0; i < bookedSeatItemList.size(); i++) {
            PkAudioLiveUserRoot.UsersItem.SeatItem seatItem = bookedSeatItemList.get(i);
            if (seatItem != null && userId != null && userId.equals(seatItem.getUserId())) {
                RecyclerView.ViewHolder vh = binding.rvSeat.findViewHolderForAdapterPosition(i);
                if (vh != null) {
                    return vh.itemView;
                }
            }
        }

        return null;
    }

    private @Nullable View getHostViewIfMatch(String userId) {
        if (host != null && !TextUtils.isEmpty(userId)
                && (TextUtils.equals(userId, host.getId())
                || TextUtils.equals(userId, String.valueOf(host.getLiveUserId())))) {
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

    private void doWork(PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, int i) {
        Log.d(TAG, "doWork: isReserved " + seatItem.isReserved());

        boolean isCurrentUserAdmin = adminPermissionManager != null
                && adminPermissionManager.isAdmin(
                host.getLiveStreamingId(),
                sessionManager.getUser().getId()
        );

        // Seat-control permission still matters for specific actions,
        // but any admin should first see the same seat popup as host.
        boolean hasSeatControl = adminPermissionManager != null
                && adminPermissionManager.hasPermission(
                host.getLiveStreamingId(),
                sessionManager.getUser().getId(),
                com.live.luplive.live.model.AdminPermissionManager.PERM_SEAT_CONTROL
        );

        Log.d(TAG, "doWork: isCurrentUserAdmin=" + isCurrentUserAdmin + ", hasSeatControl=" + hasSeatControl + " position=" + i);

        if (seatItem.isReserved() && seatItem.getUserId() != null && seatItem.getUserId().equalsIgnoreCase(sessionManager.getUser().getId())) {
            new PopupBuilder(WatchAudioLiveActivity.this).showRemovePopup(() -> {
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", i);
                jsonObject.addProperty("liveUserMongoId", host.getId());
                jsonObject.addProperty("liveStreamingId", host.getLiveStreamingId());
                jsonObject.addProperty("userId", sessionManager.getUser().getId());
                jsonObject.addProperty("removedUserID", sessionManager.getUser().getId());
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, jsonObject);
                Log.d(TAG, "doWork: become audience");
                if (rtcEngine() != null) {
                    rtcEngine().setClientRole(Constants.CLIENT_ROLE_AUDIENCE);
                    rtcEngine().disableVideo();
                }
                isHost = false;
                selfPosition = -1;
            }, v -> {
                getUser(sessionManager.getUser().getId(), -1, null);
            });
            return;
        }

        if (seatItem.isReserved()) {
            // Admins should see the same member profile popup on occupied seats,
            // then act through permission-based profile buttons like Mute/Kick.
            Log.d(TAG, "doWork: Showing profile for occupied seat user: " + seatItem.getUserId());
            getUser(seatItem.getUserId(), i, seatItem);
            return;
        } else if (seatItem.isLock()) {
            if (isCurrentUserAdmin) {
                Log.d(TAG, "doWork: Admin tapped locked seat - showing BottomSheetHostMic");
                showAdminSeatControl(seatItem, i);
            } else {
                Toast.makeText(this, getString(R.string.this_seat_is_locked_by_host), Toast.LENGTH_SHORT).show();
            }
        } else {
            if (isCurrentUserAdmin) {
                Log.d(TAG, "doWork: Admin tapped empty seat - showing BottomSheetHostMic");
                showAdminSeatControl(seatItem, i);
            } else {
                // Empty seat - regular users can sit directly
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", i);
                jsonObject.addProperty("liveUserMongoId", host.getId());
                jsonObject.addProperty("liveStreamingId", host.getLiveStreamingId());
                jsonObject.addProperty("userId", sessionManager.getUser().getId());
                jsonObject.addProperty("name", sessionManager.getUser().getName());
                jsonObject.addProperty("country", sessionManager.getUser().getCountry());
                jsonObject.addProperty("agoraUid", MY_UID);

                int currentState = seatItem.isMute();
                if (currentState == 0) {
                    currentState = viewModel.isMuted ? 1 : 0;
                }
                PkAudioLiveUserRoot.UsersItem.SeatItem selfPos = getSelfPositionFromSeat();
                if (selfPos != null && selfPos.isMute() == 2) {
                    currentState = 2;
                }

                jsonObject.addProperty("mute", currentState);
                jsonObject.addProperty("image", sessionManager.getUser().getImage());
                jsonObject.addProperty("avatarFrame", sessionManager.getUser().getAvatarFrameImage());

                MySocketManager.getInstance().getSocket().emit(Const.EVENT_ADD_PARTICIPATED, jsonObject);
                Log.d(TAG, "doWork: add partiicpate emit " + jsonObject);

                becomeHost(seatItem, true);
                selfPosition = i;
                Log.d(TAG, "doWork: CURRENTSTSTE MUTE : " + currentState);
                if (currentState == 2) {
                    isMuteByHost = true;
                    viewModel.isMuted = true;
                    binding.btnMute.setEnabled(false);
                    binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.mute_blocked));
                } else if (currentState == 1) {
                    isMuteByHost = false;
                    viewModel.isMuted = true;
                    binding.btnMute.setEnabled(true);
                    binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.ic_mute));
                } else {
                    isMuteByHost = false;
                    viewModel.isMuted = false;
                    binding.btnMute.setEnabled(true);
                    binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.ic_unmute));
                }
                if (rtcEngine() != null) {
                    rtcEngine().muteLocalAudioStream(viewModel.isMuted);
                }
            }
        }
    }
    
    /**
     * ✅ Show BottomSheetHostMic for users with Seat Control permission
     * Each action checks specific permission dynamically
     */
    private void showAdminSeatControl(PkAudioLiveUserRoot.UsersItem.SeatItem seatItem, int position) {
        new com.live.luplive.live.bottomsheet.BottomSheetHostMic(WatchAudioLiveActivity.this, seatItem, false, new com.live.luplive.live.bottomsheet.BottomSheetHostMic.OnClickListener() {
            @Override
            public void onTakeMic() {
                // User sits on the seat directly.
                JsonObject jsonObject = new JsonObject();
                jsonObject.addProperty("position", position);
                jsonObject.addProperty("liveUserMongoId", host.getId());
                jsonObject.addProperty("liveStreamingId", host.getLiveStreamingId());
                jsonObject.addProperty("userId", sessionManager.getUser().getId());
                jsonObject.addProperty("name", sessionManager.getUser().getName());
                jsonObject.addProperty("country", sessionManager.getUser().getCountry());
                jsonObject.addProperty("agoraUid", MY_UID);
                jsonObject.addProperty("image", sessionManager.getUser().getImage());
                jsonObject.addProperty("avatarFrame", sessionManager.getUser().getAvatarFrameImage());

                int currentState = seatItem.isMute();
                if (currentState == 0) {
                    currentState = viewModel.isMuted ? 1 : 0;
                }
                PkAudioLiveUserRoot.UsersItem.SeatItem selfPos = getSelfPositionFromSeat();
                if (selfPos != null && selfPos.isMute() == 2) {
                    currentState = 2;
                }

                jsonObject.addProperty("mute", currentState);
                MySocketManager.getInstance().getSocket().emit(Const.EVENT_ADD_PARTICIPATED, jsonObject);
                Log.d(TAG, "showAdminSeatControl: User taking seat " + position);

                // ✅ CRITICAL FIX: Switch to BROADCASTER role so admin can transmit audio
                becomeHost(seatItem, true);
                selfPosition = position;

                if (currentState == 2) {
                    isMuteByHost = true;
                    viewModel.isMuted = true;
                    binding.btnMute.setEnabled(false);
                    binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.mute_blocked));
                } else if (currentState == 1) {
                    isMuteByHost = false;
                    viewModel.isMuted = true;
                    binding.btnMute.setEnabled(true);
                    binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.ic_mute));
                } else {
                    isMuteByHost = false;
                    viewModel.isMuted = false;
                    binding.btnMute.setEnabled(true);
                    binding.btnMute.setImageDrawable(ContextCompat.getDrawable(WatchAudioLiveActivity.this, R.drawable.ic_unmute));
                }
                if (rtcEngine() != null) {
                    rtcEngine().muteLocalAudioStream(viewModel.isMuted);
                }
            }

            @Override
            public void onGiveMic() {
                // Check Give Mic permission
                if (adminPermissionManager != null && adminPermissionManager.hasPermission(
                        host.getLiveStreamingId(), 
                        sessionManager.getUser().getId(), 
                        com.live.luplive.live.model.AdminPermissionManager.PERM_GIVE_MIC)) {
                    Toast.makeText(WatchAudioLiveActivity.this, "Give Mic feature coming soon", Toast.LENGTH_SHORT).show();
                } else {
                    Toast.makeText(WatchAudioLiveActivity.this, "You don't have Give Mic permission", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onLockMic() {
                // Check Lock Mic permission
                if (adminPermissionManager != null && adminPermissionManager.hasPermission(
                        host.getLiveStreamingId(), 
                        sessionManager.getUser().getId(), 
                        com.live.luplive.live.model.AdminPermissionManager.PERM_LOCK_MIC)) {
                    JsonObject jsonObject = new JsonObject();
                    jsonObject.addProperty("position", position);
                    jsonObject.addProperty("liveUserMongoId", host.getId());
                    jsonObject.addProperty("lock", !seatItem.isLock());
                    jsonObject.addProperty("liveStreamingId", host.getLiveStreamingId());
                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_LOCK_SEAT, jsonObject);
                    Log.d(TAG, "showAdminSeatControl: " + (seatItem.isLock() ? "Unlocking" : "Locking") + " seat " + position);
                } else {
                    Toast.makeText(WatchAudioLiveActivity.this, "You don't have Lock Mic permission", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onMuteMic() {
                // Check User Mute permission
                if (adminPermissionManager != null && adminPermissionManager.hasPermission(
                        host.getLiveStreamingId(), 
                        sessionManager.getUser().getId(), 
                        com.live.luplive.live.model.AdminPermissionManager.PERM_USER_MUTE)) {
                    if (seatItem.isMute() == 1) {
                        Toast.makeText(WatchAudioLiveActivity.this, "User self-muted. Cannot unmute.", Toast.LENGTH_SHORT).show();
                        return;
                    }
                    
                    JsonObject jsonObject = new JsonObject();
                    jsonObject.addProperty("position", position);
                    jsonObject.addProperty("liveUserMongoId", host.getId());
                    jsonObject.addProperty("liveUserId", host.getLiveUserId());
                    jsonObject.addProperty("liveStreamingId", host.getLiveStreamingId());
                    jsonObject.addProperty("agoraId", seatItem.getAgoraUid());
                    jsonObject.addProperty("mute", (seatItem.isMute() == 2) ? 0 : 2);
                    jsonObject.addProperty("mutedUserId", seatItem.getUserId());
                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_MUTE_SEAT, jsonObject);
                    Log.d(TAG, "showAdminSeatControl: " + (seatItem.isMute() == 2 ? "Unmuting" : "Muting") + " seat " + position);
                } else {
                    Toast.makeText(WatchAudioLiveActivity.this, "You don't have User Mute permission", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onCancelClick() {
                Log.d(TAG, "showAdminSeatControl: Cancelled");
            }

            @Override
            public void onClickRemove() {
                // Check User Kick permission
                if (adminPermissionManager != null && adminPermissionManager.hasPermission(
                        host.getLiveStreamingId(), 
                        sessionManager.getUser().getId(), 
                        com.live.luplive.live.model.AdminPermissionManager.PERM_USER_KICK)) {
                    JsonObject jsonObject = new JsonObject();
                    jsonObject.addProperty("position", position);
                    jsonObject.addProperty("liveUserMongoId", host.getId());
                    jsonObject.addProperty("liveStreamingId", host.getLiveStreamingId());
                    jsonObject.addProperty("removedUserID", seatItem.getUserId());
                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, jsonObject);
                    Log.d(TAG, "showAdminSeatControl: Removing user from seat " + position);
                    Toast.makeText(WatchAudioLiveActivity.this, "User removed from seat", Toast.LENGTH_SHORT).show();
                } else {
                    Toast.makeText(WatchAudioLiveActivity.this, "You don't have Kick User permission", Toast.LENGTH_SHORT).show();
                }
            }
        });
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == 9999 && audioRouteManager != null) {
            audioRouteManager.refresh();
            applyCurrentAudioRoute();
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

    private int userListPosition = -1;
    private PkAudioLiveUserRoot.UsersItem.SeatItem viewerListItem;
    private String pendingProfileUserId = null;



    private void getUser(String userId, int position, PkAudioLiveUserRoot.UsersItem.SeatItem seatItem) {
        customDialogClass.show();
        userListPosition = position;
        viewerListItem = seatItem;
        pendingProfileUserId = userId;
        try {
            JSONObject jsonObject = new JSONObject();
            jsonObject.put("fromUserId", sessionManager.getUser().getId());
            jsonObject.put("toUserId", userId);
            MySocketManager.getInstance().getSocket().emit(Const.EVENT_GET_USER, jsonObject);
        } catch (JSONException e) {
            e.printStackTrace();
            customDialogClass.dismiss();
        }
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
        Log.d(TAG, "endLive: ma jay che ==== ");
        new PopupBuilder(this).showLiveEndPopup(new PopupBuilder.OnMultiButtonPopupLister() {
            @Override
            public void onClickContinue() {
                confirmEndLive();
                sessionManager.setIsUserBackgroundLive(false);
                finish();
            }

            @Override
            public void onClickCancel() {
                if (checkOverlayDisplayPermission()) {
                    if (rtcEngine() != null) {
                        rtcEngine().muteLocalAudioStream(viewModel.isMuted);
                    }
                    sessionManager.setIsUserBackgroundLive(true);
                    sessionManager.saveUserAudioBgModel(host);
                    sessionManager.saveBooleanValue("isUserKeep", true);
                    startService(new Intent(WatchAudioLiveActivity.this, FloatingButtonService.class).putExtra("image", host.getImage()));
                    finish();
                } else {
                    requestOverlayDisplayPermission();
                }

            }
        });
    }

    private void confirmEndLive() {
        // #region debug-point F:watch-confirm-end
        JSONObject confirmEndData = new JSONObject();
        try {
            confirmEndData.put("selfPosition", selfPosition);
            confirmEndData.put("hostId", host != null ? host.getId() : "");
            confirmEndData.put("liveStreamingId", host != null ? host.getLiveStreamingId() : "");
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("F", "WatchAudioLiveActivity.confirmEndLive",
                "[DEBUG] watch confirmEndLive invoked", confirmEndData);
        // #endregion

        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("position", selfPosition);
        jsonObject.addProperty("liveUserMongoId", host.getId());
        jsonObject.addProperty("liveStreamingId", host.getLiveStreamingId());
        jsonObject.addProperty("userId", sessionManager.getUser().getId());
        jsonObject.addProperty("removedUserID", sessionManager.getUser().getId());

        MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, jsonObject);

        if (rtcEngine() != null) {
            rtcEngine().leaveChannel();
        }

        addLessView(false);
        sessionManager.saveBooleanValue("isUserKeep", false);
        BaseActivity.STATUS_LIVE = false;
        finish();

    }

    @Override
    protected void onDestroy() {
        // #region debug-point E:watch-destroy
        JSONObject debugData = new JSONObject();
        try {
            debugData.put("activity", WatchAudioLiveActivity.this.getClass().getSimpleName());
            debugData.put("activeLuckyBagId", activeLuckyBagId);
            debugData.put("lastShownId", lastLuckyBagResultShownId);
            debugData.put("isFinishing", isFinishing());
            debugData.put("isDestroyed", isDestroyed());
        } catch (Exception ignored) {
        }
        reportLuckyBagDebug("E", "WatchAudioLiveActivity.onDestroy",
                "[DEBUG] Watch onDestroy cleanup start", debugData);
        // #endregion
        super.onDestroy();
        MySocketManager.getInstance().removeAudioRoomHandler(audioRoomHandler);
        MySocketManager.getInstance().removeSocketConnectHandler(socketConnectHandler);
        
        // Remove music socket listener
        MySocketManager.getInstance().getSocket().off("roomMusicUpdate");
        MySocketManager.getInstance().getSocket().off(Const.EVENT_ADMIN_PERMISSION_UPDATE);
        
        // Reset share flag
        isShareInProgress = false;
        
        BaseActivity.STATUS_LIVE = false;

        if (audioRouteManager != null) {
            audioRouteManager.unregisterReceivers();
        }
        cancelPendingAudioRoute();

        if (audioRoomCoupleController != null) {
            audioRoomCoupleController.destroy();
        }

        clearLuckyBagState();

        comboHandler.removeCallbacksAndMessages(null);
        if (comboProgressAnimator != null) {
            comboProgressAnimator.cancel();
        }

    }

    public void onClickReport(View view) {
        new BottomSheetReport(this, host.getLiveUserId(), () -> {
            LayoutInflater inflater = getLayoutInflater();
            View layout = inflater.inflate(R.layout.toast_layout, findViewById(R.id.layout_custom_toast));
            Toast toast = new Toast(getApplicationContext());
            toast.setGravity(Gravity.CENTER_VERTICAL, 0, 0);
            toast.setDuration(Toast.LENGTH_LONG);
            toast.setView(layout);
            toast.show();

        });
    }

    @Override
    public void onFirstRemoteVideoDecoded(int uid, int width, int height, int elapsed) {
        Log.d(TAG, "onFirstRemoteVideoDecoded: elapsed ===== " + elapsed);
    }

    @Override
    public void onLeaveChannel(IRtcEngineEventHandler.RtcStats stats) {
        Log.d(TAG, "onLeaveChannel: stts" + stats);
        // #region debug-point F:watch-rtc-leave
        JSONObject leaveData = new JSONObject();
        try {
            leaveData.put("stats", String.valueOf(stats));
            leaveData.put("isFinishing", isFinishing());
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("F", "WatchAudioLiveActivity.onLeaveChannel",
                "[DEBUG] watch RTC leave channel", leaveData);
        // #endregion
        isRtcJoined = false;
        uuid = 0;
    }

    @Override
    public void onJoinChannelSuccess(String channel, int uid, int elapsed) {
        this.uuid = uid;
        this.isRtcJoined = true;
        Log.d(TAG, "onJoinChannelSuccess: isUserJoined  " + isUserJoined);
    }

    @Override
    public void onUserOffline(int uid, int reason) {
        Log.d(TAG, "onUserOffline: " + uid + " reason" + reason);
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                // removeRemoteUser(uid);
//                if (uid == 1) {
//                    endLive();
//                }
            }
        });
    }

    @Override
    public void onUserJoined(int uid, int elapsed) {
        Log.d(TAG, "onUserJoined: ma jay che =================================================================");
        Log.d(TAG, "onUserJoined: " + uid + "  elapsed" + elapsed);
        binding.rvSeat.setVisibility(VISIBLE);
        binding.mining.setVisibility(GONE);
        isUserJoined = true;
    }

    @Override
    public void onLastmileQuality(int quality) {

    }

    @Override
    public void onErr(int err) {

    }

    @Override
    public void onConnectionLost() {
        // #region debug-point F:watch-connection-lost
        JSONObject connectionLostData = new JSONObject();
        try {
            connectionLostData.put("isFinishing", isFinishing());
            connectionLostData.put("isDestroyed", isDestroyed());
            connectionLostData.put("isRtcJoined", isRtcJoined);
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("F", "WatchAudioLiveActivity.onConnectionLost",
                "[DEBUG] watch RTC connection lost", connectionLostData);
        // #endregion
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


    }

    @Override
    public void onRtcStats(IRtcEngineEventHandler.RtcStats stats) {
        if (!statsManager().isEnabled()) return;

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
        Log.d("onAudioVolumeIndication", "onAudioVolumeIndication: ============================ NEW SESSION ============================");

        Log.d("onAudioVolumeIndication", "onAudioVolumeIndication: speakers.length  " + speakers.length);
        Log.d("onAudioVolumeIndication", "onAudioVolumeIndication: totalVolume  " + totalVolume);


        runOnUiThread(() -> {
            if (totalVolume <= 0) return;

            for (IRtcEngineEventHandler.AudioVolumeInfo info : speakers) {
                Log.d("onAudioVolumeIndication", "onAudioVolumeIndication: uid " + info.uid);
                Log.d("onAudioVolumeIndication", "onAudioVolumeIndication: volumne" + info.volume);
                if (info.uid == 1 || info.uid == host.getAgoraUID()) {
                    Log.d("onAudioVolumeIndication", "onAudioVolumeIndication: host is speaking ");
                    info.uid = host.getAgoraUID();
//                    info.channelId = host.getChannel();

                    boolean isHostOnSeat = false;
                    if (host != null && host.getSeat() != null) {
                        for (PkAudioLiveUserRoot.UsersItem.SeatItem seat : host.getSeat()) {
                            if (seat.isReserved() && seat.getUserId() != null && seat.getUserId().equals(host.getLiveUserId())) {
                                isHostOnSeat = true;
                                break;
                            }
                        }
                    }

                    if (!isHostOnSeat) {
                        new Handler(Looper.getMainLooper()).postDelayed(new Runnable() {
                            @Override
                            public void run() {
                                binding.animationView1.setVisibility(GONE);
                            }
                        }, 1500);
                        binding.animationView1.setVisibility(VISIBLE);
                    } else {
                        binding.animationView1.setVisibility(GONE);
                        seatAdapter.onAudioVolumeIndicationSingle(info);
                    }

                } else {
                    if (isHost && info.uid == 0) {
                        Log.d(TAG, "onAudioVolumeIndication: I AM HOST");
                        info.uid = MY_UID;
//                        info.channelId = host.getChannel();

                    } else {
                        Log.d("onAudioVolumeIndication", "onAudioVolumeIndication: OTHER SPEAKING");
                    }
                    seatAdapter.onAudioVolumeIndicationSingle(info);
                }


                if (isHost && info.uid == 0) {

                }
            }

        });
    }


    @Override
    public void onActiveSpeaker(int uid) {

    }

    private android.os.Handler musicTrackerHandler = new android.os.Handler(android.os.Looper.getMainLooper());
    private Runnable musicTrackerRunnable = new Runnable() {
        @Override
        public void run() {
            if (!isMusicPaused && !currentPlayingMusicId.isEmpty() && rtcEngine() != null) {
                int currentPos = rtcEngine().getAudioMixingCurrentPosition();
                int totalDuration = cachedAudioDuration;
                
                // Fallback to Agora if parse failed
                if (totalDuration <= 0) totalDuration = rtcEngine().getAudioMixingDuration();
                
                if (totalDuration > 0 && activeMixerSheet != null && activeMixerSheet.isAdded()) {
                    int progress = (int) ((currentPos / (float) totalDuration) * 100);
                    String currentStr = formatMusicTime(currentPos);
                    String totalStr = formatMusicTime(totalDuration);
                    activeMixerSheet.updateProgress(progress, currentStr, totalStr);
                }

                // Current position save (loop)
                if (currentPos > 0) {
                    SharedPreferences prefs = getSharedPreferences("audio_player", MODE_PRIVATE);
                    prefs.edit().putInt(currentPlayingMusicId, currentPos).apply();
                }

                musicTrackerHandler.postDelayed(this, 1000);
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
                if (!currentPlayingMusicId.isEmpty()) {
                    SharedPreferences prefs = getSharedPreferences("audio_player", MODE_PRIVATE);
                    prefs.edit().remove(currentPlayingMusicId).apply();
                }
                // playNextMusic();
                
                if (activeMixerSheet != null && activeMixerSheet.isAdded()) {
                    activeMixerSheet.setCurrentTrack(null);
                }
                
                if (activeMusicAdapter != null) {
                    activeMusicAdapter.onMusicCompleted();
                }
            });
        } else if (state == 714) { // PLAYING
            runOnUiThread(() -> {
                if (pendingSeekToSavedPosition) {
                    pendingSeekToSavedPosition = false;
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
            // ✅ FIX: Channel joined is "<channel>audio" (see join token build above), so the
            // renewal token must use the SAME channel. Using host.getChannel() without the
            // "audio" suffix made Agora reject the token (error 110), breaking audio.
            String tkn = RtcTokenBuilderSample.mainWithUid(host.getChannel() + "audio",
                    sessionManager.getSetting().getAgoraKey(),
                    sessionManager.getSetting().getAgoraCertificate(),
                    MY_UID);
            rtcEngine().renewToken(tkn);
        } catch (Exception e) {
            Log.e(TAG, "onTokenPrivilegeWillExpire: renew failed", e);
        }

    }

    @Override
    public void onRequestToken() {
        Log.d(TAG, "onRequestToken: ");
        // ✅ FIX: Agora requests a new token when the current one is invalid/expired (error
        // 110). Previously empty, so audio publishing (when on a seat) silently failed.
        try {
            if (rtcEngine() != null && host != null) {
                String tkn = RtcTokenBuilderSample.mainWithUid(host.getChannel() + "audio",
                        sessionManager.getSetting().getAgoraKey(),
                        sessionManager.getSetting().getAgoraCertificate(),
                        MY_UID);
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

        String routeName = "Unknown";

        AudioManager audioManager = (AudioManager) getApplicationContext().getSystemService(Context.AUDIO_SERVICE);

        boolean isBluetooth =
                audioManager.isBluetoothScoOn() ||
                        audioManager.isBluetoothA2dpOn() ||
                        audioManager.isWiredHeadsetOn() && audioManager.getMode() == AudioManager.MODE_IN_COMMUNICATION;

        if (isBluetooth) {
            routeName = "Bluetooth";
        } else {
            switch (routing) {
                case Constants.AUDIO_ROUTE_DEFAULT:
                    routeName = "Default";
                    break;
                case Constants.AUDIO_ROUTE_HEADSET:
                    routeName = "Headset / Bluetooth (SDK no constant)";
                    break;
                case Constants.AUDIO_ROUTE_EARPIECE:
                    routeName = "Earpiece";
                    break;
                case Constants.AUDIO_ROUTE_SPEAKERPHONE:
                    routeName = "Speakerphone";
                    break;
                case Constants.AUDIO_ROUTE_LOUDSPEAKER:
                    routeName = "Loudspeaker";
                    break;
                case Constants.AUDIO_ROUTE_HEADSETNOMIC:
                    routeName = "Headset (No mic)";
                    break;
            }
        }

        Log.d("AUDIO ROUTE", "Audio route changed: " + routeName + " (routing=" + routing + ")");

        scheduleDebouncedAudioRoute(() -> {
            if (audioRouteManager == null) return;
            if (!audioRouteManager.isBluetoothConnected() && !audioRouteManager.isHeadphonesConnected()) {
                applySpeakerAudioRoute();
            } else {
                applyCurrentAudioRoute();
            }
        });
    }


    @Override
    public void finish() {
        // #region debug-point F:watch-finish
        JSONObject finishData = new JSONObject();
        try {
            finishData.put("isDestroyed", isDestroyed());
        } catch (JSONException ignored) {
        }
        reportAudioRoomLagDebug("F", "WatchAudioLiveActivity.finish",
                "[DEBUG] watch finish invoked", finishData);
        // #endregion
        super.finish();
        statsManager().clearAllData();
    }

    private void ensureSpeakerphone() {
        if (rtcEngine() != null) rtcEngine().setEnableSpeakerphone(true);
        AudioManager am = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        if (am != null) {
            am.setMode(AudioManager.MODE_IN_COMMUNICATION);
            am.setSpeakerphoneOn(true);
        }
    }

    private void normalizePlaybackVolume() {
        if (rtcEngine() != null) {
            // 100 = default. Use 120–200 if you want a bit louder playback for all remotes.
            rtcEngine().adjustPlaybackSignalVolume(250);
        }
    }

    private AudioMixerBottomSheet activeMixerSheet = null;
    private int cachedAudioDuration = 0;
    private boolean pendingSeekToSavedPosition = false;

    private int parseDurationToMs(String durationStr) {
        if (durationStr == null || !durationStr.contains(":")) return 0;
        String[] parts = durationStr.split(":");
        try {
            if (parts.length == 2) {
                return (Integer.parseInt(parts[0]) * 60 + Integer.parseInt(parts[1])) * 1000;
            } else if (parts.length == 3) {
                return (Integer.parseInt(parts[0]) * 3600 + Integer.parseInt(parts[1]) * 60 + Integer.parseInt(parts[2])) * 1000;
            }
        } catch (Exception ignored) {}
        return 0;
    }

    private void showMusicPlayerDialog() {
        boolean isRoomCreator = host.getLiveUserId() != null &&
                host.getLiveUserId().equals(sessionManager.getUser().getId());
                
        boolean hasMusicPerm = adminPermissionManager != null && 
                adminPermissionManager.hasPermission(host.getLiveStreamingId(), sessionManager.getUser().getId(), com.live.luplive.live.model.AdminPermissionManager.PERM_MUSIC);

        // Dismiss any existing sheet first
        if (activeMixerSheet != null && activeMixerSheet.isAdded()) {
            activeMixerSheet.dismiss();
        }

        activeMixerSheet = com.live.luplive.live.bottomsheet.AudioMixerBottomSheet.Companion
                .newInstance(addedMusicList);

        // Play / Pause callback
        activeMixerSheet.setOnPlayPauseClicked(music -> {
            if (!isRoomCreator && !hasMusicPerm) {
                Toast.makeText(WatchAudioLiveActivity.this, "Only room creator and admins can play music", Toast.LENGTH_SHORT).show();
                return;
            }
            if (music != null) {
                playMusic(music);
                if (activeMixerSheet != null) {
                    activeMixerSheet.setPlaying(!isMusicPaused);
                }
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
                rtcEngine().adjustAudioMixingVolume(vol);
            }
        });

        // Effect selection
        activeMixerSheet.setOnEffectSelected(effectName -> {
            if (rtcEngine() == null) return;
            // Reset to default first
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
        
        activeMixerSheet.setOnSeekToRequested(progress -> {
            if (rtcEngine() != null) {
                int totalDuration = cachedAudioDuration > 0 ? cachedAudioDuration : rtcEngine().getAudioMixingDuration();
                if (totalDuration > 0) {
                    int seekPos = (int) (totalDuration * (progress / 100f));
                    rtcEngine().setAudioMixingPosition(seekPos);
                    
                    SharedPreferences prefs = getSharedPreferences("audio_player", MODE_PRIVATE);
                    prefs.edit().putInt(currentPlayingMusicId, seekPos).apply();
                }
            }
        });

        // Add music button inside sheet
        activeMixerSheet.getView(); // inflate guard — handled inside sheet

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
            // Sync back to sheet
            if (activeMixerSheet != null) {
                activeMixerSheet.updatePlaylist(addedMusicList);
            }
            Log.d(TAG, "Watcher picked music: " + music.getName());
        });

        activeMixerSheet.setOnIntelligentAudioToggled(enabled -> {
            if (rtcEngine() == null) return;
            rtcEngine().setParameters("{\"che.audio.enable.nsng\":" + enabled + "}");
            rtcEngine().setParameters("{\"che.audio.enable.agc\":" + enabled + "}");
        });

        activeMixerSheet.setOnPitchChanged(pitch -> {
            if (rtcEngine() == null) return;
            double agoraPitch = 1.0 + (pitch * 0.125);
            rtcEngine().setLocalVoicePitch(agoraPitch);
        });

        // Sync current playing state
        if (!currentPlayingMusicId.isEmpty()) {
            MusicModel current = null;
            for (MusicModel m : addedMusicList) {
                if (m.getId().equals(currentPlayingMusicId)) { current = m; break; }
            }
            if (current != null) {
                final MusicModel finalCurrent = current;
                activeMixerSheet.setCurrentTrack(finalCurrent);
                activeMixerSheet.setPlaying(!isMusicPaused);
            }
        }

        activeMixerSheet.show(getSupportFragmentManager(),
                com.live.luplive.live.bottomsheet.AudioMixerBottomSheet.TAG);
    }
    
    private void showAddMusicDialog(AddedMusicAdapter addedAdapter, TextView tvEmptyMessage, RecyclerView rvAddedMusicList) {
        Dialog dialog = new Dialog(this);
        dialog.setContentView(R.layout.dialog_add_music);
        dialog.getWindow().setLayout(ViewGroup.LayoutParams.MATCH_PARENT, 
                                      ViewGroup.LayoutParams.WRAP_CONTENT);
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
                    music.setAdded(false);
                    // Remove by ID to handle reference differences
                    addedMusicList.removeIf(m -> m.getId().equals(music.getId()));
                } else {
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
            
            // Update added music adapter
            if (addedAdapter != null) {
                addedAdapter.setAddedMusicList(addedMusicList);
            }
            
            // Show/hide empty message
            if (addedMusicList.isEmpty()) {
                if (tvEmptyMessage != null) tvEmptyMessage.setVisibility(View.VISIBLE);
                if (rvAddedMusicList != null) rvAddedMusicList.setVisibility(View.GONE);
            } else {
                if (tvEmptyMessage != null) tvEmptyMessage.setVisibility(View.GONE);
                if (rvAddedMusicList != null) rvAddedMusicList.setVisibility(View.VISIBLE);
            }
            
            showMusicPlayerDialog();
        });
        
        dialog.show();
    }
    
    private void playMusic(MusicModel music) {
        try {
            // ✅ Resume if same song was paused
            if (isMusicPaused && currentPlayingMusicId.equals(music.getId())) {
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
            if (!isMusicPaused && !currentPlayingMusicId.isEmpty() && currentPlayingMusicId.equals(music.getId())) {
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
            if (!currentPlayingMusicId.isEmpty()) {
                if (rtcEngine() != null) rtcEngine().stopAudioMixing();
            }

            // ✅ Set state immediately so UI can update
            currentPlayingMusicId = music.getId();
            currentPlayingMusicName = music.getName();
            isMusicPaused = false;

            // ✅ Calculate duration from parsed string instead of relying on Agora's buggy getAudioMixingDuration
            cachedAudioDuration = parseDurationToMs(music.getDuration());
            pendingSeekToSavedPosition = true; // Mark that we need to load saved state on first PLAYING callback

            final String musicPath = music.getPath();
            final String musicName = music.getName();

            // ✅ Validate file path before playing (mirrors host behavior) so an
            // invalid/missing file gives clear feedback instead of failing silently.
            if (musicPath == null || musicPath.isEmpty()) {
                runOnUiThread(() -> Toast.makeText(this, "Invalid music path", Toast.LENGTH_SHORT).show());
                currentPlayingMusicId = "";
                isMusicPaused = false;
                pendingSeekToSavedPosition = false;
                return;
            }

            File musicFile = new File(musicPath);
            if (!musicFile.exists()) {
                runOnUiThread(() -> Toast.makeText(this, "Music file not found on device", Toast.LENGTH_SHORT).show());
                currentPlayingMusicId = "";
                isMusicPaused = false;
                pendingSeekToSavedPosition = false;
                return;
            }

            if (rtcEngine() != null) {
                int result = rtcEngine().startAudioMixing(musicPath, false, -1, 1);
                Log.d(TAG, "playMusic: startAudioMixing result=" + result);
                
                if (result == 0) {
                    runOnUiThread(() -> {
                        Toast.makeText(this, "Playing: " + musicName, Toast.LENGTH_SHORT).show();
                        emitMusicUpdate(music);
                    });
                } else {
                    runOnUiThread(() -> Toast.makeText(this, "Music error: " + result, Toast.LENGTH_SHORT).show());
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
            if (!currentPlayingMusicId.isEmpty()) {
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
        // Check permission
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            if (ContextCompat.checkSelfPermission(this,
                    Manifest.permission.READ_MEDIA_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(this,
                        new String[]{Manifest.permission.READ_MEDIA_AUDIO},
                        REQUEST_CODE_READ_STORAGE);
                return;
            }
        } else {
            if (ContextCompat.checkSelfPermission(this,
                    Manifest.permission.READ_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(this,
                        new String[]{Manifest.permission.READ_EXTERNAL_STORAGE},
                        REQUEST_CODE_READ_STORAGE);
                return;
            }
        }

        List<MusicModel> musicList = new ArrayList<>();

        Uri uri = MediaStore.Audio.Media.EXTERNAL_CONTENT_URI;
        String[] projection = {
                MediaStore.Audio.Media._ID,
                MediaStore.Audio.Media.DISPLAY_NAME,
                MediaStore.Audio.Media.DATA,
                MediaStore.Audio.Media.DURATION
        };

        String selection = MediaStore.Audio.Media.IS_MUSIC + "!= 0";
        Cursor cursor = getContentResolver().query(uri, projection, selection, null, MediaStore.Audio.Media.DISPLAY_NAME + " ASC");

        if (cursor != null) {
            while (cursor.moveToNext()) {
                String id = cursor.getString(0);
                String name = cursor.getString(1);
                String path = cursor.getString(2);
                long durationMs = cursor.getLong(3);

                // Skip invalid or very short files
                if (durationMs < 1000 || path == null || path.isEmpty()) continue;

                String duration = String.format(java.util.Locale.ENGLISH, "%02d:%02d",
                        TimeUnit.MILLISECONDS.toMinutes(durationMs),
                        TimeUnit.MILLISECONDS.toSeconds(durationMs) % 60);

                MusicModel model = new MusicModel(id, name, path, duration, durationMs);
                // ✅ Restore isAdded state from activity-level addedMusicList
                for (MusicModel added : addedMusicList) {
                    if (added.getId().equals(id)) {
                        model.setAdded(true);
                        break;
                    }
                }
                musicList.add(model);
            }
            cursor.close();
        }

        adapter.setMusicList(musicList);
    }

    private void emitMusicUpdate(MusicModel music) {
        try {
            JSONObject jsonObject = new JSONObject();
            jsonObject.put("liveStreamingId", host.getLiveStreamingId());
            jsonObject.put("musicId", music.getId());
            jsonObject.put("musicName", music.getName());
            jsonObject.put("musicPath", music.getPath());
            jsonObject.put("action", music.isAdded() ? "add" : "remove");
            
            MySocketManager.getInstance().getSocket().emit("roomMusicUpdate", jsonObject);

            // NOTE: Do NOT start/stop Agora audio mixing here. playMusic() already
            // started playback before calling this; re-invoking startAudioMixing()
            // restarted the track and caused glitchy/incorrect playback. Only
            // broadcast the change and keep the current-track label in sync.
            if (music.isAdded()) {
                currentPlayingMusicName = music.getName();
            } else if (currentPlayingMusicName.equals(music.getName())) {
                currentPlayingMusicName = "";
            }
        } catch (JSONException e) {
            e.printStackTrace();
        }
    }

    private void showCoinRain() {
        com.live.luplive.utils.LuckyBagUiHelper.showCoinRain(this, (android.view.ViewGroup) binding.getRoot());
    }

    private void openLuckyBagCreate() {
        if (host == null) return;
        new com.live.luplive.live.bottomsheet.BottomSheetLuckyBagCreate(
                WatchAudioLiveActivity.this,
                host.getLiveStreamingId(),
                host.getId()
        );
    }

    private void requestRoomInfo() {
        if (host == null || host.getLiveStreamingId() == null) return;
        try {
            org.json.JSONObject data = new org.json.JSONObject();
            data.put("liveStreamingId", host.getLiveStreamingId());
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
            if (response.has("members") && host != null) {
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
                        }
                    }
                }
                host.setMembers(memberIds);
                
                // Update Join button visibility
                updateJoinButtonVisibility();
            }
        } catch (Exception e) {
            Log.e(TAG, "Error handling room info response", e);
        }
    }

    private void updateMemberButtonState() {
        if (host == null || sessionManager == null) return;

        TextView btnJoinMember = findViewById(R.id.btnJoinMember);
        if (btnJoinMember == null) return;

        String currentUserId = sessionManager.getUser().getId();
        boolean isOwner = host.getLiveUserId().equals(currentUserId);

        if (isOwner) {
            btnJoinMember.setVisibility(View.GONE);
            return;
        }

        boolean isMember = isUserInMembersList(host.getMembers(), currentUserId);
        btnJoinMember.setVisibility(View.VISIBLE);
        btnJoinMember.setEnabled(true);
        btnJoinMember.setAlpha(1.0f);

        if (isMember) {
            btnJoinMember.setText("Leave");
            btnJoinMember.setOnClickListener(v -> leaveAsRoomMember());
        } else {
            btnJoinMember.setText("Join Now");
            btnJoinMember.setOnClickListener(v -> joinAsRoomMember());
        }
    }

    private void updateJoinButtonVisibility() {
        updateMemberButtonState();
    }

    private void handleRoomMemberJoined(Object[] args) {
        runOnUiThread(() -> {
            try {
                JSONObject data = (JSONObject) args[0];
                String userId = data.getString("userId");
                String roomId = data.getString("liveStreamingId");

                if (host != null && roomId.equals(host.getLiveStreamingId())) {
                    if (host.getMembers() == null) {
                        host.setMembers(new ArrayList<>());
                    }
                    if (!isUserInMembersList(host.getMembers(), userId)) {
                        host.getMembers().add(userId);
                    }
                    updateJoinButtonVisibility();

                    // Realtime active-user list update (so newly joined user
                    // appears immediately in the "active user" bottom sheet).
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

                if (host != null && roomId.equals(host.getLiveStreamingId()) && host.getMembers() != null) {
                    List<String> updatedMembers = new ArrayList<>();
                    for (String memberId : host.getMembers()) {
                        if (!userId.equalsIgnoreCase(memberId)) {
                            updatedMembers.add(memberId);
                        }
                    }
                    host.setMembers(updatedMembers);
                    updateJoinButtonVisibility();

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

            // Build / refresh the realtime list with the fields the bottom sheet
            // adapter consumes, ensuring the new user is marked as "joined" so
            // it survives the host filter.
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
            String hostId = host != null ? host.getLiveUserId() : "";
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
            // Replace if user already exists (avoid duplicates from
            // initial viewer payload + realtime event).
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
            if (jsonArray == null || host == null) return;
            finalArray = new JSONArray();
            String hostId = host.getLiveUserId();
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
        if (isFinishing() || isDestroyed() || binding == null || host == null) {
            return;
        }
        JSONArray sourceUsers = buildActiveUserBottomSheetData();
        java.util.LinkedHashMap<String, JSONObject> uniqueUserMap = new java.util.LinkedHashMap<>();
        for (int i = 0; i < sourceUsers.length(); i++) {
            JSONObject user = sourceUsers.optJSONObject(i);
            if (user == null) {
                continue;
            }
            String userId = user.optString("userId");
            if (!TextUtils.isEmpty(userId)) {
                uniqueUserMap.put(userId, user);
            }
        }
        String currentUserId = sessionManager != null && sessionManager.getUser() != null
                ? sessionManager.getUser().getId() : "";
        String hostId = host.getLiveUserId();

        if (!TextUtils.isEmpty(currentUserId) && !uniqueUserMap.containsKey(currentUserId) && sessionManager != null && sessionManager.getUser() != null) {
            JSONObject selfUser = new JSONObject();
            try {
                selfUser.put("userId", currentUserId);
                selfUser.put("name", sessionManager.getUser().getName() != null ? sessionManager.getUser().getName() : "");
                selfUser.put("image", sessionManager.getUser().getImage() != null ? sessionManager.getUser().getImage() : "");
                selfUser.put("country", sessionManager.getUser().getCountry() != null ? sessionManager.getUser().getCountry() : "");
                selfUser.put("gender", sessionManager.getUser().getGender() != null ? sessionManager.getUser().getGender() : "");
                selfUser.put("avatarFrameImage", sessionManager.getUser().getAvatarFrameImage() != null ? sessionManager.getUser().getAvatarFrameImage() : "");
                uniqueUserMap.put(currentUserId, selfUser);
            } catch (JSONException e) {
                Log.e(TAG, "Error building self user for count", e);
            }
        }

        java.util.List<JSONObject> audiences = new java.util.ArrayList<>();
        for (JSONObject user : uniqueUserMap.values()) {
            if (user != null && !hostId.equals(user.optString("userId"))) {
                audiences.add(user);
            }
        }

        int totalCount = uniqueUserMap.size();
        binding.tvViewUserCount.setText(String.valueOf(totalCount));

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

    private void joinAsRoomMember() {
        if (host == null || sessionManager == null) return;
        TextView btnJoinMember = findViewById(R.id.btnJoinMember);
        if (btnJoinMember != null) {
            btnJoinMember.setEnabled(false);
            btnJoinMember.setAlpha(0.5f);
        }
        
        try {
            org.json.JSONObject data = new org.json.JSONObject();
            data.put("liveStreamingId", host.getLiveStreamingId());
            data.put("userId", sessionManager.getUser().getId());
            
            MySocketManager.getInstance().getSocket().emit("joinRoomMember", data, (io.socket.client.Ack) args -> {
                runOnUiThread(() -> {
                    if (args.length > 0 && args[0] instanceof org.json.JSONObject) {
                        org.json.JSONObject response = (org.json.JSONObject) args[0];
                        boolean success = response.optBoolean("status", false);
                        if (success) {
                            Toast.makeText(WatchAudioLiveActivity.this, "Joined as member!", Toast.LENGTH_SHORT).show();
                            requestRoomInfo();
                        } else {
                            String message = response.optString("message", "Failed to join room member list");
                            Log.e(TAG, "joinRoomMember failed: " + message);
                            Toast.makeText(WatchAudioLiveActivity.this, message, Toast.LENGTH_SHORT).show();
                            if (btnJoinMember != null) {
                                btnJoinMember.setEnabled(true);
                                btnJoinMember.setAlpha(1.0f);
                            }
                        }
                    } else {
                        if (btnJoinMember != null) {
                            btnJoinMember.setEnabled(true);
                            btnJoinMember.setAlpha(1.0f);
                        }
                    }
                });
            });
        } catch (Exception e) {
            Log.e(TAG, "Error emitting joinRoomMember", e);
            if (btnJoinMember != null) {
                btnJoinMember.setEnabled(true);
                btnJoinMember.setAlpha(1.0f);
            }
        }
    }

    private void leaveAsRoomMember() {
        if (host == null || sessionManager == null) return;
        TextView btnJoinMember = findViewById(R.id.btnJoinMember);
        if (btnJoinMember != null) {
            btnJoinMember.setEnabled(false);
            btnJoinMember.setAlpha(0.5f);
        }

        try {
            org.json.JSONObject data = new org.json.JSONObject();
            data.put("liveStreamingId", host.getLiveStreamingId());
            data.put("userId", sessionManager.getUser().getId());

            MySocketManager.getInstance().getSocket().emit("leaveRoomMember", data, (io.socket.client.Ack) args -> {
                runOnUiThread(() -> {
                    if (args.length > 0 && args[0] instanceof org.json.JSONObject) {
                        org.json.JSONObject response = (org.json.JSONObject) args[0];
                        boolean success = response.optBoolean("status", false);
                        String message = response.optString("message", success ? "Left room membership" : "Failed to leave membership");
                        if (!success) {
                            Log.e(TAG, "leaveRoomMember failed: " + message);
                        }
                        Toast.makeText(WatchAudioLiveActivity.this, message, Toast.LENGTH_SHORT).show();
                        if (success) {
                            if (host.getMembers() != null) {
                                List<String> updatedMembers = new ArrayList<>();
                                String myUserId = sessionManager.getUser().getId();
                                for (String memberId : host.getMembers()) {
                                    if (!myUserId.equalsIgnoreCase(memberId)) {
                                        updatedMembers.add(memberId);
                                    }
                                }
                                host.setMembers(updatedMembers);
                            }
                            updateMemberButtonState();
                            requestRoomInfo();
                        } else if (btnJoinMember != null) {
                            btnJoinMember.setEnabled(true);
                            btnJoinMember.setAlpha(1.0f);
                        }
                    } else if (btnJoinMember != null) {
                        btnJoinMember.setEnabled(true);
                        btnJoinMember.setAlpha(1.0f);
                    }
                });
            });
        } catch (Exception e) {
            Log.e(TAG, "Error emitting leaveRoomMember", e);
            if (btnJoinMember != null) {
                btnJoinMember.setEnabled(true);
                btnJoinMember.setAlpha(1.0f);
            }
        }
    }
}
