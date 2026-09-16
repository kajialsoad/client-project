package com.live.luplive.utils;

import android.content.Context;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.EditText;

import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.live.luplive.R;
import com.live.luplive.live.adapter.LocationAdapter;
import com.live.luplive.live.model.CountryItem;
import com.live.luplive.live.model.SearchLocationRoot;

import java.util.ArrayList;
import java.util.List;

public class CountryBottomSheetDialog {

    public interface OnCountrySelectedListener {
        void onCountrySelected(CountryItem countryItem);
    }

    public static void show(Context context, OnCountrySelectedListener listener) {
        BottomSheetDialog bottomSheetDialog = new BottomSheetDialog(context, R.style.customStyle);
        View dialogView = LayoutInflater.from(context).inflate(R.layout.bottom_sheet_country_picker, null);
        bottomSheetDialog.setContentView(dialogView);

        EditText etSearch = dialogView.findViewById(R.id.etSearchCountry);
        RecyclerView rvCountries = dialogView.findViewById(R.id.rvCountries);
        View btnClose = dialogView.findViewById(R.id.btnClose);

        List<CountryItem> allCountries = CountryUtils.getAllCountries(context);
        LocationAdapter locationAdapter = new LocationAdapter();

        rvCountries.setLayoutManager(new LinearLayoutManager(context));
        rvCountries.setAdapter(locationAdapter);
        locationAdapter.submitList(toDataItems(allCountries));

        locationAdapter.setOnLocationClickListener(dataItem -> {
            CountryItem selected = matchCountry(allCountries, dataItem);
            if (listener != null && selected != null) {
                listener.onCountrySelected(selected);
            }
            bottomSheetDialog.dismiss();
        });

        if (btnClose != null) {
            btnClose.setOnClickListener(v -> bottomSheetDialog.dismiss());
        }

        if (etSearch != null) {
            etSearch.addTextChangedListener(new TextWatcher() {
                @Override
                public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

                @Override
                public void onTextChanged(CharSequence s, int start, int before, int count) {
                    String query = s.toString().trim().toLowerCase();
                    if (query.isEmpty()) {
                        locationAdapter.submitList(toDataItems(allCountries));
                    } else {
                        List<CountryItem> filteredList = new ArrayList<>();
                        for (CountryItem item : allCountries) {
                            if (item.getName().toLowerCase().contains(query) ||
                                    item.getCode().toLowerCase().contains(query) ||
                                    item.getPhoneCode().contains(query)) {
                                filteredList.add(item);
                            } else if (query.contains("bang") || query.contains("dhaka")) {
                                if (item.getCode().equalsIgnoreCase("BD")) {
                                    filteredList.add(item);
                                }
                            }
                        }
                        locationAdapter.submitList(toDataItems(filteredList));
                    }
                }

                @Override
                public void afterTextChanged(Editable s) {}
            });
        }

        bottomSheetDialog.show();
    }

    private static List<SearchLocationRoot.DataItem> toDataItems(List<CountryItem> countries) {
        List<SearchLocationRoot.DataItem> items = new ArrayList<>();
        if (countries == null) {
            return items;
        }
        for (CountryItem country : countries) {
            SearchLocationRoot.DataItem dataItem = new SearchLocationRoot.DataItem();
            dataItem.setName(country.getName());
            dataItem.setCountry(country.getName());
            dataItem.setCountryCode(country.getCode());
            String phone = country.getPhoneCode() != null ? country.getPhoneCode() : "";
            dataItem.setLabel(country.getName() + (phone.isEmpty() ? "" : " (" + phone + ")"));
            items.add(dataItem);
        }
        return items;
    }

    private static CountryItem matchCountry(List<CountryItem> countries, SearchLocationRoot.DataItem dataItem) {
        if (countries == null || dataItem == null) {
            return null;
        }
        for (CountryItem country : countries) {
            if (country.getCode() != null && country.getCode().equalsIgnoreCase(dataItem.getCountryCode())) {
                return country;
            }
            if (country.getName() != null && country.getName().equalsIgnoreCase(dataItem.getName())) {
                return country;
            }
        }
        return null;
    }
}
