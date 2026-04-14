package com.live.luplive.activity;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.util.Log;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModelProvider;

import com.live.luplive.BuildConfig;
import com.live.luplive.R;
import com.live.luplive.databinding.ActivityFeedListBinding;
import com.live.luplive.databinding.ItemFeedBinding;
import com.live.luplive.guestuser.activity.GuestActivity;
import com.live.luplive.post.BottomSheetCommentLikeList;
import com.live.luplive.post.adapter.FeedAdapter;
import com.live.luplive.post.model.PostRoot;
import com.live.luplive.retrofit.CommentApiCalling;
import com.live.luplive.retrofit.Const;
import com.live.luplive.viewModel.FeedListViewModel2;
import com.live.luplive.viewModel.ViewModelFactory;
import com.google.common.reflect.TypeToken;
import com.google.gson.Gson;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;

import io.branch.indexing.BranchUniversalObject;
import io.branch.referral.util.ContentMetadata;
import io.branch.referral.util.LinkProperties;

public class FeedListActivity extends BaseActivity implements FeedAdapter.OnPostClickListener {

    public static final String TAG = "FeedListActivity";
    private ActivityFeedListBinding binding;
    private FeedListViewModel2 viewModel;
    private CommentApiCalling commentApiCalling;
    private boolean isSharing = false;
    private String userId = "";

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_feed_list);
        getWindow().setStatusBarColor(Color.parseColor("#360D46"));
        viewModel = new ViewModelProvider(this, new ViewModelFactory(new FeedListViewModel2())).get(FeedListViewModel2.class);
        viewModel.init(this, Const.USER);
        binding.setViewModel(viewModel);
        binding.setLifecycleOwner(this);

        commentApiCalling = new CommentApiCalling(this);

        initializeIntentData();
        setupRecyclerView();
        setupSwipeToRefresh();
        observeLiveData();
    }

    private void initializeIntentData() {
        Intent intent = getIntent();
        if (intent == null) return;

        int position = intent.getIntExtra(Const.POSITION, 0);
        String data = intent.getStringExtra(Const.DATA);
        userId = intent.getStringExtra(Const.USERID);

        if (data != null && !data.isEmpty()) {
            List<PostRoot.PostItem> postItems = new Gson().fromJson(data, new TypeToken<ArrayList<PostRoot.PostItem>>() {
            }.getType());
            if (postItems != null && !postItems.isEmpty()) {
                viewModel.start = Math.max(0, postItems.size() - Const.LIMIT);
                viewModel.feedAdapter.submitList(new ArrayList<>(postItems));
                binding.rvFeed.scrollToPosition(position);

                if (userId == null || userId.isEmpty()) {
                    userId = postItems.get(0).getUserId();
                }

                String name = postItems.get(0).getName();
                if (name != null && !name.isEmpty()) {
                    binding.tvTitle.setText(name);
                } else {
                    binding.tvTitle.setText("");
                }
            }
        }
    }

    private void setupRecyclerView() {
        viewModel.feedAdapter.setOnPostClickListener(this);
        binding.rvFeed.setAdapter(viewModel.feedAdapter);
    }

    private void setupSwipeToRefresh() {
        binding.swipeRefresh.setOnRefreshListener(refreshLayout -> viewModel.getPostData(false, userId));
        binding.swipeRefresh.setOnLoadMoreListener(refreshLayout -> viewModel.getPostData(true, userId));
    }

    private void observeLiveData() {
        viewModel.isLoadCompleted.observe(this, isCompleted -> {
            if (isCompleted != null && isCompleted) {
                binding.swipeRefresh.finishRefresh();
                binding.swipeRefresh.finishLoadMore();
                viewModel.isFirstTimeLoading.set(false);
                viewModel.isLoadMoreLoading.set(false);
            }
        });
    }

    @Override
    public void onLikeClick(PostRoot.PostItem postDummy, int position, ItemFeedBinding binding) {
        if (postDummy.isLikeInProgress()) return;

        boolean wasLiked = postDummy.isUserLiked();
        int currentLikes = postDummy.getLikeCount();

        PostRoot.PostItem updatedPost = new PostRoot.PostItem(postDummy); // clone!
        updatedPost.setLikeInProgress(true);
        updatedPost.setUserLiked(!wasLiked);
        updatedPost.setLikeCount(wasLiked ? currentLikes - 1 : currentLikes + 1);

        viewModel.feedAdapter.updateItem(position, updatedPost);

        commentApiCalling.toggleLikePost(postDummy.getId(), isSuccess -> {
            updatedPost.setLikeInProgress(false);
            binding.likeButton.setEnabled(true);

            if (!isSuccess) {
                // Revert to original state
                updatedPost.setUserLiked(wasLiked);
                updatedPost.setLikeCount(currentLikes);
            }

            viewModel.feedAdapter.updateItem(position, new PostRoot.PostItem(updatedPost));
        });
    }


    @Override
    public void onCommentListClick(PostRoot.PostItem postItem) {
        if (postItem == null) return;

        BottomSheetCommentLikeList bottomSheet = BottomSheetCommentLikeList.newInstance(
                new Gson().toJson(postItem),
                null,
                BottomSheetCommentLikeList.COMMENTS);
        bottomSheet.show(getSupportFragmentManager(), "CommentLikeListBottomSheet");

        
    }

    @Override
    public void onLikeListClick(PostRoot.PostItem postItem) {
        if (postItem == null) return;

        BottomSheetCommentLikeList bottomSheet = BottomSheetCommentLikeList.newInstance(
                new Gson().toJson(postItem),
                null,
                BottomSheetCommentLikeList.LIKES
        );

        bottomSheet.show(getSupportFragmentManager(), "CommentLikeListBottomSheet");
    }

    @Override
    public void onShareClick(PostRoot.PostItem postItem) {
        if (postItem == null || isSharing) return;

        isSharing = true;

        BranchUniversalObject buo = new BranchUniversalObject()
                .setCanonicalIdentifier("content/12345")
                .setTitle(postItem.getCaption())
                .setContentDescription("By : " + postItem.getName())
                .setContentImageUrl(BuildConfig.BASE_URL + postItem.getPost())
                .setContentMetadata(new ContentMetadata()
                        .addCustomMetadata("type", "POST")
                        .addCustomMetadata(Const.DATA, new Gson().toJson(postItem)));

        LinkProperties lp = new LinkProperties()
                .setChannel("facebook")
                .setFeature("sharing")
                .setCampaign("content 123 launch")
                .setStage("new user")
                .addControlParameter("timestamp", Long.toString(Calendar.getInstance().getTimeInMillis()));

        buo.generateShortUrl(this, lp, (url, error) -> {
            isSharing = false;

            if (url != null && error == null) {
                try {
                    Intent shareIntent = new Intent(Intent.ACTION_SEND);
                    shareIntent.setType("text/plain");
                    shareIntent.putExtra(Intent.EXTRA_TEXT, url);
                    startActivity(Intent.createChooser(shareIntent, "Choose one"));
                } catch (Exception e) {
                    Log.e(TAG, "Share failed: " + e.getMessage());
                    Toast.makeText(this, getString(R.string.unable_to_share_at_this_moment), Toast.LENGTH_SHORT).show();
                }
            } else {
                Log.e(TAG, "Branch link error: " + (error != null ? error.getMessage() : "Unknown"));
            }
        });
    }


    @Override
    public void onMentionClick(String userName) {
        if (userName != null && !userName.isEmpty()) {
            startActivity(new Intent(this, GuestActivity.class).putExtra(Const.USERNAME, userName));
        }
    }
}