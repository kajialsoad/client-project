package com.live.luplive.fake.activity;

import static android.view.View.GONE;
import static android.view.View.VISIBLE;
import static com.google.android.exoplayer2.Player.STATE_BUFFERING;
import static com.google.android.exoplayer2.Player.STATE_ENDED;
import static com.google.android.exoplayer2.Player.STATE_READY;

import android.content.Intent;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.View;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModelProvider;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.MultiTransformation;
import com.bumptech.glide.load.engine.DiskCacheStrategy;
import com.bumptech.glide.load.resource.bitmap.CenterCrop;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.SessionManager;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.bottomsheets.BottomSheetReport;
import com.live.luplive.bottomsheets.BottomSheetReportOption;
import com.live.luplive.databinding.ActivityFakeWatchLiveBinding;
import com.live.luplive.fake.adapter.FakeCoHostViewListAdapter;
import com.live.luplive.fake.utils.BottomSheetFakeJoinRequests;
import com.live.luplive.guestuser.activity.GuestActivity;
import com.live.luplive.live.bottomsheet.BottomSheetGameCasino;
import com.live.luplive.live.bottomsheet.BottomSheetGameList;
import com.live.luplive.live.bottomsheet.BottomSheetGameTeenPatti;
import com.live.luplive.live.bottomsheet.DialogGame;
import com.live.luplive.live.fragment.EmojiBottomSheetFragment;
import com.live.luplive.live.model.GiftRoot;
import com.live.luplive.live.model.LiveStramComment;
import com.live.luplive.live.viewModel.EmojiSheetViewModel;
import com.live.luplive.modelclass.LiveUserRoot;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.modelclass.WatchLiveViewModel;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.socket.MySocketManager;
import com.live.luplive.utils.Demo_contents;
import com.live.luplive.viewModel.ViewModelFactory;
import com.google.android.exoplayer2.MediaItem;
import com.google.android.exoplayer2.Player;
import com.google.android.exoplayer2.SimpleExoPlayer;
import com.google.android.exoplayer2.source.MediaSource;
import com.google.android.exoplayer2.source.ProgressiveMediaSource;
import com.google.android.exoplayer2.upstream.DefaultDataSourceFactory;
import com.google.gson.Gson;
import com.opensource.svgaplayer.SVGADrawable;
import com.opensource.svgaplayer.SVGAImageView;
import com.opensource.svgaplayer.SVGAParser;
import com.opensource.svgaplayer.SVGAVideoEntity;

import java.io.File;
import java.net.MalformedURLException;
import java.net.URL;
import java.util.Calendar;
import java.util.List;
import java.util.Random;

import io.branch.indexing.BranchUniversalObject;
import io.branch.referral.util.ContentMetadata;
import io.branch.referral.util.LinkProperties;
import jp.wasabeef.glide.transformations.BlurTransformation;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class FakeWatchLiveActivity extends BaseActivity {

    private static final String TAG = "FakeWatchLiveActivity";
    private ActivityFakeWatchLiveBinding binding;
    private LiveUserRoot.UsersItem fakeHost;
    private String videoURL;
    private SessionManager sessionManager;
    private SimpleExoPlayer player;
    private WatchLiveViewModel viewModel;
    private EmojiSheetViewModel giftViewModel;
    private EmojiBottomSheetFragment emojiBottomsheetFragment;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private volatile boolean isFinishingSafely = false;

    private void markFinishing() {
        isFinishingSafely = true;
    }

    private final Runnable commentRunnable = new Runnable() {
        @Override
        public void run() {
            viewModel.liveStramCommentAdapter.addSingleComment(Demo_contents.getLiveStreamComment().get(0));
            binding.rvComments.scrollToPosition(0);
            handler.postDelayed(commentRunnable, 4000);
        }
    };
    FakeCoHostViewListAdapter fakeCoHostViewListAdapter;

    private final Player.Listener playerListener = new Player.Listener() {
        @Override
        public void onPlayerStateChanged(boolean playWhenReady, int state) {
            handlePlayerState(state);
        }
    };


    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_fake_watch_live);

        initViewModels();
        initIntentData();
        initUI();
        initListeners();
        playEntryAnimation();
    }

    @Override
    protected void onStart() {
        super.onStart();
        if (player != null) player.setPlayWhenReady(true);
    }

    private void initViewModels() {
        viewModel = new ViewModelProvider(this, new ViewModelFactory(new WatchLiveViewModel()).createFor()).get(WatchLiveViewModel.class);
        giftViewModel = new ViewModelProvider(this, new ViewModelFactory(new EmojiSheetViewModel()).createFor()).get(EmojiSheetViewModel.class);
        sessionManager = new SessionManager(this);
        emojiBottomsheetFragment = new EmojiBottomSheetFragment();
    }

    private void initIntentData() {
        String data = getIntent().getStringExtra(Const.DATA);
        if (data != null && !data.isEmpty()) {
            fakeHost = new Gson().fromJson(data, LiveUserRoot.UsersItem.class);
            videoURL = fakeHost.getLink();
        } else {
            Toast.makeText(this, "Live data missing", Toast.LENGTH_SHORT).show();
            finish();
        }
    }

    private void initUI() {
        if (fakeHost == null) return;

        viewModel.liveStramCommentAdapter.addSingleComment(null);
        binding.setViewModel(viewModel);
        viewModel.initLister();
        giftViewModel.initEmojiSheet(this);
        giftViewModel.getGiftCategory();

        Glide.with(this).load(fakeHost.getImage())
                .circleCrop()
                .diskCacheStrategy(DiskCacheStrategy.ALL)
                .into(binding.imgProfile);

        int number;
        try {
            number = fakeHost.getUniqueId() != null
                    ? Integer.parseInt(fakeHost.getUniqueId())
                    : new Random().nextInt(900000) + 100000;
        } catch (NumberFormatException e) {
            number = new Random().nextInt(900000) + 100000;
        }


        binding.tvUniqueId.setText(getString(R.string.id) + number);

        /*if (number <= 549999) {
            binding.rvCoHostViewList.setVisibility(View.VISIBLE); // show
        } else {
            binding.rvCoHostViewList.setVisibility(View.GONE); // hide
        }*/

        Random random = new Random();
        int randomRcoin = random.nextInt(901) + 100; // Generates a number from 10 to 100
        binding.tvCoins.setText(String.valueOf(randomRcoin));

        binding.tvName.setText(fakeHost.getName());
        binding.tvGifts.setText(String.valueOf(Demo_contents.getRandomPostCoin()));

        LiveStramComment liveStramComment = new LiveStramComment("", sessionManager.getUser(), true, "", "", "comment", "");
        viewModel.liveStramCommentAdapter.addSingleComment(liveStramComment);
        binding.rvComments.scrollToPosition(0);

        loadBackgroundImages();
        setPlayer();
        player.addListener(playerListener);

        viewModel.liveStramCommentAdapter.addSingleComment(new LiveStramComment("Hello", Demo_contents.getUsers(true).get(0), false, null, "", "comment", ""));
        binding.rvComments.scrollToPosition(0);
        handler.postDelayed(commentRunnable, 4000);
    }

    private void setPlayer() {
        player = new SimpleExoPlayer.Builder(this).build();
        binding.playerView.setPlayer(player);
        player.setPlayWhenReady(true);
        player.setRepeatMode(Player.REPEAT_MODE_ALL);
        player.setMediaSource(buildMediaSource(Uri.parse(videoURL)));
        player.prepare();
    }

    private void handlePlayerState(int state) {
        switch (state) {
            case STATE_BUFFERING -> showLoading(true);
            case STATE_READY -> showLoading(false);
            case STATE_ENDED -> {
                beginSafeExit();
                Toast.makeText(this, R.string.live_ended, Toast.LENGTH_SHORT).show();
                handler.postDelayed(this::finish, 2000);
            }
        }
    }

    private void showLoading(boolean loading) {
        binding.pd.setVisibility(loading ? View.VISIBLE : View.GONE);
        binding.backImageBlur.setVisibility(loading ? View.VISIBLE : View.GONE);
    }

    private MediaSource buildMediaSource(Uri uri) {
        return new ProgressiveMediaSource.Factory(new DefaultDataSourceFactory(this, "exoplayer"))
                .createMediaSource(MediaItem.fromUri(uri));
    }

    private void loadBackgroundImages() {
        MultiTransformation<Bitmap> blurTransform = new MultiTransformation<>(new BlurTransformation(30), new CenterCrop());
//        MultiTransformation<Bitmap> profileTransform = new MultiTransformation<>(new BlurTransformation(30), new CenterCrop(), new CircleCrop());

        Glide.with(this)
                .load(fakeHost.getImage())
                .diskCacheStrategy(DiskCacheStrategy.ALL)
                .transform(blurTransform)
                .into(binding.backImageBlur);

        Glide.with(this)
                .load(fakeHost.getImage())
                .diskCacheStrategy(DiskCacheStrategy.ALL)
                .circleCrop()
                .into(binding.imgUser);
    }

    private void playEntryAnimation() {
        var svga = sessionManager.getUser().getLiveJoinSvga();
        if (svga == null || svga.getImage().isEmpty()) return;

        binding.layEntry.setVisibility(View.VISIBLE);
        Glide.with(this).load(sessionManager.getUser().getImage()).circleCrop().into(binding.userImage);
        binding.userName.setText(sessionManager.getUser().getName());

        Glide.with(this).load(com.live.luplive.BuildConfig.BASE_URL + svga.getImage()).into(binding.avatarFrameImage);

        Animation anim = AnimationUtils.loadAnimation(this, R.anim.slide_in_right);
        anim.setFillAfter(true);
        binding.nameLyt.startAnimation(anim);

        SVGAParser parser = new SVGAParser(this);
        try {
            String finalGiftLink = BuildConfig.BASE_URL + svga.getImage();
            parser.decodeFromURL(new URL(finalGiftLink), new SVGAParser.ParseCompletion() {
                @Override
                public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                    if (isFinishingSafely || isFinishing()) return; // add this line
                    SVGADrawable drawable = new SVGADrawable(svgaVideoEntity);
                    binding.svgImage.setImageDrawable(drawable);
                    binding.svgImage.startAnimation();
                    handler.postDelayed(() -> {
                        if (!isFinishing() && !isFinishingSafely) {
                            binding.layEntry.setVisibility(View.GONE);
                            binding.svgImage.setVisibility(View.GONE);
                            binding.svgaImage.clear();
                        }
                    }, 5000);
                }

                @Override
                public void onError() {
                }
            }, null);
        } catch (MalformedURLException e) {
            e.printStackTrace();
        }
    }

    private void initListeners() {
        binding.imgShare.setOnClickListener(v -> shareLiveStream());
        binding.imgGame.setOnClickListener(v -> openGameList());
        binding.imggift2.setOnClickListener(v -> {
            if (!emojiBottomsheetFragment.isAdded())
                emojiBottomsheetFragment.show(getSupportFragmentManager(), "emojiSheet");
        });
        binding.lytHost.setOnClickListener(v -> {
            Intent intent = new Intent(this, GuestActivity.class);
            intent.putExtra(Const.USERID, fakeHost.getId());
            startActivity(intent);
        });
        giftViewModel.finalGift.observe(this, giftItem -> {
            if (giftItem != null) {
                double totalCoin = giftItem.getCoin() * giftItem.getCount();
                if (sessionManager.getUser().getDiamond() < totalCoin) {
                    Toast.makeText(FakeWatchLiveActivity.this, getString(R.string.you_not_have_enough_diamonds_to_send_gift), Toast.LENGTH_SHORT).show();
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
                    SVGAParser parser = new SVGAParser(FakeWatchLiveActivity.this);
                    try {
                        parser.decodeFromURL(new URL(finalGiftLink), new SVGAParser.ParseCompletion() {
                            @Override
                            public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                                SVGADrawable drawable = new SVGADrawable(svgaVideoEntity);
                                imageView.setImageDrawable(drawable);
                                imageView.startAnimation();
                                Log.d(TAG, "setData: " + giftItem.getImage());
                                handler.postDelayed(() -> {
                                    binding.svgaImage.setVisibility(View.GONE);
                                    binding.svgaImage.clear();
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
                    Glide.with(FakeWatchLiveActivity.this).load(finalGiftLink).into(binding.imgGift);
                    Glide.with(FakeWatchLiveActivity.this).load(RayziUtils.getImageFromNumber(giftItem.getCount())).into(binding.imgGiftCount);
                    binding.tvGiftUserName.setText(sessionManager.getUser().getName() + getString(R.string.sent_a_gift));
                    binding.lytGift.setVisibility(VISIBLE);
                    binding.tvGiftUserName.setVisibility(VISIBLE);

                    handler.postDelayed(() -> {
                        if (!isFinishing() && !isFinishingSafely) {
                            binding.lytGift.setVisibility(GONE);
                            binding.tvGiftUserName.setVisibility(GONE);
                            binding.tvGiftUserName.setText("");
                            binding.imgGift.setImageDrawable(null);
                            binding.imgGiftCount.setImageDrawable(null);
                        }
                    }, 4000);
                }

                emojiBottomsheetFragment.dismiss();

            }
        });
        binding.btnSend.setOnClickListener(this::onClickSendComment);

        fakeCoHostViewListAdapter = new FakeCoHostViewListAdapter(this);
        binding.rvCoHostViewList.setAdapter(fakeCoHostViewListAdapter);

        binding.btnCallJoin.setOnClickListener(v -> {
            boolean coHostVisible = (binding.rvCoHostViewList.getVisibility() == View.VISIBLE);

            if (!coHostVisible) {
                new BottomSheetFakeJoinRequests(FakeWatchLiveActivity.this);
            } else {
                new PopupBuilder(FakeWatchLiveActivity.this)
                        .showPopUpWithVector(R.drawable.ic_no_seat,
                                getString(R.string.all_seats_are_taken),
                                getString(R.string.please_wait_for_a_spot_to_open),
                                getString(R.string.okay), () -> {
                                });
            }
        });

    }

    private void getCoin(GiftRoot.GiftItem selectedGift) {
        Call<UserRoot> call = RetrofitBuilder.create().sendGiftFakeHost(sessionManager.getUser().getId(), selectedGift.getCoin(), "", Const.LIVE);
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<UserRoot> call, Response<UserRoot> response) {
                if (response.code() == 200) {
                    if (response.body().isStatus() && response.body().getUser() != null) {
                        sessionManager.saveUser(response.body().getUser());
                        Log.d(TAG, "onResponse: getCoin == sessionManager.getUser().getDiamond() ==  " + sessionManager.getUser().getDiamond());
                    }
                }
            }

            @Override
            public void onFailure(Call<UserRoot> call, Throwable t) {
                t.printStackTrace();
            }
        });
    }

    private void shareLiveStream() {
        binding.imgShare.setEnabled(false);
        BranchUniversalObject buo = new BranchUniversalObject()
                .setCanonicalIdentifier("content/12345")
                .setTitle("Watch Live Video")
                .setContentDescription("By: " + fakeHost.getName())
                .setContentImageUrl(fakeHost.getImage())
                .setContentMetadata(new ContentMetadata().addCustomMetadata("type", "LIVE").addCustomMetadata(Const.DATA, new Gson().toJson(fakeHost)));

        LinkProperties lp = new LinkProperties()
                .setChannel("app")
                .setFeature("sharing")
                .setStage("live")
                .addControlParameter("time", String.valueOf(Calendar.getInstance().getTimeInMillis()));

        buo.generateShortUrl(this, lp, (url, error) -> {
            if (error == null) {
                Intent shareIntent = new Intent(Intent.ACTION_SEND);
                shareIntent.setType("text/plain");
                shareIntent.putExtra(Intent.EXTRA_TEXT, url);
                startActivity(Intent.createChooser(shareIntent, "Share via"));
            }
            binding.imgShare.setEnabled(true);
        });
    }

    public void onClickSendComment(View v) {
        String comment = binding.etComment.getText().toString().trim();
        if (!comment.isEmpty()) {
            viewModel.liveStramCommentAdapter.addSingleComment(
                    new LiveStramComment(comment, sessionManager.getUser(), false, fakeHost.getLiveStreamingId(), "", "comment", "")
            );
            binding.rvComments.scrollToPosition(0);
            binding.etComment.setText("");
        }
    }

    public void onClickBack(View view) {
        onBackPressed();
    }

    private void openGameList() {
        new BottomSheetGameList(this, (item, pos) -> {
            Runnable dismissAction = () -> MySocketManager.getInstance().getSocket().emit(Const.USER_COIN_UPDATE, sessionManager.getUser().getId());
            String gameName = item.getName() != null ? item.getName().toLowerCase() : "";
            if (gameName.contains("teen patti") || gameName.contains("teenpatti")) {
                new BottomSheetGameTeenPatti(this, item.getLink(), dismissAction::run);
            } else if (gameName.contains("casino") || pos == 0) {
                new BottomSheetGameCasino(this, item.getLink(), dismissAction::run);
            } else {
                new DialogGame(this, item.getLink(), dismissAction::run);
            }
        });
    }


    @Override
    protected void onPause() {
        super.onPause();
        if (player != null) {
            // Pause playback but keep state
            player.setPlayWhenReady(false);
        }

        // Stop any running SVGA animations
        if (binding.svgImage != null) {
            binding.svgImage.stopAnimation(true);
        }
        binding.layEntry.clearAnimation();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (player != null) {
            // Resume playback
            player.setPlayWhenReady(true);
        }
    }

    @Override
    protected void onStop() {
        super.onStop();
        handler.removeCallbacksAndMessages(null);
        // Release onStop for API 24+, otherwise onPause for ≤23; this is simplest & safe.
        releasePlayer();
    }

    private void beginSafeExit() {
        // Stop future UI churn
        handler.removeCallbacksAndMessages(null);

        // Stop animations safely
        if (binding.svgImage != null) {
            try {
                binding.svgImage.stopAnimation(true);
                binding.svgImage.clear();
            } catch (Exception ignore) {
            }
        }

        // Pause playback immediately; release happens in onStop()
        if (player != null) player.setPlayWhenReady(false);
    }

    @Override
    public void onBackPressed() {

        new PopupBuilder(this).showLiveEndPopup(new PopupBuilder.OnMultiButtonPopupLister() {
            @Override
            public void onClickContinue() {
                // Only now stop the player and finish
                beginSafeExit();
                finish();
            }

            @Override
            public void onClickCancel() {
                // Keep playing, do nothing
            }
        });
    }

    public void onClickReport(View view) {
        if (fakeHost == null) return;
        new BottomSheetReportOption(this, new BottomSheetReportOption.OnReportedListener() {
            @Override
            public void onReported() {
                new BottomSheetReport(FakeWatchLiveActivity.this, fakeHost.getId(), () -> {
                    View layout = LayoutInflater.from(getApplicationContext())
                            .inflate(R.layout.toast_layout, findViewById(R.id.layout_custom_toast));
                    Toast toast = new Toast(getApplicationContext());
                    toast.setGravity(Gravity.CENTER_VERTICAL, 0, 0);
                    toast.setDuration(Toast.LENGTH_LONG);
                    toast.setView(layout);
                    toast.show();
                });
            }

            @Override
            public void onBlocked() {
                finish();
            }
        });
    }

    @Override
    protected void onDestroy() {
        markFinishing();
        super.onDestroy();

        // Cancel all delayed runnables (comments, gifts, etc.)
        handler.removeCallbacksAndMessages(null);

        // Fully release ExoPlayer and free decoders/surfaces
        if (player != null) {
            try {
                player.setPlayWhenReady(false);
                player.stop();
                player.release();
            } catch (Exception e) {
                Log.e(TAG, "Error releasing player", e);
            } finally {
                player = null;
            }
        }

        // Stop and clear SVGA animations
        if (binding.svgImage != null) {
            try {
                binding.svgImage.stopAnimation(true);
                binding.svgImage.clear();
            } catch (Exception e) {
                Log.e(TAG, "Error clearing SVGA", e);
            }
        }
        binding.layEntry.clearAnimation();

    }

    private void releasePlayer() {
        if (player != null) {
            try {
                player.removeListener(playerListener); // keep a field ref to your listener
                binding.playerView.setPlayer(null);    // detach surface immediately
                player.setPlayWhenReady(false);
                player.stop();
                player.release();
            } catch (Exception e) {
                Log.e(TAG, "Error releasing player", e);
            } finally {
                player = null;
            }
        }
    }
}
