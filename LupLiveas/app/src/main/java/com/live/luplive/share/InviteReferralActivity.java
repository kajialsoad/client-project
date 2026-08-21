package com.live.luplive.share;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.button.MaterialButton;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.share.adapter.RecentInvitesAdapter;
import com.live.luplive.share.model.InviteSummaryRoot;
import com.live.luplive.share.model.InviteSummaryRoot.InviteData;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class InviteReferralActivity extends BaseActivity {
    private static final String TAG = "InviteReferralActivity";

    private SessionManager sessionManager;
    private RecentInvitesAdapter invitesAdapter;

    private TextView tvInviteCode;
    private TextView tvInviteLink;
    private TextView tvTotalInvitesCount;
    private TextView tvRegisteredCount;
    private TextView tvActiveUsersCount;
    private TextView tvCoinsEarnedCount;
    private TextView tvEmptyInvites;

    private String currentInviteCode = "";
    private String currentInviteLink = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_invite_referral);

        sessionManager = new SessionManager(this);

        initViews();
        loadReferralData();
    }

    private void initViews() {
        findViewById(R.id.btnBack).setOnClickListener(v -> finish());

        tvInviteCode = findViewById(R.id.tvInviteCode);
        tvInviteLink = findViewById(R.id.tvInviteLink);
        tvTotalInvitesCount = findViewById(R.id.tvTotalInvitesCount);
        tvRegisteredCount = findViewById(R.id.tvRegisteredCount);
        tvActiveUsersCount = findViewById(R.id.tvActiveUsersCount);
        tvCoinsEarnedCount = findViewById(R.id.tvCoinsEarnedCount);
        tvEmptyInvites = findViewById(R.id.tvEmptyInvites);

        RecyclerView rvRecentInvites = findViewById(R.id.rvRecentInvites);
        invitesAdapter = new RecentInvitesAdapter(this);
        rvRecentInvites.setAdapter(invitesAdapter);

        // Pre-fill from session if available
        if (sessionManager.getUser() != null) {
            String code = sessionManager.getUser().getReferralCode();
            if (code != null && !code.isEmpty()) {
                currentInviteCode = code.toUpperCase();
            } else {
                currentInviteCode = "RAF" + sessionManager.getUser().getUniqueId();
            }
            currentInviteLink = "https://admin.luplive.com/invite/" + currentInviteCode;
            tvInviteCode.setText(currentInviteCode);
            tvInviteLink.setText(currentInviteLink);
        }

        // Copy button
        findViewById(R.id.btnCopyInvite).setOnClickListener(v -> copyInviteLink());

        // Bottom CTA button: Open multi-channel share sheet
        findViewById(R.id.btnInviteMoreFriends).setOnClickListener(v -> {
            BottomSheetShare shareSheet = new BottomSheetShare(
                    this,
                    "referral_link",
                    sessionManager.getUser() != null ? sessionManager.getUser().getId() : "",
                    "Join LupLive!",
                    sessionManager.getUser() != null ? sessionManager.getUser().getName() : "Friend",
                    sessionManager.getUser() != null ? sessionManager.getUser().getImage() : ""
            );
            shareSheet.show();
        });
    }

    private void loadReferralData() {
        String userId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : "";
        if (userId.isEmpty()) return;

        RetrofitBuilder.create().getInviteSummary(userId).enqueue(new Callback<InviteSummaryRoot>() {
            @Override
            public void onResponse(Call<InviteSummaryRoot> call, Response<InviteSummaryRoot> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    InviteData data = response.body().getData();
                    if (data != null) {
                        currentInviteCode = data.getInviteCode();
                        currentInviteLink = data.getInviteLink();

                        tvInviteCode.setText(currentInviteCode);
                        tvInviteLink.setText(currentInviteLink);

                        tvTotalInvitesCount.setText(String.valueOf(data.getTotalInvites()));
                        tvRegisteredCount.setText(String.valueOf(data.getRegisteredCount()));
                        tvActiveUsersCount.setText(String.valueOf(data.getActiveCount()));
                        tvCoinsEarnedCount.setText(String.valueOf(data.getCoinsEarned()));

                        if (data.getRecentInvites() != null && !data.getRecentInvites().isEmpty()) {
                            invitesAdapter.setData(data.getRecentInvites());
                            tvEmptyInvites.setVisibility(View.GONE);
                        } else {
                            tvEmptyInvites.setVisibility(View.VISIBLE);
                        }
                    }
                }
            }

            @Override
            public void onFailure(Call<InviteSummaryRoot> call, Throwable t) {
                Log.e(TAG, "loadReferralData failed", t);
            }
        });
    }

    private void copyInviteLink() {
        ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
        if (cm != null) {
            ClipData clip = ClipData.newPlainText("LovLife Invite Link", currentInviteLink);
            cm.setPrimaryClip(clip);
            Toast.makeText(this, "Invite Link Copied!", Toast.LENGTH_SHORT).show();
        }
    }
}
