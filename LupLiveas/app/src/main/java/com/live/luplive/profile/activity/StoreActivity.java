package com.live.luplive.profile.activity;

import android.content.Intent;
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

import com.bumptech.glide.Glide;
import com.google.android.material.tabs.TabLayout;
import com.google.android.material.tabs.TabLayoutMediator;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityStoreBinding;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.profile.adapter.LiveViewPagerAdapter;
import com.live.luplive.profile.fragment.MyWalletActivity;

import java.util.ArrayList;
import java.util.List;

public class StoreActivity extends BaseActivity {

    private ActivityStoreBinding binding;
    private final List<String> categories = new ArrayList<>();

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_store);
        getWindow().setStatusBarColor(Color.parseColor("#D1F1FF"));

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
        
        View.OnClickListener topUpClickListener = v -> {
            startActivity(new Intent(StoreActivity.this, MyWalletActivity.class));
        };
        
        binding.btnTopUp.setOnClickListener(topUpClickListener);
        binding.lytUserInfo.setOnClickListener(topUpClickListener);
    }
    
    @Override
    protected void onResume() {
        super.onResume();
        if (sessionManager != null && sessionManager.getUser() != null) {
            UserRoot.User user = sessionManager.getUser();
            binding.tvUserName.setText(user.getName() != null ? user.getName() : "");
            binding.tvDiamonds.setText(String.valueOf(user.getDiamond()));
            
            Glide.with(this)
                 .load(user.getImage())
                 .placeholder(R.drawable.profile_placeholder)
                 .circleCrop()
                 .into(binding.imgProfile);
        }
    }

    private View createTabView(int position, @NonNull String title) {
        View view = LayoutInflater.from(this).inflate(R.layout.item_categories_live_tab, null);
        TextView tabTextView = view.findViewById(R.id.tvPaymentName);
        tabTextView.setText(title);

        // Initial style (handled again later in onTabSelected)
        if (position == 0) {
            view.setBackgroundResource(R.drawable.bg_20dp);
            view.setBackgroundTintList(android.content.res.ColorStateList.valueOf(Color.parseColor("#00B3FF")));
            tabTextView.setTextColor(ContextCompat.getColor(this, R.color.white));
        } else {
            view.setBackgroundResource(0);
            view.setBackgroundTintList(null);
            tabTextView.setTextColor(Color.parseColor("#626262"));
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
                customView.setBackgroundResource(R.drawable.bg_20dp);
                customView.setBackgroundTintList(android.content.res.ColorStateList.valueOf(Color.parseColor("#00B3FF")));
                textView.setTextColor(ContextCompat.getColor(this, R.color.white));
                textView.setTypeface(getTabFont(true));
            } else {
                customView.setBackgroundResource(0);
                customView.setBackgroundTintList(null);
                textView.setTextColor(Color.parseColor("#626262"));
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
