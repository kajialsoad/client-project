package com.live.luplive.profile.activity;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.PagerSnapHelper;
import androidx.recyclerview.widget.RecyclerView;

import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.SkuDetails;
import com.android.billingclient.api.SkuDetailsParams;
import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.activity.SplashActivity;
import com.live.luplive.databinding.ActivityVipPlanBinding;
import com.live.luplive.databinding.BottomSheetPaymentBinding;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.profile.adapter.DotAdapter;
import com.live.luplive.profile.adapter.VipImagesAdapter;
import com.live.luplive.profile.adapter.VipPlanAdapter;
import com.live.luplive.profile.modelclass.CreateUserStripe;
import com.live.luplive.profile.modelclass.SettingRoot;
import com.live.luplive.profile.modelclass.VipPlanRoot;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.gson.JsonObject;
import com.stripe.android.PaymentConfiguration;
import com.stripe.android.paymentsheet.PaymentSheet;
import com.stripe.android.paymentsheet.PaymentSheetResult;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class VipPlanActivity extends BaseActivity {

    private static final String TAG = "VipPlanActivity";
    private static final String STR_STRIPE = "stripe";
    private static final String STR_GP = "google pay";

    private ActivityVipPlanBinding binding;
    private VipImagesAdapter vipImagesAdapter = new VipImagesAdapter();
    private VipPlanAdapter vipPlanAdapter = new VipPlanAdapter();
    private List<String> paymentGateways = new ArrayList<>();
    private VipPlanRoot.VipPlanItem selectedPlan;
    private BillingClient billingClient;
    private boolean apiCalled = false;
    private BottomSheetDialog bottomSheetDialog;
    private SettingRoot.Setting setting;
    private String country, currency, paymentGateway, productId, planId, paymentClientSecret, paymentIntent;
    private boolean isVip = true;
    private PaymentSheet paymentSheet;
    private PaymentSheet.CustomerConfiguration customerConfig;
    String selectedPlanId;

    private final PurchasesUpdatedListener purchasesUpdatedListener = (billingResult, purchases) -> {
        if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK && purchases != null && !purchases.isEmpty()) {
            runOnUiThread(() -> {
                customDialogClass.show();
                handlePurchase(purchases.get(0));
            });
        } else if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.USER_CANCELED) {
            Log.d(TAG, "Purchase canceled by user.");
        } else {
            Log.e(TAG, "Purchase failed with response code: " + billingResult.getResponseCode());
        }
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_vip_plan);
        getWindow().setStatusBarColor(Color.parseColor("#360D46"));
        paymentSheet = new PaymentSheet(this, this::onPaymentSheetResult);

        initViews();
        setupBillingClient();
    }

    private void initViews() {
        DotAdapter dotAdapter = new DotAdapter(vipImagesAdapter.getItemCount(), R.color.tintColor);
        binding.rvDots.setAdapter(dotAdapter);
        binding.rvBanner.setAdapter(vipImagesAdapter);
        binding.rvBanner.setOnScrollListener(new RecyclerView.OnScrollListener() {
            @Override
            public void onScrollStateChanged(@NonNull RecyclerView recyclerView, int newState) {
                super.onScrollStateChanged(recyclerView, newState);
                LinearLayoutManager myLayoutManager = (LinearLayoutManager) binding.rvBanner.getLayoutManager();
                int scrollPosition = myLayoutManager.findFirstVisibleItemPosition();
                dotAdapter.changeDot(scrollPosition);
            }
        });
        new PagerSnapHelper().attachToRecyclerView(binding.rvBanner);
        setupAutoSlider();
        setupUser();

        if (isRTL(this)) {
            binding.ivBack.setScaleX(-1);
        }

        binding.ivBack.setOnClickListener(view -> finish());

        setting = sessionManager.getSetting();
        if (setting.isGooglePlaySwitch()) paymentGateways.add(getString(R.string.google_pay));
        if (setting.isStripeSwitch()) paymentGateways.add(getString(R.string.stripe));

        vipPlanAdapter.setOnPlanClickListener(plan -> selectedPlan = plan);
        binding.btnPurchase.setOnClickListener(view -> {
            if (selectedPlan == null) {
                Toast.makeText(this, R.string.first_select_the_plan, Toast.LENGTH_SHORT).show();
            } else {
                openBottomSheet(selectedPlan);
            }
        });

        binding.rvPlan.setAdapter(vipPlanAdapter);
        initData();
    }

    private void setupUser() {
        binding.tvName.setText(sessionManager.getUser().getName());
        // Use standard frame padding for consistency across all pages
        binding.ivUser.setUserImage(sessionManager.getUser().getImage(), sessionManager.getUser().getAvatarFrameImage());
        PaymentConfiguration.init(this, sessionManager.getSetting().getStripePublishableKey());
        country = sessionManager.getSetting().getCurrency().getCountryCode();
        currency = sessionManager.getSetting().getCurrency().getCurrencyCode();
    }

    private void setupAutoSlider() {
        final Handler handler = new Handler();
        final Runnable runnable = new Runnable() {
            int pos = 0;
            boolean forward = true;

            @Override
            public void run() {
                int count = vipImagesAdapter.getItemCount();
                if (count > 0) {
                    if (pos == count - 1) forward = false;
                    else if (pos == 0) forward = true;
                    pos = forward ? pos + 1 : pos - 1;
                    binding.rvBanner.smoothScrollToPosition(pos);
                    handler.postDelayed(this, 2500);
                }
            }
        };
        handler.postDelayed(runnable, 2500);
    }

    private void setupBillingClient() {
        billingClient = BillingClient.newBuilder(this)
                .setListener(purchasesUpdatedListener)
                .enablePendingPurchases()
                .build();

        billingClient.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult billingResult) {
                if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    Log.d(TAG, "Billing Client ready");
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
                Log.d(TAG, "Billing Client disconnected");
            }
        });
    }

    private void initData() {
        List<VipPlanRoot.VipPlanItem> plans = sessionManager.getVipPlan();
        if (plans != null && !plans.isEmpty()) {
            selectedPlan = plans.get(0);
            vipPlanAdapter.submitList(plans);
        }
    }

    private void handlePurchase(Purchase purchase) {
        if (!apiCalled) {
            apiCalled = true;
            callPurchaseApiGooglePay(purchase);
        }
        billingClient.consumeAsync(
                ConsumeParams.newBuilder().setPurchaseToken(purchase.getPurchaseToken()).build(),
                (billingResult, purchaseToken) -> Log.d(TAG, "Purchase consumed")
        );
    }

    private void callPurchaseApiGooglePay(Purchase purchase) {
        customDialogClass.show();

        JsonObject json = new JsonObject();
        json.addProperty("userId", sessionManager.getUser().getId());
        json.addProperty("planId", selectedPlan.getId());
        json.addProperty("productId", selectedPlan.getProductKey());
        json.addProperty("packageName", getPackageName());
        json.addProperty("token", purchase.getPurchaseToken());

        RetrofitBuilder.create().callPurchaseApiGooglePayVip(json).enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<UserRoot> call, Response<UserRoot> response) {
                apiCalled = false;
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    sessionManager.saveUser(response.body().getUser());
                    customDialogClass.dismiss();
                    showSuccessPopup();
                } else {
                    customDialogClass.dismiss();
                    Toast.makeText(getApplicationContext(), getString(R.string.purchase_failed_please_try_again), Toast.LENGTH_SHORT).show();
                    Log.w(TAG, "Purchase failed. Response code: " + response.code() + " Message: " + response.message());
                }
            }

            @Override
            public void onFailure(Call<UserRoot> call, Throwable t) {
                apiCalled = false;
                customDialogClass.dismiss();
                Log.e(TAG, "Error during purchase API call: ", t);
            }
        });
    }

    private void openBottomSheet(VipPlanRoot.VipPlanItem planItem) {
        bottomSheetDialog = new BottomSheetDialog(this, R.style.CustomBottomSheetDialogTheme);
        BottomSheetPaymentBinding sheetBinding = DataBindingUtil.inflate(LayoutInflater.from(this), R.layout.bottom_sheet_payment, null, false);
        bottomSheetDialog.setContentView(sheetBinding.getRoot());
        bottomSheetDialog.show();

        sheetBinding.btnClose.setOnClickListener(v -> bottomSheetDialog.dismiss());

        // Show/hide payment options
        sheetBinding.lytgooglepay.setVisibility(paymentGateways.contains(STR_GP) ? View.VISIBLE : View.GONE);
        sheetBinding.lytStripe.setVisibility(paymentGateways.contains(STR_STRIPE) ? View.VISIBLE : View.GONE);

        final String[] selectedGateway = {null};

        sheetBinding.btnPayNow.setBackgroundResource(R.drawable.tab_bg);
        sheetBinding.btnPayNow.setTextColor(getColor(R.color.white_50));

        View.OnClickListener paymentOptionClickListener = view -> {
            if (view == sheetBinding.lytgooglepay) {
                selectedGateway[0] = STR_GP;
                sheetBinding.lytgooglepay.setBackgroundResource(R.drawable.payment_option_selected_bg);
                sheetBinding.lytStripe.setBackgroundResource(R.drawable.payment_option_bg);
            } else if (view == sheetBinding.lytStripe) {
                selectedGateway[0] = STR_STRIPE;
                sheetBinding.lytStripe.setBackgroundResource(R.drawable.payment_option_selected_bg);
                sheetBinding.lytgooglepay.setBackgroundResource(R.drawable.payment_option_bg);
            }

            sheetBinding.btnPayNow.setBackgroundResource(R.drawable.btn_bg);
            sheetBinding.btnPayNow.setTextColor(getColor(R.color.white));
        };

        sheetBinding.lytgooglepay.setOnClickListener(paymentOptionClickListener);
        sheetBinding.lytStripe.setOnClickListener(paymentOptionClickListener);


        sheetBinding.btnPayNow.setOnClickListener(v -> {
            if (selectedGateway[0] == null) {
                Toast.makeText(VipPlanActivity.this, getString(R.string.please_select_a_payment_option), Toast.LENGTH_SHORT).show();
                return;
            }

            bottomSheetDialog.dismiss();

            paymentGateway = selectedGateway[0];

            if (STR_GP.equals(paymentGateway)) {
                if ("android.test.purchased".equalsIgnoreCase(planItem.getProductKey())) {
                    new PopupBuilder(this).showSimplePopup(getString(R.string.this_is_a_demo_version), getString(R.string.ok), () -> {
                    });
                } else {
                    makeGooglePurchase(planItem.getProductKey());
                }
            } else if (STR_STRIPE.equals(paymentGateway)) {
                initiateStripePurchase(planItem);
            }

        });
    }


    private void makeGooglePurchase(String productId) {
        List<String> skuList = new ArrayList<>();
        skuList.add(productId);
        SkuDetailsParams params = SkuDetailsParams.newBuilder().setSkusList(skuList).setType(BillingClient.SkuType.INAPP).build();
        billingClient.querySkuDetailsAsync(params, (billingResult, skuDetailsList) -> {
            if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK && skuDetailsList != null && !skuDetailsList.isEmpty()) {
                SkuDetails skuDetails = skuDetailsList.get(0);
                BillingFlowParams billingFlowParams = BillingFlowParams.newBuilder().setSkuDetails(skuDetails).build();
                billingClient.launchBillingFlow(this, billingFlowParams);
            }
        });
    }

    private void initiateStripePurchase(VipPlanRoot.VipPlanItem dataItem) {
        Log.d(TAG, "initiateStripePurchase: ");
        planId = dataItem.getId();
        setSelectedPlanId(dataItem.getId(), true);
        if (paymentGateway.equals(STR_GP)) {

            planId = dataItem.getId();
            productId = dataItem.getProductKey();
            planId = dataItem.getId();
            setSelectedPlanId(planId, true);
            makeGooglePurchase(productId);

        } else if (paymentGateway.equals(STR_STRIPE)) {
            customDialogClass.show();

            JsonObject jsonObject = new JsonObject();
            jsonObject.addProperty("userId", sessionManager.getUser().getId());
            jsonObject.addProperty("planId", planId);
            jsonObject.addProperty("currency", currency);
            jsonObject.addProperty("isVip", true);

            Call<CreateUserStripe> call = RetrofitBuilder.create().getStripeCustomer(jsonObject);
            call.enqueue(new Callback<>() {
                @Override
                public void onResponse(@NonNull Call<CreateUserStripe> call, @NonNull Response<CreateUserStripe> response) {
                    customerConfig = new PaymentSheet.CustomerConfiguration(response.body().getCustomer(), response.body().getEphemeralKey());
                    paymentClientSecret = response.body().getClientSecret();
                    paymentIntent = response.body().getPaymentIntent();
                    PaymentConfiguration.init(VipPlanActivity.this, response.body().getPublishableKey());

                    PaymentSheet.Address address = new PaymentSheet.Address.Builder()
                            .country("IN")
                            .build();
                    PaymentSheet.BillingDetails billingDetails = new PaymentSheet.BillingDetails.Builder()
                            .address(address)
                            .build();

                    PaymentSheet.BillingDetailsCollectionConfiguration billingDetailsCollectionConfiguration = new PaymentSheet.BillingDetailsCollectionConfiguration(
                            PaymentSheet.BillingDetailsCollectionConfiguration.CollectionMode.Always,
                            PaymentSheet.BillingDetailsCollectionConfiguration.CollectionMode.Never,
                            PaymentSheet.BillingDetailsCollectionConfiguration.CollectionMode.Never,
                            PaymentSheet.BillingDetailsCollectionConfiguration.AddressCollectionMode.Full,
                            true
                    );

                    final PaymentSheet.Configuration configuration = new PaymentSheet.Configuration.Builder(getString(R.string.app_name))
                            .customer(customerConfig)
                            .billingDetailsCollectionConfiguration(billingDetailsCollectionConfiguration)
                            .defaultBillingDetails(billingDetails)
                            .allowsPaymentMethodsRequiringShippingAddress(true)
                            .allowsDelayedPaymentMethods(true)
                            .build();

                    paymentSheet.presentWithPaymentIntent(
                            paymentClientSecret,
                            configuration
                    );

                    customDialogClass.dismiss();

                }

                @Override
                public void onFailure(@NonNull Call<CreateUserStripe> call, @NonNull Throwable t) {
                    t.printStackTrace();
                }
            });

        }
    }

    public void setSelectedPlanId(String selectedPlanId, boolean isVip) {
        this.selectedPlanId = selectedPlanId;
        this.isVip = isVip;
    }

    private void showSuccessPopup() {
        new PopupBuilder(this).showPopUpWithVector(R.drawable.vector_success, getString(R.string.you_are_vip_now), getString(R.string.restart_app), getString(R.string.continue_text), () -> {
            startActivity(new Intent(this, SplashActivity.class).addFlags(Intent.FLAG_ACTIVITY_NO_ANIMATION));
            finishAffinity();
        });
    }

    private void onPaymentSheetResult(final PaymentSheetResult result) {
        if (result instanceof PaymentSheetResult.Completed) {
            Log.d("TAG", "Completed");
            callPurchaseDoneApi(planId, "Stripe");
            Toast.makeText(this, R.string.payment_done, Toast.LENGTH_SHORT).show();
        } else if (result instanceof PaymentSheetResult.Failed) {
            Toast.makeText(this, ((PaymentSheetResult.Failed) result).getError().getLocalizedMessage(), Toast.LENGTH_LONG).show();
        } else {
            Log.d(TAG, "Payment cancelled.");
        }
    }

    @Override
    protected void onDestroy() {
        if (billingClient != null && billingClient.isReady()) billingClient.endConnection();
        super.onDestroy();
    }

    public void callPurchaseDoneApi(String planId, String paymentGateway) {
        customDialogClass.show();
        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("userId", sessionManager.getUser().getId());
        jsonObject.addProperty("planId", planId);
        jsonObject.addProperty("paymentGateway", paymentGateway);
        jsonObject.addProperty("payment_intent_id", paymentIntent);
        jsonObject.addProperty("currency", currency);

        Call<UserRoot> call = RetrofitBuilder.create().purchasePlanStripeVip(jsonObject);
        call.enqueue(new Callback<
                >() {
            @Override
            public void onResponse(Call<UserRoot> call, Response<UserRoot> response) {
                if (response.code() == 200) {
                    if (response.body().getUser() != null && response.body().isStatus() && response.body().isStatus()) {
                        Toast.makeText(VipPlanActivity.this, R.string.purchased, Toast.LENGTH_SHORT).show();
                        sessionManager.saveUser(response.body().getUser());
                        customDialogClass.dismiss();
                        showSuccessPopup();
                    } else {
                        Log.d(TAG, "onResponse: 285");
                    }
                }
            }

            @Override
            public void onFailure(Call<UserRoot> call, Throwable t) {
                Log.d(TAG, "onResponse: 293");
            }
        });
    }
}