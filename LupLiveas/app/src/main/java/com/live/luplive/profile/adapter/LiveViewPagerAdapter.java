package com.live.luplive.profile.adapter;

import androidx.annotation.NonNull;
import androidx.fragment.app.Fragment;
import androidx.fragment.app.FragmentActivity;
import androidx.viewpager2.adapter.FragmentStateAdapter;

import com.live.luplive.profile.fragment.AvatarListFragment;
import com.live.luplive.profile.fragment.AvatarSpecialListFragment;
import com.live.luplive.profile.fragment.SvgaListFragment;

public class LiveViewPagerAdapter extends FragmentStateAdapter {

    // Page constants
    private static final int PAGE_SVGA = 0;
    private static final int PAGE_AVATAR = 1;
    private static final int PAGE_AVATAR_SPECIAL = 2;
    private static final int PAGE_COUNT = 3;

    public LiveViewPagerAdapter(@NonNull FragmentActivity fragmentActivity) {
        super(fragmentActivity);
    }

    @NonNull
    @Override
    public Fragment createFragment(int position) {
        switch (position) {
            case PAGE_SVGA:
                return new SvgaListFragment();
            case PAGE_AVATAR:
                return new AvatarListFragment();
            case PAGE_AVATAR_SPECIAL:
            default:
                return new AvatarSpecialListFragment();
        }
    }

    @Override
    public int getItemCount() {
        return PAGE_COUNT;
    }
}
