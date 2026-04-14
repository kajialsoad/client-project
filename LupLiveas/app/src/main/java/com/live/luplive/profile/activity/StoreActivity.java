package com.live.luplive.profile.activity;

import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.core.content.res.ResourcesCompat;
import androidx.databinding.DataBindingUtil;
import androidx.fragment.app.FragmentActivity;

import com.google.android.material.tabs.TabLayout;
import com.google.android.material.tabs.TabLayoutMediator;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityStoreBinding;
import com.live.luplive.profile.adapter.LiveViewPagerAdapter;

import java.util.ArrayList;
import java.util.List;

public class StoreActivity extends BaseActivity {

    private ActivityStoreBinding binding;
    private final List<String> categories = new ArrayList<>();

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_store);
        getWindow().setStatusBarColor(Color.parseColor("#360D46"));

        setupUI();
        setupListeners();
    }

    private void setupUI() {
        // ✅ ViewPager2 + FragmentStateAdapter
        LiveViewPagerAdapter adapter = new LiveViewPagerAdapter((FragmentActivity) this);
        binding.viewPager.setAdapter(adapter);

        // Category titles
        categories.add(getString(R.string.admission_car));           // SVGA
        categories.add(getString(R.string.avatar_frame));            // Avatar
        categories.add(getString(R.string.avatar_frame_special));    // Special

        // ✅ Attach TabLayout with ViewPager2 using TabLayoutMediator
        new TabLayoutMediator(binding.tabLayout, binding.viewPager, (tab, position) -> {
            tab.setCustomView(createTabView(position, categories.get(position)));
        }).attach();

        // Apply default style for the first tab after mediator attaches
        binding.tabLayout.post(() -> {
            TabLayout.Tab defaultTab = binding.tabLayout.getTabAt(0);
            if (defaultTab != null) updateTabViewStyle(defaultTab, true);
        });

        customizeTabBehavior();
    }

    private void setupListeners() {
        binding.ivBack.setOnClickListener(v -> finish());
    }

    private View createTabView(int position, @NonNull String title) {
        View view = LayoutInflater.from(this).inflate(R.layout.item_categories_live_tab, null);
        TextView tabTextView = view.findViewById(R.id.tvPaymentName);
        tabTextView.setText(title);

        // Initial style (handled again later in onTabSelected)
        if (position == 0) {
            view.setBackgroundResource(R.drawable.store_tab_selected_background);
            tabTextView.setTextColor(ContextCompat.getColor(this, R.color.white));
        } else {
            view.setBackgroundResource(0);
            tabTextView.setTextColor(ContextCompat.getColor(this, R.color.tabDeselected));
        }
        return view;
    }

    private void customizeTabBehavior() {
        binding.tabLayout.addOnTabSelectedListener(new TabLayout.OnTabSelectedListener() {
            @Override
            public void onTabSelected(@NonNull TabLayout.Tab tab) {
                updateTabViewStyle(tab, true);
            }

            @Override
            public void onTabUnselected(@NonNull TabLayout.Tab tab) {
                updateTabViewStyle(tab, false);
            }

            @Override
            public void onTabReselected(@NonNull TabLayout.Tab tab) {
                // No specific behavior
            }
        });
    }

    private void updateTabViewStyle(@NonNull TabLayout.Tab tab, boolean isSelected) {
        View customView = tab.getCustomView();
        if (customView == null) return;

        TextView textView = customView.findViewById(R.id.tvPaymentName);
        if (textView != null) {
            if (isSelected) {
                customView.setBackgroundResource(R.drawable.store_tab_selected_background);
                textView.setTextColor(ContextCompat.getColor(this, R.color.white));
                textView.setTypeface(getTabFont(true));
            } else {
                customView.setBackgroundResource(0);
                textView.setTextColor(ContextCompat.getColor(this, R.color.tabDeselected));
                textView.setTypeface(getTabFont(false));
            }
        }
    }

    private @Nullable Typeface getTabFont(boolean isBold) {
        int fontRes = isBold ? R.font.airbnb_cereal_bold : R.font.airbnb_cereal_regular;
        try {
            return ResourcesCompat.getFont(this, fontRes);
        } catch (Exception e) {
            e.printStackTrace();
            return Typeface.DEFAULT;
        }
    }
}
