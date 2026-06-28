package com.live.luplive.fragments;

import android.content.Context;
import android.content.Intent;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.media.MediaPlayer;
import android.os.Looper;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;
import androidx.databinding.ObservableBoolean;
import androidx.lifecycle.ViewModel;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.PagerSnapHelper;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;
import com.live.luplive.adapter.BannerAdapter;
import com.live.luplive.adapter.HomeViewPagerAdapter;
import com.live.luplive.databinding.FragmentLiveMainBinding;
import com.live.luplive.guestuser.activity.SearchActivity;
import com.live.luplive.leaderboard.LeaderBoardActivity;
import com.live.luplive.live.activity.HostLiveAudioActivity;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.profile.activity.ProfileActivity;
import com.live.luplive.profile.adapter.DotAdapter;
import com.live.luplive.retrofit.Const;
import com.live.luplive.viewModel.AppBarControlViewModel;
import com.live.luplive.viewModel.ViewModelFactory;
import com.google.android.material.tabs.TabLayout;
import com.google.gson.Gson;

public class LiveFragmentMain extends BaseFragment {

    private static final String TAG = "LiveFragmentMain";
    private FragmentLiveMainBinding binding;
    private final BannerAdapter bannerAdapter = new BannerAdapter();
    private LiveFragmentViewModel viewModel;
    private final Handler autoSlideHandler = new Handler(Looper.getMainLooper());
    private final String[] liveUserType = {"All", "NormalLive", "AudioLive", "PkLive"};
    private final String[] liveUserTypeHeading = {"Popular", "Live", "Party", "PK Event"};

    // Add icons for each tab
    private final int[] tabIcons = {
            R.drawable.ic_fire,        // Popular - use fire icon
            R.drawable.ic_live,        // Live - use live/broadcast icon
            R.drawable.ic_music,       // Party/Music - use music icon
            R.drawable.ic_pk_event     // PK Event - use PK/trophy icon
    };

    private Runnable autoSlideRunnable;
    private boolean isFragmentVisible;
    private boolean isOpeningSavedAudioRoom = false;

    private AppBarControlViewModel appBarBus;


    public LiveFragmentMain() {
    }

    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, ViewGroup container, Bundle savedInstanceState) {
        binding = DataBindingUtil.inflate(inflater, R.layout.fragment_live_main, container, false);
        viewModel = new ViewModelProvider(this, new ViewModelFactory(new LiveFragmentViewModel())).get(LiveFragmentViewModel.class);
        binding.setViewModel(viewModel);
        initView();
        return binding.getRoot();
    }

    private void initView() {

        appBarBus = new ViewModelProvider(this).get(AppBarControlViewModel.class);

        appBarBus.expandEvents().observe(getViewLifecycleOwner(), expand -> {
            if (expand == null) return;
            // animate = true for smoothness
            binding.appBar.setExpanded(expand, true);
        });

        // Set dynamic welcome message with user name
        String userName = sessionManager.getUser().getName();
        if (userName != null && !userName.isEmpty()) {
            binding.tvGreeting.setText("Hello " + userName);
            binding.tvWelcome.setText("Welcome to Luplive");
        }

        binding.ivLeaderboardTopUser.setOnClickListener(v ->
                openLeaderboard("user")
        );

        binding.ivLeaderboardTopCreator.setOnClickListener(v ->
                openLeaderboard("host")
        );

        binding.ivLeaderboardTopAgency.setOnClickListener(v ->
                openLeaderboard("agency")
        );



        Log.d(TAG, "initView: " + sessionManager.getLiveUserForBackground());

        binding.viewPager.setAdapter(new HomeViewPagerAdapter(getChildFragmentManager(), liveUserType));
        // Keep only nearby tabs in memory so Home does not eagerly load every category at once.
        binding.viewPager.setOffscreenPageLimit(1);
        setupTabLayout();

        bannerAdapter.submitList(sessionManager.getBannerList());
        binding.rvBanner.setAdapter(bannerAdapter);
        new PagerSnapHelper().attachToRecyclerView(binding.rvBanner);

        if (bannerAdapter.getItemCount() >= 2) {
            setupAutoSlider();
        }

        binding.ivProfile.setOnClickListener(v -> {
            if (getActivity() != null) {
                startActivity(new Intent(getActivity(), ProfileActivity.class));
                getActivity().overridePendingTransition(R.anim.fade_in, R.anim.fade_out);
            }
        });

        binding.etSearch.setOnClickListener(v -> {
            startActivity(new Intent(getActivity(), SearchActivity.class));
            doTransition(Const.BOTTOM_TO_UP);
        });

        binding.ivLeaderboard.setOnClickListener(v -> {
            startActivity(new Intent(getActivity(), LeaderBoardActivity.class));
            doTransition(Const.BOTTOM_TO_UP);
        });

        // ✅ FIX: Show video icon if room data exists (Keep OR Exit button)
        boolean hasAudioRoomData = sessionManager.getLiveUserForBackground() != null;
        
        if (!hasAudioRoomData) {
            binding.layBackgroundAudio.setVisibility(View.GONE);
        } else {
            binding.layBackgroundAudio.setVisibility(View.VISIBLE);
            binding.layBackgroundAudio.setOnClickListener(view -> openSavedAudioRoom());
            binding.ivBackgroundAudio.setOnClickListener(view -> openSavedAudioRoom());
        }
    }

    private void openLeaderboard(String category) {
        Intent intent = new Intent(getActivity(), LeaderBoardActivity.class);
        intent.putExtra("leaderboard_category", category); // user | host | agency
        startActivity(intent);

        doTransition(Const.BOTTOM_TO_UP);
    }

    private void setupTabLayout() {
        binding.tabLayout.setupWithViewPager(binding.viewPager);
        setCustomTabs();

        binding.tabLayout.addOnTabSelectedListener(new TabLayout.OnTabSelectedListener() {
            @Override
            public void onTabSelected(@NonNull TabLayout.Tab tab) {
                View customView = tab.getCustomView();
                if (customView != null) {
                    TextView tv = customView.findViewById(R.id.tvTab);

                    // Change background of parent layout
                    customView.setBackground(ContextCompat.getDrawable(requireContext(), R.drawable.search_tab_bg));

                    // Change text color to white when selected
                    tv.setTextColor(ContextCompat.getColor(requireContext(), R.color.black));

                    // Don't change icon color - keep original
                }
            }

            @Override
            public void onTabUnselected(@NonNull TabLayout.Tab tab) {
                View customView = tab.getCustomView();
                if (customView != null) {
                    TextView tv = customView.findViewById(R.id.tvTab);

                    // Change background of parent layout
                    customView.setBackground(ContextCompat.getDrawable(requireContext(), R.drawable.search_tab_bg));

                    // Change text color to semi-transparent when unselected
                    tv.setTextColor(ContextCompat.getColor(requireContext(), R.color.black));

                    // Don't change icon color - keep original
                }
            }

            @Override
            public void onTabReselected(@NonNull TabLayout.Tab tab) {
            }
        });
    }

    private void setCustomTabs() {
        binding.tabLayout.removeAllTabs();
        for (int i = 0; i < liveUserTypeHeading.length; i++) {
            binding.tabLayout.addTab(binding.tabLayout.newTab().setCustomView(createCustomView(i, liveUserTypeHeading[i], tabIcons[i])));
        }

        ViewGroup tabStrip = (ViewGroup) binding.tabLayout.getChildAt(0);
        for (int i = 0; i < tabStrip.getChildCount(); i++) {
            View tabView = tabStrip.getChildAt(i);
            tabView.setPadding(10, 0, 10, 0);
        }
    }

    private View createCustomView(int index, String title, int iconResId) {
        View view = LayoutInflater.from(requireContext()).inflate(R.layout.layout_custom_tab, null);
        TextView tv = view.findViewById(R.id.tvTab);
        ImageView iv = view.findViewById(R.id.ivTabIcon);

        tv.setText(title);
        iv.setImageResource(iconResId);

        if (index == 0) {
            // First tab is selected by default
            view.setBackground(ContextCompat.getDrawable(requireContext(), R.drawable.search_tab_bg));
            tv.setTextColor(ContextCompat.getColor(requireContext(), R.color.black));
            // Don't apply color filter to icon - keep original colors
        } else {
            view.setBackground(ContextCompat.getDrawable(requireContext(), R.drawable.search_tab_bg));
            tv.setTextColor(ContextCompat.getColor(requireContext(), R.color.black));
            // Don't apply color filter to icon - keep original colors
        }

        return view;
    }

    private void setupAutoSlider() {
        final DotAdapter dotAdapter = new DotAdapter(bannerAdapter.getItemCount(), R.color.white);
        binding.rvDots.setAdapter(dotAdapter);

        binding.rvBanner.addOnScrollListener(new RecyclerView.OnScrollListener() {
            @Override
            public void onScrolled(@NonNull RecyclerView recyclerView, int dx, int dy) {
                LinearLayoutManager layoutManager = (LinearLayoutManager) recyclerView.getLayoutManager();
                if (layoutManager != null) {
                    int pos = layoutManager.findFirstVisibleItemPosition();
                    dotAdapter.changeDot(pos);
                }
            }
        });

        autoSlideRunnable = new Runnable() {
            int pos = 0;
            boolean forward = true;

            @Override
            public void run() {
                if (!isFragmentVisible || bannerAdapter.getItemCount() <= 1) return;

                if (pos == bannerAdapter.getItemCount() - 1) forward = false;
                else if (pos == 0) forward = true;

                pos = forward ? ++pos : --pos;
                binding.rvBanner.smoothScrollToPosition(pos);
                autoSlideHandler.postDelayed(this, 2000);
            }
        };
        autoSlideHandler.postDelayed(autoSlideRunnable, 2000);
    }

    public class LiveFragmentViewModel extends ViewModel {
        public final ObservableBoolean isLoading = new ObservableBoolean(true);
    }

    @Override
    public void onResume() {
        super.onResume();

        Log.d(TAG, "onResume: ==> " + sessionManager.getUser().getAvatarFrameImage());
        isFragmentVisible = true;
        if (!requireActivity().isFinishing()) {
            binding.ivProfile.setUserImage(sessionManager.getUser().getImage(), sessionManager.getUser().getAvatarFrameImage(), 15);

            // Show couple partner inside the frame ring when a CP frame is equipped.
            binding.ivProfile.setCouplePartner(null);
            com.live.luplive.utils.CoupleFrameResolver.resolve(
                    sessionManager.getUser().getId(),
                    sessionManager.getUser().getAvatarFrameImage(),
                    partnerImage -> {
                        if (isAdded() && getActivity() != null && !requireActivity().isFinishing()) {
                            binding.ivProfile.setCouplePartner(partnerImage);
                        }
                    });
        }
        
        // Setup background VideoView
        setupBackgroundVideo();

        // ✅ FIX: Show video icon if room data exists (Keep OR Exit button)
        boolean hasAudioRoomData = sessionManager.getLiveUserForBackground() != null;
        
        if (hasAudioRoomData) {
            binding.layBackgroundAudio.setVisibility(View.VISIBLE);
            binding.layBackgroundAudio.setEnabled(true);
            binding.layBackgroundAudio.setClickable(true);
            binding.ivBackgroundAudio.setEnabled(true);
            binding.ivBackgroundAudio.setClickable(true);
            isOpeningSavedAudioRoom = false;
            binding.layBackgroundAudio.setOnClickListener(view -> openSavedAudioRoom());
            binding.ivBackgroundAudio.setOnClickListener(view -> openSavedAudioRoom());
        } else {
            binding.layBackgroundAudio.setVisibility(View.GONE);
        }
    }

    private void openSavedAudioRoom() {
        if (!isAdded() || getActivity() == null) {
            return;
        }
        if (sessionManager.getIsUserBackgroundLive()) {
            new PopupBuilder(requireActivity()).showSimplePopup(getString(R.string.you_are_currently_in_audioroom_please_exit_room_and_watch_live), getString(R.string.dismiss), new PopupBuilder.OnPopupClickListener() {
                @Override
                public void onClickContinue() {
                }
            });
            return;
        }
        if (sessionManager.getLiveUserForBackground() == null || isOpeningSavedAudioRoom) {
            return;
        }

        isOpeningSavedAudioRoom = true;
        binding.layBackgroundAudio.setEnabled(false);
        binding.layBackgroundAudio.setClickable(false);
        binding.ivBackgroundAudio.setEnabled(false);
        binding.ivBackgroundAudio.setClickable(false);
        if (binding.videoViewBg != null) {
            binding.videoViewBg.pause();
        }

        Intent intent = new Intent(requireActivity(), HostLiveAudioActivity.class);
        intent.putExtra(Const.DATA, new Gson().toJson(sessionManager.getLiveUserForBackground()));
        intent.putExtra(Const.PRIVACY, "Public");
        startActivity(intent);
    }

    @Override
    public void onPause() {
        super.onPause();
        isFragmentVisible = false;
        autoSlideHandler.removeCallbacks(autoSlideRunnable);
        if (binding != null && binding.videoViewBg != null) {
            binding.videoViewBg.pause();
        }
    }

    @Override
    public void onDestroyView() {
        if (binding != null && binding.videoViewBg != null) {
            binding.videoViewBg.stopPlayback();
        }
        super.onDestroyView();
    }

    private void setupBackgroundVideo() {
        if (binding == null) return;

        if (isNetworkAvailable()) {
            // Keep static background image visible until first frame is rendered to prevent black flash
            binding.imgBg.setVisibility(View.VISIBLE);
            binding.videoViewBg.setVisibility(View.VISIBLE);

            String videoUrl = null;
            if (sessionManager != null && sessionManager.getSetting() != null) {
                videoUrl = sessionManager.getSetting().getHomeBackgroundVideo();
            }

            Uri uri;
            if (videoUrl != null && !videoUrl.isEmpty()) {
                uri = Uri.parse(videoUrl);
            } else {
                uri = Uri.parse("android.resource://" + requireContext().getPackageName() + "/" + R.raw.home_background_video);
            }
            binding.videoViewBg.setVideoURI(uri);
            
            binding.videoViewBg.setOnPreparedListener(mp -> {
                mp.setLooping(true);
                mp.setVolume(0f, 0f); // Mute background audio
                binding.videoViewBg.start();
            });

            binding.videoViewBg.setOnInfoListener((mp, what, extra) -> {
                if (what == MediaPlayer.MEDIA_INFO_VIDEO_RENDERING_START) {
                    // Hide static background image only when the first frame is rendered
                    binding.imgBg.setVisibility(View.GONE);
                    return true;
                }
                return false;
            });

            binding.videoViewBg.setOnErrorListener((mp, what, extra) -> {
                Log.e(TAG, "Error playing background video: " + what + ", " + extra);
                binding.videoViewBg.setVisibility(View.GONE);
                binding.imgBg.setVisibility(View.VISIBLE);
                return true;
            });
        } else {
            binding.videoViewBg.stopPlayback();
            binding.videoViewBg.setVisibility(View.GONE);
            binding.imgBg.setVisibility(View.VISIBLE);
        }
    }

    private boolean isNetworkAvailable() {
        if (getContext() == null) return false;
        ConnectivityManager connectivityManager = (ConnectivityManager) getContext().getSystemService(Context.CONNECTIVITY_SERVICE);
        if (connectivityManager == null) return false;
        NetworkInfo activeNetInfo = connectivityManager.getActiveNetworkInfo();
        return activeNetInfo != null && activeNetInfo.isConnected();
    }
}
