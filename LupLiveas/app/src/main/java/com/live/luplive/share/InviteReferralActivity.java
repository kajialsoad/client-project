package com.live.luplive.share;

import android.Manifest;
import android.app.Dialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.view.Window;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.RecyclerView;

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

    private final ActivityResultLauncher<String> contactPermissionLauncher =
            registerForActivityResult(new ActivityResultContracts.RequestPermission(), granted -> {
                if (granted) {
                    openContactPicker();
                } else {
                    Toast.makeText(this, "Contact access is needed to invite friends", Toast.LENGTH_SHORT).show();
                }
            });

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
        findViewById(R.id.btnShareHistory).setOnClickListener(v ->
                startActivity(new Intent(this, ShareHistoryActivity.class)));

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

        findViewById(R.id.btnCopyInvite).setOnClickListener(v -> copyInviteLink());
        findViewById(R.id.btnInviteMoreFriends).setOnClickListener(v -> showContactPermissionDialog());
    }

    private void showContactPermissionDialog() {
        Dialog dialog = new Dialog(this);
        dialog.requestWindowFeature(Window.FEATURE_NO_TITLE);
        dialog.setContentView(R.layout.dialog_contact_permission);
        if (dialog.getWindow() != null) {
            dialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        dialog.findViewById(R.id.btnAllowContacts).setOnClickListener(v -> {
            dialog.dismiss();
            requestContactsAndOpenPicker();
        });
        dialog.findViewById(R.id.btnDenyContacts).setOnClickListener(v -> dialog.dismiss());
        dialog.show();
    }

    private void requestContactsAndOpenPicker() {
        if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CONTACTS)
                == PackageManager.PERMISSION_GRANTED) {
            openContactPicker();
            return;
        }
        contactPermissionLauncher.launch(Manifest.permission.READ_CONTACTS);
    }

    private void openContactPicker() {
        Intent intent = new Intent(this, ContactInviteActivity.class);
        intent.putExtra("inviteLink", currentInviteLink);
        intent.putExtra("inviteCode", currentInviteCode);
        startActivity(intent);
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
        ClipboardManager cm = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
        if (cm != null) {
            ClipData clip = ClipData.newPlainText("LovLife Invite Link", currentInviteLink);
            cm.setPrimaryClip(clip);
            Toast.makeText(this, "Invite Link Copied!", Toast.LENGTH_SHORT).show();
        }
    }
}
