package com.live.luplive.live.bottomsheet;

import android.content.Context;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.Log;
import android.view.LayoutInflater;
import android.widget.FrameLayout;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.MyLoader;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.BottomSheetLiveHostsBinding;
import com.live.luplive.databinding.ItemPkInviteHostBinding;
import com.live.luplive.live.adapter.LiveListAdapter;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;

import java.util.Collections;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BottomSheetLiveHosts {

    private static final String TAG = "BottomSheetLiveHosts";
    private final SessionManager sessionManager;
    private final BottomSheetDialog bottomSheetDialog;
    private final MyLoader myLoader = new MyLoader();
    private final LiveListAdapter liveListAdapter = new LiveListAdapter(LiveListAdapter.PK_LIST_MODE);
    private final Context context;
    private int start = 0;
    private String keyword = "";

    public BottomSheetLiveHosts(@NonNull Context context) {
        this.context = context;
        this.sessionManager = new SessionManager(context);

        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        if (bottomSheetDialog.getWindow() != null) {
            bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }
        bottomSheetDialog.setOnShowListener(dialog -> {
            try {
                BottomSheetDialog d = (BottomSheetDialog) dialog;
                FrameLayout bottomSheet = d.findViewById(com.google.android.material.R.id.design_bottom_sheet);
                if (bottomSheet != null) {
                    BottomSheetBehavior behavior = BottomSheetBehavior.from(bottomSheet);
                    behavior.setState(BottomSheetBehavior.STATE_EXPANDED);

                    behavior.setPeekHeight((int) (context.getResources().getDisplayMetrics().heightPixels * 0.5));

                }
            } catch (Exception e) {
                Log.e(TAG, "Error expanding bottom sheet", e);
            }
        });
    }

    public BottomSheetDialog openLiveHostListSheet(@NonNull OnHostClickLister onHostClickLister) {
        if (context == null || sessionManager == null) return null;
        BottomSheetLiveHostsBinding sheetDialogBinding = DataBindingUtil.inflate(
                LayoutInflater.from(context), R.layout.bottom_sheet_live_hosts, null, false);
        bottomSheetDialog.setContentView(sheetDialogBinding.getRoot());
        sheetDialogBinding.setLoader(myLoader);
        bottomSheetDialog.show();

        sheetDialogBinding.rvHosts.setAdapter(liveListAdapter);

        getData(false, keyword, sheetDialogBinding);

        sheetDialogBinding.swipeRefresh.setOnRefreshListener(refreshLayout -> getData(false, keyword, sheetDialogBinding));
        sheetDialogBinding.swipeRefresh.setOnLoadMoreListener(refreshLayout -> getData(true, keyword, sheetDialogBinding));

        sheetDialogBinding.btnClose.setOnClickListener(v -> bottomSheetDialog.dismiss());

        liveListAdapter.setOnHostClickLister((userDummy, itemVideoGridBinding, itemPkInviteHostBinding) -> {
            try {
                onHostClickLister.onHostItemClick(userDummy, itemPkInviteHostBinding);
            } catch (Exception e) {
                Log.e(TAG, "Error handling host click", e);
            }
            bottomSheetDialog.dismiss();
        });

        sheetDialogBinding.etSearch.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {
            }

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                keyword = s != null ? s.toString() : "";
                getData(false, keyword, sheetDialogBinding);
            }

            @Override
            public void afterTextChanged(Editable s) {
            }
        });

        return bottomSheetDialog;
    }

    private void getData(boolean isLoadMore, String keyword, BottomSheetLiveHostsBinding sheetDilogBinding) {
        if (sessionManager == null || sessionManager.getUser() == null) {
            Log.e(TAG, "SessionManager or user is null");
            myLoader.noData.set(true);
            myLoader.isFirstTimeLoading.set(false);
            finishLoading(sheetDilogBinding);
            return;
        }

        if (isLoadMore) {
            start += Const.LIMIT;
        } else {
            myLoader.isFirstTimeLoading.set(true);
            start = 0;
            liveListAdapter.submitList(Collections.emptyList());
        }
        myLoader.noData.set(false);

        Call<PkAudioLiveUserRoot> call = RetrofitBuilder.create().getLiveUsersList(
                sessionManager.getUser().getId(),
                "PkRequest",
                keyword,
                start,
                Const.LIMIT);

        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<PkAudioLiveUserRoot> call, Response<PkAudioLiveUserRoot> response) {
                try {
                    if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                        if (response.body().getUsers() != null && !response.body().getUsers().isEmpty()) {
                            liveListAdapter.submitList(response.body().getUsers());
                            myLoader.noData.set(false);
                        } else {
                            myLoader.noData.set(true);
                        }
                    } else {
                        myLoader.noData.set(true);
                    }
                } catch (Exception e) {
                    Log.e(TAG, "Error parsing response", e);
                    myLoader.noData.set(true);
                }
                myLoader.isFirstTimeLoading.set(false);
                finishLoading(sheetDilogBinding);
            }

            @Override
            public void onFailure(Call<PkAudioLiveUserRoot> call, Throwable t) {
                Log.e(TAG, "Network failure", t);
                myLoader.noData.set(true);
                myLoader.isFirstTimeLoading.set(false);
                finishLoading(sheetDilogBinding);
            }
        });
    }

    private void finishLoading(BottomSheetLiveHostsBinding sheetDilogBinding) {
        if (sheetDilogBinding != null && sheetDilogBinding.swipeRefresh != null) {
            sheetDilogBinding.swipeRefresh.finishRefresh();
            sheetDilogBinding.swipeRefresh.finishLoadMore();
        }
    }

    public interface OnHostClickLister {
        void onHostItemClick(PkAudioLiveUserRoot.UsersItem userDummy, ItemPkInviteHostBinding itemPkInviteHostBinding);
    }
}

