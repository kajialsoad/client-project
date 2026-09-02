package com.live.luplive.profile.dialog;

import android.app.Dialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.ViewGroup;
import android.view.Window;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.DialogCashWithdrawalBinding;

public class CashWithdrawalDialog extends Dialog {

    private final Context context;
    private final SessionManager sessionManager;
    private DialogCashWithdrawalBinding binding;
    private OnWithdrawalAppliedListener listener;

    public interface OnWithdrawalAppliedListener {
        void onApplied(int amount);
    }

    public CashWithdrawalDialog(@NonNull Context context) {
        super(context);
        this.context = context;
        this.sessionManager = new SessionManager(context);
    }

    public void setOnWithdrawalAppliedListener(OnWithdrawalAppliedListener listener) {
        this.listener = listener;
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);

        binding = DataBindingUtil.inflate(
                LayoutInflater.from(context),
                R.layout.dialog_cash_withdrawal,
                null,
                false
        );
        setContentView(binding.getRoot());

        if (getWindow() != null) {
            getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
            getWindow().setLayout(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        }

        setupData();
        setupListeners();
    }

    private void setupData() {
        if (sessionManager != null && sessionManager.getUser() != null) {
            String bdId = sessionManager.getUser().getUniqueId();
            if (bdId == null || bdId.isEmpty()) {
                bdId = "1161208";
            }
            binding.tvBdId.setText(bdId);

            double rCoin = sessionManager.getUser().getRCoin();
            binding.tvResidualIncomeVal.setText(RayziUtils.formatCoin(rCoin));
        } else {
            binding.tvBdId.setText("1161208");
            binding.tvResidualIncomeVal.setText("326");
        }
    }

    private void setupListeners() {
        binding.btnClose.setOnClickListener(v -> dismiss());
        binding.btnCancel.setOnClickListener(v -> dismiss());

        binding.btnCopyBdId.setOnClickListener(v -> {
            String bdId = binding.tvBdId.getText().toString();
            ClipboardManager clipboard = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
            ClipData clip = ClipData.newPlainText("BD ID", bdId);
            if (clipboard != null) {
                clipboard.setPrimaryClip(clip);
                Toast.makeText(context, context.getString(R.string.copied_successfully), Toast.LENGTH_SHORT).show();
            }
        });

        binding.btnApply.setOnClickListener(v -> {
            String amountStr = binding.etAmount.getText().toString().trim();
            if (amountStr.isEmpty()) {
                Toast.makeText(context, context.getString(R.string.please_enter_valid_amount), Toast.LENGTH_SHORT).show();
                return;
            }

            int amount;
            try {
                amount = Integer.parseInt(amountStr);
            } catch (NumberFormatException e) {
                Toast.makeText(context, context.getString(R.string.please_enter_valid_amount), Toast.LENGTH_SHORT).show();
                return;
            }

            if (amount < 10500) {
                Toast.makeText(context, "Minimum withdrawal is 10,500 Diamonds ($1)", Toast.LENGTH_SHORT).show();
                return;
            }

            dismiss();
            if (listener != null) {
                listener.onApplied(amount);
            } else {
                Toast.makeText(context, context.getString(R.string.withdrawal_applied_success), Toast.LENGTH_SHORT).show();
            }
        });
    }
}
