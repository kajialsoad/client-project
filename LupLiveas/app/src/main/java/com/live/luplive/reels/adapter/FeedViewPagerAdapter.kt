package com.live.luplive.reels.adapter

import androidx.fragment.app.Fragment
import androidx.fragment.app.FragmentActivity
import androidx.viewpager2.adapter.FragmentStateAdapter
import com.live.luplive.reels.fragment.FeedListFragment
import com.live.luplive.reels.fragment.VideoListFragment

class FeedViewPagerAdapter(
    fragmentActivity: FragmentActivity,
    private val tabTypes: List<Int>
) : FragmentStateAdapter(fragmentActivity) {

    private val fragmentMap = HashMap<Int, Fragment>()

    override fun createFragment(position: Int): Fragment {
        if (fragmentMap.containsKey(position)) {
            return fragmentMap[position]!!
        }

        val fragment: Fragment = when (tabTypes[position]) {
            0 -> FeedListFragment()
            1 -> VideoListFragment.newInstance("video")
            else -> Fragment()
        }

        fragmentMap[position] = fragment
        return fragment
    }

    override fun getItemCount(): Int {
        return tabTypes.size
    }

    fun getFragment(position: Int): Fragment? {
        return fragmentMap[position]
    }
}
