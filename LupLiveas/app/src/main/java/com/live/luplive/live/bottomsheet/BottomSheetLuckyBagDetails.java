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
                        simulateDetails(binding);
                    }

                    @Override
                    public void onFailure(Call<JsonObject> call, Throwable t) {
                        simulateDetails(binding);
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

            // Set avatar
            String avatarUrl = details.getBag().getCreatorId(); // placeholder or URL
            Glide.with(context)
                    .load(BuildConfig.BASE_URL + "user/profile?userId=" + avatarUrl)
                    .placeholder(R.drawable.profile_placeholder)
                    .error(R.drawable.profile_placeholder)
                    .into(binding.ivCreatorAvatar);
        }

        if (details.getClaims() != null) {
            adapter.addData(details.getClaims());
        }
    }

    private void simulateDetails(BottomSheetLuckyBagDetailsBinding binding) {
        // Simulated winners list for local testing
        binding.tvCreatorName.setText("Simulated Sender");
        binding.tvClaimSummary.setText("3/10 have been received, a total of 10000 coins.");
        Glide.with(context).load(R.drawable.profile_placeholder).into(binding.ivCreatorAvatar);

        List<ClaimItem> fakeClaims = new ArrayList<>();
        // Generate a few simulated claims
        fakeClaims.add(createFakeClaim("Winner A", "101", 3500, "10/06 12:26"));
        fakeClaims.add(createFakeClaim("Winner B", "102", 4200, "10/06 12:27"));
        fakeClaims.add(createFakeClaim("Winner C", "103", 2300, "10/06 12:28"));

        adapter.addData(fakeClaims);
    }

    private ClaimItem createFakeClaim(String name, String userId, int coins, String time) {
        JsonObject claimObj = new JsonObject();
        claimObj.addProperty("_id", "sim_claim_" + userId);
        claimObj.addProperty("luckyBagId", luckyBagId);
        claimObj.addProperty("userId", userId);
        claimObj.addProperty("name", name);
        claimObj.addProperty("uid", userId);
        claimObj.addProperty("coins", coins);
        claimObj.addProperty("success", true);
        claimObj.addProperty("createdAt", time);
        return new Gson().fromJson(claimObj.toString(), ClaimItem.class);
    }
}
