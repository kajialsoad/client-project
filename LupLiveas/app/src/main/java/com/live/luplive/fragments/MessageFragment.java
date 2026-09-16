package com.live.luplive.fragments;

import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModelProvider;

import com.live.luplive.MyLoader;
import com.live.luplive.R;
import com.live.luplive.activity.MainActivity;
import com.live.luplive.chat.activity.ChatActivity;
import com.live.luplive.chat.activity.FakeChatActivity;
import com.live.luplive.chat.viewmodel.adapter.ChatUserAdapter;
import com.live.luplive.chat.viewmodel.MessageViewModel;
import com.live.luplive.chat.viewmodel.MessageViewModelFactory;
import com.live.luplive.databinding.FragmentMessageBinding;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.profile.activity.ProfileActivity;
import com.live.luplive.retrofit.Const;
import com.live.luplive.utils.CoupleFrameResolver;
import com.google.gson.Gson;

import java.util.ArrayList;

public class MessageFragment extends BaseFragment {

    private static final String TAG = "MessageFragment";
    private FragmentMessageBinding binding;
    private ChatUserAdapter chatUserAdapter;
    private MessageViewModel viewModel;
    private MyLoader myLoader;
    private boolean firstResumeDone = false;


    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, ViewGroup container, Bundle savedInstanceState) {
        binding = DataBindingUtil.inflate(inflater, R.layout.fragment_message, container, false);
        myLoader = new MyLoader();
        binding.setMyLoder(myLoader);

        viewModel = new ViewModelProvider(this, new MessageViewModelFactory(requireContext())).get(MessageViewModel.class);
        chatUserAdapter = new ChatUserAdapter();

        setupUI();
        observeViewModel();

        viewModel.fetchChatUsers(false);
        return binding.getRoot();
    }

    private void setupUI() {
        binding.rvMessage.setAdapter(chatUserAdapter);

        binding.ivProfile.setOnClickListener(v -> {
            if (getActivity() instanceof MainActivity) {
                ((MainActivity) getActivity()).changeFragment(3, 0);
            } else {
                startActivity(new Intent(requireContext(), ProfileActivity.class));
            }
        });

        chatUserAdapter.setOnClickListener((position, user) -> {
            Intent intent = new Intent(requireContext(), user.isFake()
                    ? FakeChatActivity.class : ChatActivity.class);
            intent.putExtra(Const.CHATROOM, new Gson().toJson(user));
            Log.d(TAG, "setupUI:  ---> " + new Gson().toJson(user));

            startActivity(intent);
        });

        binding.swipeRefresh.setOnRefreshListener(refresh -> {
            viewModel.isRefreshing.setValue(true);
            viewModel.fetchChatUsers(false);
        });
        binding.swipeRefresh.setOnLoadMoreListener(refresh -> {
            viewModel.isRefreshing.setValue(false);
            viewModel.fetchChatUsers(true);
        });

        binding.layDeleteChat.setOnClickListener(v -> showDeleteDialog());

        myLoader.isFirstTimeLoading.set(true);
    }

    private void observeViewModel() {
        viewModel.chatUsers.observe(getViewLifecycleOwner(), users -> {
            Log.d("MessageFragment", "User list size: " + (users != null ? users.size() : 0));

            if (users != null) {
                chatUserAdapter.submitList(new ArrayList<>(users));
                binding.layDeleteChat.setVisibility(!users.isEmpty() ? View.VISIBLE : View.GONE);
            }

            if (users != null && !users.isEmpty()) {
                myLoader.isFirstTimeLoading.set(false);
                myLoader.noData.set(false);
            } else {
                myLoader.noData.set(true);
            }
        });

        viewModel.isNoData.observe(getViewLifecycleOwner(), noData -> {
            myLoader.noData.set(noData);
            myLoader.isFirstTimeLoading.set(false);
        });

        viewModel.isLoading.observe(getViewLifecycleOwner(), loading -> {
            if (loading) {
                boolean shouldShowShimmer = chatUserAdapter.getItemCount() == 0;

                myLoader.isFirstTimeLoading.set(shouldShowShimmer);

            } else {
                binding.swipeRefresh.finishRefresh();
                binding.swipeRefresh.finishLoadMore();

                myLoader.isFirstTimeLoading.set(false);
            }
        });

        viewModel.messageToast.observe(getViewLifecycleOwner(), message -> {
            if (message != null && !message.isEmpty()) {
                Toast.makeText(requireContext(), message, Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void showDeleteDialog() {
        new PopupBuilder(requireContext()).deletePopup(getString(R.string.delete_confirmation_text), new PopupBuilder.OnMultiButtonPopupLister() {
            @Override
            public void onClickContinue() {
                viewModel.deleteAllChats();
            }

            @Override
            public void onClickCancel() {

            }
        });
    }

    @Override
    public void onResume() {
        super.onResume();
        if (getActivity() != null && !getActivity().isFinishing()
                && sessionManager != null
                && sessionManager.getUser() != null) {
            binding.ivProfile.setUserImage(
                    sessionManager.getUser().getImage(),
                    sessionManager.getUser().getAvatarFrameImage(),
                    20
            );
            binding.ivProfile.setCouplePartner(null);
            CoupleFrameResolver.resolve(
                    sessionManager.getUser().getId(),
                    sessionManager.getUser().getAvatarFrameImage(),
                    partnerImage -> {
                        if (!isAdded() || binding == null) {
                            return;
                        }
                        try {
                            binding.ivProfile.setCouplePartner(partnerImage);
                        } catch (Exception ignored) {
                        }
                    });
        }

        if (firstResumeDone && (viewModel.isLoading.getValue() == null || !viewModel.isLoading.getValue())) {
            viewModel.fetchChatUsers(false);
        }
        firstResumeDone = true;
    }
}