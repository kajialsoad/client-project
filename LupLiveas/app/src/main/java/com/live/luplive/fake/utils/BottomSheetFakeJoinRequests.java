package com.live.luplive.fake.utils;

import android.content.Context;
import android.view.LayoutInflater;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.databinding.BottomSheetJoinRequestBinding;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;

public class BottomSheetFakeJoinRequests {

    private final BottomSheetDialog bottomSheetDialog;
    private final Context context;

    public BottomSheetFakeJoinRequests(Context context) {
        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        this.context = context;

        bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        bottomSheetDialog.setOnShowListener(dialog -> {
            BottomSheetDialog d = (BottomSheetDialog) dialog;
            FrameLayout bottomSheet = d.findViewById(com.google.android.material.R.id.design_bottom_sheet);
            BottomSheetBehavior.from(bottomSheet).setState(BottomSheetBehavior.STATE_EXPANDED);
        });

        BottomSheetJoinRequestBinding binding = DataBindingUtil.inflate(
                LayoutInflater.from(context),
                R.layout.bottom_sheet_join_request,
                null,
                false
        );
        bottomSheetDialog.setContentView(binding.getRoot());
        bottomSheetDialog.show();

        // Always show "no data" and Join button
        binding.tvNoData.setVisibility(android.view.View.VISIBLE);
        binding.rvJoinRequests.setVisibility(android.view.View.GONE);
        binding.btnJoin.setVisibility(android.view.View.VISIBLE);

        binding.btnJoin.setOnClickListener(v -> {
            Toast.makeText(context, R.string.request_sent, Toast.LENGTH_SHORT).show();
            bottomSheetDialog.dismiss();
        });
    }
}
