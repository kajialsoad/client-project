package com.live.luplive.chat.activity;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.view.View;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.app.ActivityCompat;
import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.MultiTransformation;
import com.bumptech.glide.load.resource.bitmap.CenterCrop;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityRandomMatchBinding;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.google.gson.Gson;

import java.text.MessageFormat;

import jp.wasabeef.glide.transformations.BlurTransformation;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class RandomMatchActivity extends BaseActivity {

    private ActivityRandomMatchBinding binding;
    private Animation animZoomIn;
    private GuestProfileRoot.User guestUser;

    private static final String[] REQUESTED_PERMISSIONS = {
            Manifest.permission.RECORD_AUDIO,
            Manifest.permission.CAMERA
    };

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_random_match);

        if (isFinishing() || sessionManager == null || sessionManager.getUser() == null) return;

        initUI();
        setListeners();
        matchAgain();
    }

    private void initUI() {
        animZoomIn = AnimationUtils.loadAnimation(this, R.anim.zoomin);

        Glide.with(this)
                .load(sessionManager.getUser().getImage())
                .transform(new MultiTransformation<>(new BlurTransformation(50), new CenterCrop()))
                .into(binding.backBlurImage);

        binding.ivUser.setUserImage(
                sessionManager.getUser().getImage(),
                sessionManager.getUser().getAvatarFrameImage(),
                30
        );
    }

    private void setListeners() {
        binding.btnMatch.setOnClickListener(v -> matchAgain());
        binding.btnCall.setOnClickListener(v -> makeACall());
    }

    private void makeACall() {
        if (guestUser == null) {
            Toast.makeText(this, R.string.no_user_selected, Toast.LENGTH_SHORT).show();
            return;
        }

        if (!hasAllPermissions()) {
            Toast.makeText(this, getString(R.string.need_permissions) + " " + Manifest.permission.RECORD_AUDIO + " / " + Manifest.permission.CAMERA, Toast.LENGTH_SHORT).show();
            ActivityCompat.requestPermissions(this, REQUESTED_PERMISSIONS, 101);
            return;
        }

        if (sessionManager.getUser().getDiamond() < sessionManager.getSetting().getCallCharge()) {
            Toast.makeText(this, R.string.insufficient_coins, Toast.LENGTH_SHORT).show();
            return;
        }

        Intent callIntent;
        if (guestUser.isFake()) {
            callIntent = new Intent(this, FakeCallRequestActivity.class)
                    .putExtra(Const.IS_FROM_RANDOM, true)
                    .putExtra(Const.USER, new Gson().toJson(guestUser));
        } else {
            callIntent = new Intent(this, CallRequestActivity.class)
                    .putExtra(Const.USER, new Gson().toJson(guestUser))
                    .putExtra("type", getIntent().getStringExtra("type"))
                    .putExtra("random", true);
        }

        startActivity(callIntent);
        finish();
    }

    private boolean hasAllPermissions() {
        for (String permission : REQUESTED_PERMISSIONS) {
            if (ActivityCompat.checkSelfPermission(this, permission) != PackageManager.PERMISSION_GRANTED)
                return false;
        }
        return true;
    }

    private void matchAgain() {
        binding.lytStatus.setText(R.string.searching_for_friends);
        binding.ivUser2.setVisibility(View.GONE);
        binding.btnCall.setVisibility(View.GONE);
        binding.btnMatch.setVisibility(View.GONE);
        binding.ivMatch.setVisibility(View.VISIBLE);
        binding.ivUser.startAnimation(animZoomIn);

        String userId = sessionManager != null && sessionManager.getUser() != null ? sessionManager.getUser().getId() : null;
        if (userId == null) {
            Toast.makeText(this, getString(R.string.error_user_not_found), Toast.LENGTH_SHORT).show();
            finish();
            return;
        }

        Call<GuestProfileRoot> call = RetrofitBuilder.create().getRandomUser(userId);
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<GuestProfileRoot> call, @NonNull Response<GuestProfileRoot> response) {
                if (isFinishing()) return;

                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    guestUser = response.body().getUser();
                    if (guestUser != null) {
                        showMatchedUser();
                    } else {
                        showMatchError();
                    }
                } else {
                    showMatchError();
                }
            }

            @Override
            public void onFailure(@NonNull Call<GuestProfileRoot> call, @NonNull Throwable t) {
                if (!isFinishing()) {
                    Toast.makeText(RandomMatchActivity.this, getString(R.string.something_went_wrong_text), Toast.LENGTH_SHORT).show();
                    finish();
                }
            }
        });
    }

    private void showMatchedUser() {
        binding.lytStatus.setText(MessageFormat.format("{0}{1}", getString(R.string.matched_with), guestUser.getName()));
        binding.ivUser.clearAnimation();
        binding.ivUser2.setVisibility(View.VISIBLE);
        binding.btnCall.setVisibility(View.VISIBLE);
        binding.btnMatch.setVisibility(View.VISIBLE);
        binding.ivMatch.setVisibility(View.GONE);

        binding.ivUser2.setUserImage(
                guestUser.getImage(),
                guestUser.getAvatarFrameImage(),
                30);
    }

    private void showMatchError() {
        Toast.makeText(RandomMatchActivity.this, R.string.no_one_found_online, Toast.LENGTH_SHORT).show();
        finish();
    }

    @Override
    protected void onPause() {
        super.onPause();
        finish();
    }

    @Override
    public void onBackPressed() {
        super.onBackPressed();
        finish();
    }
}
