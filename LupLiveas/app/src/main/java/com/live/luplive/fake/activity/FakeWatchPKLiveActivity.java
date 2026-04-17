package com.live.luplive.fake.activity;

import android.content.Intent;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.View;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModelProvider;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.engine.DiskCacheStrategy;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityWatchFakePkliveBinding;
import com.live.luplive.fake.utils.FakeGiftRoot;
import com.live.luplive.fake.utils.GiftItemQueue;
import com.live.luplive.guestuser.activity.GuestActivity;
import com.live.luplive.live.bottomsheet.BottomSheetGameCasino;
import com.live.luplive.live.bottomsheet.BottomSheetGameList;
import com.live.luplive.live.bottomsheet.BottomSheetGameTeenPatti;
import com.live.luplive.live.bottomsheet.DialogGame;
import com.live.luplive.live.fragment.EmojiBottomSheetFragment;
import com.live.luplive.live.model.GiftRoot;
import com.live.luplive.live.model.LiveStramComment;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.live.viewModel.EmojiSheetViewModel;
import com.live.luplive.live.viewModel.HostLiveViewModel;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.socket.MySocketManager;
import com.live.luplive.utils.Demo_contents;
import com.live.luplive.viewModel.ViewModelFactory;
import com.google.gson.Gson;
import com.opensource.svgaplayer.SVGADrawable;
import com.opensource.svgaplayer.SVGADynamicEntity;
import com.opensource.svgaplayer.SVGAImageView;
import com.opensource.svgaplayer.SVGAParser;
import com.opensource.svgaplayer.SVGAVideoEntity;

import java.io.File;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.net.URL;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Calendar;
import java.util.HashSet;
import java.util.LinkedList;
import java.util.List;
import java.util.Queue;
import java.util.Random;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;

import io.branch.indexing.BranchUniversalObject;
import io.branch.referral.util.ContentMetadata;
import io.branch.referral.util.LinkProperties;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class FakeWatchPKLiveActivity extends BaseActivity {

    private static final String TAG = "FakeWatchPKLiveActivity";


    private ActivityWatchFakePkliveBinding binding;
    private HostLiveViewModel viewModel;
    private EmojiSheetViewModel giftViewModel;
    private EmojiBottomSheetFragment emojiBottomsheetFragment;

    private PkAudioLiveUserRoot.UsersItem host;

    private final Queue<GiftItemQueue> giftQueue = new LinkedList<>();

    private boolean isGiftShowing = false;

    private int currentLeftPoints = 0;
    private int currentRightPoints = 0;

    private static final String[] GIRL_NAMES = {
            "Sophia", "Emma", "Olivia", "Ava", "Isabella",
            "Mia", "Amelia", "Harper", "Evelyn", "Abigail",
            "Ella", "Scarlett", "Grace", "Chloe", "Lily"
    };

    private static final List<String> RANDOM_PROFILE_URLS = Arrays.asList(
            "https://images.unsplash.com/photo-1581588636584-5c447d2c9d97?q=80&w=1998&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
            "https://images.unsplash.com/photo-1467632499275-7a693a761056?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjZ8fGhvdCUyMGJpa2luaXxlbnwwfHwwfHx8MA%3D%3D",
            "https://images.unsplash.com/photo-1606792109910-340f5e672ccd?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mjh8fGhvdCUyMGJpa2luaXxlbnwwfHwwfHx8MA%3D%3D",
            "https://images.unsplash.com/photo-1520065949650-380765513210?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Njd8fGhvdCUyMGJpa2luaXxlbnwwfHwwfHx8MA%3D%3D",
            "https://images.unsplash.com/photo-1583058905141-deef2de746bb?ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&ixlib=rb-1.2.1&auto=format&fit=crop&w=888&q=80",
            "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&auto=format&fit=crop&q=60"
    );

    private final Handler commentHandler = new Handler(Looper.getMainLooper());
    private final Handler giftHandler = new Handler(Looper.getMainLooper());
    private CountDownTimer countdownTimer;
    private int giftCount = 0;
    private List<FakeGiftRoot> giftRootList = new ArrayList<>();
    long animationDurationMillis;
    private final Handler pointsHandler = new Handler(Looper.getMainLooper());
    private final Random pointsRandom = new Random();

    // Keep growth smooth (tweak as you like)
    private static final int MIN_STEP = 5;
    private static final int MAX_STEP = 25;
    private static final int GAP_MIN = 30;
    private static final int GAP_MAX = 50;


    /** Bump both sides upward by small random steps, never equal after update. */
    /** Bump both sides upward by small random steps, then shape the gap into [30..50]. */
    private void bumpPointsRandomly() {
        int dl = MIN_STEP + pointsRandom.nextInt(MAX_STEP - MIN_STEP + 1);
        int dr = MIN_STEP + pointsRandom.nextInt(MAX_STEP - MIN_STEP + 1);

        // Avoid identical growth in a tick (just to keep things lively)
        if (dl == dr) {
            if (pointsRandom.nextBoolean()) dl++;
            else dr++;
        }

        currentLeftPoints  += dl;
        currentRightPoints += dr;

        // --- Gap shaping: keep |L-R| in [GAP_MIN, GAP_MAX] without ever decreasing totals ---
        int diff = Math.abs(currentLeftPoints - currentRightPoints);

        // Pick who's currently leading/trailing
        boolean leftLeads = currentLeftPoints >= currentRightPoints;
        int targetExtra; // how much to add to fix the gap

        if (diff < GAP_MIN) {
            // Gap too small → widen it by adding to the leader
            // add the shortfall + a tiny 0..2 jitter so it doesn't look mechanical
            targetExtra = (GAP_MIN - diff) + pointsRandom.nextInt(3);
            if (leftLeads) currentLeftPoints += targetExtra;
            else           currentRightPoints += targetExtra;
        } else if (diff > GAP_MAX) {
            // Gap too big → close it by adding to the trailer
            targetExtra = (diff - GAP_MAX);
            if (leftLeads) currentRightPoints += targetExtra;
            else           currentLeftPoints  += targetExtra;
        }

        // Ensure not equal (strictly avoid ties)
        if (currentLeftPoints == currentRightPoints) {
            if (pointsRandom.nextBoolean()) currentLeftPoints++;
            else                            currentRightPoints++;
        }

        // Update UI
        binding.pkHostLayout.setPoints(currentLeftPoints, currentRightPoints);
    }


    private final Runnable randomPointsRunnable = new Runnable() {
        @Override
        public void run() {
            bumpPointsRandomly();              // always increase, never equal
            pointsHandler.postDelayed(this, 3000); // every 3s
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_watch_fake_pklive);

        viewModel = new ViewModelProvider(this, new ViewModelFactory(new HostLiveViewModel())).get(HostLiveViewModel.class);
        giftViewModel = new ViewModelProvider(this, new ViewModelFactory(new EmojiSheetViewModel())).get(EmojiSheetViewModel.class);
        viewModel.initLister();

        emojiBottomsheetFragment = new EmojiBottomSheetFragment();
        giftViewModel.initEmojiSheet(this);
        giftViewModel.getGiftCategory();
        giftRootList = Demo_contents.getRandomGiftList();

        handleIntentData();

    }

    private void playNextGiftAnimation() {
        GiftItemQueue gift = giftQueue.poll();
        if (gift == null) {
            isGiftShowing = false;
            return;
        }

        isGiftShowing = true;

        if (gift.type == GiftItemQueue.Type.IMAGE || gift.type == GiftItemQueue.Type.GIF) {
            binding.imgGift.setVisibility(View.VISIBLE);
            if (!isDestroyed() && !isFinishing()) {
                Glide.with(this)
                        .asGif()
                        .load(gift.resId)
                        .into(binding.imgGift);
            }

            giftHandler.postDelayed(() -> {
                binding.imgGift.setVisibility(View.GONE);
                isGiftShowing = false;
                playNextGiftAnimation();
            }, 4000);

        } else if (gift.type == GiftItemQueue.Type.SVGA) {
            playRawSvgaAnimation(gift.resId, binding.svgaImage, () -> {
                isGiftShowing = false;
                playNextGiftAnimation();
            });
        }
    }


    private void handleIntentData() {
        Intent intent = getIntent();
        String dataStr = intent.getStringExtra(Const.DATA);
        if (dataStr != null && !dataStr.isEmpty()) {
            host = new Gson().fromJson(dataStr, PkAudioLiveUserRoot.UsersItem.class);
            initView();
            initListeners();
        }
    }

    private void initView() {
        viewModel.liveStramCommentAdapter.addSingleComment(null);
        viewModel.liveStramCommentAdapter.addSingleComment(new LiveStramComment("", sessionManager.getUser(), true, null, "", "comment", ""));
        binding.rvComments.setAdapter(viewModel.liveStramCommentAdapter);
        commentHandler.postDelayed(commentRunnable, 4000);
//        giftHandler.postDelayed(giftRunnable, 5000);

        binding.tvName.setText(host.getName());

        String uniqueId = host.getUniqueId();

        if (uniqueId == null || uniqueId.trim().isEmpty()) {
            uniqueId = String.format("%08d", new Random().nextInt(100_000_000)); // Random 8-digit number
        }

        binding.tvUniqueId.setText(getString(R.string.id) + uniqueId);

        Glide.with(this).load(host.getImage()).circleCrop().into(binding.imgProfile);
        if (host.getPkVideoArray() != null && host.getPkVideoArray().size() >= 2) {
            binding.pkHostLayout.setPlayerLeft(host.getPkVideoArray().get(0));
            binding.pkHostLayout.setPlayerRight(host.getPkVideoArray().get(1));

            binding.pkHostLayout.setHostNameLeft(host.getName());
            binding.pkHostLayout.setHostImageLeft(host.getImage());

            String rightImage = pickRandomUrl(new HashSet<>(Arrays.asList(host.getImage())));
            binding.pkHostLayout.setHostNameRight(getRandomGirlName());
            binding.pkHostLayout.setHostImageRight(rightImage);
            Glide.with(this).load(rightImage).preload();
        }
        binding.pkHostLayout.setPoints(0, 0);
        binding.pkHostLayout.playEntranceAnimation();

        setUpTimer();
        showEntryAnimation();
        giftHandler.postDelayed(giftRunnable, 3000);

        pointsHandler.post(randomPointsRunnable);
    }

    private String getRandomGirlName() {
        Random random = new Random();
        int index = random.nextInt(GIRL_NAMES.length);
        return GIRL_NAMES[index];
    }


    private void initListeners() {
        binding.lytHost.setOnClickListener(v -> startActivity(new Intent(this, GuestActivity.class).putExtra(Const.USERID, host.getId())));

        binding.btnSend.setOnClickListener(v -> {
            String comment = binding.etComment.getText().toString();
            if (!comment.isEmpty()) {
                viewModel.liveStramCommentAdapter.addSingleComment(new LiveStramComment(comment, sessionManager.getUser(), false, host.getLiveStreamingId(), "", "comment", ""));
                binding.rvComments.scrollToPosition(0);
                binding.etComment.setText("");
            }
        });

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

        binding.giftBtn.setOnClickListener(v -> {
            if (!emojiBottomsheetFragment.isAdded()) {
                emojiBottomsheetFragment.show(getSupportFragmentManager(), "emojifragfmetn");
            }
        });

        binding.imgShare.setOnClickListener(v -> {
            binding.imgShare.setEnabled(false);
            BranchUniversalObject buo = new BranchUniversalObject().setCanonicalIdentifier("content/12345").setTitle("Watch Live Video").setContentDescription("By : " + host.getName()).setContentImageUrl(host.getImage()).setContentMetadata(new ContentMetadata().addCustomMetadata("type", "LIVE").addCustomMetadata(Const.DATA, new Gson().toJson(host)));

            LinkProperties lp = new LinkProperties().setChannel("facebook").setFeature("sharing").setCampaign("content 123 launch").setStage("new user")
                    .addControlParameter("", "").addControlParameter("", Long.toString(Calendar.getInstance().getTimeInMillis()));

            buo.generateShortUrl(this, lp, (url, error) -> {
                try {
                    Intent shareIntent = new Intent(Intent.ACTION_SEND);
                    shareIntent.setType("text/plain");
                    String shareMessage = url;
                    shareIntent.putExtra(Intent.EXTRA_TEXT, shareMessage);
                    startActivity(Intent.createChooser(shareIntent, getString(R.string.choose_one)));
                    binding.imgShare.setEnabled(true);
                } catch (Exception e) {
                    e.printStackTrace();
                }
            });
        });

        giftViewModel.finalGift.observe(this, giftItem -> {
            if (giftItem != null) {
                double totalCoin = giftItem.getCoin() * giftItem.getCount();
                if (sessionManager.getUser().getDiamond() < totalCoin) {
                    Toast.makeText(FakeWatchPKLiveActivity.this, "You not have enough diamonds to send gift", Toast.LENGTH_SHORT).show();
                    return;
                }

                getCoin(giftItem);

                String finalGiftLink = null;
                List<GiftRoot.GiftItem> giftItemList = sessionManager.getGiftsList(giftItem.getCategory());
                for (int i = 0; i < giftItemList.size(); i++) {
                    if (giftItem.getId().equals(giftItemList.get(i).getId())) {
                        finalGiftLink = BuildConfig.BASE_URL + giftItemList.get(i).getImage();
                    }
                }

                if (giftItem.getType() == 2) {
                    binding.svgaImage.setVisibility(View.VISIBLE);
                    SVGAImageView imageView = binding.svgaImage;
                    SVGAParser parser = new SVGAParser(FakeWatchPKLiveActivity.this);
                    try {
                        parser.decodeFromURL(new URL(finalGiftLink), new SVGAParser.ParseCompletion() {
                            @Override public void onComplete(@NonNull SVGAVideoEntity e) {
                                if (isFinishing() || isDestroyed()) return;
                                imageView.setImageDrawable(new SVGADrawable(e));
                                imageView.startAnimation();
                                giftHandler.postDelayed(() -> {
                                    if (!isFinishing() && !isDestroyed()) {
                                        binding.svgaImage.setVisibility(View.GONE);
                                        binding.svgaImage.clear();
                                    }
                                }, 5000);
                            }

                            @Override
                            public void onError() {

                            }
                        }, new SVGAParser.PlayCallback() {
                            @Override
                            public void onPlay(@NonNull List<? extends File> list) {
                            }
                        });

                    } catch (MalformedURLException e) {
                        e.printStackTrace();
                    }

                } else {
                    binding.imgGift.setVisibility(View.VISIBLE);
                    Glide.with(this).load(finalGiftLink).diskCacheStrategy(DiskCacheStrategy.ALL).into(binding.imgGift);
                    giftHandler.postDelayed(() -> {
                        if (!isFinishing() && !isDestroyed()) {
                            binding.imgGift.setImageDrawable(null);
                        }
                    }, 4000);
                }

                emojiBottomsheetFragment.dismiss();

            }
        });

        binding.btnClose.setOnClickListener(v -> showEndLiveConfirmation());
    }

    private void showEntryAnimation() {
        if (sessionManager.getUser().getLiveJoinSvga() != null) {
            binding.layEntry.setVisibility(View.VISIBLE);

            SVGAImageView imageView = binding.svgImage;
            SVGAParser parser = new SVGAParser(FakeWatchPKLiveActivity.this);
            try {
                parser.decodeFromURL(new URL(sessionManager.getUser().getLiveJoinSvga() != null && !sessionManager.getUser().getLiveJoinSvga().getImage().isEmpty() ? BuildConfig.BASE_URL + sessionManager.getUser().getLiveJoinSvga().getImage() : ""), new SVGAParser.ParseCompletion() {
                    @Override
                    public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                        SVGADynamicEntity dynamicEntity = new SVGADynamicEntity();
                        dynamicEntity.setDynamicImage(BuildConfig.BASE_URL + sessionManager.getUser().getLiveJoinSvga().getImage(), "99");
                        SVGADrawable drawable = new SVGADrawable(svgaVideoEntity, dynamicEntity);
                        imageView.setImageDrawable(drawable);
                        imageView.startAnimation();
                        animationDurationMillis = svgaVideoEntity.getFrames() / svgaVideoEntity.getFPS() * 1000L;
                        giftHandler.postDelayed(() -> {
                            if (!isFinishing() && !isDestroyed()) {
                                binding.svgImage.setVisibility(View.GONE);
                                binding.layEntry.setVisibility(View.GONE);
                                binding.svgImage.clear();
                            }
                        }, animationDurationMillis);
                    }

                    @Override
                    public void onError() {

                    }
                }, null);
            } catch (MalformedURLException e) {
                e.printStackTrace();
            }

            binding.userName.setText(sessionManager.getUser().getName());
            Glide.with(FakeWatchPKLiveActivity.this).load(sessionManager.getUser().getImage()).circleCrop().into(binding.userImage);
            Glide.with(FakeWatchPKLiveActivity.this).load(sessionManager.getUser().getAvatarFrameImage() != null && !sessionManager.getUser().getAvatarFrameImage().isEmpty() ? BuildConfig.BASE_URL + sessionManager.getUser().getAvatarFrameImage() : "").into(binding.avatarFrameImage);

            Animation animation = AnimationUtils.loadAnimation(FakeWatchPKLiveActivity.this, R.anim.slide_in_right);
            animation.setFillAfter(true);
            binding.nameLyt.startAnimation(animation);
        }
    }

    private void setUpTimer() {
        countdownTimer = new CountDownTimer(60000, 1000) {
            public void onTick(long millisUntilFinished) {
                binding.pkHostLayout.setTime(formatTime(millisUntilFinished / 1000));
            }

            public void onFinish() {
                // ✅ Decide winner using the latest random points
                if (currentLeftPoints > currentRightPoints) {
                    binding.pkHostLayout.setWinner(1);
                } else if (currentRightPoints > currentLeftPoints) {
                    binding.pkHostLayout.setWinner(2);
                } else {
                    binding.pkHostLayout.setWinner(0);
                }

                pointsHandler.postDelayed(() -> endLive(), 3000);
            }
        };
        countdownTimer.start();
    }


    private String formatTime(long seconds) {
        long mins = seconds / 60;
        long secs = seconds % 60;
        return String.format("%02d:%02d", mins, secs);
    }

    private void getCoin(GiftRoot.GiftItem gift) {
        RetrofitBuilder.create().sendGiftFakeHost(sessionManager.getUser().getId(), gift.getCoin(), "", Const.LIVE)
                .enqueue(new Callback<UserRoot>() {
                    @Override
                    public void onResponse(Call<UserRoot> call, Response<UserRoot> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            sessionManager.saveUser(response.body().getUser());
                        }
                    }

                    @Override
                    public void onFailure(Call<UserRoot> call, Throwable t) {
                    }
                });
    }

    private void showGiftAnimation(int resId, int type) {
        GiftItemQueue.Type giftType;

        switch (type) {
            case FakeGiftRoot.SVGA:
                giftType = GiftItemQueue.Type.SVGA;
                break;
            case FakeGiftRoot.GIF:
                giftType = GiftItemQueue.Type.GIF;
                break;
            default:
                giftType = GiftItemQueue.Type.IMAGE;
        }

        giftQueue.add(new GiftItemQueue(giftType, resId));

        if (!isGiftShowing) {
            playNextGiftAnimation();
        }
    }

    private void showEndLiveConfirmation() {
        new PopupBuilder(this).showLiveEndPopup(new PopupBuilder.OnMultiButtonPopupLister() {
            @Override
            public void onClickContinue() {
                endLive();
            }

            @Override
            public void onClickCancel() {
            }
        });
    }

    private void endLive() {
        countdownTimer.cancel();
        commentHandler.removeCallbacks(commentRunnable);
        giftHandler.removeCallbacks(giftRunnable);
        pointsHandler.removeCallbacksAndMessages(null);
        binding.pkHostLayout.stopPlayer();
        finish();
    }

    private final Runnable commentRunnable = new Runnable() {
        @Override
        public void run() {
            viewModel.liveStramCommentAdapter.addSingleComment(Demo_contents.getLiveStreamComment().get(0));
            binding.rvComments.scrollToPosition(0);
            commentHandler.postDelayed(this, 4000);
        }
    };

    private final Runnable giftRunnable = new Runnable() {
        @Override
        public void run() {
            if (giftCount > 12) return;

            giftCount++;

            // Pick a random gift and show it
            int imageIndex = new Random().nextInt(giftRootList.size());
            FakeGiftRoot gift = giftRootList.get(imageIndex);
            showGiftAnimation(gift.getUrl(), gift.getType());

            bumpPointsRandomly();

            // Hide gift after 4 seconds, schedule next one after 5–10 seconds
            giftHandler.postDelayed(() -> {
                binding.imgGift.setVisibility(View.GONE);
                int delay = new Random().nextInt(5000) + 5000;
                giftHandler.postDelayed(giftRunnable, delay);
            }, 4000);
        }
    };

    private void playRawSvgaAnimation(int rawResId, SVGAImageView view, Runnable onComplete) {
        SVGAParser parser = new SVGAParser(this);
        InputStream is = getResources().openRawResource(rawResId);
        parser.decodeFromInputStream(is, "svga", new SVGAParser.ParseCompletion() {
            public void onComplete(@NonNull SVGAVideoEntity entity) {
                view.setVideoItem(entity);
                view.setImageDrawable(new SVGADrawable(entity));
                view.setLoops(1);
                view.setVisibility(View.VISIBLE);
                view.startAnimation();
                long duration = entity.getFrames() / entity.getFPS() * 1000L;
                giftHandler.postDelayed(() -> {
                    if (!isFinishing() && !isDestroyed()) {
                        view.stopAnimation(true);
                        view.setVisibility(View.GONE);
                    }
                    onComplete.run();
                }, duration);
            }

            public void onError() {
                onComplete.run();
            }
        }, true, null, null);
    }

    public void onClickGifIcon(View view) {

        if (binding.lytFilters.getVisibility() == View.GONE)
            binding.lytFilters.setVisibility(View.VISIBLE);
        else binding.lytFilters.setVisibility(View.GONE);

        viewModel.isShowFilterSheet.setValue(true);
//        binding.rvFilters.setAdapter(viewModel.filterAdapter2);
    }

    public void onClickStickerIcon(View view) {
        if (binding.lytFilters.getVisibility() == View.GONE)
            binding.lytFilters.setVisibility(View.VISIBLE);
        else binding.lytFilters.setVisibility(View.GONE);

        viewModel.isShowFilterSheet.setValue(true);
        binding.rvFilters.setAdapter(viewModel.stickerAdapter);
    }

    public void onClickFilter(View view) {

        if (binding.lytFilters.getVisibility() == View.GONE)
            binding.lytFilters.setVisibility(View.VISIBLE);
        else binding.lytFilters.setVisibility(View.GONE);

        viewModel.isShowFilterSheet.setValue(true);
//        binding.rvFilters.setAdapter(viewModel.filterAdapter_tt);

    }

    public void onClickSendComment(View v) {
        String comment = binding.etComment.getText().toString().trim();
        if (!comment.isEmpty()) {
            viewModel.liveStramCommentAdapter.addSingleComment(
                    new LiveStramComment(comment, sessionManager.getUser(), false, host.getLiveStreamingId(), "", "comment", "")
            );
            binding.rvComments.scrollToPosition(0);
            binding.etComment.setText("");
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        binding.pkHostLayout.stopPlayer();
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        commentHandler.removeCallbacksAndMessages(null);
        giftHandler.removeCallbacksAndMessages(null);
        pointsHandler.removeCallbacksAndMessages(null);
        if (countdownTimer != null) countdownTimer.cancel();
    }

    @Override
    public void onBackPressed() {
        showEndLiveConfirmation();
    }

    private static String pickRandomUrl(Set<String> exclude) {
        if (exclude == null) exclude = new HashSet<>();
        String url;
        int tries = 0;
        do {
            url = RANDOM_PROFILE_URLS.get(ThreadLocalRandom.current()
                    .nextInt(RANDOM_PROFILE_URLS.size()));
        } while (exclude.contains(url) && ++tries < 10);
        return url;
    }
}
