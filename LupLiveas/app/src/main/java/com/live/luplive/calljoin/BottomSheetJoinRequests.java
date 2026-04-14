package com.live.luplive.calljoin;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.FrameLayout;

import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.BottomSheetJoinRequestBinding;
import com.live.luplive.retrofit.Const;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

public class BottomSheetJoinRequests {


    private final BottomSheetDialog bottomSheetDialog;
    private final Context context;
    private boolean isHost;
    private OnJoinRequestLister onJoinRequestLister;
    SessionManager sessionManager;

    public BottomSheetJoinRequests(Context context, boolean isHost, JSONArray joinRequestList, OnJoinRequestLister onJoinRequestLister) {
        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        this.context = context;
        this.isHost = isHost;
        this.onJoinRequestLister = onJoinRequestLister;
        this.sessionManager = new SessionManager(context);
        bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        bottomSheetDialog.setOnShowListener(dialog -> {
            BottomSheetDialog d = (BottomSheetDialog) dialog;
            FrameLayout bottomSheet = (FrameLayout) d.findViewById((com.google.android.material.R.id.design_bottom_sheet));
            BottomSheetBehavior.from(bottomSheet)
                    .setState(BottomSheetBehavior.STATE_EXPANDED);
        });


        BottomSheetJoinRequestBinding binding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.bottom_sheet_join_request, null, false);
        bottomSheetDialog.setContentView(binding.getRoot());
        bottomSheetDialog.show();

        binding.tvNoData.setVisibility(View.GONE);
        binding.btnJoin.setVisibility(View.GONE);


        if (!isHost) {
            binding.btnJoin.setVisibility(View.VISIBLE);
            binding.btnJoin.setOnClickListener(view -> {
                onJoinRequestLister.onJoinRequestClick();
                bottomSheetDialog.dismiss();
            });
        }

        try {
            for (int i = 0; i < joinRequestList.length(); i++) {
                if (joinRequestList.getJSONObject(i).getString(Const.USER_ID).equals(sessionManager.getUser().getId())) {
                    binding.btnJoin.setVisibility(View.GONE);
                }
                if (joinRequestList.getJSONObject(i).getInt(Const.AGORA_UID) == 1) {    // main host list mathi remove karva mate
                    joinRequestList.remove(i);
                }
            }

            if (joinRequestList.length() <= 0) {
                binding.tvNoData.setVisibility(View.VISIBLE);
            } else {

                binding.tvNoData.setVisibility(View.GONE);
                JoinRequestUserAdapter joinRequestUserAdapter = new JoinRequestUserAdapter(isHost);
                joinRequestUserAdapter.addData(joinRequestList);
                binding.rvJoinRequests.setAdapter(joinRequestUserAdapter);
                joinRequestUserAdapter.setOnUserClickLisnter(new JoinRequestUserAdapter.OnUserClickLisnter() {
                    @Override
                    public void onAddClick(JSONObject userDummy) {
                        onJoinRequestLister.onJoinRequestAcceptedClick(userDummy);
                        bottomSheetDialog.dismiss();
                    }

                    @Override
                    public void onLeaveClick(JSONObject userDummy) {
                        onJoinRequestLister.onLeaveClick(userDummy);
                        bottomSheetDialog.dismiss();
                    }
                });
            }

        } catch (JSONException e) {
            e.printStackTrace();
        }


    }

    public interface OnJoinRequestLister {
        void onJoinRequestClick();

        void onJoinRequestAcceptedClick(JSONObject userDummy);

        void onLeaveClick(JSONObject userDummy);
    }
}
