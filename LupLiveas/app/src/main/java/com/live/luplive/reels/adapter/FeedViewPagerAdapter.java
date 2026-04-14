package com.live.luplive.reels.adapter;

import androidx.annotation.NonNull;
import androidx.fragment.app.Fragment;
import androidx.fragment.app.FragmentActivity;
import androidx.viewpager2.adapter.FragmentStateAdapter;

import com.live.luplive.reels.fragment.FeedListFragment;
import com.live.luplive.reels.fragment.VideoListFragment;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class FeedViewPagerAdapter extends FragmentStateAdapter {
    private final List<Integer> tabTypes;
    private final Map<Integer, Fragment> fragmentMap = new HashMap<>();

    public FeedViewPagerAdapter(@NonNull FragmentActivity fragmentActivity, List<Integer> tabTypes) {
        super(fragmentActivity);
        this.tabTypes = tabTypes;
    }

    @NonNull
    @Override
    public Fragment createFragment(int position) {
        if (fragmentMap.containsKey(position)) {
            return fragmentMap.get(position);
        }

        Fragment fragment;
        int type = tabTypes.get(position);
        if (type == 0) {
            fragment = new FeedListFragment();
        } else if (type == 1) {
            fragment = VideoListFragment.newInstance("video");
        } else {
            fragment = new Fragment();
        }

        fragmentMap.put(position, fragment);
        return fragment;
    }

    @Override
    public int getItemCount() {
        return tabTypes.size();
    }

    public Fragment getFragment(int position) {
        return fragmentMap.get(position);
    }
}

