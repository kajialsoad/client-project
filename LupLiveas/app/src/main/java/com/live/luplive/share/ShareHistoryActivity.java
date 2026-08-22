package com.live.luplive.share;

import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.TextView;
import android.widget.Toast;

import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.share.adapter.ShareHistoryAdapter;
import com.live.luplive.share.model.ShareHistoryRoot;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ShareHistoryActivity extends BaseActivity {
    private static final String TAG = "ShareHistoryActivity";

    private ShareHistoryAdapter adapter;
    private TextView tvEmptyHistory;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_share_history);

        findViewById(R.id.btnBack).setOnClickListener(v -> finish());
        tvEmptyHistory = findViewById(R.id.tvEmptyHistory);

        RecyclerView rvShareHistory = findViewById(R.id.rvShareHistory);
        adapter = new ShareHistoryAdapter();
        rvShareHistory.setAdapter(adapter);

        loadHistory();
    }

    private void loadHistory() {
        SessionManager sessionManager = new SessionManager(this);
        String userId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : "";
        if (userId.isEmpty()) {
            tvEmptyHistory.setVisibility(View.VISIBLE);
            return;
        }

        RetrofitBuilder.create().getShareHistory(userId, 1, 50).enqueue(new Callback<ShareHistoryRoot>() {
            @Override
            public void onResponse(Call<ShareHistoryRoot> call, Response<ShareHistoryRoot> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    adapter.setData(response.body().getData());
                    tvEmptyHistory.setVisibility(response.body().getData().isEmpty() ? View.VISIBLE : View.GONE);
                    return;
                }
                tvEmptyHistory.setVisibility(View.VISIBLE);
            }

            @Override
            public void onFailure(Call<ShareHistoryRoot> call, Throwable t) {
                Log.e(TAG, "loadHistory failed", t);
                Toast.makeText(ShareHistoryActivity.this, "Could not load share history", Toast.LENGTH_SHORT).show();
                tvEmptyHistory.setVisibility(View.VISIBLE);
            }
        });
    }
}
