package com.live.luplive.activity;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;

import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.live.luplive.BuildConfig;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.databinding.ActivityComplainDetailsBinding;
import com.live.luplive.modelclass.ComplainRoot;
import com.google.gson.Gson;

public class ComplainDetailsActivity extends BaseActivity {
    ActivityComplainDetailsBinding binding;
    private ComplainRoot.ComplainItem ticket;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_complain_details);
        getWindow().setStatusBarColor(Color.parseColor("#360D46"));
        
        Intent intent = getIntent();
        String ticketStr = intent.getStringExtra("ticket");
        if (ticketStr != null) {
            ticket = new Gson().fromJson(ticketStr, ComplainRoot.ComplainItem.class);
            if (ticket != null) {
                setData();
            }
        }
    }

    private void setData() {
        binding.tvTitle.setText(ticket.getContact());
        binding.tvDescription.setText(ticket.getMessage());

        binding.tvTime.setText(ticket.getCreatedAt());
        if (ticket.isSolved()) {
            binding.status.setText(R.string.solved);
            binding.status.setBackgroundColor(ContextCompat.getColor(this, R.color.green));
        } else {
            binding.status.setText( getString(R.string.open));
            binding.status.setBackgroundTintList(ContextCompat.getColorStateList(this, R.color.pink));
        }
        if (ticket.getImage() == null || ticket.getImage().isEmpty()) {
            binding.imageview.setVisibility(View.GONE);
            binding.tvImage.setVisibility(View.GONE);
        } else {
            binding.imageview.setVisibility(View.VISIBLE);
            binding.tvImage.setVisibility(View.VISIBLE);
            String imgUrl = ticket.getImage().startsWith("http") ? ticket.getImage() : BuildConfig.BASE_URL + ticket.getImage();
            Glide.with(this).load(imgUrl)
                    .apply(MainApplication.requestOptions)
                    .override(500,500)
                    .placeholder(R.drawable.placeholder)
                    .into(binding.imageview);
        }

        // Dispute reason & TrxId
        boolean hasReason = ticket.getReason() != null && !ticket.getReason().isEmpty();
        boolean hasTrx = ticket.getTrxId() != null && !ticket.getTrxId().isEmpty();
        if (hasReason || hasTrx) {
            binding.lytDisputeMeta.setVisibility(View.VISIBLE);
            if (hasReason) {
                binding.tvDisputeReason.setVisibility(View.VISIBLE);
                binding.tvDisputeReason.setText("Reason: " + ticket.getReason());
            } else {
                binding.tvDisputeReason.setVisibility(View.GONE);
            }
            if (hasTrx) {
                binding.tvDisputeTrxId.setVisibility(View.VISIBLE);
                binding.tvDisputeTrxId.setText("TrxID / Ref: " + ticket.getTrxId());
            } else {
                binding.tvDisputeTrxId.setVisibility(View.GONE);
            }
        } else {
            binding.lytDisputeMeta.setVisibility(View.GONE);
        }

        // Seller response & proof image
        boolean hasReply = ticket.getSellerReply() != null && !ticket.getSellerReply().isEmpty();
        boolean hasSellerProof = ticket.getSellerProofImage() != null && !ticket.getSellerProofImage().isEmpty();
        if (hasReply || hasSellerProof) {
            binding.lytSellerReply.setVisibility(View.VISIBLE);
            if (hasReply) {
                binding.tvSellerReplyText.setVisibility(View.VISIBLE);
                binding.tvSellerReplyText.setText(ticket.getSellerReply());
            } else {
                binding.tvSellerReplyText.setVisibility(View.GONE);
            }
            if (hasSellerProof) {
                binding.tvSellerProofTitle.setVisibility(View.VISIBLE);
                binding.cvSellerProof.setVisibility(View.VISIBLE);
                String proofUrl = ticket.getSellerProofImage().startsWith("http")
                        ? ticket.getSellerProofImage()
                        : BuildConfig.BASE_URL + ticket.getSellerProofImage();
                Glide.with(this).load(proofUrl)
                        .apply(MainApplication.requestOptions)
                        .placeholder(R.drawable.placeholder)
                        .into(binding.ivSellerProof);
            } else {
                binding.tvSellerProofTitle.setVisibility(View.GONE);
                binding.cvSellerProof.setVisibility(View.GONE);
            }
        } else {
            binding.lytSellerReply.setVisibility(View.GONE);
        }
    }

}