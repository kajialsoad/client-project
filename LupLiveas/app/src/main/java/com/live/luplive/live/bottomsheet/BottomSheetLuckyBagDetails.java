package com.live.luplive.live.bottomsheet;

import android.content.Context;
import android.text.TextUtils;
import android.view.LayoutInflater;
import android.widget.Toast;
import androidx.databinding.DataBindingUtil;
import com.bumptech.glide.Glide;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.databinding.BottomSheetLuckyBagDetailsBinding;
import com.live.luplive.live.adapter.LuckyBagParticipantAdapter;
import com.live.luplive.live.model.LuckyBagModels.ClaimItem;
import com.live.luplive.live.model.LuckyBagModels.LuckyBagDetailsRoot;
import com.live.luplive.retrofit.RetrofitBuilder;
import java.util.ArrayList;
import java.util.List;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BottomSheetLuckyBagDetails {

    private final BottomSheetDialog bottomSheetDialog;
    private final Context context;
    private final String luckyBagId;
    private final LuckyBagParticipantAdapter adapter;

    public BottomSheetLuckyBagDetails(Context context, String luckyBagId) {
        this.context = context;
        this.luckyBagId = luckyBagId;

        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);

        BottomSheetLuckyBagDetailsBinding binding = DataBindingUtil.inflate(
                LayoutInflater.from(context), R.layout.bottom_sheet_lucky_bag_details, null, false);
        bottomSheetDialog.setContentView(binding.getRoot());

        adapter = new LuckyBagParticipantAdapter(context);
        binding.rvParticipants.setAdapter(adapter);

        setupUI(binding);
        fetchDetails(binding);
        bottomSheetDialog.show();
    }

    private void setupUI(BottomSheetLuckyBagDetailsBinding binding) {
        // Back click
        binding.btnBack.setOnClickListener(v -> bottomSheetDialog.dismiss());
    }

    private void fetchDetails(BottomSheetLuckyBagDetailsBinding binding) {
        RetrofitBuilder.create()
                .getLuckyBagDetails(luckyBagId)
                .enqueue(new Callback<JsonObject>() {
                    @Override
                    public void onResponse(Call<JsonObject> call, Response<JsonObject> response) {
                        if (response.isSuccessful() && response.body() != null) {
                            try {
                                LuckyBagDetailsRoot details = new Gson().fromJson(response.body().toString(), LuckyBagDetailsRoot.class);
                                if (details != null && details.isStatus()) {
                                    bindData(binding, details);
                                    return;
                                }
                            } catch (Exception e) {
                                e.printStackTrace();
                            }
                        }
                        Toast.makeText(context, "Failed to load Lucky Bag details", Toast.LENGTH_SHORT).show();
                        bottomSheetDialog.dismiss();
                    }

                    @Override
                    public void onFailure(Call<JsonObject> call, Throwable t) {
                        Toast.makeText(context, "Network error. Failed to load details.", Toast.LENGTH_SHORT).show();
                        bottomSheetDialog.dismiss();
                    }
                });
    }

    private void bindData(BottomSheetLuckyBagDetailsBinding binding, LuckyBagDetailsRoot details) {
        if (details.getBag() != null) {
            binding.tvCreatorName.setText(details.getBag().getCreatorName());
            
            // Set claim summary text
            String summaryText = details.getBag().getClaimedCount() + "/" + details.getBag().getRecipientsCount() + 
                    " have been received, a total of " + details.getBag().getTotalValue() + " coins.";
            binding.tvClaimSummary.setText(summaryText);

            String creatorId = details.getBag().getCreatorId();
            if (!TextUtils.isEmpty(creatorId)) {
                Glide.with(context)
                        .load(BuildConfig.BASE_URL + "user/profile?userId=" + creatorId)
                        .placeholder(R.drawable.profile_placeholder)
                        .error(R.drawable.profile_placeholder)
                        .into(binding.ivCreatorAvatar);
            } else {
                Glide.with(context)
                        .load(R.drawable.profile_placeholder)
                        .into(binding.ivCreatorAvatar);
            }
        }

        if (details.getClaims() != null) {
            adapter.addData(details.getClaims());
        }
    }
}
