package com.live.luplive.adapter;

import androidx.fragment.app.Fragment;
import androidx.fragment.app.FragmentActivity;
import androidx.viewpager2.adapter.FragmentStateAdapter;

import com.live.luplive.fragments.FeedFragmentMain;
import com.live.luplive.fragments.LiveFragmentMain;
import com.live.luplive.fragments.MessageFragment;
import com.live.luplive.fragments.ProfileFragment;
import com.live.luplive.fragments.RandomCallFragment;

public class ScreenSlidePagerAdapter extends FragmentStateAdapter {
    public ScreenSlidePagerAdapter(FragmentActivity fa) {
        super(fa);
    }

    @Override
    public Fragment createFragment(int position) {
        if (position == 0) {
            return new LiveFragmentMain();
        } else if (position == 1) {
            return new FeedFragmentMain();
        } else if (position == 2) {
            return new MessageFragment();
        } else if (position == 3) {
            return new ProfileFragment();
        } else {
            return new RandomCallFragment();
        }
    }

    @Override
    public int getItemCount() {
        return 5;
    }
}