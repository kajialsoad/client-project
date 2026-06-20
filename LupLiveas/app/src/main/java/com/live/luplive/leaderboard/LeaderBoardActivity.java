package com.live.luplive.leaderboard;

import android.annotation.SuppressLint;
import android.content.Intent;
import android.graphics.Typeface;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.ImageView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.SimpleItemAnimator;

import com.bumptech.glide.Glide;
import com.google.android.material.tabs.TabLayout;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.activity.MyBadgesActivity;
import com.live.luplive.databinding.ActivityLeaderBoardBinding;
import com.live.luplive.fake.utils.FakeLeaderboardFactory;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class LeaderBoardActivity extends AppCompatActivity {

    public static final String EXTRA_CATEGORY = "leaderboard_category";

    private ActivityLeaderBoardBinding binding;
    private SessionManager sessionManager;
    private LeaderboardAdapter adapter;

    private boolean openedFromButton = false;
    private boolean useFakeAtRuntime = false;

    private Period period = Period.DAILY;
    private LeaderboardCategory category = LeaderboardCategory.USER;

    private static final String TAG = "LeaderBoardActivity";

    /* ================= ENUMS ================= */

    private enum LeaderboardCategory {
        USER("user"),
        HOST("host"),
        AGENCY("agency");

        final String apiName;
        LeaderboardCategory(String apiName) {
            this.apiName = apiName;
        }
    }

    private enum Period {
        DAILY("daily"),
        WEEKLY("weekly"),
        MONTHLY("monthly");

        final String apiName;
        Period(String apiName) {
            this.apiName = apiName;
        }
    }

    /* ================= ACTIVITY ================= */

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_leader_board);
        getWindow().setFlags(512, 512);

        sessionManager = new SessionManager(this);
        adapter = new LeaderboardAdapter(this);

        binding.rvRankingList.setLayoutManager(new LinearLayoutManager(this));
        binding.rvRankingList.setAdapter(adapter);

        if (binding.rvRankingList.getItemAnimator() instanceof SimpleItemAnimator sai) {
            sai.setSupportsChangeAnimations(false);
        }

        adapter.setOnItemClickListener((item, position) -> {
            if (category == LeaderboardCategory.AGENCY) return;

            String targetId = (item.getUserId() != null && !item.getUserId().isEmpty()) ? item.getUserId() : item.getId();
            boolean isSelf = sessionManager.getUser().getId().equalsIgnoreCase(targetId);

            Intent intent = new Intent(LeaderBoardActivity.this, MyBadgesActivity.class);
            intent.putExtra("image", item.getImage() != null ? item.getImage() : "");
            intent.putExtra("username", item.getName() != null ? item.getName() : "");
            intent.putExtra("name", item.getName() != null ? item.getName() : "");
            intent.putExtra("age", "0");
            intent.putExtra("level", item.getLevel() != null ? item.getLevel() : "");
            intent.putExtra("uniqueId", String.valueOf(item.getUniqueId()));
            intent.putExtra("userId", targetId);
            intent.putExtra("status", isSelf ? "0" : "1");
            startActivity(intent);
        });

        readIntentCategory();
        initView();
        initListeners();
        setRankListData();
    }

    /* ================= INTENT ================= */

    private void readIntentCategory() {
        String fromCategory = getIntent().getStringExtra(EXTRA_CATEGORY);
        if (fromCategory == null) return;

        openedFromButton = true;

        switch (fromCategory) {
            case "user" -> category = LeaderboardCategory.USER;
            case "host" -> category = LeaderboardCategory.HOST;
            case "agency" -> category = LeaderboardCategory.AGENCY;
        }
    }

    /* ================= UI ================= */

    private void initView() {

        if (openedFromButton) {

            // 🔥 show ONLY selected tab name
            switch (category) {
                case USER ->
                        setupTabs(new String[]{"Top Users"});

                case HOST ->
                        setupTabs(new String[]{"Top Creators"});

                case AGENCY ->
                        setupTabs(new String[]{"Top Agency"});
            }

            // select first (and only) tab
            TabLayout.Tab tab = binding.tablayout1.getTabAt(0);
            if (tab != null) tab.select();

        } else {
            // normal leaderboard screen
            setupTabs(new String[]{"Top Users", "Top Creators", "Top Agency"});
        }

        selectPeriodUI(period);
    }


    private void initListeners() {

        binding.ivBack.setOnClickListener(v -> onBackPressed());

        if (!openedFromButton) {
            binding.tablayout1.addOnTabSelectedListener(new TabLayout.OnTabSelectedListener() {
                @Override
                public void onTabSelected(TabLayout.Tab tab) {

                    updateTabUI(tab, true);

                    switch (tab.getPosition()) {
                        case 0 -> category = LeaderboardCategory.USER;
                        case 1 -> category = LeaderboardCategory.HOST;
                        case 2 -> {
                            category = LeaderboardCategory.AGENCY;
                            period = Period.DAILY;
                            selectPeriodUI(period);
                        }
                    }
                    setRankListData();
                }

                @Override
                public void onTabUnselected(TabLayout.Tab tab) {
                    updateTabUI(tab, false);
                }

                @Override
                public void onTabReselected(TabLayout.Tab tab) {}
            });
        }

        binding.tvDaily.setOnClickListener(v -> onPeriodSelected(Period.DAILY));
        binding.tvWeek.setOnClickListener(v -> onPeriodSelected(Period.WEEKLY));
        binding.tvMonth.setOnClickListener(v -> onPeriodSelected(Period.MONTHLY));
    }

    /* ================= PERIOD ================= */

    private void onPeriodSelected(Period p) {
        period = p;
        selectPeriodUI(p);
        setRankListData();
    }

    private void selectPeriodUI(Period p) {
        resetChip(binding.tvDaily);
        resetChip(binding.tvWeek);
        resetChip(binding.tvMonth);

        if (p == Period.DAILY) activateChip(binding.tvDaily);
        if (p == Period.WEEKLY) activateChip(binding.tvWeek);
        if (p == Period.MONTHLY) activateChip(binding.tvMonth);
    }

    private void resetChip(TextView chip) {
        chip.setBackgroundColor(getColorCompat(android.R.color.transparent));
        chip.setTextColor(getColorCompat(R.color.white_50));
    }

    private void activateChip(TextView chip) {
        chip.setBackground(ContextCompat.getDrawable(this, R.drawable.bg_20dp));
        chip.setTextColor(getColorCompat(R.color.pink));
    }

    /* ================= TABS ================= */

    private void setupTabs(String[] titles) {
        binding.tablayout1.removeAllTabs();
        for (int i = 0; i < titles.length; i++) {
            binding.tablayout1.addTab(
                    binding.tablayout1.newTab().setCustomView(createTabView(i, titles[i]))
            );
        }
    }

    private View createTabView(int index, String title) {
        View v = LayoutInflater.from(this)
                .inflate(R.layout.custom_tabhorizontol_plan, null);
        TextView tv = v.findViewById(R.id.tvTab);
        tv.setText(title);
        tv.setTextSize(18);
        tv.setTypeface(null, index == 0 ? Typeface.BOLD : Typeface.NORMAL);
        tv.setTextColor(getColorCompat(index == 0 ? R.color.white : R.color.hintColor));
        return v;
    }

    private void updateTabUI(TabLayout.Tab tab, boolean selected) {
        View v = tab.getCustomView();
        if (v == null) return;
        TextView tv = v.findViewById(R.id.tvTab);
        tv.setTypeface(null, selected ? Typeface.BOLD : Typeface.NORMAL);
        tv.setTextColor(getColorCompat(selected ? R.color.white : R.color.text_gray));
    }

    /* ================= DATA ================= */

    public void setRankListData() {
        adapter.setType(category.apiName);
        fetchLeaderboard(category, period);
    }

    private void fetchLeaderboard(LeaderboardCategory cat, Period p) {

        binding.progressBar.setVisibility(View.VISIBLE);

        if (useFakeAtRuntime) {
            List<LeaderboardDataRoot.DataItem> fake =
                    cat == LeaderboardCategory.USER ? FakeLeaderboardFactory.makeUsers(30)
                            : cat == LeaderboardCategory.HOST ? FakeLeaderboardFactory.makeHosts(30)
                            : FakeLeaderboardFactory.makeAgencies(30);

            binding.progressBar.setVisibility(View.GONE);
            setUpData(fake);
            return;
        }

        String userId = sessionManager.getUser().getId();
        Call<LeaderboardDataRoot> call =
                cat == LeaderboardCategory.USER ? RetrofitBuilder.create().getUserRanking(userId, p.apiName)
                        : cat == LeaderboardCategory.HOST ? RetrofitBuilder.create().getRichHost(userId, p.apiName)
                        : RetrofitBuilder.create().getRichAgency(userId, p.apiName);

        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<LeaderboardDataRoot> c,
                                   @NonNull Response<LeaderboardDataRoot> r) {
                binding.progressBar.setVisibility(View.GONE);
                if (r.body() == null || r.body().getData() == null) {
                    showEmptyState();
                    return;
                }
                setUpData(r.body().getData());
            }

            @Override
            public void onFailure(@NonNull Call<LeaderboardDataRoot> c,
                                  @NonNull Throwable t) {
                binding.progressBar.setVisibility(View.GONE);
                showEmptyState();
            }
        });
    }

    /* ================= HELPERS ================= */

    private void showEmptyState() {
        binding.firstLay.setVisibility(View.GONE);
        binding.secondLay.setVisibility(View.GONE);
        binding.thirdLay.setVisibility(View.GONE);
        binding.rvRankingList.setVisibility(View.GONE);
        binding.noData.setVisibility(View.VISIBLE);
    }

    private void setUpData(List<LeaderboardDataRoot.DataItem> items) {
        if (items.isEmpty()) {
            showEmptyState();
            return;
        }

        setTopSlotsVisibility(Math.min(3, items.size()));

        if (items.size() > 0) bindTopCard(binding.profileImage1, binding.name1, binding.tvRcoin1, binding.firstLay, items.get(0));
        if (items.size() > 1) bindTopCard(binding.profileImage2, binding.name2, binding.tvRcoin2, binding.secondLay, items.get(1));
        if (items.size() > 2) bindTopCard(binding.profileImage3, binding.name3, binding.tvRcoin3, binding.thirdLay, items.get(2));

        List<LeaderboardDataRoot.DataItem> rest =
                items.size() > 3 ? new ArrayList<>(items.subList(3, items.size())) : Collections.emptyList();

        adapter.submitList(rest);
    }

    private void setTopSlotsVisibility(int count) {
        binding.firstLay.setVisibility(count >= 1 ? View.VISIBLE : View.GONE);
        binding.secondLay.setVisibility(count >= 2 ? View.VISIBLE : View.GONE);
        binding.thirdLay.setVisibility(count >= 3 ? View.VISIBLE : View.GONE);
    }

    @SuppressLint("SetTextI18n")
    private void bindTopCard(ImageView img, TextView name, TextView value,
                             View container, LeaderboardDataRoot.DataItem item) {
        container.setVisibility(View.VISIBLE);

        Glide.with(this)
                .load(resolveImage(item.getImage()))
                .placeholder(R.drawable.profile_placeholder)
                .circleCrop()
                .into(img);

        name.setText(item.getName());
        value.setText(category == LeaderboardCategory.USER
                ? formatNumber(item.getTotalSpentDiamond())
                : formatNumber(item.getTotalEarnrCoin()));

        container.setOnClickListener(v -> {
            if (category == LeaderboardCategory.AGENCY) return;

            String targetId = (item.getUserId() != null && !item.getUserId().isEmpty()) ? item.getUserId() : item.getId();
            boolean isSelf = sessionManager.getUser().getId().equalsIgnoreCase(targetId);

            Intent intent = new Intent(LeaderBoardActivity.this, MyBadgesActivity.class);
            intent.putExtra("image", item.getImage() != null ? item.getImage() : "");
            intent.putExtra("username", item.getName() != null ? item.getName() : "");
            intent.putExtra("name", item.getName() != null ? item.getName() : "");
            intent.putExtra("age", "0");
            intent.putExtra("level", item.getLevel() != null ? item.getLevel() : "");
            intent.putExtra("uniqueId", String.valueOf(item.getUniqueId()));
            intent.putExtra("userId", targetId);
            intent.putExtra("status", isSelf ? "0" : "1");
            startActivity(intent);
        });
    }

    public String formatNumber(double number) {
        if (number >= 1_000_000) return String.format("%.1fM", number / 1_000_000d);
        if (number >= 10_000) return String.format("%.1fK", number / 1_000d);
        return String.valueOf((int) number);
    }

    private Object resolveImage(Object source) {
        if (source == null) return null;
        if (source instanceof Integer) return source;
        return source.toString();
    }

    private int getColorCompat(int resId) {
        return ContextCompat.getColor(this, resId);
    }
}