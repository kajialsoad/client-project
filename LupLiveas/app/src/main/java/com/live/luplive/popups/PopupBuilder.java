package com.live.luplive.popups;

import static android.content.Context.LAYOUT_INFLATER_SERVICE;

import android.app.Dialog;
import android.content.Context;
import android.content.res.Resources;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.os.Handler;
import android.os.Looper;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.widget.RelativeLayout;
import android.widget.Toast;

import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.ItemExitLiveBinding;
import com.live.luplive.databinding.PopupDeleteBinding;
import com.live.luplive.databinding.PopupDialogBinding;
import com.live.luplive.databinding.PopupDiscardBinding;
import com.live.luplive.databinding.PopupExitAppBinding;
import com.live.luplive.databinding.PopupPkRequestBinding;
import com.live.luplive.databinding.PopupPrivacyBinding;
import com.live.luplive.databinding.PopupRcoinConvertBinding;
import com.live.luplive.databinding.PopupRemoveBinding;
import com.live.luplive.databinding.PopupWithVectorBinding;
import com.live.luplive.retrofit.Const;

import java.util.Locale;

public class PopupBuilder {
    SessionManager sessionManager;
    private final Context mContext;
    Dialog mBuilder;

    public PopupBuilder(Context context) {
        this.mContext = context;
        if (mContext != null) {
            sessionManager = new SessionManager(context);
            mBuilder = new Dialog(mContext);

            mBuilder.requestWindowFeature(Window.FEATURE_NO_TITLE);
            mBuilder.setCancelable(false);
            mBuilder.setCanceledOnTouchOutside(false);
            if (mBuilder != null && mBuilder.getWindow() != null) {
                mBuilder.getWindow().setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
            }
        }
    }

    public void showSimplePopup(String Text, String btnContinue, OnPopupClickListener onPopupClickListener) {
        if (mContext == null)
            return;
        mBuilder.setCancelable(true);
        mBuilder.setCanceledOnTouchOutside(true);
        PopupDialogBinding binding = DataBindingUtil.inflate(LayoutInflater.from(mContext), R.layout.popup_dialog, null, false);
        mBuilder.setContentView(binding.getRoot());
        binding.tvText.setText(Text);
        binding.btnContinue.setText(btnContinue);
        binding.btnContinue.setOnClickListener(v -> {
            mBuilder.dismiss();
            if (onPopupClickListener != null) {
                onPopupClickListener.onClickContinue();
            }
        });
        mBuilder.show();

    }

    public void showPopUpWithVector(int imageView, String Title, String Text, String btnContinue, OnPopupClickListener onPopupClickListener) {
        if (mContext == null)
            return;
        mBuilder.setCancelable(true);
        mBuilder.setCanceledOnTouchOutside(true);
        PopupWithVectorBinding binding = DataBindingUtil.inflate(LayoutInflater.from(mContext), R.layout.popup_with_vector, null, false);
        mBuilder.setContentView(binding.getRoot());
        binding.ivVector.setImageResource(imageView);
        binding.tvTitle.setText(Title);
        binding.tvText.setText(Text);
        binding.btnContinue.setText(btnContinue);
        binding.btnContinue.setOnClickListener(v -> {
            mBuilder.dismiss();
            if (onPopupClickListener != null) {
                onPopupClickListener.onClickContinue();
            }

        });
        mBuilder.show();

    }

    public void PrivacyPopup(OnSubmitClickListener onSubmitClickListener) {
        sessionManager = new SessionManager(mContext);
        mBuilder = new Dialog(mContext, R.style.customStyle);
        LayoutInflater inflater = (LayoutInflater) mContext.getSystemService(LAYOUT_INFLATER_SERVICE);
        PopupPrivacyBinding popupPrivacyBinding = DataBindingUtil.inflate(inflater, R.layout.popup_privacy, null, false);
        mBuilder.setCancelable(false);
        mBuilder.setContentView(popupPrivacyBinding.getRoot());
        popupPrivacyBinding.textview.setText(sessionManager.getSetting().getPrivacyPolicyText());

        popupPrivacyBinding.tvContinue.setOnClickListener(v -> {
            if (popupPrivacyBinding.checkbox.isChecked()) {
                mBuilder.dismiss();
                onSubmitClickListener.onAccept();
            } else {
                Toast.makeText(mContext, R.string.please_accept_privacy_policy, Toast.LENGTH_SHORT).show();
            }


        });
        popupPrivacyBinding.tvCancel.setOnClickListener(v -> {
            mBuilder.dismiss();
            onSubmitClickListener.onDeny();

        });

        mBuilder.show();

    }

    public void showExitPopup(OnRemovePopupClickListener listener) {
        if (mContext == null) return;

        mBuilder.setCancelable(true);
        mBuilder.setCanceledOnTouchOutside(true);
        PopupExitAppBinding popupExitAppBinding = DataBindingUtil.inflate(LayoutInflater.from(mContext), R.layout.popup_exit_app, null, false);
        mBuilder.setContentView(popupExitAppBinding.getRoot());

        Window window = mBuilder.getWindow();
        if (window != null) {
            int screenWidth = Resources.getSystem().getDisplayMetrics().widthPixels;
            int horizontalMargin = (int) TypedValue.applyDimension(
                    TypedValue.COMPLEX_UNIT_DIP, 24, mContext.getResources().getDisplayMetrics());

            window.setLayout(screenWidth - (horizontalMargin * 2), ViewGroup.LayoutParams.WRAP_CONTENT);
            window.setGravity(Gravity.CENTER);
            window.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        }


        popupExitAppBinding.btnContinue.setOnClickListener(view -> {
            mBuilder.dismiss();
            listener.onClickSure();
        });
        popupExitAppBinding.btnCancel.setOnClickListener(view -> {
            mBuilder.dismiss();
        });
        mBuilder.show();

    }

    public void deletePopup(String text, OnMultiButtonPopupLister onPopupClickListener) {
        deletePopup(mContext.getString(R.string.confirm_deletion), text,
                mContext.getString(R.string.delete), mContext.getString(R.string.cancel),
                onPopupClickListener);
    }

    public void deletePopup(String title, String text, String positiveText, String negativeText,
                            OnMultiButtonPopupLister onPopupClickListener) {
        if (mContext == null) return;

        mBuilder.setCancelable(false);
        PopupDeleteBinding popupDeletePostBinding = DataBindingUtil.inflate(LayoutInflater.from(mContext), R.layout.popup_delete, null, false);
        mBuilder.setContentView(popupDeletePostBinding.getRoot());

        popupDeletePostBinding.tvTitle.setText(title);
        popupDeletePostBinding.tvText.setText(text);
        popupDeletePostBinding.yes.setText(positiveText);
        popupDeletePostBinding.no.setText(negativeText);

        popupDeletePostBinding.yes.setOnClickListener(v -> {
            mBuilder.dismiss();
            onPopupClickListener.onClickContinue();
        });
        popupDeletePostBinding.no.setOnClickListener(view -> {
            mBuilder.dismiss();
            onPopupClickListener.onClickCancel();
        });
        mBuilder.show();
    }

    public void showReliteDiscardPopup(int imageView, String s1, String s2, String btn1, String btn2, OnPopupClickListener onPopupClickListener) {
        if (mContext == null)
            return;

        mBuilder.setCancelable(true);
        mBuilder.setCanceledOnTouchOutside(true);
        PopupDiscardBinding binding = DataBindingUtil.inflate(LayoutInflater.from(mContext), R.layout.popup_discard, null, false);
        mBuilder.setContentView(binding.getRoot());
        binding.tvText.setText(s1);
        binding.tvText2.setText(s2);
        binding.ivVector.setImageResource(imageView);
        binding.btnContinue.setText(btn1);
        binding.btnCancel.setText(btn2);
        binding.btnCancel.setOnClickListener(v -> mBuilder.dismiss());
        binding.btnContinue.setOnClickListener(v -> {
            mBuilder.dismiss();
            onPopupClickListener.onClickContinue();
        });
        if (s1.isEmpty()) {
            binding.tvText.setVisibility(View.GONE);
        }
        if (s2.isEmpty()) {
            binding.tvText2.setVisibility(View.GONE);
        }
        if (btn1.isEmpty()) {
            binding.btnContinue.setVisibility(View.GONE);
        }
        if (btn2.isEmpty()) {
            binding.btnCancel.setVisibility(View.GONE);
        }
        mBuilder.show();

    }

    public void showRemovePopup(OnRemovePopupClickListener onRemovePopupClickListener) {
        showRemovePopup(onRemovePopupClickListener, null);
    }

    public void showRemovePopup(OnRemovePopupClickListener onRemovePopupClickListener, android.view.View.OnClickListener onViewProfileClickListener) {
        if (mContext == null)
            return;

        mBuilder.setCancelable(true);
        mBuilder.setCanceledOnTouchOutside(true);
        PopupRemoveBinding binding = DataBindingUtil.inflate(LayoutInflater.from(mContext), R.layout.popup_remove, null, false);
        mBuilder.setContentView(binding.getRoot());

        if (onViewProfileClickListener != null) {
            binding.btnViewProfile.setVisibility(android.view.View.VISIBLE);
            binding.lineViewProfile.getRoot().setVisibility(android.view.View.VISIBLE);
            binding.btnViewProfile.setOnClickListener(v -> {
                mBuilder.dismiss();
                onViewProfileClickListener.onClick(v);
            });
        } else {
            binding.btnViewProfile.setVisibility(android.view.View.GONE);
            binding.lineViewProfile.getRoot().setVisibility(android.view.View.GONE);
        }

        binding.btnSure.setOnClickListener(v -> {
            mBuilder.dismiss();
            onRemovePopupClickListener.onClickSure();
        });

        binding.btnCancel.setOnClickListener(v -> mBuilder.dismiss());

        mBuilder.show();

    }

    public void showPkRequestPopup(String title, String userImage, String avatarFrame, String btnPositive, String btnNegative, OnMultiButtonPopupLister onPopupClickListener) {
        if (mContext == null)
            return;

        mBuilder.setCancelable(true);
        mBuilder.setCanceledOnTouchOutside(true);
        PopupPkRequestBinding binding = DataBindingUtil.inflate(LayoutInflater.from(mContext), R.layout.popup_pk_request, null, false);
        mBuilder.setContentView(binding.getRoot());

        // Use standard frame padding for consistency across all pages
        binding.imgUser.setUserImage(userImage, avatarFrame);

        binding.tvText.setText(title);
        binding.btnContinue.setText(btnPositive);
        binding.btnContinue.setOnClickListener(v -> {
            mBuilder.dismiss();
            onPopupClickListener.onClickContinue();
        });

        binding.btnCancel.setText(btnNegative);
        binding.btnCancel.setOnClickListener(v -> {
            mBuilder.dismiss();

            onPopupClickListener.onClickCancel();
        });
        mBuilder.show();

    }

    public void showLiveEndPopup(OnMultiButtonPopupLister listener) {
        if (mContext == null) return;

        mBuilder.setCancelable(true);
        mBuilder.setCanceledOnTouchOutside(true);
        ItemExitLiveBinding binding = DataBindingUtil.inflate(LayoutInflater.from(mContext), R.layout.item_exit_live, null, false);
        mBuilder.setContentView(binding.getRoot());
        mBuilder.getWindow().setLayout(RelativeLayout.LayoutParams.MATCH_PARENT, RelativeLayout.LayoutParams.MATCH_PARENT);
        binding.ivKeep.setOnClickListener(v -> {
            mBuilder.dismiss();
            listener.onClickCancel();
        });
        binding.ivExit.setOnClickListener(v -> {
            mBuilder.dismiss();
            listener.onClickContinue();
        });
        mBuilder.show();
    }

    public void showLiveEndPopup(String s, String btnText, OnPopupClickListener onPopupClickListener) {
        if (mContext == null)
            return;

        mBuilder.setCancelable(false);
        mBuilder.setCanceledOnTouchOutside(false);
        PopupDialogBinding binding = DataBindingUtil.inflate(LayoutInflater.from(mContext), R.layout.popup_dialog, null, false);
        mBuilder.setContentView(binding.getRoot());
        binding.tvText.setText(s);
        binding.btnContinue.setText(btnText);
        binding.btnContinue.setOnClickListener(v -> {
            mBuilder.dismiss();
            onPopupClickListener.onClickContinue();
        });
        mBuilder.show();

    }

    public interface OnPopupClickListener {
        void onClickContinue();

    }

    public interface OnSubmitClickListener {
        void onAccept();

        void onDeny();

    }

    public interface OnRemovePopupClickListener {
        void onClickSure();

    }

    public interface OnMultiButtonPopupLister {
        void onClickContinue();

        void onClickCancel();
    }

    public void showRcoinConvertPopup(boolean isCashOut, double maxCoin, OnRcoinConvertPopupClickListener onRcoinConvertPopupClickListener) {
        if (mContext == null)
            return;

        mBuilder.setCancelable(true);
        mBuilder.setCanceledOnTouchOutside(true);
        PopupRcoinConvertBinding binding = DataBindingUtil.inflate(LayoutInflater.from(mContext), R.layout.popup_rcoin_convert, null, false);
        mBuilder.setContentView(binding.getRoot());
        final int[] coin = new int[1];


        if (isCashOut) {
            binding.tvText.setText(R.string.how_much_rcoins_convert_cash);
            binding.btnContinue.setText(R.string.cash_out);

        } else {
            binding.tvText.setText(R.string.how_much_rcoins_convert_into_diamonds);
            binding.btnContinue.setText(R.string.convert_to_diamond);
        }


        binding.etRcoin.addTextChangedListener(new TextWatcher() {


            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {

            }

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                if (sessionManager.getSetting().getRCoinForDiamond() == 0) {
                    Toast.makeText(mContext, R.string.setting_error, Toast.LENGTH_SHORT).show();
                    return;
                }
                double rCoinForDiamond = sessionManager.getSetting().getRCoinForDiamond();
                if (!s.toString().isEmpty()) {
                    try {
                        coin[0] = Integer.parseInt(s.toString());
                    } catch (NumberFormatException ex) { // handle your exception
                    }
                    if (coin[0] < rCoinForDiamond) {
                        binding.tvDiamondsValue.setText(mContext.getString(R.string.minimum_amount_is) + RayziUtils.formatCoin(rCoinForDiamond) + Const.CoinName);
                        binding.tvDiamondsValue.setTextColor(ContextCompat.getColor(mContext, R.color.red));
                        new Handler(Looper.getMainLooper()).postDelayed(() -> binding.tvDiamondsValue.setTextColor(ContextCompat.getColor(mContext, R.color.yellow)), 1000);

                    } else if (coin[0] > maxCoin) {
                        binding.tvDiamondsValue.setText(mContext.getString(R.string.you_not_have_enough) + Const.CoinName);
                        binding.tvDiamondsValue.setTextColor(ContextCompat.getColor(mContext, R.color.red));
                        new Handler(Looper.getMainLooper()).postDelayed(() -> binding.tvDiamondsValue.setTextColor(ContextCompat.getColor(mContext, R.color.yellow)), 1000);
                    } else {
                        double diamond = coin[0] / rCoinForDiamond;
                        String formatted = String.format(Locale.US, "%,.2f", diamond);

                        String resultText = isCashOut
                                ? "You will receive " + formatted + " " + Const.getCurrency()
                                : "You will receive " + formatted + " Diamonds";

                        binding.tvDiamondsValue.setText(resultText);

                    }
                }
            }

            @Override
            public void afterTextChanged(Editable s) {

            }
        });

        binding.btnContinue.setOnClickListener(v -> {
            mBuilder.dismiss();
            onRcoinConvertPopupClickListener.onClickConvert(coin[0]);
        });
        binding.btnCancel.setOnClickListener(v -> mBuilder.dismiss());
        mBuilder.show();


    }

    public interface OnRcoinConvertPopupClickListener {
        void onClickConvert(int rCoin);
    }

}
