package com.live.luplive.live.bottomsheet;

import android.content.Context;
import android.graphics.Color;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.Toast;
import androidx.databinding.DataBindingUtil;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.BottomSheetLuckyBagHistoryBinding;
import com.live.luplive.live.adapter.LuckyBagHistoryAdapter;
import com.live.luplive.live.model.LuckyBagModels.HistoryItem;
import com.live.luplive.live.model.LuckyBagModels.LuckyBagHistoryRoot;
import com.live.luplive.retrofit.RetrofitBuilder;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BottomSheetLuckyBagHistory {

    private final BottomSheetDialog bottomSheetDialog;
    private final Context context;
    private final SessionManager sessionManager;
    private final BottomSheetLuckyBagHistoryBinding binding;
    private LuckyBagHistoryAdapter adapter;
    private String currentType = "sent";

    public BottomSheetLuckyBagHistory(Context context) {
        this.context = context;
        this.sessionManager = new SessionManager(context);

        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);

        binding = DataBindingUtil.inflate(
                LayoutInflater.from(context), R.layout.bottom_sheet_lucky_bag_history, null, false);
        bottomSheetDialog.setContentView(binding.getRoot());

        setupUI();
        fetchHistory("sent");
        bottomSheetDialog.show();
    }

    private void setupUI() {
        binding.btnBack.setOnClickListener(v -> bottomSheetDialog.dismiss());

        adapter = new LuckyBagHistoryAdapter(context, true);
        adapter.setOnItemClickListener(item -> new BottomSheetLuckyBagDetails(context, item.getLuckyBagId()));
        binding.rvHistory.setAdapter(adapter);

        binding.tabSent.setOnClickListener(v -> selectTab("sent"));
        binding.tabReceived.setOnClickListener(v -> selectTab("received"));
    }

    private void selectTab(String type) {
        if (currentType.equals(type)) return;
        currentType = type;
        boolean isSent = "sent".equals(type);

        binding.tabSent.setBackgroundResource(isSent ? R.drawable.bg_lucky_bag_slab_selected :
                android.R.color.transparent);
        binding.tabSent.setBackgroundTintList(null);
        binding.tabSent.setTextColor(isSent ? Color.WHITE : Color.parseColor("#FF5E3F24"));

        binding.tabReceived.setBackgroundResource(isSent ? android.R.color.transparent :
                R.drawable.bg_lucky_bag_slab_selected);
        binding.tabReceived.setBackgroundTintList(null);
        binding.tabReceived.setTextColor(isSent ? Color.parseColor("#FF5E3F24") : Color.WHITE);

        adapter = new LuckyBagHistoryAdapter(context, isSent);
        adapter.setOnItemClickListener(item -> new BottomSheetLuckyBagDetails(context, item.getLuckyBagId()));
        binding.rvHistory.setAdapter(adapter);

        fetchHistory(type);
    }

    private void fetchHistory(String type) {
        binding.tvEmpty.setVisibility(View.GONE);
        RetrofitBuilder.create()
                .getLuckyBagUserHistory(sessionManager.getUser().getId(), type, 1, 30)
                .enqueue(new Callback<JsonObject>() {
                    @Override
                    public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            try {
                                LuckyBagHistoryRoot history = new Gson().fromJson(
                                        response.body().toString(), LuckyBagHistoryRoot.class);
                                if (history != null && history.isStatus()) {
                                    adapter.setData(history.getData());
                                    binding.tvEmpty.setVisibility(
                                            history.getData() == null || history.getData().isEmpty()
                                                    ? View.VISIBLE : View.GONE);
                                    return;
                                }
                            } catch (Exception e) {
                                e.printStackTrace();
                            }
                        }
                        Toast.makeText(context, "Failed to load Lucky Bag records", Toast.LENGTH_SHORT).show();
                    }

                    @Override
                    public void onFailure(Call<JsonObject> call, Throwable t) {
                        Toast.makeText(context, "Network error. Failed to load records.", Toast.LENGTH_SHORT).show();
                    }
                });
    }
}
