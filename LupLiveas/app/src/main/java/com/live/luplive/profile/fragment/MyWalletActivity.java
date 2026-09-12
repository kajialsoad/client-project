package com.live.luplive.profile.fragment;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.SessionManager;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityMyWalletBinding;
import com.live.luplive.databinding.BottomSheetPaymentBinding;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.profile.activity.CoinSellerListActivity;
import com.live.luplive.profile.activity.RecordActivity;
import com.live.luplive.retrofit.UserApiCall;
import com.live.luplive.profile.adapter.CoinPurchaseAdapter;
import com.live.luplive.profile.modelclass.CreateUserStripe;
import com.live.luplive.profile.modelclass.DiamondPlanRoot;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.gson.JsonObject;
import com.stripe.android.PaymentConfiguration;
import com.stripe.android.paymentsheet.PaymentSheet;
import com.stripe.android.paymentsheet.PaymentSheetResult;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicBoolean;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

/**
 * Fragment to handle in-app purchases via Google Play Billing and Stripe.
 */
public class MyWalletActivity extends BaseActivity implements PurchasesUpdatedListener {

    private static final String TAG = "RechargeFragment";

    private ActivityMyWalletBinding binding;
    private SessionManager sessionManager;
    private BillingClient billingClient;
    private AtomicBoolean isPurchaseInProgress = new AtomicBoolean(false);
    private PaymentSheet paymentSheet;
    private String paymentClientSecret;
    private String currentPlanId;
    private DiamondPlanRoot.DiamondPlanItem selectedPlan;
    private final List<String> paymentGateways = new ArrayList<>();
    private UserApiCall userApiCall;

    private final ActivityResultLauncher<Intent> stripeLauncher =
            registerForActivityResult(
                    new ActivityResultContracts.StartActivityForResult(),
                    result -> {
                        // No extra handling needed here for Stripe
                    }
            );

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_my_wallet);
        getWindow().setStatusBarColor(Color.parseColor("#360D46"));
        sessionManager = new SessionManager(MyWalletActivity.this);
        userApiCall = new UserApiCall(this);
        initStripe();
        setupBillingClient();
        initUi();
        fetchDiamondPlans();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (binding != null && sessionManager != null && sessionManager.getUser() != null) {
            binding.tvMyCoins.setText(RayziUtils.formatCoin(sessionManager.getUser().getDiamond()));
        }
    }

    /** Initialize Stripe PaymentSheet **/
    private void initStripe() {
        String stripeKey = sessionManager.getSetting().getStripePublishableKey();
        if (stripeKey != null && !stripeKey.isEmpty()) {
            if (sessionManager.getSetting().getStripePublishableKey() != null
                    && !sessionManager.getSetting().getStripePublishableKey().isEmpty()) {
                PaymentConfiguration.init(MyWalletActivity.this, sessionManager.getSetting().getStripePublishableKey());
            }

        }
        paymentSheet = new PaymentSheet(this, this::onPaymentSheetResult);
    }

    /** Populate UI elements and available gateways **/
    private void initUi() {
        binding.tvMyCoins.setText(RayziUtils.formatCoin(sessionManager.getUser().getDiamond()));
        if (sessionManager.getSetting().isGooglePlaySwitch()) {
            paymentGateways.add("google_pay");
        }
        if (sessionManager.getSetting().isStripeSwitch()) {
            paymentGateways.add("stripe");
        }

        binding.lytCoinSeller.setOnClickListener(v -> startActivity(new Intent(MyWalletActivity.this, CoinSellerListActivity.class)));

        binding.layoutMyIncome.setOnClickListener(v -> startActivity(new Intent(MyWalletActivity.this, MyIncomeActivity.class)));

        binding.lytConvertRcoin.setOnClickListener(v -> showConvertPopup());

        binding.tvHistory.setOnClickListener(v -> startActivity(new Intent(MyWalletActivity.this, RecordActivity.class)));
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
        new PopupBuilder(this).showRcoinConvertPopup(false, maxCoin, rCoin -> {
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
                    binding.tvMyCoins.setText(RayziUtils.formatCoin(user.getDiamond()));
                    Toast.makeText(MyWalletActivity.this, R.string.convert_success, Toast.LENGTH_SHORT).show();
                }

                @Override
                public void onUserStatusFailed(String message) {
                    customDialogClass.dismiss();
                    Toast.makeText(
                            MyWalletActivity.this,
                            message != null && !message.isEmpty() ? message : getString(R.string.enter_valid_rcoin),
                            Toast.LENGTH_SHORT
                    ).show();
                }
            });
        });
    }

    /** Build and connect BillingClient **/
    private void setupBillingClient() {
        billingClient = BillingClient.newBuilder(MyWalletActivity.this)
                .enablePendingPurchases()
                .setListener(this)
                .build();

        billingClient.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult billingResult) {
                if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    Log.d(TAG, "BillingClient setup finished");
                } else {
                    Log.e(TAG, "Billing setup failed: " + billingResult.getDebugMessage());
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
                Log.w(TAG, "Service disconnected, retrying…");
                billingClient.startConnection(this);
            }
        });
    }

    /** Load available diamond plans from server **/
    private void fetchDiamondPlans() {
        binding.shimmer.setVisibility(View.VISIBLE);
        binding.layoutMain.setVisibility(View.GONE);

        RetrofitBuilder.create()
                .getDiamondsPlan()
                .enqueue(new Callback<DiamondPlanRoot>() {
                    @Override
                    public void onResponse(
                            @NonNull Call<DiamondPlanRoot> call,
                            @NonNull Response<DiamondPlanRoot> response
                    ) {
                        binding.shimmer.setVisibility(View.GONE);
                        binding.layoutMain.setVisibility(View.VISIBLE);
                        if (response.isSuccessful()
                                && response.body() != null
                                && response.body().isStatus()
                        ) {
                            populatePlans(response.body().getCoinPlan());
                        } else {
                            Log.e(TAG, "Failed to load plans: " + response.message());
                        }
                    }

                    @Override
                    public void onFailure(
                            @NonNull Call<DiamondPlanRoot> call,
                            @NonNull Throwable t
                    ) {
                        binding.shimmer.setVisibility(View.GONE);
                        binding.layoutMain.setVisibility(View.VISIBLE);
                        Log.e(TAG, "Plan fetch error", t);
                        Toast.makeText(
                                MyWalletActivity.this,
                                getString(R.string.error_loading_plans),
                                Toast.LENGTH_SHORT
                        ).show();
                    }
                });
    }

    /** Display plans in UI **/
    private void populatePlans(List<DiamondPlanRoot.DiamondPlanItem> plans) {
        List<DiamondPlanRoot.DiamondPlanItem> normalPlans = new ArrayList<>();
        DiamondPlanRoot.DiamondPlanItem popularPlan = null;

        for (DiamondPlanRoot.DiamondPlanItem plan : plans) {
            if (plan.isTop()) {
                popularPlan = plan;
            } else {
                normalPlans.add(plan);
            }
        }

        if (popularPlan != null) {
            binding.layPopularPurchase.setVisibility(View.VISIBLE);
            binding.tvPopulatPlanCoin.setText("X " + popularPlan.getDiamonds());
            binding.tvPopularPlanAmount.setText(
                    (sessionManager.getSetting().getCurrency().getSymbol()) + " "
                            + (popularPlan.getDollar())
            );
            DiamondPlanRoot.DiamondPlanItem finalPopularPlan = popularPlan;
            binding.layPopularPurchase.setOnClickListener(v ->
                    showPaymentOptions(finalPopularPlan)
            );
        }

        CoinPurchaseAdapter adapter = new CoinPurchaseAdapter(this::showPaymentOptions);
        adapter.submitList(normalPlans);
        binding.rvRecharge.setAdapter(adapter);

    }

    /** Show bottom sheet with Google-Pay / Stripe choices **/
    private void showPaymentOptions(DiamondPlanRoot.DiamondPlanItem plan) {
        selectedPlan = plan;
        BottomSheetDialog sheet = new BottomSheetDialog(MyWalletActivity.this, R.style.CustomBottomSheetDialogTheme);
        BottomSheetPaymentBinding sheetBinding = DataBindingUtil.inflate(
                LayoutInflater.from(MyWalletActivity.this),
                R.layout.bottom_sheet_payment,
                null,
                false
        );
        sheet.setContentView(sheetBinding.getRoot());
        BottomSheetBehavior.from(
                        sheet.findViewById(com.google.android.material.R.id.design_bottom_sheet))
                .setState(BottomSheetBehavior.STATE_EXPANDED);

        sheetBinding.btnClose.setOnClickListener(v -> sheet.dismiss());
        sheetBinding.lytgooglepay.setVisibility(
                paymentGateways.contains("google_pay") ? View.VISIBLE : View.GONE
        );
        sheetBinding.lytStripe.setVisibility(
                paymentGateways.contains("stripe") ? View.VISIBLE : View.GONE
        );

        final String[] selectedGateway = {null}; // tracking selection

        sheetBinding.btnPayNow.setBackgroundResource(R.drawable.tab_bg);
        sheetBinding.btnPayNow.setTextColor(getColor(R.color.white_50));

        View.OnClickListener selectionListener = v -> {
            // Reset all to default background
            sheetBinding.lytStripe.setBackgroundResource(R.drawable.payment_option_bg);
            sheetBinding.lytgooglepay.setBackgroundResource(R.drawable.payment_option_bg);

            // Highlight selected
            v.setBackgroundResource(R.drawable.payment_option_selected_bg);

            // Track selection
            if (v.getId() == R.id.lytgooglepay) {
                selectedGateway[0] = "google_pay";
            } else if (v.getId() == R.id.lytStripe) {
                selectedGateway[0] = "stripe";
            }

            sheetBinding.btnPayNow.setBackgroundResource(R.drawable.btn_bg);
            sheetBinding.btnPayNow.setTextColor(getColor(R.color.white));
        };

        // Set selection handlers
        sheetBinding.lytStripe.setOnClickListener(selectionListener);
        sheetBinding.lytgooglepay.setOnClickListener(selectionListener);


        // Handle Pay Now
        sheetBinding.btnPayNow.setOnClickListener(v -> {
            if (selectedGateway[0] == null) {
                Toast.makeText(MyWalletActivity.this, getString(R.string.please_select_a_payment_option), Toast.LENGTH_SHORT).show();
                return;
            }

            sheet.dismiss();

            switch (selectedGateway[0]) {
                case "google_pay":
                    if (plan.getProductKey().equalsIgnoreCase("android.test.purchased")) {
                        new PopupBuilder(MyWalletActivity.this).showSimplePopup(
                                getString(R.string.this_is_a_demo_version),
                                getString(R.string.ok),
                                () -> {
                                }
                        );
                    } else {
                        launchGooglePurchase(plan);
                    }
                    break;

                case "stripe":
                    launchStripePurchase(plan);
                    break;

            }
        });


     /*   sheetBinding.lytgooglepay.setOnClickListener(v -> {
            sheet.dismiss();
            if (plan.getProductKey().equalsIgnoreCase("android.test.purchased")) {
                new PopupBuilder(RechargeFragment.this).showSimplePopup(getString(R.string.this_is_a_demo_version), getString(R.string.ok), new PopupBuilder.OnPopupClickListener() {
                    @Override
                    public void onClickContinue() {

                    }
                });

            } else {
                launchGooglePurchase(plan);
            }
        });
        sheetBinding.lytStripe.setOnClickListener(v -> {
            sheet.dismiss();
            launchStripePurchase(plan);
        });*/

        sheet.show();
    }

    /** Start a Google-Play purchase flow **/
    private void launchGooglePurchase(DiamondPlanRoot.DiamondPlanItem plan) {
        if (!billingClient.isReady()) {
            Toast.makeText(MyWalletActivity.this, getString(R.string.billing_not_ready), Toast.LENGTH_SHORT).show();
            setupBillingClient();
            return;
        }
        currentPlanId = plan.getId();
        QueryProductDetailsParams.Product product =
                QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(plan.getProductKey())
                        .setProductType(BillingClient.ProductType.INAPP)
                        .build();

        QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
                .setProductList(List.of(product))
                .build();

        billingClient.queryProductDetailsAsync(
                params,
                (billingResult, productDetailsList) -> {
                    if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK
                            && productDetailsList != null
                            && !productDetailsList.isEmpty()
                    ) {
                        ProductDetails details = productDetailsList.get(0);
                        BillingFlowParams flowParams = BillingFlowParams.newBuilder()
                                .setProductDetailsParamsList(
                                        List.of(BillingFlowParams.ProductDetailsParams.newBuilder()
                                                .setProductDetails(details)
                                                .build()
                                        )
                                )
                                .build();
                        billingClient.launchBillingFlow(MyWalletActivity.this, flowParams);
                    } else {
                        Log.e(TAG, "Error querying product details: " + billingResult.getDebugMessage());
                        Toast.makeText(MyWalletActivity.this, getString(R.string.purchase_error), Toast.LENGTH_SHORT).show();
                    }
                }
        ); //
    }

    /** Start a Stripe-based purchase flow **/
    private void launchStripePurchase(DiamondPlanRoot.DiamondPlanItem plan) {
        customDialogClass.show();
        currentPlanId = plan.getId();
        JsonObject payload = new JsonObject();
        payload.addProperty("userId", sessionManager.getUser().getId());
        payload.addProperty("planId", plan.getId());
        payload.addProperty("currency", sessionManager.getSetting().getCurrency().getCurrencyCode());
        payload.addProperty("isVip", false);

        RetrofitBuilder.create()
                .getStripeCustomer(payload)
                .enqueue(new Callback<CreateUserStripe>() {
                    @Override
                    public void onResponse(
                            @NonNull Call<CreateUserStripe> call,
                            @NonNull Response<CreateUserStripe> response
                    ) {
                        customDialogClass.dismiss();

                        if (response.isSuccessful()
                                && response.body() != null
                                && response.body().isStatus()
                        ) {
                            CreateUserStripe data = response.body();
                            paymentClientSecret = data.getClientSecret();
                            PaymentConfiguration.init(MyWalletActivity.this, data.getPublishableKey());
                            PaymentSheet.CustomerConfiguration customerConfig = new PaymentSheet.CustomerConfiguration(data.getCustomer(), data.getEphemeralKey());
                            paymentClientSecret = data.getClientSecret();

                            PaymentSheet.Address address = new PaymentSheet.Address.Builder()
                                    .country("IN")
                                    .build();

                            PaymentSheet.BillingDetails billingDetails = new PaymentSheet.BillingDetails.Builder()
                                    .address(address)
                                    .build();

                            PaymentSheet.BillingDetailsCollectionConfiguration billingDetailsCollectionConfiguration =
                                    new PaymentSheet.BillingDetailsCollectionConfiguration(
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

                            paymentSheet.presentWithPaymentIntent(paymentClientSecret, configuration);

                        } else {
                            Toast.makeText(MyWalletActivity.this, getString(R.string.payment_init_failed), Toast.LENGTH_SHORT).show();
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<CreateUserStripe> call, @NonNull Throwable t) {
                        Log.e(TAG, "Stripe init error", t);
                        customDialogClass.dismiss();
                        Toast.makeText(MyWalletActivity.this, getString(R.string.payment_init_failed), Toast.LENGTH_SHORT).show();
                    }
                });
    }

    /** Handle the result of Google-Play purchases **/
    @Override
    public void onPurchasesUpdated(
            @NonNull BillingResult billingResult,
            @Nullable List<Purchase> purchases
    ) {
        switch (billingResult.getResponseCode()) {
            case BillingClient.BillingResponseCode.OK:
                if (purchases != null && !purchases.isEmpty()
                        && isPurchaseInProgress.compareAndSet(false, true)
                ) {
                    handleGooglePurchase(purchases.get(0));
                }
                break;
            case BillingClient.BillingResponseCode.USER_CANCELED:
                Toast.makeText(MyWalletActivity.this, getString(R.string.purchase_canceled), Toast.LENGTH_SHORT).show();
                break;
            default:
                Log.e(TAG, "Purchase failed: " + billingResult.getDebugMessage());
                Toast.makeText(MyWalletActivity.this, getString(R.string.purchase_error), Toast.LENGTH_SHORT).show();
                break;
        }
    }

    /** Consume and acknowledge Google-Play purchase **/
    private void handleGooglePurchase(Purchase purchase) {
        ConsumeParams consumeParams = ConsumeParams.newBuilder()
                .setPurchaseToken(purchase.getPurchaseToken())
                .build();

        billingClient.consumeAsync(
                consumeParams,
                (billingResult, purchaseToken) -> {
                    if (billingResult.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                        callGooglePurchaseApi(purchaseToken);
                    } else {
                        Log.e(TAG, "Consume failed: " + billingResult.getDebugMessage());
                        isPurchaseInProgress.set(false);
                    }
                }
        );
    }

    /** Notify backend of a successful Google-Play purchase **/
    private void callGooglePurchaseApi(String token) {
        customDialogClass.show();
        JsonObject payload = new JsonObject();
        payload.addProperty("userId", sessionManager.getUser().getId());
        payload.addProperty("planId", currentPlanId);
        payload.addProperty("token", token);

        RetrofitBuilder.create()
                .callPurchaseApiGooglePayDiamond(payload)
                .enqueue(new Callback<UserRoot>() {
                    @Override
                    public void onResponse(
                            @NonNull Call<UserRoot> call,
                            @NonNull Response<UserRoot> response
                    ) {
                        customDialogClass.dismiss();
                        isPurchaseInProgress.set(false);
                        if (response.isSuccessful()
                                && response.body() != null
                                && response.body().isStatus()
                        ) {
                            sessionManager.saveUser(response.body().getUser());
                            binding.tvMyCoins.setText(
                                    String.valueOf(response.body().getUser().getDiamond())
                            );
                            Toast.makeText(MyWalletActivity.this, getString(R.string.purchase_success), Toast.LENGTH_SHORT).show();
                        } else {
                            Toast.makeText(MyWalletActivity.this, getString(R.string.purchase_failed), Toast.LENGTH_SHORT).show();
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<UserRoot> call, @NonNull Throwable t) {
                        isPurchaseInProgress.set(false);
                        customDialogClass.dismiss();
                        Log.e(TAG, "Purchase API error", t);
                        Toast.makeText(MyWalletActivity.this, getString(R.string.purchase_failed), Toast.LENGTH_SHORT).show();
                    }
                });
    }

    /** Handle the result of Stripe PaymentSheet **/
    private void onPaymentSheetResult(@NonNull PaymentSheetResult result) {
        if (result instanceof PaymentSheetResult.Completed) {
            callStripePurchaseApi(); // or callPurchaseDoneApi(...)
            Toast.makeText(MyWalletActivity.this, getString(R.string.payment_done), Toast.LENGTH_SHORT).show();
        } else if (result instanceof PaymentSheetResult.Canceled) {
            Log.d("TAG", "Payment canceled");
        } else if (result instanceof PaymentSheetResult.Failed) {
            Log.e("TAG", "Payment failed: ", ((PaymentSheetResult.Failed) result).getError());
            Toast.makeText(MyWalletActivity.this, ((PaymentSheetResult.Failed) result).getError().toString(), Toast.LENGTH_SHORT).show();
        }
    }


    /** Notify backend of a successful Stripe payment **/
    private void callStripePurchaseApi() {
        String paymentGateway = "Stripe";
        customDialogClass.show();
        JsonObject payload = new JsonObject();
        payload.addProperty("userId", sessionManager.getUser().getId());
        payload.addProperty("planId", currentPlanId);
        payload.addProperty("currency", paymentGateway);
        payload.addProperty("payment_intent_id", paymentClientSecret);

        RetrofitBuilder.create()
                .purchasePlanStripeDiamonds(payload)
                .enqueue(new Callback<UserRoot>() {
                    @Override
                    public void onResponse(
                            @NonNull Call<UserRoot> call,
                            @NonNull Response<UserRoot> response
                    ) {
                        customDialogClass.dismiss();
                        if (response.isSuccessful()
                                && response.body() != null
                                && response.body().isStatus()
                        ) {
                            sessionManager.saveUser(response.body().getUser());
                            binding.tvMyCoins.setText(
                                    RayziUtils.formatCoin(response.body().getUser().getDiamond())
                            );
                            Toast.makeText(MyWalletActivity.this, getString(R.string.purchase_success), Toast.LENGTH_SHORT).show();
                        }
                    }

                    @Override
                    public void onFailure(@NonNull Call<UserRoot> call, @NonNull Throwable t) {
                        Log.e(TAG, "Stripe API error", t);
                        customDialogClass.dismiss();
                        Toast.makeText(MyWalletActivity.this, getString(R.string.purchase_failed), Toast.LENGTH_SHORT).show();
                    }
                });
    }

    /** Disconnect BillingClient and clean up binding **/
    @Override
    public void onDestroy() {
        super.onDestroy();
        if (billingClient != null) {
            billingClient.endConnection(); //
        }
        binding = null;
    }
}
