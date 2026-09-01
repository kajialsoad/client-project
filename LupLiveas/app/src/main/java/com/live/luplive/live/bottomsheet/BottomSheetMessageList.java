package com.live.luplive.live.bottomsheet;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.FrameLayout;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;
import androidx.recyclerview.widget.LinearLayoutManager;

import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.gson.Gson;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.chat.activity.ChatActivity;
import com.live.luplive.chat.activity.FakeChatActivity;
import com.live.luplive.chat.modelclass.ChatUserListRoot;
import com.live.luplive.chat.viewmodel.adapter.ChatUserAdapter;
import com.live.luplive.databinding.BottomSheetMessageListBinding;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BottomSheetMessageList {

    private static final String TAG = "BottomSheetMessageList";
    private final BottomSheetDialog bottomSheetDialog;
    private final BottomSheetMessageListBinding binding;
    private final ChatUserAdapter chatUserAdapter;
    private final SessionManager sessionManager;
    private final Context context;

    public BottomSheetMessageList(@NonNull Context context) {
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
                    BottomSheetBehavior.from(bottomSheet).setState(BottomSheetBehavior.STATE_EXPANDED);
                }
            } catch (Exception e) {
                Log.e(TAG, "Error expanding bottom sheet", e);
            }
        });

        binding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.bottom_sheet_message_list, null, false);
        bottomSheetDialog.setContentView(binding.getRoot());

        binding.btnClose.setOnClickListener(v -> bottomSheetDialog.dismiss());

        chatUserAdapter = new ChatUserAdapter();
        binding.rvMessageList.setLayoutManager(new LinearLayoutManager(context));
        binding.rvMessageList.setAdapter(chatUserAdapter);

        chatUserAdapter.setOnClickListener((position, user) -> {
            try {
                Intent intent = new Intent(context, user.isFake() ? FakeChatActivity.class : ChatActivity.class);
                intent.putExtra(Const.CHATROOM, new Gson().toJson(user));
                intent.putExtra("fromLiveRoom", true);
                context.startActivity(intent);
                bottomSheetDialog.dismiss();
            } catch (Exception e) {
                Log.e(TAG, "Error opening chat", e);
            }
        });

        fetchChatUsers();
        bottomSheetDialog.show();
    }

    private void fetchChatUsers() {
        if (!sessionManager.getBooleanValue(Const.IS_LOGIN) || sessionManager.getUser() == null) {
            binding.layoutNoData.setVisibility(View.VISIBLE);
            return;
        }

        binding.shimmer.setVisibility(View.VISIBLE);
        binding.shimmer.startShimmer();
        binding.rvMessageList.setVisibility(View.GONE);
        binding.layoutNoData.setVisibility(View.GONE);

        RetrofitBuilder.create().getChatUserList(sessionManager.getUser().getId(), 0, Const.LIMIT)
                .enqueue(new Callback<ChatUserListRoot>() {
                    @Override
                    public void onResponse(Call<ChatUserListRoot> call, Response<ChatUserListRoot> response) {
                        if (context instanceof Activity && ((Activity) context).isFinishing()) {
                            return;
                        }

                        binding.shimmer.stopShimmer();
                        binding.shimmer.setVisibility(View.GONE);

                        if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                            List<ChatUserListRoot.ChatUserItem> users = response.body().getChatList();
                            if (users != null && !users.isEmpty()) {
                                List<ChatUserListRoot.ChatUserItem> realUsers = new ArrayList<>();
                                List<ChatUserListRoot.ChatUserItem> fakeUsers = new ArrayList<>();
                                for (ChatUserListRoot.ChatUserItem u : users) {
                                    if (u.isFake()) {
                                        fakeUsers.add(u);
                                    } else {
                                        realUsers.add(u);
                                    }
                                }
                                List<ChatUserListRoot.ChatUserItem> filtered = realUsers.isEmpty() ? fakeUsers : realUsers;
                                chatUserAdapter.submitList(new ArrayList<>(filtered));
                                binding.rvMessageList.setVisibility(View.VISIBLE);
                                binding.layoutNoData.setVisibility(View.GONE);
                            } else {
                                binding.rvMessageList.setVisibility(View.GONE);
                                binding.layoutNoData.setVisibility(View.VISIBLE);
                            }
                        } else {
                            binding.rvMessageList.setVisibility(View.GONE);
                            binding.layoutNoData.setVisibility(View.VISIBLE);
                        }
                    }

                    @Override
                    public void onFailure(Call<ChatUserListRoot> call, Throwable t) {
                        if (context instanceof Activity && ((Activity) context).isFinishing()) {
                            return;
                        }
                        binding.shimmer.stopShimmer();
                        binding.shimmer.setVisibility(View.GONE);
                        binding.rvMessageList.setVisibility(View.GONE);
                        binding.layoutNoData.setVisibility(View.VISIBLE);
                        Log.e(TAG, "getChatUserList failed", t);
                    }
                });
    }
}
