package com.live.luplive.profile.activity;

import android.content.Intent;
import android.graphics.Color;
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
            if (coinPlan == null) {
                return;
            }
            Intent intent = new Intent(CoinSellerListActivity.this, SellerDetailsActivity.class);
            intent.putExtra(SellerDetailsActivity.EXTRA_SELLER_NAME, coinPlan.getName());
            intent.putExtra(SellerDetailsActivity.EXTRA_SELLER_FLAG, coinPlan.getCountryFlag());
            intent.putExtra(SellerDetailsActivity.EXTRA_SELLER_ID, coinPlan.getUniqueId());
            intent.putExtra(SellerDetailsActivity.EXTRA_MOBILE_NUMBER, coinPlan.getMobileNo());
            intent.putExtra(SellerDetailsActivity.EXTRA_COUNTRY_CODE, coinPlan.getCountryCode());
            intent.putExtra(SellerDetailsActivity.EXTRA_SELLER_IMAGE, coinPlan.getImage());
            intent.putExtra(SellerDetailsActivity.EXTRA_COUNTRY, coinPlan.getCountry());
            intent.putExtra(SellerDetailsActivity.EXTRA_COIN_VOLUME, coinPlan.getCoinVolume());
            intent.putExtra(SellerDetailsActivity.EXTRA_ORDER_COUNT, coinPlan.getOrderCount());
            intent.putExtra(SellerDetailsActivity.EXTRA_SUCCESS_RATE, coinPlan.getSuccessRate());
            intent.putExtra(SellerDetailsActivity.EXTRA_GMV_7DAYS, coinPlan.getGmv7Days());
            intent.putExtra(SellerDetailsActivity.EXTRA_GMV_TOTAL, coinPlan.getGmvTotal());
            intent.putExtra(SellerDetailsActivity.EXTRA_ACCOUNT_BALANCE, coinPlan.getAccountBalance());
            intent.putExtra(SellerDetailsActivity.EXTRA_IS_VERIFIED, coinPlan.isVerified());
            startActivity(intent);
        });

        binding.swipeRefresh.setOnRefreshListener(refreshLayout -> fetchCoinSellers());

        binding.btnTopFilter.setOnClickListener(v ->
                startActivity(new Intent(CoinSellerListActivity.this, TransactionHistoryActivity.class)));
        binding.btnHistoryFilter.setOnClickListener(v ->
                startActivity(new Intent(CoinSellerListActivity.this, TransactionHistoryActivity.class)));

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
            showEmptySellers();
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
                        showEmptySellers();
                    }
                } else {
                    showEmptySellers();
                    Toast.makeText(CoinSellerListActivity.this, R.string.no_coin_sellers, Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<CoinSellerRoot> call, Throwable t) {
                Log.e(TAG, "Failed to fetch coin sellers: " + t.getMessage());
                customDialogClass.dismiss();
                binding.swipeRefresh.finishRefresh();
                binding.swipeRefresh.finishLoadMore();
                showEmptySellers();
                Toast.makeText(CoinSellerListActivity.this, R.string.no_coin_sellers, Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void showEmptySellers() {
        allSellersList = new ArrayList<>();
        coinSellerListAdapter.submitList(new ArrayList<>());
        binding.layoutNoData.setVisibility(View.VISIBLE);
    }

    private void filterSellers(String query) {
        if (query == null || query.trim().isEmpty()) {
            coinSellerListAdapter.submitList(new ArrayList<>(allSellersList));
            binding.layoutNoData.setVisibility(allSellersList.isEmpty() ? View.VISIBLE : View.GONE);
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
        binding.layoutNoData.setVisibility(filtered.isEmpty() ? View.VISIBLE : View.GONE);
    }

    public void onClickBack(View view) {
        finish();
    }
}
