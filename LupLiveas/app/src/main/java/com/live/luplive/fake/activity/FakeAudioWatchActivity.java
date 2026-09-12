package com.live.luplive.fake.activity;

import static android.view.View.GONE;
import static android.view.View.VISIBLE;

import android.annotation.SuppressLint;
import android.content.ContentResolver;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.View;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.Toast;

import androidx.annotation.DrawableRes;
import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.engine.DiskCacheStrategy;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityFakeAudioWatchBinding;
import com.live.luplive.databinding.ItemSeatBinding;
import com.live.luplive.fake.adapter.FakeSeatAdapter;
import com.live.luplive.fake.utils.FakeUserProfileBottomSheet;
import com.live.luplive.guestuser.activity.GuestActivity;
import com.live.luplive.live.adapter.LiveViewUserAdapter;
import com.live.luplive.live.bottomsheet.BottomSheetGameCasino;
import com.live.luplive.live.bottomsheet.BottomSheetGameList;
import com.live.luplive.live.bottomsheet.BottomSheetGameTeenPatti;
import com.live.luplive.live.bottomsheet.DialogGame;
import com.live.luplive.live.fragment.EmojiBottomSheetFragment;
import com.live.luplive.live.model.GiftRoot;
import com.live.luplive.live.model.LiveStramComment;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.live.utils.UserSelectableClass;
import com.live.luplive.live.viewModel.EmojiSheetViewModel;
import com.live.luplive.live.viewModel.HostLiveViewModel;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.modelclass.SeatModalClass;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.retrofit.UserApiCall;
import com.live.luplive.socket.MySocketManager;
import com.live.luplive.utils.Demo_contents;
import com.live.luplive.viewModel.ViewModelFactory;
import com.google.gson.Gson;
import com.opensource.svgaplayer.SVGADrawable;
import com.opensource.svgaplayer.SVGADynamicEntity;
import com.opensource.svgaplayer.SVGAImageView;
import com.opensource.svgaplayer.SVGAParser;
import com.opensource.svgaplayer.SVGAVideoEntity;

import org.json.JSONObject;

import java.io.File;
import java.net.MalformedURLException;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class FakeAudioWatchActivity extends BaseActivity {

    private static final String TAG = "FakeAudioWatchActivity";
    private ActivityFakeAudioWatchBinding binding;
    private PkAudioLiveUserRoot.UsersItem host;
    private EmojiSheetViewModel giftViewModel;
    private HostLiveViewModel viewModel;
    private EmojiBottomSheetFragment emojiBottomsheetFragment;
    private final FakeSeatAdapter seatAdapter = new FakeSeatAdapter();

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Handler viewHandler = new Handler(Looper.getMainLooper());

    private final Handler seatAnimationHandler = new Handler(Looper.getMainLooper());
    private final Random seatRandom = new Random();

    private LiveViewUserAdapter adapter;

    private void startSeatAnimations() {
        seatAnimationHandler.postDelayed(seatAnimationRunnable, getRandomDelay());
    }

    private final Runnable seatAnimationRunnable = new Runnable() {
        @Override
        public void run() {
            List<SeatModalClass> currentList = seatAdapter.getCurrentList();

            // Filter only seats with image (occupied)
            List<Integer> occupiedPositions = new java.util.ArrayList<>();
            for (int i = 0; i < currentList.size(); i++) {
                if (currentList.get(i).isReserved()) {
                    occupiedPositions.add(i);
                }
            }

            if (!occupiedPositions.isEmpty()) {
                int randomIndex = seatRandom.nextInt(occupiedPositions.size());
                int selectedPosition = occupiedPositions.get(randomIndex);

                RecyclerView.ViewHolder holder = binding.rvSeat.findViewHolderForAdapterPosition(selectedPosition);
                if (holder instanceof FakeSeatAdapter.SeatViewHolder) {
                    ItemSeatBinding seatBinding = ((FakeSeatAdapter.SeatViewHolder) holder).binding;

                    seatBinding.animationView1.setVisibility(View.VISIBLE);
                    seatBinding.animationView1.playAnimation();

                    seatAnimationHandler.postDelayed(() -> {
                        seatBinding.animationView1.cancelAnimation();
                        seatBinding.animationView1.setVisibility(View.GONE);
                    }, 2000); // Hide after 2 seconds
                }
            }

            // Schedule the next run
            seatAnimationHandler.postDelayed(this, getRandomDelay());
        }
    };

    private long getRandomDelay() {
        return (seatRandom.nextInt(3) + 3) * 1000L; // 3–5 seconds
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_fake_audio_watch);
        handleIntentData();
    }

    private void handleIntentData() {
        String dataStr = getIntent().getStringExtra(Const.DATA);
        if (dataStr != null && !dataStr.isEmpty()) {
            host = new Gson().fromJson(dataStr, PkAudioLiveUserRoot.UsersItem.class);
            initView();
            initListeners();
        } else {
            Toast.makeText(this, "Invalid host data", Toast.LENGTH_SHORT).show();
            finish();
        }

        setupRecyclerView();
        loadDummyData();
    }

    private void setupRecyclerView() {
        adapter = new LiveViewUserAdapter();
        binding.rvViewUsers.setLayoutManager(
                new LinearLayoutManager(this, LinearLayoutManager.HORIZONTAL, false)
        );
        binding.rvViewUsers.setAdapter(adapter);

        adapter.setOnLiveUserAdapterClickListener(user -> {
            // Handle user click
            String name = user.optString("name", "Unknown");
            Log.d("MainActivity", "Clicked on user: " + name);
        });
    }

    private void loadDummyData() {
        List<JSONObject> dummyUsers = new ArrayList<>();

        // Use Demo_contents.getUsers(true) to fetch shuffled user list
        List<UserRoot.User> userList = Demo_contents.getUsers(true);

        for (UserRoot.User user : userList) {
            dummyUsers.add(convertUserToJson(user));
        }

        adapter.submitList(dummyUsers);
    }

    private JSONObject convertUserToJson(UserRoot.User user) {
        JSONObject json = new JSONObject();
        try {
            json.put("userId", user.getId());
            json.put("name", user.getName());
            json.put("image", user.getImage());
            json.put("avatarFrameImage", ""); // Add frame if available
            json.put("isAdd", true);
        } catch (Exception e) {
            e.printStackTrace();
        }
        return json;
    }


    @SuppressLint("SetTextI18n")
    private void initView() {
        viewModel = new ViewModelProvider(this, new ViewModelFactory(new HostLiveViewModel()).createFor()).get(HostLiveViewModel.class);
        giftViewModel = new ViewModelProvider(this, new ViewModelFactory(new EmojiSheetViewModel()).createFor()).get(EmojiSheetViewModel.class);

        binding.setViewmodel(viewModel);
        viewModel.initLister();
        giftViewModel.initEmojiSheet(this);
        giftViewModel.getGiftCategory();

        viewModel.liveStramCommentAdapter.addSingleComment(null);

        emojiBottomsheetFragment = new EmojiBottomSheetFragment(true);
        viewModel.liveStramCommentAdapter.addSingleComment(new LiveStramComment("", sessionManager.getUser(), true, null, "", "comment", ""));
        handler.postDelayed(fakeCommentRunnable, 4000);
        viewHandler.postDelayed(viewCountRunnable, 7000);

        if (!isFinishing() && host != null) {
            Glide.with(this).load(host.getRoomImage()).circleCrop().into(binding.userImageHostLyt);
            binding.mainHostProfileImage.setUserImage(host.getImage(), host.getAvatarFrameImage(), 30);
            binding.mainHostnameCount.setText(host.getName());
            binding.tvName.setText(host.getRoomName());
            RayziUtils.marqueeText(binding.tvName);

            String uniqueId = (host.getUniqueId() != null && !host.getUniqueId().isEmpty())
                    ? host.getUniqueId()
                    : String.valueOf(new Random().nextInt(900000) + 100000);

            binding.tvUniqueId.setText("ID: " + uniqueId);
            binding.tvViewUserCount.setText(String.valueOf(host.getView()));

            Random random = new Random();
            int randomRcoin = random.nextInt(901) + 100; // Generates a number from 100 to 1000
            binding.tvRcoins.setText(String.valueOf(randomRcoin));

        }

        binding.rvSeat.setAdapter(seatAdapter);

        // Show profile bottom sheet when a (reserved) seat is tapped
        seatAdapter.setOnSeatClickListener(seat -> {
            if (!seat.isReserved()) {
//                Toast.makeText(this, R.string.this_seat_is_empty, Toast.LENGTH_SHORT).show();
                return;
            }

            FakeUserProfileBottomSheet sheet = new FakeUserProfileBottomSheet(this);

            GuestProfileRoot.User fake = buildFakeUserFromSeat(seat);

            sheet.setOnUserTapListener(new FakeUserProfileBottomSheet.OnUserTapListener() {
                @Override
                public void onBlockClick(GuestProfileRoot.User userDummy) {
                    Toast.makeText(FakeAudioWatchActivity.this, getString(R.string.blocked_successfully), Toast.LENGTH_SHORT).show();
                }
            });

            // isHost = false (viewer), liveStreamingId = host’s id (if you have it), isWatchAudioActivity = true
            String liveId = (host != null) ? host.getLiveStreamingId() : "";
            sheet.show(false, fake, liveId, true);

            Log.d(TAG, "initView: " +fake.getLink());
            Log.d(TAG, "initView: " +fake.getVideo());
        });


        setupSeatData();
        entryEffectShow();

        startSeatAnimations();
    }


    // Turn a drawable resource into an android.resource:// URI (Glide can load these)
    private static Uri toResourceUri(Context ctx, @DrawableRes int resId) {
        return Uri.parse(ContentResolver.SCHEME_ANDROID_RESOURCE + "://"
                + ctx.getResources().getResourcePackageName(resId) + "/"
                + ctx.getResources().getResourceTypeName(resId) + "/"
                + ctx.getResources().getResourceEntryName(resId));
    }

    private final java.util.Random fakeRandom = new java.util.Random();

    private GuestProfileRoot.User buildFakeUserFromSeat(SeatModalClass seat) {
        // Create a JSON object with all fake data
        JSONObject obj = new JSONObject();
        try {
            obj.put("userId", "fake_" + seat.getSeat_id());
            obj.put("uniqueId", String.valueOf(100000 + fakeRandom.nextInt(900000)));
            obj.put("name", (seat.getName() == null || seat.getName().isEmpty()) ? "Guest" : seat.getName());
            obj.put("age", 18 + fakeRandom.nextInt(15)); // 18–32
            obj.put("country", new String[]{"India", "USA", "UAE", "UK", "Philippines"}[fakeRandom.nextInt(5)]);
            obj.put("follow", false);
            obj.put("post", fakeRandom.nextInt(200));
            obj.put("followers", 50 + fakeRandom.nextInt(5000));
            obj.put("video", fakeRandom.nextInt(100));
            obj.put("link", fakeRandom.nextInt(100));

            // badges
            obj.put("host", false);
            obj.put("agency", false);
            obj.put("VIP", fakeRandom.nextBoolean());
            obj.put("coinSeller", false);

            // avatar + frame
            Uri img = toResourceUri(this, seat.getImage());
            obj.put("image", img.toString());
            obj.put("avatarFrameImage", "");

            // optional level
            JSONObject level = new JSONObject();
            level.put("name", "Lv. " + (1 + fakeRandom.nextInt(50)));
            obj.put("level", level);

        } catch (Exception e) {
            e.printStackTrace();
        }

        // Convert JSON → GuestProfileRoot.User via Gson (no setters needed)
        return new Gson().fromJson(obj.toString(), GuestProfileRoot.User.class);
    }


    private void setupSeatData() {
        List<List<SeatModalClass>> seatLists = List.of(getSeatList1(), getSeatList2(), getSeatList3());
        seatAdapter.submitList(seatLists.get(new Random().nextInt(seatLists.size())));
        seatAdapter.assignFramedSeats();
    }

    private List<SeatModalClass> getSeatList1() {
        return List.of(
                new SeatModalClass("NO1", R.drawable.audio_seat, "", false),
                new SeatModalClass("NO2", R.drawable.img1, getString(R.string.miya), true),
                new SeatModalClass("NO3", R.drawable.img2, getString(R.string.riya), true),
                new SeatModalClass("NO4", R.drawable.audio_lock, "", false),
                new SeatModalClass("NO5", R.drawable.img5, getString(R.string.luliya), true),
                new SeatModalClass("NO6", R.drawable.audio_seat, "", false),
                new SeatModalClass("NO7", R.drawable.img7, getString(R.string.rehan), true),
                new SeatModalClass("NO8", R.drawable.audio_seat, "", false)
        );
    }

    private List<SeatModalClass> getSeatList2() {
        return List.of(
                new SeatModalClass("NO1", R.drawable.audio_seat, "", false),
                new SeatModalClass("N02", R.drawable.img1, getString(R.string.susmita), true),
                new SeatModalClass("NO3", R.drawable.audio_seat, "", false),
                new SeatModalClass("NO4", R.drawable.img2, getString(R.string.rahi), true),
                new SeatModalClass("NO5", R.drawable.audio_seat, "", false),
                new SeatModalClass("NO6", R.drawable.img5, getString(R.string.nirma), true),
                new SeatModalClass("NO7", R.drawable.audio_lock, "", false),
                new SeatModalClass("NO8", R.drawable.img7, getString(R.string.jashvi), true)
        );
    }

    private List<SeatModalClass> getSeatList3() {
        return List.of(
                new SeatModalClass("1", R.drawable.audio_seat, "", false),
                new SeatModalClass("2", R.drawable.audio_lock, "", false),
                new SeatModalClass("3", R.drawable.img2, getString(R.string.hely), true),
                new SeatModalClass("4", R.drawable.img1, getString(R.string.shruti), true),
                new SeatModalClass("5", R.drawable.img5, getString(R.string.dhruvi), true),
                new SeatModalClass("6", R.drawable.img7, getString(R.string.mamta), true),
                new SeatModalClass("7", R.drawable.audio_seat, "", false),
                new SeatModalClass("8", R.drawable.img10, getString(R.string.zeel), true)
        );
    }

    private void entryEffectShow() {
        var joinEffect = sessionManager.getUser().getLiveJoinSvga();
        if (joinEffect == null || joinEffect.getImage().isEmpty()) return;

        binding.layEntry.setVisibility(View.VISIBLE);
        SVGAParser parser = new SVGAParser(this);
        try {
            parser.decodeFromURL(new URL(BuildConfig.BASE_URL + joinEffect.getImage()), new SVGAParser.ParseCompletion() {
                @Override
                public void onComplete(@NonNull SVGAVideoEntity entity) {
                    SVGADynamicEntity dynamicEntity = new SVGADynamicEntity();
                    dynamicEntity.setDynamicImage(BuildConfig.BASE_URL + joinEffect.getImage(), "99");
                    binding.svgImage.setImageDrawable(new SVGADrawable(entity, dynamicEntity));
                    binding.svgImage.startAnimation();

                    long duration = entity.getFrames() * 1000L / entity.getFPS();
                    new Handler(Looper.getMainLooper()).postDelayed(() -> {
                        binding.svgImage.setVisibility(View.GONE);
                        binding.layEntry.setVisibility(View.GONE);
                        binding.svgImage.clear();
                    }, duration);
                }

                @Override
                public void onError() {
                    Log.e(TAG, "SVGA animation load failed.");
                }
            }, null);
        } catch (MalformedURLException e) {
            e.printStackTrace();
        }

        binding.userName.setText(sessionManager.getUser().getName());
        Glide.with(this).load(sessionManager.getUser().getImage()).circleCrop().into(binding.userImage);
        Glide.with(this)
                .load(sessionManager.getUser().getAvatarFrameImage())
                .into(binding.avatarFrameImage);

        Animation animation = AnimationUtils.loadAnimation(this, R.anim.slide_in_right);
        animation.setFillAfter(true);
        binding.nameLyt.startAnimation(animation);
    }

    private final Runnable fakeCommentRunnable = new Runnable() {
        @Override
        public void run() {
            viewModel.liveStramCommentAdapter.addSingleComment(Demo_contents.getLiveStreamComment().get(0));
            binding.rvComments.scrollToPosition(0);
            handler.postDelayed(this, 4000);
        }
    };

    private final Runnable viewCountRunnable = new Runnable() {
        @Override
        public void run() {
            int count = new Random().nextInt(46) + 5;
            binding.tvViewUserCount.setText(String.valueOf(count));
            viewHandler.postDelayed(this, 7000);
        }
    };

    private void initListeners() {
        binding.lytHost.setOnClickListener(v -> {
            Intent intent = new Intent(this, GuestActivity.class);
            intent.putExtra(Const.USERID, host.getId());
            startActivity(intent);
        });

        binding.imgUser1.setOnClickListener(v -> {
            Intent intent = new Intent(FakeAudioWatchActivity.this, GuestActivity.class);
            intent.putExtra(Const.USERID, host.getId());
            startActivity(intent);
        });

        binding.btnClose.setOnClickListener(v -> showExitConfirmation());

        binding.btnMute.setOnClickListener(v -> {
            viewModel.isMuted = !viewModel.isMuted;
            binding.btnMute.setImageDrawable(ContextCompat.getDrawable(this,
                    viewModel.isMuted ? R.drawable.ic_mute : R.drawable.ic_unmute));
        });

        binding.btnSend.setOnClickListener(v -> {
            String comment = binding.etComment.getText().toString();
            if (!comment.isEmpty()) {
                LiveStramComment liveStramComment = new LiveStramComment(comment, sessionManager.getUser(), false, host.getLiveStreamingId(), "", "comment", "");
                viewModel.liveStramCommentAdapter.addSingleComment(liveStramComment);
                binding.rvComments.scrollToPosition(0);
                binding.etComment.setText("");
            }
        });

        binding.btnGift.setOnClickListener(v -> {
            if (!emojiBottomsheetFragment.isAdded()) {
                if (giftViewModel.users.isEmpty()) {

                    // Find first reserved seat
                    List<SeatModalClass> seats = seatAdapter.getCurrentList();
                    String reservedName = "Guest"; // fallback
                    String reservedImage = "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&auto=format&fit=crop&q=60";

                    for (SeatModalClass seat : seats) {
                        if (seat.isReserved()) {
                            reservedName = seat.getName();
                            reservedImage = String.valueOf(seat.getImage());
                            break; // take the first reserved seat
                        }
                    }

                    // settleGift only credits a valid Mongo ObjectId. Placeholder
                    // seat ids (live_10001) would deduct diamonds and pay nobody.
                    String hostReceiverId = host != null && host.getId() != null ? host.getId() : "";
                    giftViewModel.users.add(new UserSelectableClass(
                            new PkAudioLiveUserRoot.UsersItem.SeatItem(
                                    reservedImage, host.getCountry(), true,
                                    reservedName, false, 900001, 0, true,
                                    hostReceiverId, -1, false, hostReceiverId)));
                }

                emojiBottomsheetFragment.show(getSupportFragmentManager(), "emojifragfmetn");
            }
        });

        binding.imgGame.setOnClickListener(v -> {
            new BottomSheetGameList(this, (gameItem, position) -> {
                String gameName = gameItem.getName() != null ? gameItem.getName().toLowerCase() : "";
                if (gameName.contains("teen patti") || gameName.contains("teenpatti")) {
                    new BottomSheetGameTeenPatti(this, gameItem.getLink(), () -> MySocketManager.getInstance().getSocket().emit(Const.USER_COIN_UPDATE, sessionManager.getUser().getId()));
                } else if (gameName.contains("casino") || position == 0) {
                    new BottomSheetGameCasino(this, gameItem.getLink(), () -> {
                        MySocketManager.getInstance().getSocket().emit(Const.USER_COIN_UPDATE, sessionManager.getUser().getId());
                        Log.d(TAG, "onDismiss: couns:..." + sessionManager.getUser().getDiamond());
                    });
                } else {
                    new DialogGame(this, gameItem.getLink(), () -> MySocketManager.getInstance().getSocket().emit(Const.USER_COIN_UPDATE, sessionManager.getUser().getId()));
                }
            });
        });

        giftViewModel.finalGift.observe(this, giftItem -> {
            if (giftItem != null) {
                double totalCoin = giftItem.getCoin() * giftItem.getCount();
                if (sessionManager.getUser().getDiamond() < totalCoin) {
                    Toast.makeText(FakeAudioWatchActivity.this, getString(R.string.you_not_have_enough_diamonds_to_send_gift), Toast.LENGTH_SHORT).show();
                    return;
                }
                Log.d(TAG, "initListener: giftViewModel.finelGift");

                if (!giftViewModel.userListAdapter.getCurrentList().isEmpty()) {

                    List<String> selectedUsers = giftViewModel.userListAdapter.getCurrentList().stream()
                            .filter(UserSelectableClass::isSelected)
                            .map(user -> user.getSeatItem().getUserId())
                            .collect(Collectors.toList());

                    if (selectedUsers.isEmpty()) {
                        Toast.makeText(this, getString(R.string.select_at_least_one_user), Toast.LENGTH_SHORT).show();
                        return;
                    }

                    String roomId = host != null ? host.getLiveStreamingId() : "";
                    UserApiCall giftApi = new UserApiCall(this);
                    for (String receiverId : selectedUsers) {
                        giftApi.sendRealGift(resolveHttpGiftReceiverId(receiverId), giftItem, Const.LIVE, roomId, 1, null);
                    }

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
                        SVGAParser parser = new SVGAParser(FakeAudioWatchActivity.this);
                        try {
                            parser.decodeFromURL(new URL(finalGiftLink), new SVGAParser.ParseCompletion() {
                                @Override
                                public void onComplete(@NonNull SVGAVideoEntity svgaVideoEntity) {
                                    SVGADrawable drawable = new SVGADrawable(svgaVideoEntity);
                                    imageView.setImageDrawable(drawable);
                                    imageView.startAnimation();
                                    Log.d("TAG", "setData: " + giftItem.getImage());
                                    new Handler(Looper.myLooper()).postDelayed(() -> {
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
                        binding.lytGift.setVisibility(View.VISIBLE);
                        binding.tvGiftUserName.setVisibility(VISIBLE);
                        binding.tvGiftUserName.setText(sessionManager.getUser().getName() + getString(R.string.sent_a_gift));
                        if (!isFinishing()) {
                            assert finalGiftLink != null;
                            if (finalGiftLink.contains(".gif")) {
                                Glide.with(this).asGif().load(finalGiftLink).diskCacheStrategy(DiskCacheStrategy.ALL).into(binding.imgGift);
                            } else {
                                Glide.with(this).load(finalGiftLink).diskCacheStrategy(DiskCacheStrategy.ALL).into(binding.imgGift);
                            }
                        }
                        new Handler(Looper.getMainLooper()).postDelayed(() -> {
                            binding.imgGift.setImageDrawable(null);
                            binding.lytGift.setVisibility(View.GONE);
                            binding.tvGiftUserName.setVisibility(GONE);
                            binding.tvGiftUserName.setText("");
                        }, 4000);
                    }

                    emojiBottomsheetFragment.dismiss();
                } else {
                    Toast.makeText(this, getString(R.string.don_t_have_user_to_sent_a_gift_wait_for_user), Toast.LENGTH_SHORT).show();
                }

            }
        });
    }

    private void sendGiftFakeHost(GiftRoot.GiftItem selectedGift) {
        String receiverId = host != null ? host.getId() : "";
        String roomId = host != null ? host.getLiveStreamingId() : "";
        new UserApiCall(this).sendRealGift(receiverId, selectedGift, Const.LIVE, roomId, 1, null);
    }

    /** HTTP settlement ignores non-ObjectId receivers (deduct-only). */
    private String resolveHttpGiftReceiverId(String receiverId) {
        if (receiverId != null && receiverId.matches("[a-fA-F0-9]{24}")) {
            return receiverId;
        }
        return host != null && host.getId() != null ? host.getId() : "";
    }

    private void showExitConfirmation() {
        new PopupBuilder(this).showLiveEndPopup(new PopupBuilder.OnMultiButtonPopupLister() {
            @Override
            public void onClickContinue() {
                confirmEndLive();
                finish();
            }

            @Override
            public void onClickCancel() {
            }
        });
    }

    private void confirmEndLive() {
        handler.removeCallbacksAndMessages(null);
        viewHandler.removeCallbacksAndMessages(null);
        seatAnimationHandler.removeCallbacksAndMessages(null);
    }

    @Override
    public void onBackPressed() {
        showExitConfirmation();
    }

    @Override
    protected void onDestroy() {
        confirmEndLive();
        seatAnimationHandler.removeCallbacksAndMessages(null);
        super.onDestroy();
    }
}
