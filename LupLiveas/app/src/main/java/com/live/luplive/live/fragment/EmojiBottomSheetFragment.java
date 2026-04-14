package com.live.luplive.live.fragment;

import android.app.Dialog;
import android.content.Intent;
import android.graphics.Typeface;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.coordinatorlayout.widget.CoordinatorLayout;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModelProvider;

import com.live.luplive.R;
import com.live.luplive.RayziUtils;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.FragmentEmojiBottomsheetBinding;
import com.live.luplive.databinding.ItemEmojiGridBinding;
import com.live.luplive.live.adapter.EmojiViewPagerAdapter;
import com.live.luplive.live.adapter.UserListAdapter;
import com.live.luplive.live.model.GiftCategoryRoot;
import com.live.luplive.live.utils.UserSelectableClass;
import com.live.luplive.live.viewModel.EmojiSheetViewModel;
import com.live.luplive.profile.fragment.MyWalletActivity;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialogFragment;
import com.google.android.material.tabs.TabLayout;

import java.util.Collections;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

public class EmojiBottomSheetFragment extends BottomSheetDialogFragment {

    private static final String TAG = "EmojiBottomSheetFragment";
    private FragmentEmojiBottomsheetBinding binding;
    private final String[] country = {" 1 ", " 2 ", " 3 ", " 4 ", " 5 ", " 6 ", " 7 ", " 8 ", " 9 ", " 10"};
    private boolean isMultiUserSelectable = false;
    private EmojiViewPagerAdapter emojiViewPagerAdapter;
    private ItemEmojiGridBinding lastBinding = null;
    private EmojiSheetViewModel parentViewModel;
    private SessionManager sessionManager;

    public EmojiBottomSheetFragment() {
    }

    public EmojiBottomSheetFragment(boolean isMultiUserSelectable) {
        this.isMultiUserSelectable = isMultiUserSelectable;
    }

    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        binding = DataBindingUtil.inflate(inflater, R.layout.fragment_emoji_bottomsheet, container, false);
        if (getActivity() == null) return binding.getRoot();

        parentViewModel = new ViewModelProvider(requireActivity()).get(EmojiSheetViewModel.class);
        sessionManager = new SessionManager(requireActivity());

       /* double diamond = 0;
        if (sessionManager.getUser() != null) {
            diamond = sessionManager.getUser().getDiamond();
        }
        String balanceStr = String.format(Locale.US, "%.2f", diamond);
        Log.d(TAG, "onCreateView: ===> " + balanceStr);*/

//        parentViewModel.localUserCoin.setValue(diamond);
        binding.setViewmodel(parentViewModel);

        initMain();

        if (isMultiUserSelectable) {
            UserListAdapter userListAdapter = new UserListAdapter(requireContext(), userSelectableClass -> {
                updateAllButtonState();
                updateSendButtonState();
            });
            parentViewModel.userListAdapter = userListAdapter;
            binding.rvUsers.setAdapter(userListAdapter);

            if (parentViewModel.users != null) {
                List<UserSelectableClass> filteredUsers = parentViewModel.userListAdapter.filterOutSessionUser(parentViewModel.users);
                parentViewModel.userListAdapter.addData(filteredUsers);
            }
        } else {
            binding.userSelectionLayout.setVisibility(View.GONE);
        }

        setupListeners();

        return binding.getRoot();
    }


    @Override
    public void onStart() {
        super.onStart();
        Dialog dialog = getDialog();
        if (dialog != null) {
            View bottomSheet = dialog.findViewById(com.google.android.material.R.id.design_bottom_sheet);
            if (bottomSheet != null) {
                bottomSheet.getLayoutParams().height = ViewGroup.LayoutParams.WRAP_CONTENT;
            }
        }
        View view = getView();
        if (view != null && view.getParent() instanceof View) {
            view.post(() -> {
                View parent = (View) view.getParent();
                if (parent.getLayoutParams() instanceof CoordinatorLayout.LayoutParams) {
                    CoordinatorLayout.LayoutParams params = (CoordinatorLayout.LayoutParams) parent.getLayoutParams();
                    CoordinatorLayout.Behavior behavior = params.getBehavior();
                    if (behavior instanceof BottomSheetBehavior) {
                        BottomSheetBehavior<?> bottomSheetBehavior = (BottomSheetBehavior<?>) behavior;
                        bottomSheetBehavior.setPeekHeight(view.getMeasuredHeight());
                    }
                }
            });
        }
    }

    private void setupListeners() {
        // Recharge click
        binding.tvRecharge.setOnClickListener(v -> {
            if (getActivity() != null) {
                startActivity(new Intent(getActivity(), MyWalletActivity.class));
            }
        });

        // LiveData observer for coins
        parentViewModel.localUserCoin.observe(getViewLifecycleOwner(), value -> {
            if (binding != null) {
                double v = value != null ? value : 0d;
                binding.tvCoin.setText(RayziUtils.formatCoin(v)); // format only for UI
            }
        });

        // Emoji selection
        emojiViewPagerAdapter.setOnEmojiSelectLister((binding1, giftRoot) -> {
            if (lastBinding != null && lastBinding.itemEmoji != null) {
                lastBinding.itemEmoji.setBackground(null);
            }
            if (binding1 != null && binding1.itemEmoji != null && getActivity() != null) {
                binding1.itemEmoji.setBackground(ContextCompat.getDrawable(getActivity(), R.drawable.bg_selected_5dp));
            }
            lastBinding = binding1;
            parentViewModel.selectedGift.setValue(giftRoot);
        });

        // Selected gift observer
        parentViewModel.selectedGift.observe(getViewLifecycleOwner(), giftItem -> {
            updateSendButtonState();
        });


        binding.btnAll.setOnClickListener(view -> {
            parentViewModel.userListAdapter.getCurrentList().forEach(user -> {
                Log.d(TAG, "User ID: " + user.getSeatItem().getUserId() + " Selected: " + user.isSelected());
            });


            parentViewModel.userListAdapter.selectAll();
            updateAllButtonState();

            List<UserSelectableClass> selectedUsers = parentViewModel.userListAdapter.getCurrentList().stream()
                    .filter(UserSelectableClass::isSelected) // Get the selected users
                    .collect(Collectors.toList());

            boolean hasSelectedUsers = !selectedUsers.isEmpty();

            if (parentViewModel.userListAdapter.getVisibleItems() != null &&
                    !parentViewModel.userListAdapter.getVisibleItems().isEmpty()) {
                if (hasSelectedUsers) {
                    binding.btnAll.setBackgroundTintList(ContextCompat.getColorStateList(getContext(), R.color.pink));
                } else {
                    binding.btnAll.setBackgroundTintList(ContextCompat.getColorStateList(getContext(), R.color.lightGray1));
                }
            } else {
                Toast.makeText(getContext(), R.string.no_user_found, Toast.LENGTH_SHORT).show();
                binding.btnAll.setBackgroundTintList(ContextCompat.getColorStateList(getContext(), R.color.lightGray1));
            }
            updateSendButtonState();
        });

        binding.btnSend.setOnClickListener(v -> {
            boolean isGiftSelected = parentViewModel.selectedGift.getValue() != null;
            boolean hasSelectedUsers = true;

            if (isMultiUserSelectable) {
                List<String> selectedUsers = safeSelectedUserIds();
                hasSelectedUsers = !selectedUsers.isEmpty();
            }

            if (isGiftSelected && hasSelectedUsers) {
                parentViewModel.selectedGift.getValue().setCount(Integer.parseInt(binding.tvGiftCount.getText().toString().trim()));
                parentViewModel.finalGift.setValue(parentViewModel.selectedGift.getValue());
                dismiss();
            } else {
                String message = !isGiftSelected
                        ? getString(R.string.please_select_a_gift)
                        : getString(R.string.please_select_at_least_one_user);
                RayziUtils.showToast(getActivity(), message);
            }
        });

        // Spinner for gift count
        ArrayAdapter<String> aa = new ArrayAdapter<>(requireActivity(), R.layout.spinner_item, country);
        binding.spinner.setAdapter(aa);
        binding.spinner.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            @Override
            public void onItemSelected(AdapterView<?> parent, View view, int position, long id) {
                binding.tvGiftCount.setText(String.valueOf(country[position]));
            }

            @Override
            public void onNothingSelected(AdapterView<?> parent) {
                binding.tvGiftCount.setText(String.valueOf(1));
            }
        });
        binding.lytGiftCount.setOnClickListener(v -> binding.spinner.performClick());
    }

    private void updateSendButtonState() {
        if (binding == null || parentViewModel == null || getActivity() == null) return;

        boolean isGiftSelected = parentViewModel.selectedGift.getValue() != null;
        boolean hasSelectedUsers = true;

        if (isMultiUserSelectable) {
            List<String> selectedUsers = safeSelectedUserIds();
            hasSelectedUsers = !selectedUsers.isEmpty();
        }

        Log.d(TAG, "isGiftSelected: " + isGiftSelected);
        Log.d(TAG, "hasSelectedUsers: " + hasSelectedUsers);

        int sendBtnColor = (isGiftSelected && hasSelectedUsers) ? R.color.pink : R.color.light_gray_color;
        binding.btnSend.setBackgroundTintList(ContextCompat.getColorStateList(getActivity(), sendBtnColor));
    }

    private void updateAllButtonState() {
        if (binding == null || parentViewModel == null || getContext() == null) return;

        List<UserSelectableClass> visibleUsers = parentViewModel.userListAdapter.getVisibleItems();

        if (visibleUsers == null || visibleUsers.isEmpty()) {
            binding.btnAll.setBackgroundTintList(ContextCompat.getColorStateList(getContext(), R.color.lightGray1));
            return;
        }

        boolean allSelected = true;
        for (UserSelectableClass user : visibleUsers) {
            if (!user.isSelected()) {
                allSelected = false;
                break;
            }
        }

        int btnAllColor = allSelected ? R.color.purple : R.color.lightGray1;
        binding.btnAll.setBackgroundTintList(ContextCompat.getColorStateList(getContext(), btnAllColor));
    }


    private List<String> safeSelectedUserIds() {
        if (parentViewModel == null || parentViewModel.userListAdapter == null)
            return Collections.emptyList();
        try {
            return parentViewModel.userListAdapter.getCurrentList().stream()
                    .filter(UserSelectableClass::isSelected)
                    .map(user -> {
                        if (user != null && user.getSeatItem() != null)
                            return user.getSeatItem().getUserId();
                        else
                            return null;
                    })
                    .filter(Objects::nonNull)
                    .collect(Collectors.toList());
        } catch (Exception e) {
            Log.e(TAG, "Error in safeSelectedUserIds", e);
            return Collections.emptyList();
        }
    }

    private int safeUserListSize() {
        if (parentViewModel != null && parentViewModel.users != null)
            return parentViewModel.users.size();
        return 0;
    }

    @Override
    public int getTheme() {
        return R.style.CustomBottomSheetDialogTheme;
    }

    private void initMain() {
        parentViewModel.selectedGift.setValue(null);
        parentViewModel.finalGift.setValue(null);

        double diamond = (sessionManager.getUser() != null) ? sessionManager.getUser().getDiamond() : 0;
        binding.tvCoin.setText(RayziUtils.formatCoin(diamond));
        emojiViewPagerAdapter = new EmojiViewPagerAdapter(getChildFragmentManager());
        if (parentViewModel.categoryItemMutableLiveData.getValue() != null)
            emojiViewPagerAdapter.addData(parentViewModel.categoryItemMutableLiveData.getValue());
        binding.viewPager.setAdapter(emojiViewPagerAdapter);
        binding.tabLayout.setupWithViewPager(binding.viewPager);

        TabLayout.Tab first = binding.tabLayout.getTabAt(0);
        if (first != null) first.select();

        setTab(parentViewModel.categoryItemMutableLiveData.getValue());
        binding.tabLayout.addOnTabSelectedListener(new TabLayout.OnTabSelectedListener() {
            @Override
            public void onTabSelected(TabLayout.Tab tab) {
                View v = tab.getCustomView();
                if (v != null && getActivity() != null) {
                    TextView tv = v.findViewById(R.id.tvTab);
                    tv.setTextColor(ContextCompat.getColor(getActivity(), R.color.pink));
                    if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
                        Typeface typeface = getResources().getFont(R.font.airbnb_cereal_bold);
                        tv.setTypeface(typeface);
                    }
                }
            }

            @Override
            public void onTabUnselected(TabLayout.Tab tab) {
                View v = tab.getCustomView();
                if (v != null && getActivity() != null) {
                    TextView tv = v.findViewById(R.id.tvTab);
                    tv.setTextColor(ContextCompat.getColor(getActivity(), R.color.tabInactiveText));
                }
            }

            @Override
            public void onTabReselected(TabLayout.Tab tab) {
            }
        });
    }

    private void setTab(List<GiftCategoryRoot.CategoryItem> country) {
        binding.tabLayout.setTabGravity(TabLayout.GRAVITY_FILL);
        binding.tabLayout.removeAllTabs();
        if (getActivity() == null || country == null) return;
        for (int i = 0; i < country.size(); i++) {
            binding.tabLayout.addTab(binding.tabLayout.newTab()
                    .setCustomView(createCustomView(i, country.get(i).getName())));
        }
    }

    private View createCustomView(int i, String s) {
        if (getActivity() == null) return null;
        View v = LayoutInflater.from(getActivity()).inflate(R.layout.custom_gift_tab, null);
        TextView tv = v.findViewById(R.id.tvTab);
        tv.setText(s);
        tv.setTextColor(ContextCompat.getColor(getActivity(), R.color.lightGray1));
        return v;
    }

    public void setCoin(int coin) {
        if (binding != null) {
            binding.tvCoin.setText(RayziUtils.formatCoin(coin));
        }
    }
}