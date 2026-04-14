package com.live.luplive.reels.fragment;

import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModelProviders;

import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.databinding.FragmentFeedListBinding;
import com.live.luplive.databinding.ItemFeedBinding;
import com.live.luplive.fragments.BaseFragment;
import com.live.luplive.guestuser.activity.GuestActivity;
import com.live.luplive.post.BottomSheetCommentLikeList;
import com.live.luplive.post.adapter.FeedAdapter;
import com.live.luplive.post.model.PostRoot;
import com.live.luplive.retrofit.CommentApiCalling;
import com.live.luplive.retrofit.Const;
import com.live.luplive.viewModel.FeedListViewModel;
import com.live.luplive.viewModel.ViewModelFactory;
import com.google.gson.Gson;

import java.util.Calendar;

import io.branch.indexing.BranchUniversalObject;
import io.branch.referral.util.ContentMetadata;
import io.branch.referral.util.LinkProperties;

public class FeedListFragment extends BaseFragment implements FeedAdapter.OnPostClickListener {

    private static final String TAG = "FeedListFragment";
    private static final String ARG_TYPE = "arg_type";
    private FragmentFeedListBinding binding;
    private FeedListViewModel viewModel;
    private CommentApiCalling commentApiCalling;
    private String type = "Popular";
    private boolean isBottomSheetOpen = false;

    public static FeedListFragment newInstance(String type) {
        FeedListFragment fragment = new FeedListFragment();
        Bundle args = new Bundle();
        args.putString(ARG_TYPE, type);
        fragment.setArguments(args);
        return fragment;
    }

    @Override
    public View onCreateView(LayoutInflater inflater, ViewGroup container, Bundle savedInstanceState) {
        binding = DataBindingUtil.inflate(inflater, R.layout.fragment_feed_list, container, false);

        if (getArguments() != null) {
            type = getArguments().getString(ARG_TYPE, "Popular");
        }

        commentApiCalling = new CommentApiCalling(requireActivity());
        viewModel = ViewModelProviders.of(this, new ViewModelFactory(new FeedListViewModel()).createFor()).get(FeedListViewModel.class);
        viewModel.init(requireActivity(), type);
        binding.setViewModel(viewModel);
        viewModel.feedAdapter.setOnPostClickListener(this);
        viewModel.getPostData(false, sessionManager.getUser().getId());

        initListener();
        return binding.getRoot();
    }

    private void initListener() {
        binding.swipeRefresh.setOnRefreshListener(refreshLayout -> viewModel.getPostData(false, sessionManager.getUser().getId()));
        binding.swipeRefresh.setOnLoadMoreListener(refreshLayout -> {
            viewModel.getPostData(true, sessionManager.getUser().getId());
        });
        viewModel.isLoadCompleted.observe(requireActivity(), aBoolean -> {
            binding.swipeRefresh.finishRefresh();
            binding.swipeRefresh.finishLoadMore();
            viewModel.isFirstTimeLoading.set(false);
            viewModel.isLoadMoreLoading.set(false);
        });
    }

    @Override
    public void onLikeClick(PostRoot.PostItem postDummy, int position, ItemFeedBinding binding) {
        if (postDummy.isLikeUpdating()) return;

        postDummy.setLikeUpdating(true);

        boolean currentLikeStatus = postDummy.isUserLiked();
        int currentLikeCount = postDummy.getLikeCount();

        // Optimistic update
        boolean newLikeStatus = !currentLikeStatus;
        int newLikeCount = currentLikeStatus ? currentLikeCount - 1 : currentLikeCount + 1;

        postDummy.setUserLiked(newLikeStatus);
        postDummy.setLikeCount(newLikeCount);
        binding.tvLikes.setText(String.valueOf(newLikeCount));
        viewModel.feedAdapter.notifyItemChanged(position, postDummy);

        commentApiCalling.toggleLikePost(postDummy.getId(), isLikedFromServer -> {
            // Fix: compare server response with original state, not optimistic
            postDummy.setUserLiked(isLikedFromServer);

            // Adjust like count properly
            int adjustedCount = currentLikeCount + (isLikedFromServer ? 1 : -1);
            postDummy.setLikeCount(adjustedCount);
            binding.tvLikes.setText(String.valueOf(adjustedCount));

            postDummy.setLikeUpdating(false);
            viewModel.feedAdapter.notifyItemChanged(position, postDummy);
        });
    }

    @Override
    public void onCommentListClick(PostRoot.PostItem postDummy) {
        BottomSheetCommentLikeList.newInstance(
                new Gson().toJson(postDummy),
                null,
                BottomSheetCommentLikeList.COMMENTS
        ).show(requireActivity().getSupportFragmentManager(), "PostCommentBottomSheet");
    }

    @Override
    public void onLikeListClick(PostRoot.PostItem postDummy) {
        BottomSheetCommentLikeList.newInstance(
                new Gson().toJson(postDummy),
                null,
                BottomSheetCommentLikeList.LIKES
        ).show(requireActivity().getSupportFragmentManager(), "PostLikeBottomSheet");
    }

    @Override
    public void onShareClick(PostRoot.PostItem postDummy) {

        if (isBottomSheetOpen) {
            return;
        }

        isBottomSheetOpen = true;


        BranchUniversalObject buo = new BranchUniversalObject()
                .setCanonicalIdentifier("content/12345")
                .setTitle(postDummy.getCaption())
                .setContentDescription("By : " + postDummy.getName())
                .setContentImageUrl(BuildConfig.BASE_URL + postDummy.getPost())
                .setContentMetadata(new ContentMetadata().addCustomMetadata("type", "POST").addCustomMetadata(Const.DATA, new Gson().toJson(postDummy)));

        LinkProperties lp = new LinkProperties()
                .setChannel("facebook")
                .setFeature("sharing")
                .setCampaign("content 123 launch")
                .setStage("new user")

                .addControlParameter("", "")
                .addControlParameter("", Long.toString(Calendar.getInstance().getTimeInMillis()));

        buo.generateShortUrl(getActivity(), lp, (url, error) -> {
            if (error == null && url != null) {
                Log.d(TAG, "initListener: branch url " + url);
                try {
                    Intent shareIntent = new Intent(Intent.ACTION_SEND);
                    shareIntent.setType("text/plain");
                    String shareMessage = url;
                    shareIntent.putExtra(Intent.EXTRA_TEXT, shareMessage);
                    startActivity(Intent.createChooser(shareIntent, "choose one"));
                } catch (Exception e) {
                    Log.e(TAG, "initListener: " + e.getMessage(), e);
                } finally {
                    isBottomSheetOpen = false;
                }
            } else {
                Log.e(TAG, "initListener: Failed to generate URL");
                isBottomSheetOpen = false;
            }
        });

    }

    @Override
    public void onMentionClick(String userName) {
        startActivity(new Intent(getActivity(), GuestActivity.class).putExtra(Const.USERNAME, userName));
    }

}
