package com.live.luplive.fragments;

import android.graphics.LinearGradient;
import android.graphics.Paint;
import android.graphics.Shader;
import android.os.Bundle;
import android.widget.TextView;

import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.fragment.app.Fragment;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.dialog.CustomDialogClass;
import com.live.luplive.retrofit.Const;

public abstract class BaseFragment extends Fragment {

    public SessionManager sessionManager;
    public CustomDialogClass customDialogClass;

    @Override
    public void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        sessionManager = new SessionManager(requireActivity());
        customDialogClass = new CustomDialogClass(requireContext(), R.style.customStyle);
        customDialogClass.setCancelable(false);
        customDialogClass.setCanceledOnTouchOutside(false);
    }

    public void applyGradientToTextView(TextView textView) {
        Paint paint = textView.getPaint();
        float width = paint.measureText(textView.getText().toString());

        Shader textShader = new LinearGradient(
                0f, 0f, width, textView.getTextSize(),
                new int[]{
                        ContextCompat.getColor(requireActivity(), R.color.party_gradient_1),
                        ContextCompat.getColor(requireActivity(), R.color.party_gradient_2)
                },
                null,
                Shader.TileMode.CLAMP
        );
        textView.getPaint().setShader(textShader);
    }

    public void doTransition(int type) {

        if (getActivity() != null) {
            if (type == Const.BOTTOM_TO_UP) {

                getActivity().overridePendingTransition(R.anim.enter_from_bottom, R.anim.exit_none);
            } else if (type == Const.UP_TO_BOTTOM) {
                getActivity().overridePendingTransition(R.anim.exit_none, R.anim.enter_from_up);

            }

        }
    }
}
