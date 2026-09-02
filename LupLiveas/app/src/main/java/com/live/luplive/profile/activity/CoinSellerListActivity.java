package com.live.luplive.profile.activity;

import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.Log;
import android.view.View;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityCoinSellerListBinding;
import com.live.luplive.dialog.CustomDialogClass;
import com.live.luplive.profile.adapter.CoinSellerListAdapter;
import com.live.luplive.profile.modelclass.CoinSellerRoot;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class CoinSellerListActivity extends BaseActivity {

    private static final String TAG = "CoinSellerListActivity";
    private ActivityCoinSellerListBinding binding;
    private CustomDialogClass customDialogClass;
    private final CoinSellerListAdapter coinSellerListAdapter = new CoinSellerListAdapter();
    private List<CoinSellerRoot.CoinSellerItem> allSellersList = new ArrayList<>();

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_coin_seller_list);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));
        setupUI();
        setupListeners();
        fetchCoinSellers();
    }

    private void setupUI() {
        customDialogClass = new CustomDialogClass(this, R.style.customStyle);
        customDialogClass.setCancelable(false);

        binding.rvRecharge.setAdapter(coinSellerListAdapter);
        binding.layoutNoData.setVisibility(View.GONE);
    }

    private void setupListeners() {
        coinSellerListAdapter.setOnCoinPlanClickListener(coinPlan -> {
            if (coinPlan != null) {
                Intent intent = new Intent(CoinSellerListActivity.this, SellerDetailsActivity.class);
                intent.putExtra("seller_name", coinPlan.getName());
                intent.putExtra("seller_flag", coinPlan.getCountryFlag());
                intent.putExtra("seller_id", coinPlan.getUniqueId());
                intent.putExtra("mobile_number", coinPlan.getMobileNo());
                intent.putExtra("country_code", coinPlan.getCountryCode());
                intent.putExtra("seller_image", coinPlan.getImage());
                startActivity(intent);
            }
        });

        binding.swipeRefresh.setOnRefreshListener(refreshLayout -> {
            fetchCoinSellers();
        });

        // Top Filter & Search
        binding.btnTopFilter.setOnClickListener(v -> {
            startActivity(new Intent(CoinSellerListActivity.this, TransactionHistoryActivity.class));
        });
        binding.btnHistoryFilter.setOnClickListener(v -> {
            startActivity(new Intent(CoinSellerListActivity.this, TransactionHistoryActivity.class));
        });

        // Search text watcher
        binding.etSearchSeller.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                filterSellers(s.toString());
            }

            @Override
            public void afterTextChanged(Editable s) {}
        });

        // Tabs
        binding.tabAll.setOnClickListener(v -> selectTab(binding.tabAll));
        binding.tabRecharge.setOnClickListener(v -> selectTab(binding.tabRecharge));
        binding.tabWithdrawal.setOnClickListener(v -> selectTab(binding.tabWithdrawal));
        binding.tabIncome.setOnClickListener(v -> selectTab(binding.tabIncome));
    }

    private void selectTab(TextView selectedTab) {
        TextView[] tabs = {binding.tabAll, binding.tabRecharge, binding.tabWithdrawal, binding.tabIncome};
        for (TextView tab : tabs) {
            if (tab == selectedTab) {
                tab.setBackgroundResource(R.drawable.bg_tab_pill_selected);
                tab.setTextColor(Color.parseColor("#FFFFFF"));
            } else {
                tab.setBackgroundResource(R.drawable.bg_tab_pill_unselected);
                tab.setTextColor(Color.parseColor("#4E5969"));
            }
        }
    }

    private void fetchCoinSellers() {
        if (sessionManager == null || sessionManager.getUser() == null) {
            loadDemoSellers();
            return;
        }

        customDialogClass.show();
        Call<CoinSellerRoot> call = RetrofitBuilder.create().getCoinSellerList(sessionManager.getUser().getId());
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<CoinSellerRoot> call, Response<CoinSellerRoot> response) {
                binding.swipeRefresh.finishRefresh();
                binding.swipeRefresh.finishLoadMore();
                customDialogClass.dismiss();

                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    List<CoinSellerRoot.CoinSellerItem> sellers = response.body().getCoinSeller();
                    if (sellers != null && !sellers.isEmpty()) {
                        allSellersList = sellers;
                        coinSellerListAdapter.submitList(new ArrayList<>(allSellersList));
                        binding.layoutNoData.setVisibility(View.GONE);
                    } else {
                        loadDemoSellers();
                    }
                } else {
                    loadDemoSellers();
                }
            }

            @Override
            public void onFailure(Call<CoinSellerRoot> call, Throwable t) {
                Log.e(TAG, "Failed to fetch coin sellers: " + t.getMessage());
                customDialogClass.dismiss();
                binding.swipeRefresh.finishRefresh();
                binding.swipeRefresh.finishLoadMore();
                loadDemoSellers();
            }
        });
    }

    private void loadDemoSellers() {
        List<CoinSellerRoot.CoinSellerItem> demoList = new ArrayList<>();

        // 1. SUMMU 🇧🇩 ✔
        demoList.add(new CoinSellerRoot.CoinSellerItem(
                "demo_1", "1074929", "SUMMU", "🇧🇩", "+880", "01703272159",
                "< 10K $", "> 10K $", "< 1M",
                "186.1M", "1.57K", "98.1%", true, ""
        ));

        // 2. Sunil G R 🇮🇳
        demoList.add(new CoinSellerRoot.CoinSellerItem(
                "demo_2", "1209674", "Sunil G R", "🇮🇳", "+91", "9168701688",
                "< 10K $", "> 10K $", "< 1M",
                "4.22M", "81", "97.6%", false, ""
        ));

        // 3. Mr ZAHID 🇧🇩
        demoList.add(new CoinSellerRoot.CoinSellerItem(
                "demo_3", "1160445", "Mr ZAHID", "🇧🇩", "+880", "01856012345",
                "< 10K $", "> 10K $", "< 1M",
                "105.3M", "1.61K", "99.2%", false, ""
        ));

        allSellersList = demoList;
        coinSellerListAdapter.submitList(new ArrayList<>(allSellersList));
        binding.layoutNoData.setVisibility(View.GONE);
    }

    private void filterSellers(String query) {
        if (query == null || query.trim().isEmpty()) {
            coinSellerListAdapter.submitList(new ArrayList<>(allSellersList));
            return;
        }

        String lowerQuery = query.toLowerCase().trim();
        List<CoinSellerRoot.CoinSellerItem> filtered = new ArrayList<>();
        for (CoinSellerRoot.CoinSellerItem item : allSellersList) {
            if ((item.getName() != null && item.getName().toLowerCase().contains(lowerQuery)) ||
                    (item.getUniqueId() != null && item.getUniqueId().contains(lowerQuery)) ||
                    (item.getMobileNo() != null && item.getMobileNo().contains(lowerQuery))) {
                filtered.add(item);
            }
        }
        coinSellerListAdapter.submitList(filtered);
    }

    private void openWhatsApp(String countryCode, String mobileNumber) {
        if (mobileNumber == null || mobileNumber.isEmpty()) {
            mobileNumber = "01703272159";
        }

        String phoneNumber = mobileNumber.replace("+", "").replace("-", "").replace(" ", "");
        if (!phoneNumber.startsWith("880") && !phoneNumber.startsWith("91") && !phoneNumber.startsWith("88")) {
            if (countryCode != null && !countryCode.isEmpty()) {
                String cleanCc = countryCode.replace("+", "");
                if (phoneNumber.startsWith("0")) {
                    phoneNumber = cleanCc + phoneNumber.substring(1);
                } else {
                    phoneNumber = cleanCc + phoneNumber;
                }
            } else {
                phoneNumber = "880" + (phoneNumber.startsWith("0") ? phoneNumber.substring(1) : phoneNumber);
            }
        }

        Uri uri = Uri.parse("https://api.whatsapp.com/send?phone=" + phoneNumber + "&text=Hello%20I%20want%20to%20withdraw%20coins");
        Intent intent = new Intent(Intent.ACTION_VIEW, uri);
        try {
            startActivity(intent);
        } catch (Exception e) {
            Toast.makeText(this, getString(R.string.whatsapp_not_installed), Toast.LENGTH_SHORT).show();
        }
    }

    public void onClickBack(View view) {
        finish();
    }
}
