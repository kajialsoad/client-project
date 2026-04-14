package com.live.luplive.fragments;

import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.LinearLayout;

import androidx.annotation.DrawableRes;
import androidx.databinding.DataBindingUtil;
import androidx.fragment.app.Fragment;
import androidx.viewpager2.widget.ViewPager2;

import com.live.luplive.R;
import com.live.luplive.profile.activity.ProfileActivity;
import com.live.luplive.databinding.FragmentFeedMainBinding;
import com.live.luplive.reels.adapter.FeedViewPagerAdapter;
import com.live.luplive.reels.fragment.VideoListFragment;
import com.live.luplive.reels.utils.MyExoPlayer;
import com.google.android.exoplayer2.SimpleExoPlayer;

import java.util.ArrayList;
import java.util.List;

public class FeedFragmentMain extends BaseFragment {
    private static final String TAG = "FeedFragmentMain";

    private FragmentFeedMainBinding binding;
    private List<TabItem> tabItems;
    private int currentPage = 0;

    private static final int FEED_PAGE = 0;
    private static final int VIDEO_PAGE = 1;

    public FeedFragmentMain() {}

    @Override
    public View onCreateView(LayoutInflater inflater, ViewGroup container, Bundle savedInstanceState) {
        binding = DataBindingUtil.inflate(inflater, R.layout.fragment_feed_main, container, false);
        initializeTabs();
        setupDynamicTabs();
        setupViewPager();
        setupListeners();

        if (tabItems.get(currentPage).type != VIDEO_PAGE) {
            SimpleExoPlayer player = MyExoPlayer.getInstance().getPlayer(requireContext());
            if (player != null) {
                player.setPlayWhenReady(false);
                player.pause();
            }
        }

        return binding.getRoot();
    }

    private void initializeTabs() {
        tabItems = new ArrayList<>();
        tabItems.add(new TabItem("Feed", R.drawable.feeds_select, R.drawable.feeds_unselect, FEED_PAGE));
        tabItems.add(new TabItem("Video", R.drawable.video_select, R.drawable.video_unselect, VIDEO_PAGE));
    }

    private void setupDynamicTabs() {
        LinearLayout tabContainer = binding.tabContainer;
        tabContainer.removeAllViews();

        for (int i = 0; i < tabItems.size(); i++) {
            View tabView = LayoutInflater.from(getContext()).inflate(R.layout.custom_tab_layout, tabContainer, false);

            ImageView tabIcon = tabView.findViewById(R.id.ivTabIcon);
            ImageView tabLine = tabView.findViewById(R.id.ivTabLine);
            tabIcon.setImageResource(i == currentPage ? tabItems.get(i).iconSelected : tabItems.get(i).iconUnselected);
            tabLine.setVisibility(i == currentPage ? View.VISIBLE : View.GONE);


            int finalI = i;
            tabView.setOnClickListener(v -> {
                currentPage = finalI;
                binding.viewPager.setCurrentItem(currentPage);
                updateTabUI();
            });

            tabContainer.addView(tabView);
        }
    }

    private void setupViewPager() {
        List<Integer> tabTypes = new ArrayList<>();
        for (TabItem tab : tabItems) {
            tabTypes.add(tab.type);
        }

        binding.viewPager.setAdapter(new FeedViewPagerAdapter(requireActivity(), tabTypes));
        binding.viewPager.setUserInputEnabled(false);

        binding.viewPager.registerOnPageChangeCallback(new ViewPager2.OnPageChangeCallback() {
            @Override
            public void onPageSelected(int position) {
                super.onPageSelected(position);
                currentPage = position;
                updateTabUI();

                Fragment fragment = ((FeedViewPagerAdapter) binding.viewPager.getAdapter()).getFragment(position);

                if (position == VIDEO_PAGE && fragment instanceof VideoListFragment) {
                    ((VideoListFragment) fragment).resumeVideo();
                } else {
                    SimpleExoPlayer player = MyExoPlayer.getInstance().getPlayer(requireContext());
                    if (player != null) player.setPlayWhenReady(false);
                }
            }
        });

        binding.viewPager.setCurrentItem(currentPage);
        updateTabUI();

    }

    private void setupListeners() {
        binding.ivProfile.setOnClickListener(view -> {
            MyExoPlayer.getInstance().stopAndReleasePlayer();
            startActivity(new Intent(getActivity(), ProfileActivity.class));
            requireActivity().overridePendingTransition(R.anim.fade_in, R.anim.fade_out);
        });
    }

    private void updateTabUI() {
        LinearLayout tabContainer = binding.tabContainer;

        for (int i = 0; i < tabItems.size(); i++) {
            View tabView = tabContainer.getChildAt(i);
            ImageView tabIcon = tabView.findViewById(R.id.ivTabIcon);
            ImageView tabLine = tabView.findViewById(R.id.ivTabLine);
            TabItem tab = tabItems.get(i);

            tabIcon.setImageResource(i == currentPage ? tab.iconSelected : tab.iconUnselected);
            tabLine.setVisibility(i == currentPage ? View.VISIBLE : View.GONE);
        }

        int currentType = tabItems.get(currentPage).type;

        binding.ivProfile.setVisibility(currentType == FEED_PAGE ? View.VISIBLE : View.GONE);

        toggleVideoPlayback(currentType);

    }

    private void toggleVideoPlayback(int type) {
        SimpleExoPlayer player = MyExoPlayer.getInstance().getPlayer(requireContext());
        if (player != null) {
            if (type == VIDEO_PAGE) {
                player.setPlayWhenReady(true);
            } else {
                player.setPlayWhenReady(false);
            }
        }
    }


    @Override
    public void onResume() {
        super.onResume();
        if (sessionManager.getUser() != null) {
            binding.ivProfile.setUserImage(
                    sessionManager.getUser().getImage(),
                    sessionManager.getUser().getAvatarFrameImage(),
                    15
            );
        }

        int currentType = tabItems.get(currentPage).type;

        SimpleExoPlayer player = MyExoPlayer.getInstance().getPlayer(requireContext());

        if (player != null) {
            if (currentType == VIDEO_PAGE) {
                Fragment fragment = ((FeedViewPagerAdapter) binding.viewPager.getAdapter()).getFragment(currentPage);
                if (fragment instanceof VideoListFragment) {
                    ((VideoListFragment) fragment).resumeVideo(); // 🔥 force play
                }
                player.setPlayWhenReady(true);
            } else {
                player.setPlayWhenReady(false);
            }
        }
    }

    @Override
    public void onPause() {
        super.onPause();
        if (MyExoPlayer.getInstance().getPlayer(requireContext()) != null) {
            MyExoPlayer.getInstance().getPlayer(requireContext()).setPlayWhenReady(false);
        }
    }

    @Override
    public void onDestroyView() {
        super.onDestroyView();
        Log.d(TAG, "Fragment view destroyed");
    }

    private static class TabItem {
        String title;
        @DrawableRes int iconSelected;
        @DrawableRes int iconUnselected;
        int type;

        TabItem(String title, int iconSelected, int iconUnselected, int type) {
            this.title = title;
            this.iconSelected = iconSelected;
            this.iconUnselected = iconUnselected;
            this.type = type;
        }
    }
}
