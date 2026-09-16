package com.live.luplive.profile.fragment;

import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.Toast;

import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.activity.HostRequestActivity;
import com.live.luplive.databinding.ActivityMyIncomeBinding;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.profile.activity.CoinSellerListActivity;
import com.live.luplive.profile.activity.CashOutActivity;
import com.live.luplive.profile.activity.HowToEarnActivity;
import com.live.luplive.profile.activity.MySalaryActivity;
import com.live.luplive.profile.activity.PayoutGuideActivity;
import com.live.luplive.profile.activity.TransactionHistoryActivity;
import com.live.luplive.profile.activity.WebActivity;
import com.live.luplive.profile.dialog.CashWithdrawalDialog;
import com.live.luplive.retrofit.UserApiCall;

public class MyIncomeActivity extends BaseActivity {

    private static final String AGENCY_PORTAL_URL = "https://admin.luplive.com/phone-panel/";
    private static final String RESELLER_PORTAL_URL = "https://admin.luplive.com/phone-panel/";
    private static final String COIN_SELLER_PORTAL_URL = "https://admin.luplive.com/phone-panel/";

    private ActivityMyIncomeBinding binding;
    private PopupBuilder popupBuilder;
    private UserApiCall userApiCall;

    public MyIncomeActivity() {
        // Required empty public constructor
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_my_income);
        getWindow().setStatusBarColor(Color.parseColor("#FFFFFF"));
        popupBuilder = new PopupBuilder(MyIncomeActivity.this);
        userApiCall = new UserApiCall(this);
        setupListeners();
        updateUI();
    }

    @Override
    public void onResume() {
        super.onResume();
        updateUI();
    }

    private void setupListeners() {
        binding.btnRechargeSalary.setOnClickListener(v ->
                startActivity(new Intent(MyIncomeActivity.this, MySalaryActivity.class)));

        binding.btnConvertToDiamond.setOnClickListener(v -> showConvertPopup());

        binding.btnCashWithdrawal.setOnClickListener(v -> {
            CashWithdrawalDialog dialog = new CashWithdrawalDialog(MyIncomeActivity.this);
            dialog.setOnWithdrawalAppliedListener(amount ->
                    startActivity(new Intent(MyIncomeActivity.this, CashOutActivity.class)));
            dialog.show();
        });

        binding.btnSellerCenter.setOnClickListener(v -> {
            UserRoot.User user = currentUser();
            if (hasCoinSellerAccess(user)) {
                openWebCenter(
                        buildRolePortalUrl(user.getCoinSellerLoginString(), user.getId(), "coinseller"),
                        getString(R.string.coin_seller_center_text),
                        COIN_SELLER_PORTAL_URL
                );
            } else {
                Toast.makeText(this, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
            }
        });

        binding.btnResellerCenter.setOnClickListener(v -> {
            UserRoot.User user = currentUser();
            if (hasResellerAccess(user)) {
                openWebCenter(
                        buildRolePortalUrl(user.getResellerLoginString(), user.getId(), "direct_seller"),
                        getString(R.string.direct_seller_center_text),
                        RESELLER_PORTAL_URL
                );
            } else {
                Toast.makeText(this, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
            }
        });

        binding.btnShippingAgent.setOnClickListener(v ->
                startActivity(new Intent(MyIncomeActivity.this, CoinSellerListActivity.class)));

        binding.btnHistory.setOnClickListener(v ->
                startActivity(new Intent(MyIncomeActivity.this, TransactionHistoryActivity.class)));

        binding.btnHostWithdrawalRequest.setOnClickListener(v -> {
            try {
                startActivity(new Intent(MyIncomeActivity.this, HostRequestActivity.class));
            } catch (Exception e) {
                Toast.makeText(MyIncomeActivity.this, "Host Withdrawal Request", Toast.LENGTH_SHORT).show();
            }
        });

        binding.tvContactAgency.setOnClickListener(v -> {
            UserRoot.User user = currentUser();
            if (hasAgencyAccess(user)) {
                openWebCenter(
                        buildRolePortalUrl(user.getAgencyLoginString(), user.getId(), "agency"),
                        getString(R.string.agency_center_text),
                        AGENCY_PORTAL_URL
                );
            } else {
                startActivity(new Intent(MyIncomeActivity.this, HowToEarnActivity.class));
            }
        });

        binding.tabHowToMakeMoney.setOnClickListener(v ->
                startActivity(new Intent(MyIncomeActivity.this, HowToEarnActivity.class)));

        binding.tabPayoutGuide.setOnClickListener(v ->
                startActivity(new Intent(MyIncomeActivity.this, PayoutGuideActivity.class)));
    }

    private void updateUI() {
        UserRoot.User user = currentUser();
        if (user != null) {
            double rCoin = user.getRCoin();
            int dollars = (int) (rCoin / 10000);
            binding.tvResidualIncome.setText(String.format("%s($%d)", RayziUtils.formatCoin(rCoin), dollars));
        } else {
            binding.tvResidualIncome.setText("0($0)");
        }

        boolean isHost = user != null && user.isHost();
        boolean coinSeller = hasCoinSellerAccess(user);
        boolean reseller = hasResellerAccess(user);
        boolean agency = hasAgencyAccess(user);

        binding.btnRechargeSalary.setVisibility(isHost ? View.VISIBLE : View.GONE);
        binding.btnHostWithdrawalRequest.setVisibility(isHost ? View.VISIBLE : View.GONE);
        binding.btnSellerCenter.setVisibility(coinSeller ? View.VISIBLE : View.GONE);
        binding.btnResellerCenter.setVisibility(reseller ? View.VISIBLE : View.GONE);
        binding.btnShippingAgent.setVisibility(coinSeller || reseller ? View.GONE : View.VISIBLE);

        if (coinSeller || reseller) {
            binding.tvShippingAgentNote.setText(R.string.seller_center_note);
        } else {
            binding.tvShippingAgentNote.setText(R.string.shipping_agent_note);
        }

        if (agency) {
            binding.tvContactAgency.setText(R.string.agency_center_text);
        } else {
            binding.tvContactAgency.setText(R.string.contact_agency_responsible);
        }
    }

    private UserRoot.User currentUser() {
        return sessionManager != null ? sessionManager.getUser() : null;
    }

    private boolean isUsableLogin(String url) {
        return url != null
                && !url.trim().isEmpty()
                && !url.equalsIgnoreCase("null")
                && !url.toLowerCase().contains("invalid");
    }

    private boolean hasAgencyAccess(UserRoot.User user) {
        return user != null && user.isAgency() && isUsableLogin(user.getAgencyLoginString());
    }

    private boolean hasResellerAccess(UserRoot.User user) {
        return user != null && user.isReseller() && isUsableLogin(user.getResellerLoginString());
    }

    private boolean hasCoinSellerAccess(UserRoot.User user) {
        return user != null && user.isCoinSeller() && isUsableLogin(user.getCoinSellerLoginString());
    }

    private String extractQueryId(String raw) {
        if (raw == null || raw.trim().isEmpty()) return "";
        try {
            String id = Uri.parse(raw).getQueryParameter("id");
            return id != null ? id : "";
        } catch (Exception ignored) {
            return "";
        }
    }

    private String buildRolePortalUrl(String rawLoginString, String userId, String role) {
        String targetId = extractQueryId(rawLoginString);
        if (targetId == null || targetId.isEmpty()) {
            targetId = userId;
        }
        if (targetId == null || targetId.isEmpty()) {
            return "";
        }
        return AGENCY_PORTAL_URL + "?id=" + targetId + "&role=" + role;
    }

    private void openWebCenter(String url, String title, String trustedPortalBase) {
        String safeUrl = normalizePortalUrl(url, trustedPortalBase);
        if (isUsableLogin(safeUrl)) {
            WebActivity.open(this, title, safeUrl, false);
        } else {
            Toast.makeText(this, R.string.link_not_available, Toast.LENGTH_SHORT).show();
        }
    }

    private String normalizePortalUrl(String storedUrl, String trustedPortalBase) {
        if (!isUsableLogin(storedUrl)) {
            return "";
        }
        String trimmed = storedUrl.trim();
        if (trustedPortalBase == null || trustedPortalBase.trim().isEmpty()) {
            return trimmed;
        }
        try {
            Uri stored = Uri.parse(trimmed);
            Uri trustedBase = Uri.parse(trustedPortalBase);
            String storedQuery = stored.getEncodedQuery();
            if (storedQuery != null && !storedQuery.isEmpty()) {
                return trustedBase.buildUpon().encodedQuery(storedQuery).build().toString();
            }
            return trimmed;
        } catch (Exception ignored) {
            return trimmed;
        }
    }

    private void showConvertPopup() {
        if (sessionManager == null || sessionManager.getUser() == null || sessionManager.getSetting() == null) {
            Toast.makeText(this, R.string.setting_error, Toast.LENGTH_SHORT).show();
            return;
        }
        double rate = sessionManager.getSetting().getRCoinForDiamond();
        double maxCoin = sessionManager.getUser().getRCoin();
        if (rate <= 0) {
            Toast.makeText(this, R.string.setting_error, Toast.LENGTH_SHORT).show();
            return;
        }
        if (maxCoin < rate) {
            Toast.makeText(this, R.string.no_rcoin_to_convert, Toast.LENGTH_SHORT).show();
            return;
        }
        popupBuilder.showRcoinConvertPopup(false, maxCoin, rCoin -> {
            if (rCoin < rate) {
                Toast.makeText(this, getString(R.string.minimum_amount_is) + RayziUtils.formatCoin(rate), Toast.LENGTH_SHORT).show();
                return;
            }
            if (rCoin > maxCoin) {
                Toast.makeText(this, R.string.no_rcoin_to_convert, Toast.LENGTH_SHORT).show();
                return;
            }
            customDialogClass.show();
            userApiCall.convertRcoinToDiamond(rCoin, new UserApiCall.OnUserApiListener() {
                @Override
                public void onUserGot(UserRoot.User user) {
                    customDialogClass.dismiss();
                    updateUI();
                    Toast.makeText(MyIncomeActivity.this, R.string.convert_success, Toast.LENGTH_SHORT).show();
                }

                @Override
                public void onUserStatusFailed(String message) {
                    customDialogClass.dismiss();
                    Toast.makeText(
                            MyIncomeActivity.this,
                            message != null && !message.isEmpty() ? message : getString(R.string.enter_valid_rcoin),
                            Toast.LENGTH_SHORT
                    ).show();
                }
            });
        });
    }

    public void onClickBack(View view) {
        finish();
    }
}
