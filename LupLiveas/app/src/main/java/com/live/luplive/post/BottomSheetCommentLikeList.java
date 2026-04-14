package com.live.luplive.post;

import android.app.Dialog;
import android.os.Bundle;
import android.text.TextUtils;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.lifecycle.ViewModelProvider;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.BottomSheetCommentLikeListBinding;
import com.live.luplive.dialog.CustomDialogClass;
import com.live.luplive.modelclass.RestResponse;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.post.model.PostCommentRoot;
import com.live.luplive.post.model.PostRoot;
import com.live.luplive.post.viewmodel.CommentLikeListViewModel;
import com.live.luplive.reels.model.ReliteRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.viewModel.ViewModelFactory;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.android.material.bottomsheet.BottomSheetDialogFragment;
import com.google.gson.Gson;
import com.google.gson.JsonObject;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BottomSheetCommentLikeList extends BottomSheetDialogFragment {

    public static final int COMMENTS = 1;
    public static final int LIKES = 2;

    private BottomSheetCommentLikeListBinding binding;
    private CommentLikeListViewModel viewModel;
    private PostRoot.PostItem postItem;
    private ReliteRoot.VideoItem reliteItem;
    private int viewType;
    private int contentType;

    private SessionManager sessionManager;
    private CustomDialogClass customDialogClass;

    public static BottomSheetCommentLikeList newInstance(
            @Nullable String postDataJson,
            @Nullable String reliteDataJson,
            int viewType
    ) {
        BottomSheetCommentLikeList fragment = new BottomSheetCommentLikeList();
        Bundle args = new Bundle();
        if (!TextUtils.isEmpty(postDataJson)) args.putString(Const.POST_DATA, postDataJson);
        if (!TextUtils.isEmpty(reliteDataJson)) args.putString(Const.RELITE_DATA, reliteDataJson);
        args.putInt(Const.TYPE, viewType);
        fragment.setArguments(args);
        return fragment;
    }

    @Override
    public void onStart() {
        super.onStart();

        View view = getView();
        if (view != null) {
            view.post(() -> {
                View parent = (View) view.getParent();
                BottomSheetBehavior<?> behavior = BottomSheetBehavior.from(parent);

                // Half of screen height
                int screenHeight = getResources().getDisplayMetrics().heightPixels;
                int halfHeight = screenHeight / 2;

                parent.getLayoutParams().height = halfHeight;
                parent.requestLayout();

                behavior.setPeekHeight(halfHeight);
                behavior.setState(BottomSheetBehavior.STATE_COLLAPSED);
            });
        }
    }

    @Override
    public Dialog onCreateDialog(Bundle savedInstanceState) {
        BottomSheetDialog dialog = (BottomSheetDialog) super.onCreateDialog(savedInstanceState);

        dialog.setOnShowListener(dialogInterface -> {
            BottomSheetDialog bottomSheetDialog = (BottomSheetDialog) dialogInterface;
            FrameLayout bottomSheet = bottomSheetDialog.findViewById(com.google.android.material.R.id.design_bottom_sheet);
            if (bottomSheet != null) {
                bottomSheet.setBackground(null); // Removes the default white background
            }

            if (dialog.getWindow() != null) {
                dialog.getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
            }
        });

        return dialog;
    }

    @Nullable
    @Override
    public View onCreateView(LayoutInflater inflater, ViewGroup container, Bundle savedInstanceState) {
        binding = BottomSheetCommentLikeListBinding.inflate(inflater, container, false);

        initArgs();
        initViewModel();
        setupUI();
        setupObservers();
        loadCommentsOrLikes();

        return binding.getRoot();
    }

    private void initArgs() {
        if (getArguments() != null) {
            viewType = getArguments().getInt(Const.TYPE, COMMENTS);

            String postData = getArguments().getString(Const.POST_DATA);
            if (postData != null) {
                postItem = new Gson().fromJson(postData, PostRoot.PostItem.class);
                contentType = CommentLikeListViewModel.POST;
            }

            String reliteData = getArguments().getString(Const.RELITE_DATA);
            if (reliteData != null) {
                reliteItem = new Gson().fromJson(reliteData, ReliteRoot.VideoItem.class);
                contentType = CommentLikeListViewModel.RELITE;
            }
        }
    }

    private void initViewModel() {
        sessionManager = new SessionManager(requireContext());
        customDialogClass = new CustomDialogClass(requireContext(), R.style.customStyle);

        viewModel = new ViewModelProvider(this,
                new ViewModelFactory(new CommentLikeListViewModel(requireContext())).createFor())
                .get(CommentLikeListViewModel.class);

        binding.setViewModel(viewModel);
        binding.setLifecycleOwner(getViewLifecycleOwner());
    }

    private void setupUI() {
        binding.tvDesc.setText(viewType == COMMENTS ? getString(R.string.no_comments_yet_be_the_first_to_say_something) : getString(R.string.no_likes_yet_tap_to_spread_some_love));
        binding.tvViewType.setText(viewType == COMMENTS ? R.string.comments : R.string.likes);
        binding.lytBottom.setVisibility(viewType == COMMENTS ? View.VISIBLE : View.GONE);

        binding.btnClose.setOnClickListener(v -> dismiss());

        binding.btnSend.setOnClickListener(v -> {
            String comment = binding.etComment.getText().toString().trim();
            if (!comment.isEmpty()) {
                binding.etComment.setText("");
                submitComment(comment);
            }
        });

        viewModel.getCommentAdapter().setOnCommentClickListener((item, position) -> {
            if (item.getId().equals(sessionManager.getUser().getId())) {
                showDeleteDialog(item, position);
            }
        });
    }

    private void setupObservers() {
        viewModel.getListCountFinal().observe(getViewLifecycleOwner(), count -> {
            String formatted = String.format("(%d)", count);
            Log.d("CommentCount", "Formatted count: " + formatted);
            binding.tvCommentCount.setText(formatted);
        });

        viewModel.getIsLoading().observe(getViewLifecycleOwner(), isLoading -> {
            if (isLoading) {
                binding.shimmer.setVisibility(View.VISIBLE);
                binding.shimmer.startShimmer();
            } else {
                binding.shimmer.stopShimmer();
                binding.shimmer.setVisibility(View.GONE);
            }
        });

        viewModel.getNoData().observe(getViewLifecycleOwner(), isEmpty -> {
            if (isEmpty != null) {
                binding.layoutNoData.setVisibility(isEmpty ? View.VISIBLE : View.GONE);
            }
        });
    }

    private void loadCommentsOrLikes() {
        String id = postItem != null ? postItem.getId() : (reliteItem != null ? reliteItem.getId() : null);
        if (id != null) {
            viewModel.fetchCommentsOrLikes(id, contentType, viewType == COMMENTS, false);
        }
    }

    private void submitComment(String text) {
        if (text == null || text.trim().isEmpty()) {
            Toast.makeText(requireContext(), getString(R.string.comment_text_cannot_be_empty), Toast.LENGTH_SHORT).show();
            return;
        }

        JsonObject payload = new JsonObject();
        payload.addProperty("userId", sessionManager.getUser().getId());

        if (contentType == CommentLikeListViewModel.POST && postItem != null) {
            payload.addProperty("postId", postItem.getId());
        } else if (contentType == CommentLikeListViewModel.RELITE && reliteItem != null) {
            payload.addProperty("videoId", reliteItem.getId());
        }

        payload.addProperty("comment", text);
        binding.progressbar.setVisibility(View.VISIBLE);
        binding.btnSend.setVisibility(View.GONE);

        RetrofitBuilder.create().addComment(payload).enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                binding.progressbar.setVisibility(View.GONE);
                binding.btnSend.setVisibility(View.VISIBLE);
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    PostCommentRoot.CommentsItem comment = new PostCommentRoot.CommentsItem();
                    comment.setUserId(sessionManager.getUser().getId());
                    comment.setComment(text);
                    comment.setImage(sessionManager.getUser().getImage());
                    comment.setName(sessionManager.getUser().getName());
                    comment.setUsername(sessionManager.getUser().getUsername());
                    comment.setTime("Just now");

                    viewModel.addCommentLocally(comment);
                    binding.rvComments.scrollToPosition(0);
                    viewModel.setNoData(false);
                } else {
                    Toast.makeText(requireContext(), getString(R.string.failed_to_submit_comment_please_try_again), Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<RestResponse> call, Throwable t) {
                binding.progressbar.setVisibility(View.GONE);
                binding.btnSend.setVisibility(View.VISIBLE);
                Toast.makeText(requireContext(), getString(R.string.something_went_wrong_text), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void showDeleteDialog(PostCommentRoot.CommentsItem commentDummy, int position) {

        new PopupBuilder(requireContext()).deletePopup(getString(R.string.delete_confirmation_text), new PopupBuilder.OnMultiButtonPopupLister() {
            @Override
            public void onClickContinue() {
                viewModel.deleteComment(commentDummy, position, customDialogClass);
            }

            @Override
            public void onClickCancel() {

            }
        });
    }
}
