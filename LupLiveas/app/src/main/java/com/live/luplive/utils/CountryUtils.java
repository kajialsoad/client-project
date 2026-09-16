package com.live.luplive.utils;

import android.content.Context;
import android.text.TextUtils;

import com.hbb20.CCPCountry;
import com.live.luplive.live.model.CountryItem;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

public class CountryUtils {

    /**
     * Converts a 2-letter ISO country code (e.g. "BD", "US") to Unicode Flag Emoji (e.g. 🇧🇩, 🇺🇸).
     */
    public static String getFlagEmoji(String countryCode) {
        if (TextUtils.isEmpty(countryCode) || countryCode.length() != 2) {
            return "";
        }
        countryCode = countryCode.toUpperCase();
        int firstLetter = Character.codePointAt(countryCode, 0) - 0x41 + 0x1F1E6;
        int secondLetter = Character.codePointAt(countryCode, 1) - 0x41 + 0x1F1E6;
        return new String(Character.toChars(firstLetter)) + new String(Character.toChars(secondLetter));
    }

    /**
     * Loads all master countries from CCP library with flag graphics and details.
     * Places Bangladesh (BD) at top of the list for quick access.
     */
    public static List<CountryItem> getAllCountries(Context context) {
        List<CCPCountry> ccpCountries = CCPCountry.getLibraryMasterCountriesEnglish();
        List<CountryItem> countryItems = new ArrayList<>();
        CountryItem bangladeshItem = null;

        for (CCPCountry ccp : ccpCountries) {
            String name = ccp.getName();
            String code = ccp.getNameCode();
            String phoneCode = "+" + ccp.getPhoneCode();
            int flagResId = ccp.getFlagID();
            String flagEmoji = getFlagEmoji(code);

            CountryItem item = new CountryItem(name, code, phoneCode, flagResId, flagEmoji);
            if ("BD".equalsIgnoreCase(code) || "Bangladesh".equalsIgnoreCase(name)) {
                bangladeshItem = item;
            } else {
                countryItems.add(item);
            }
        }

        Collections.sort(countryItems, Comparator.comparing(CountryItem::getName));

        if (bangladeshItem != null) {
            countryItems.add(0, bangladeshItem);
        }

        return countryItems;
    }

    /**
     * Formats a country string with flag emoji if available (e.g., "Bangladesh 🇧🇩").
     */
    public static String formatCountryWithFlag(String countryName) {
        if (TextUtils.isEmpty(countryName)) {
            return "";
        }
        // If already contains emoji or formatted, return as is
        if (countryName.contains("🇧🇩") || countryName.matches(".*[\\uD83C\\uDDE6-\\uD83C\\uDDFF]{2}.*")) {
            return countryName;
        }

        String emoji = "";
        if (countryName.equalsIgnoreCase("Bangladesh") || countryName.equalsIgnoreCase("BD")) {
            emoji = "🇧🇩";
            countryName = "Bangladesh";
        }
        
        if (!emoji.isEmpty()) {
            return countryName + " " + emoji;
        }
        return countryName;
    }
}
