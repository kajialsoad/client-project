package com.live.luplive.leaderboard;

import android.graphics.Color;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.view.View;
import android.widget.TextView;
import android.widget.LinearLayout;
import android.animation.ObjectAnimator;

import androidx.databinding.DataBindingUtil;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.SimpleItemAnimator;

import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityCpRankingBinding;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.utils.Demo_contents;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public class CpRankingActivity extends BaseActivity {

    private ActivityCpRankingBinding binding;
    private CpRankingAdapter adapter;
    private CountDownTimer countDownTimer;
    private boolean isCpMode = false;
    private int activeBottomTab = 0;

    // Countdown target: 1 day + 10 hours from now (demo)
    private static final long COUNTDOWN_MS = (1L * 24 * 60 * 60 + 10 * 60 * 60) * 1000L;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_cp_ranking);
        getWindow().setStatusBarColor(Color.parseColor("#0D0A1A"));

        setupToolbar();
        setupTabs();
        setupRankingList();
        startCountdown(COUNTDOWN_MS);

        // Initialize top tabs and default to CP Mode as shown in Figma
        binding.tabTopCp.setOnClickListener(v -> toggleMode(true));
        binding.tabTopFriend.setOnClickListener(v -> toggleMode(false));
        toggleMode(true);
        setupAnimations();
    }

    private void setupAnimations() {
        // Rotate Top Couple logo continuously
        ObjectAnimator rotateAnim = ObjectAnimator.ofFloat(binding.ivTopFriendLogo, "rotation", 0f, 360f);
        rotateAnim.setDuration(8000);
        rotateAnim.setRepeatCount(ObjectAnimator.INFINITE);
        rotateAnim.setInterpolator(new android.view.animation.LinearInterpolator());
        rotateAnim.start();

        // Slow movement (floating) for parachutes
        float floatDistance = 15f;
        long floatDuration = 2000L;
        android.widget.ImageView[] floats = {binding.ivFloat1, binding.ivFloat2, binding.ivFloat3, binding.ivFloat4, binding.ivFloat5};
        for (int i = 0; i < floats.length; i++) {
            ObjectAnimator floatAnim = ObjectAnimator.ofFloat(floats[i], "translationY", 0f, (i % 2 == 0) ? -floatDistance : floatDistance, 0f);
            floatAnim.setDuration(floatDuration + (i * 300));
            floatAnim.setRepeatCount(ObjectAnimator.INFINITE);
            floatAnim.setRepeatMode(ObjectAnimator.REVERSE);
            floatAnim.setInterpolator(new android.view.animation.AccelerateDecelerateInterpolator());
            floatAnim.start();
        }

        // Glow effect for background
        ObjectAnimator glowAnim = ObjectAnimator.ofFloat(binding.ivCpBg, "alpha", 1f, 0.7f, 1f);
        glowAnim.setDuration(3000);
        glowAnim.setRepeatCount(ObjectAnimator.INFINITE);
        glowAnim.setRepeatMode(ObjectAnimator.REVERSE);
        glowAnim.setInterpolator(new android.view.animation.AccelerateDecelerateInterpolator());
        glowAnim.start();
    }

    private void toggleMode(boolean cpMode) {
        this.isCpMode = cpMode;
        if (adapter != null) {
            adapter.setCpMode(cpMode);
        }

        // Reset default layout params margins for bottom tabs
        resetBottomTabMargins(binding.tabRanking);
        resetBottomTabMargins(binding.tabRankingRewards);
        resetBottomTabMargins(binding.tabWeeklyReward);

        if (isCpMode) {
            binding.tabTopCp.setBackgroundResource(R.drawable.bg_cp_top_tab_friend);
            binding.tvTextCp.setTextColor(Color.WHITE);
            binding.tabTopFriend.setBackground(null);
            binding.tvTextFriend.setTextColor(Color.parseColor("#FFFFFF"));

            binding.ivCpBg.setImageResource(R.drawable.cp_couple_bg);
            binding.ivTopFriendLogo.setImageResource(R.drawable.cp_couple_logo);

            binding.ivFloat1.setImageResource(R.drawable.cp_couple_ring);
            binding.ivFloat2.setImageResource(R.drawable.cp_couple_ring);
            binding.ivFloat3.setImageResource(R.drawable.cp_couple_ring);
            binding.ivFloat4.setImageResource(R.drawable.cp_couple_ring);
            binding.ivFloat5.setImageResource(R.drawable.cp_couple_ring);

            binding.lastWeekBannerBg.setVisibility(View.GONE);
            binding.tvLastWeekTitle.setVisibility(View.GONE);
            binding.ivLastWeekRibbon.setImageResource(R.drawable.cp_couple_ribbon_last_week);
            binding.ivLastWeekRibbon.setVisibility(View.VISIBLE);

            binding.thisWeekBannerBg.setVisibility(View.GONE);
            binding.tvThisWeekTitle.setVisibility(View.GONE);
            binding.ivThisWeekRibbon.setImageResource(R.drawable.cp_couple_ribbon_this_week);
            binding.ivThisWeekRibbon.setVisibility(View.VISIBLE);

            binding.tabBar.setBackground(null);
            binding.tabBar.setPadding(0, 0, 0, 0);

            updateBottomTabsCpMode();
        } else {
            binding.tabTopFriend.setBackgroundResource(R.drawable.bg_cp_top_tab_friend);
            binding.tvTextFriend.setTextColor(Color.WHITE);
            binding.tabTopCp.setBackground(null);
            binding.tvTextCp.setTextColor(Color.parseColor("#E080D0"));

            binding.ivCpBg.setImageResource(R.drawable.cp_ranking_bg);
            binding.ivTopFriendLogo.setImageResource(R.drawable.cp_top_friend_logo);

            binding.ivFloat1.setImageResource(R.drawable.cp_parachute);
            binding.ivFloat2.setImageResource(R.drawable.cp_parachute);
            binding.ivFloat3.setImageResource(R.drawable.cp_parachute);
            binding.ivFloat4.setImageResource(R.drawable.cp_parachute);
            binding.ivFloat5.setImageResource(R.drawable.cp_parachute);

            binding.lastWeekBannerBg.setVisibility(View.GONE);
            binding.tvLastWeekTitle.setVisibility(View.GONE);
            binding.ivLastWeekRibbon.setImageResource(R.drawable.tf_last_week_ranking);
            binding.ivLastWeekRibbon.setVisibility(View.VISIBLE);

            binding.thisWeekBannerBg.setVisibility(View.GONE);
            binding.tvThisWeekTitle.setVisibility(View.GONE);
            binding.ivThisWeekRibbon.setImageResource(R.drawable.tf_this_week_ranking);
            binding.ivThisWeekRibbon.setVisibility(View.VISIBLE);

            binding.tabBar.setBackgroundResource(R.drawable.bg_cp_ranking_tab_inactive);
            int pad = (int) (4 * getResources().getDisplayMetrics().density);
            binding.tabBar.setPadding(pad, pad, pad, pad);

            switchTab(activeBottomTab);
        }
    }

    private void resetBottomTabMargins(TextView tab) {
        LinearLayout.LayoutParams lp = (LinearLayout.LayoutParams) tab.getLayoutParams();
        lp.setMargins(0, 0, 0, 0);
        tab.setLayoutParams(lp);
    }

    private void updateBottomTabsCpMode() {
        setBottomTabStyleCp(binding.tabRanking, activeBottomTab == 0, 0);
        setBottomTabStyleCp(binding.tabRankingRewards, activeBottomTab == 1, 1);
        setBottomTabStyleCp(binding.tabWeeklyReward, activeBottomTab == 2, 2);
    }

    private void setBottomTabStyleCp(TextView tab, boolean isActive, int index) {
        LinearLayout.LayoutParams lp = (LinearLayout.LayoutParams) tab.getLayoutParams();
        int margin = (int) (4 * getResources().getDisplayMetrics().density);
        lp.setMargins(margin, 0, margin, 0);
        tab.setLayoutParams(lp);
        if (isActive) {
            tab.setBackgroundResource(R.drawable.bg_cp_bottom_tab_active_cp);
            tab.setTextColor(Color.WHITE);
        } else {
            tab.setBackgroundResource(R.drawable.bg_cp_bottom_tab_inactive_cp);
            if (index == 0) {
                tab.setTextColor(Color.parseColor("#FFFF8A80"));
            } else if (index == 1) {
                tab.setTextColor(Color.parseColor("#FF80DEEA"));
            } else {
                tab.setTextColor(Color.parseColor("#FFFF80AB"));
            }
        }
    }

    // ─────────────────────────────────────────────
    // Toolbar
    // ─────────────────────────────────────────────

    private void setupToolbar() {
        binding.btnCpBack.setOnClickListener(v -> onBackPressed());
    }

    // ─────────────────────────────────────────────
    // Tabs
    // ─────────────────────────────────────────────

    private void setupTabs() {
        binding.tabRanking.setOnClickListener(v -> switchTab(0));
        binding.tabRankingRewards.setOnClickListener(v -> switchTab(1));
        binding.tabWeeklyReward.setOnClickListener(v -> switchTab(2));
        // Default: Ranking selected
        switchTab(0);
    }

    private void switchTab(int index) {
        activeBottomTab = index;
        if (isCpMode) {
            updateBottomTabsCpMode();
            binding.rankingContent.setVisibility(index == 0 ? View.VISIBLE : View.GONE);
            binding.rewardsContent.setVisibility(index == 1 ? View.VISIBLE : View.GONE);
            binding.weeklyContent.setVisibility(index == 2 ? View.VISIBLE : View.GONE);
            return;
        }

        // Reset all tabs
        resetTab(binding.tabRanking);
        resetTab(binding.tabRankingRewards);
        resetTab(binding.tabWeeklyReward);

        // Activate chosen tab
        TextView active;
        switch (index) {
            case 1:
                active = binding.tabRankingRewards;
                break;
            case 2:
                active = binding.tabWeeklyReward;
                break;
            default:
                active = binding.tabRanking;
                break;
        }
        active.setBackground(getDrawable(R.drawable.bg_cp_ranking_tab_active));
        active.setTextColor(Color.WHITE);
        active.setAlpha(1f);

        // Show/hide content
        binding.rankingContent.setVisibility(index == 0 ? View.VISIBLE : View.GONE);
        binding.rewardsContent.setVisibility(index == 1 ? View.VISIBLE : View.GONE);
        binding.weeklyContent.setVisibility(index == 2 ? View.VISIBLE : View.GONE);
    }

    private void resetTab(TextView tab) {
        tab.setBackground(null);
        tab.setTextColor(Color.parseColor("#AAAAAA"));
        tab.setAlpha(0.85f);
        tab.setCompoundDrawablesWithIntrinsicBounds(0, 0, 0, 0);
    }

    // ─────────────────────────────────────────────
    // Ranking list (dummy data for now)
    // ─────────────────────────────────────────────

    private void setupRankingList() {
        List<CpRankingAdapter.CpPairItem> items = buildDummyData();
        adapter = new CpRankingAdapter(this, items);

        binding.rvCpRanking.setLayoutManager(new LinearLayoutManager(this));
        binding.rvCpRanking.setAdapter(adapter);
        binding.rvCpRanking.setNestedScrollingEnabled(false);

        if (binding.rvCpRanking.getItemAnimator() instanceof SimpleItemAnimator sai) {
            sai.setSupportsChangeAnimations(false);
        }

        // Last week ranking (top 3 labels from dummy data)
        if (items.size() >= 1) {
            binding.tvLastWeekTop1.setText(items.get(0).user1Name + " × " + items.get(0).user2Name);
        }
        if (items.size() >= 2) {
            binding.tvLastWeekTop2.setText(items.get(1).user1Name + " × " + items.get(1).user2Name);
        }
        if (items.size() >= 3) {
            binding.tvLastWeekTop3.setText(items.get(2).user1Name + " × " + items.get(2).user2Name);
        }
    }

    /**
     * Mock CP ranking pairs for the designer UI until the ranking API is wired.
     */
    private List<CpRankingAdapter.CpPairItem> buildDummyData() {
        List<CpRankingAdapter.CpPairItem> list = new ArrayList<>();
        List<UserRoot.User> users = Demo_contents.getUsers(false);
        String[] scores = {
                "1,416.5M", "1,408.9M", "1,367.7M", "1,358.4M", "1,257.4M",
                "1,219.7M", "1,172.9M", "1,104.2M", "1,066.1M", "1,040M"
        };
        int pairCount = Math.min(scores.length, users.size() / 2);
        for (int i = 0; i < pairCount; i++) {
            UserRoot.User user1 = users.get(i * 2);
            UserRoot.User user2 = users.get(i * 2 + 1);
            String name1 = user1.getName() != null ? user1.getName() : "User " + (i * 2 + 1);
            String name2 = user2.getName() != null ? user2.getName() : "User " + (i * 2 + 2);
            String image1 = user1.getImage() != null ? user1.getImage() : "";
            String image2 = user2.getImage() != null ? user2.getImage() : "";
            list.add(new CpRankingAdapter.CpPairItem(i + 1, name1, name2, scores[i], image1, image2));
        }
        return list;
    }

    // ─────────────────────────────────────────────
    // Countdown
    // ─────────────────────────────────────────────

    private void startCountdown(long millisInFuture) {
        countDownTimer = new CountDownTimer(millisInFuture, 1000L) {
            @Override
            public void onTick(long millisUntilFinished) {
                long totalSecs = millisUntilFinished / 1000;
                long days  = totalSecs / 86400;
                long hours = (totalSecs % 86400) / 3600;
                long mins  = (totalSecs % 3600) / 60;
                long secs  = totalSecs % 60;
                binding.tvCountdownDays.setText(String.format(Locale.US, "%02d", days));
                binding.tvCountdownHours.setText(String.format(Locale.US, "%02d", hours));
                binding.tvCountdownMins.setText(String.format(Locale.US, "%02d", mins));
                binding.tvCountdownSecs.setText(String.format(Locale.US, "%02d", secs));
            }

            @Override
            public void onFinish() {
                binding.tvCountdownDays.setText("00");
                binding.tvCountdownHours.setText("00");
                binding.tvCountdownMins.setText("00");
                binding.tvCountdownSecs.setText("00");
            }
        };
        countDownTimer.start();
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (countDownTimer != null) {
            countDownTimer.cancel();
        }
    }
}
