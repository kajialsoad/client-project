package com.live.luplive.live.bottomsheet;

import android.app.Dialog;
import android.content.Context;
import android.view.LayoutInflater;
import android.view.Window;
import androidx.databinding.DataBindingUtil;
import com.live.luplive.R;
import com.live.luplive.databinding.DialogLuckyBagResultBinding;

public class DialogLuckyBagResult {

    private final Dialog dialog;
    private final Context context;
    private final String luckyBagId;
    private final String creatorName;
    private final int rewardAmount;

    public DialogLuckyBagResult(Context context, String luckyBagId, String creatorName, int rewardAmount) {
        this.context = context;
        this.luckyBagId = luckyBagId;
        this.creatorName = creatorName;
        this.rewardAmount = rewardAmount;

        dialog = new Dialog(context, R.style.customStyle);
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE);
        dialog.setCancelable(true);

        if (dialog.getWindow() != null) {
            dialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        DialogLuckyBagResultBinding binding = DataBindingUtil.inflate(
                LayoutInflater.from(context), R.layout.dialog_lucky_bag_result, null, false);
        dialog.setContentView(binding.getRoot());

        setupUI(binding);
        dialog.show();
    }

    private void setupUI(DialogLuckyBagResultBinding binding) {
        binding.tvRewardMessage.setText("আপনি " + rewardAmount + " কয়েন পেয়েছেন!");
        binding.tvRewardAmount.setText(String.valueOf(rewardAmount));

        // Check details text link click
        binding.btnCheckDetails.setOnClickListener(v -> {
            dialog.dismiss();
            new BottomSheetLuckyBagDetails(context, luckyBagId);
        });

        // Close button click
        binding.btnClose.setOnClickListener(v -> {
            dialog.dismiss();
        });
    }
}
