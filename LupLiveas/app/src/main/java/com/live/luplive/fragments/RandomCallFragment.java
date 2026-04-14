package com.live.luplive.fragments;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.camera.core.CameraInfoUnavailableException;
import androidx.camera.core.CameraSelector;
import androidx.camera.core.Preview;
import androidx.camera.lifecycle.ProcessCameraProvider;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.activity.MainActivity;
import com.live.luplive.chat.activity.RandomMatchActivity;
import com.live.luplive.databinding.FragmentRandomCallBinding;
import com.live.luplive.profile.activity.VipPlanActivity;
import com.live.luplive.profile.fragment.MyWalletActivity;
import com.google.common.util.concurrent.ListenableFuture;

import java.util.concurrent.ExecutionException;

public class RandomCallFragment extends BaseFragment {

    private FragmentRandomCallBinding binding;
    private ProcessCameraProvider cameraProvider;
    private CameraSelector cameraSelector;
    private Preview preview;
    private String type = "Female";

    public RandomCallFragment() {
    }

    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, ViewGroup container, Bundle savedInstanceState) {
        if (getActivity() != null) {
            Window window = getActivity().getWindow();
            if (window != null) {
                window.addFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);
            }
        }

        binding = DataBindingUtil.inflate(inflater, R.layout.fragment_random_call, container, false);
        initView();
        initListeners();
        return binding.getRoot();
    }

    private void initView() {
        try {
            if (sessionManager != null && sessionManager.getSetting() != null) {
                binding.malePrice.setText(RayziUtils.formatCoin(sessionManager.getSetting().getMaleRandomCallRate()));
                binding.femalePrice.setText(RayziUtils.formatCoin(sessionManager.getSetting().getFemaleRandomCallRate()));
                binding.bothCharge.setText(RayziUtils.formatCoin(sessionManager.getSetting().getBothRandomCallRate()));
            }
        } catch (Exception e) {
            e.printStackTrace();
        }

        binding.tvDone.setOnClickListener(v -> {
            binding.laySelectGender.setVisibility(View.GONE);
            binding.tvGender.setText(type);
        });
    }

    private void initListeners() {
        binding.layMale.setOnClickListener(v -> selectGender("Male"));
        binding.layFemale.setOnClickListener(v -> selectGender("Female"));
        binding.layRandom.setOnClickListener(v -> selectGender("Both"));

        binding.rbMale.setOnCheckedChangeListener((buttonView, isChecked) -> {
            if (isChecked) selectGender("Male");
        });

        binding.rbFemale.setOnCheckedChangeListener((buttonView, isChecked) -> {
            if (isChecked) selectGender("Female");
        });

        binding.rbRandom.setOnCheckedChangeListener((buttonView, isChecked) -> {
            if (isChecked) selectGender("Both");
        });

        binding.layStore.setOnClickListener(v -> startActivitySafe(MyWalletActivity.class));
        binding.ivVip.setOnClickListener(v -> startActivitySafe(VipPlanActivity.class));
        binding.layFeed.setOnClickListener(v -> {
            if (getActivity() instanceof MainActivity) {
                ((MainActivity) getActivity()).changeFragment(2, R.id.miFeed);
            }
        });

        binding.layGender.setOnClickListener(v -> {
            int visibility = binding.laySelectGender.getVisibility();
            binding.laySelectGender.setVisibility(visibility == View.VISIBLE ? View.GONE : View.VISIBLE);
        });

        binding.previewView.setOnClickListener(v -> {
            Intent intent = new Intent(getActivity(), RandomMatchActivity.class);
            intent.putExtra("type", type);
            startActivity(intent);
        });

        binding.ivFlip.setOnClickListener(v -> flipCamera());
    }

    private void selectGender(@NonNull String genderType) {
        this.type = genderType;
        binding.rbMale.setChecked("Male".equals(genderType));
        binding.rbFemale.setChecked("Female".equals(genderType));
        binding.rbRandom.setChecked("Both".equals(genderType));
    }

    private void startActivitySafe(@NonNull Class<?> targetActivity) {
        if (getActivity() != null) {
            Intent intent = new Intent(getActivity(), targetActivity);
            startActivity(intent);
        }
    }

    private void flipCamera() {
        if (cameraProvider == null || preview == null) return;

        cameraSelector = (cameraSelector == CameraSelector.DEFAULT_BACK_CAMERA)
                ? CameraSelector.DEFAULT_FRONT_CAMERA
                : CameraSelector.DEFAULT_BACK_CAMERA;

        try {
            cameraProvider.unbindAll();
            cameraProvider.bindToLifecycle(this, cameraSelector, preview);
        } catch (Exception e) {
            e.printStackTrace();
            Toast.makeText(getContext(), "Failed to flip camera", Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        new Handler(Looper.getMainLooper()).postDelayed(this::initCamera, 1000);
    }

    @Override
    public void onPause() {
        super.onPause();
        binding.laySelectGender.setVisibility(View.GONE);
    }

    @SuppressWarnings("MissingPermission")
    private void initCamera() {
        if (getActivity() == null || getContext() == null) return;

        if (ContextCompat.checkSelfPermission(getContext(), Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            ActivityCompat.requestPermissions(requireActivity(), new String[]{Manifest.permission.CAMERA}, 1);
            return;
        }

        ListenableFuture<ProcessCameraProvider> cameraProviderFuture = ProcessCameraProvider.getInstance(getContext());

        cameraProviderFuture.addListener(() -> {
            try {
                cameraProvider = cameraProviderFuture.get();
                cameraSelector = CameraSelector.DEFAULT_FRONT_CAMERA;

                if (!cameraProvider.hasCamera(cameraSelector)) {
                    Toast.makeText(getContext(), "Camera not available", Toast.LENGTH_SHORT).show();
                    return;
                }

                preview = new Preview.Builder().build();
                if (binding.previewView != null) {
                    preview.setSurfaceProvider(binding.previewView.getSurfaceProvider());
                }

                cameraProvider.unbindAll();
                cameraProvider.bindToLifecycle(this, cameraSelector, preview);

            } catch (ExecutionException | InterruptedException | CameraInfoUnavailableException e) {
                e.printStackTrace();
                Toast.makeText(getContext(), "Camera initialization failed", Toast.LENGTH_SHORT).show();
            }
        }, ContextCompat.getMainExecutor(getContext()));
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == 1 && grantResults.length > 0 &&
                grantResults[0] == PackageManager.PERMISSION_GRANTED) {
            initCamera();
        } else {
            Toast.makeText(getContext(), "Camera permission denied", Toast.LENGTH_SHORT).show();
        }
    }
}
