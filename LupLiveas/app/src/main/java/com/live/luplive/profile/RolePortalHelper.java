package com.live.luplive.profile;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.widget.Toast;

import com.google.gson.Gson;
import com.live.luplive.R;
import com.live.luplive.activity.HostRequestActivity;
import com.live.luplive.activity.MainActivity;
import com.live.luplive.modelclass.ProfileRoot;
import com.live.luplive.modelclass.UserRoot;
import com.live.luplive.profile.activity.CoinSellerListActivity;
import com.live.luplive.profile.activity.CoupleFriendshipActivity;
import com.live.luplive.profile.activity.FreeDiamondsActivity;
import com.live.luplive.profile.activity.MyLevelListActivity;
import com.live.luplive.profile.activity.MyPostsActivity;
import com.live.luplive.profile.activity.MyRelitesActivity;
import com.live.luplive.profile.activity.DailyRewardActivity;
import com.live.luplive.profile.activity.HostCenterActivity;
import com.live.luplive.profile.activity.HostLiveScheduleActivity;
import com.live.luplive.profile.activity.HostMissionsActivity;
import com.live.luplive.profile.activity.KycSubmitActivity;
import com.live.luplive.profile.activity.SellerOfflineRechargeActivity;
import com.live.luplive.profile.activity.SettingActivity;
import com.live.luplive.profile.activity.StoreActivity;
import com.live.luplive.profile.activity.VipPlanActivity;
import com.live.luplive.profile.activity.WebActivity;
import com.live.luplive.profile.fragment.MyIncomeActivity;
import com.live.luplive.profile.fragment.MyWalletActivity;
import com.live.luplive.retrofit.Const;
import com.live.luplive.share.InviteReferralActivity;

import java.util.ArrayList;
import java.util.List;

/**
 * Role-based profile menu and portal routing shared by ProfileActivity and
 * ProfileFragment. Keeps designer list-item layouts while applying source-only RBAC.
 */
public final class RolePortalHelper {

    public static final String ACTION_WALLET = "wallet";
    public static final String ACTION_MY_INCOME = "my_income";
    public static final String ACTION_SELLER_RECHARGE = "seller_recharge";
    public static final String ACTION_COUPLE_FRIENDSHIP = "couple_friendship";
    public static final String ACTION_COIN_SELLER = "coin_seller";
    public static final String ACTION_AGENCY = "agency";
    public static final String ACTION_HOST = "host";
    public static final String ACTION_HOST_MISSIONS = "host_missions";
    public static final String ACTION_HOST_SCHEDULE = "host_schedule";
    public static final String ACTION_BD = "bd";
    public static final String ACTION_RESELLER = "reseller";
    public static final String ACTION_COIN_SELLER_CENTER = "coin_seller_center";
    public static final String ACTION_SUB_ADMIN = "sub_admin";
    public static final String ACTION_COUNTRY_MANAGER = "country_manager";
    public static final String ACTION_USER_PANEL = "user_panel";
    public static final String ACTION_HOST_REQUEST = "host_request";
    public static final String ACTION_STORE = "store";
    public static final String ACTION_VERIFIED_ACCOUNT = "verified_account";
    public static final String ACTION_INVITE_FRIEND = "invite_friend";
    public static final String ACTION_DAILY_REWARDS = "daily_rewards";
    public static final String ACTION_MY_POST = "my_post";
    public static final String ACTION_MY_REELS = "my_reels";
    public static final String ACTION_LEVEL = "level";
    public static final String ACTION_SETTINGS = "settings";
    public static final String ACTION_BECOME_VIP = "become_vip";
    public static final String ACTION_ACHIEVEMENTS = "achievements";
    public static final String ACTION_RANDOM_CALL = "random_call";

    public static final String PHONE_PANEL_URL = "https://admin.luplive.com/phone-panel/";
    public static final String USER_PANEL_URL = PHONE_PANEL_URL;

    private RolePortalHelper() {
    }

    public static boolean isUsableLogin(String url) {
        return url != null && !url.trim().isEmpty()
                && !url.equalsIgnoreCase("null")
                && !url.toLowerCase().contains("invalid");
    }

    public static boolean hasAgencyAccess(UserRoot.User user) {
        return user != null && user.isAgency() && isUsableLogin(user.getAgencyLoginString());
    }

    public static boolean hasHostAccess(UserRoot.User user) {
        return user != null && user.isHost();
    }

    public static boolean hasBdAccess(UserRoot.User user) {
        return user != null && user.isBD() && isUsableLogin(user.getBdLoginString());
    }

    public static boolean hasResellerAccess(UserRoot.User user) {
        return user != null && user.isReseller() && isUsableLogin(user.getResellerLoginString());
    }

    public static boolean hasCoinSellerAccess(UserRoot.User user) {
        return user != null && user.isCoinSeller() && isUsableLogin(user.getCoinSellerLoginString());
    }

    public static boolean hasSubAdminAccess(UserRoot.User user) {
        return user != null && user.isSubAdmin() && isUsableLogin(user.getSubAdminLoginString());
    }

    public static boolean hasCountryManagerAccess(UserRoot.User user) {
        return user != null && user.isCountryManager() && isUsableLogin(user.getCountryManagerLoginString());
    }

    public static boolean hasAnyAssignedRolePanel(UserRoot.User user) {
        return hasAgencyAccess(user)
                || hasHostAccess(user)
                || hasBdAccess(user)
                || hasResellerAccess(user)
                || hasCoinSellerAccess(user)
                || hasSubAdminAccess(user)
                || hasCountryManagerAccess(user);
    }

    public static boolean hasAnyRoleBadge(UserRoot.User user) {
        if (user == null) {
            return false;
        }
        return hasAnyAssignedRolePanel(user) || user.isIsVIP();
    }

    public static List<ProfileRoot> hostVipFeatures(Context context, UserRoot.User user, boolean isDemoVersion) {
        List<ProfileRoot> list = new ArrayList<>();
        if (user == null || context == null) {
            return list;
        }

        if (isDemoVersion) {
            list.add(new ProfileRoot(R.drawable.agency, context.getString(R.string.demo_agency_center), ACTION_AGENCY));
            list.add(new ProfileRoot(R.drawable.host, context.getString(R.string.demo_host_center_text), ACTION_HOST));
            list.add(new ProfileRoot(R.drawable.host_request, context.getString(R.string.host_missions), ACTION_HOST_MISSIONS));
            list.add(new ProfileRoot(R.drawable.host_request, context.getString(R.string.host_live_schedule), ACTION_HOST_SCHEDULE));
            list.add(new ProfileRoot(R.drawable.host_request, context.getString(R.string.host_request), ACTION_HOST_REQUEST));
        } else {
            if (hasAgencyAccess(user)) {
                list.add(new ProfileRoot(R.drawable.agency, context.getString(R.string.agency_center_text), ACTION_AGENCY));
            }
            if (hasHostAccess(user)) {
                list.add(new ProfileRoot(R.drawable.host, context.getString(R.string.host_center), ACTION_HOST));
                list.add(new ProfileRoot(R.drawable.host_request, context.getString(R.string.host_missions), ACTION_HOST_MISSIONS));
                list.add(new ProfileRoot(R.drawable.host_request, context.getString(R.string.host_live_schedule), ACTION_HOST_SCHEDULE));
            }
            if (hasBdAccess(user)) {
                list.add(new ProfileRoot(R.drawable.agency, context.getString(R.string.bd_center_text), ACTION_BD));
            }
            if (hasResellerAccess(user)) {
                list.add(new ProfileRoot(R.drawable.coin_seller, context.getString(R.string.direct_seller_center_text), ACTION_RESELLER));
            }
            if (hasCoinSellerAccess(user)) {
                list.add(new ProfileRoot(R.drawable.coin_seller, context.getString(R.string.coin_seller_center_text), ACTION_COIN_SELLER_CENTER));
            }
            if (hasSubAdminAccess(user)) {
                list.add(new ProfileRoot(R.drawable.agency, context.getString(R.string.sub_admin_center_text), ACTION_SUB_ADMIN));
            }
            if (hasCountryManagerAccess(user)) {
                list.add(new ProfileRoot(R.drawable.agency, context.getString(R.string.cm_center_text), ACTION_COUNTRY_MANAGER));
            }
            list.add(new ProfileRoot(R.drawable.ic_user_levels, context.getString(R.string.user_panel_text), ACTION_USER_PANEL));
            if (!hasAgencyAccess(user) && !hasHostAccess(user)) {
                list.add(new ProfileRoot(R.drawable.host_request, context.getString(R.string.host_request), ACTION_HOST_REQUEST));
            }
        }

        list.add(new ProfileRoot(R.drawable.vip, context.getString(R.string.become_vip), ACTION_BECOME_VIP));
        return list;
    }

    public static List<ProfileRoot> myFeatureList(Context context, UserRoot.User user, boolean isDemoVersion) {
        List<ProfileRoot> list = new ArrayList<>();
        if (user == null || context == null) {
            return list;
        }

        list.add(new ProfileRoot(R.drawable.my_income, context.getString(R.string.my_income_menu), ACTION_MY_INCOME));

        if (isDemoVersion || user.isCoinSeller()) {
            list.add(new ProfileRoot(R.drawable.seller_recharge, context.getString(R.string.offline_recharge), ACTION_SELLER_RECHARGE));
        }

        list.add(new ProfileRoot(R.drawable.couple_friendship, context.getString(R.string.couple_friendship), ACTION_COUPLE_FRIENDSHIP));
        list.add(new ProfileRoot(R.drawable.coin_seller, context.getString(R.string.coin_seller_menu), ACTION_COIN_SELLER));
        list.add(new ProfileRoot(R.drawable.my_post, context.getString(R.string.my_posts), ACTION_MY_POST));
        list.add(new ProfileRoot(R.drawable.my_reels, context.getString(R.string.my_reels_menu), ACTION_MY_REELS));
        list.add(new ProfileRoot(R.drawable.store, context.getString(R.string.store), ACTION_STORE));
        list.add(new ProfileRoot(R.drawable.invite_friend, context.getString(R.string.free_coins), ACTION_INVITE_FRIEND));
        list.add(new ProfileRoot(R.drawable.ic_free_coins, context.getString(R.string.daily_rewards), ACTION_DAILY_REWARDS));
        list.add(new ProfileRoot(R.drawable.verified_account, context.getString(R.string.verified_account), ACTION_VERIFIED_ACCOUNT));
        list.add(new ProfileRoot(R.drawable.ic_user_levels, context.getString(R.string.user_level), ACTION_LEVEL));
        list.add(new ProfileRoot(R.drawable.ic_nav_meet, context.getString(R.string.random_call), ACTION_RANDOM_CALL));
        list.add(new ProfileRoot(R.drawable.settingnew, context.getString(R.string.settings), ACTION_SETTINGS));
        return list;
    }

    public static boolean handleFeatureClick(Context context, UserRoot.User user, String type) {
        if (context == null) {
            return false;
        }
        if (user == null) {
            Toast.makeText(context, R.string.user_data_is_not_available, Toast.LENGTH_SHORT).show();
            return true;
        }
        if (type == null) {
            return false;
        }

        switch (type) {
            case ACTION_AGENCY:
                if (!hasAgencyAccess(user)) {
                    Toast.makeText(context, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                    return true;
                }
                openPhonePanel(context, user.getAgencyLoginString(), user.getId(), "agency",
                        context.getString(R.string.agency_menu));
                return true;
            case ACTION_HOST:
                if (!hasHostAccess(user)) {
                    Toast.makeText(context, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                    return true;
                }
                context.startActivity(new Intent(context, HostCenterActivity.class));
                return true;
            case ACTION_HOST_MISSIONS:
                if (!hasHostAccess(user)) {
                    Toast.makeText(context, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                    return true;
                }
                context.startActivity(new Intent(context, HostMissionsActivity.class));
                return true;
            case ACTION_HOST_SCHEDULE:
                if (!hasHostAccess(user)) {
                    Toast.makeText(context, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                    return true;
                }
                context.startActivity(new Intent(context, HostLiveScheduleActivity.class));
                return true;
            case ACTION_DAILY_REWARDS:
                context.startActivity(new Intent(context, DailyRewardActivity.class));
                return true;
            case ACTION_BD:
                if (!hasBdAccess(user)) {
                    Toast.makeText(context, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                    return true;
                }
                openPhonePanel(context, user.getBdLoginString(), user.getId(), "bd",
                        context.getString(R.string.bd_center_text));
                return true;
            case ACTION_RESELLER:
                if (!hasResellerAccess(user)) {
                    Toast.makeText(context, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                    return true;
                }
                openPhonePanel(context, user.getResellerLoginString(), user.getId(), "direct_seller",
                        context.getString(R.string.direct_seller_center_text));
                return true;
            case ACTION_COIN_SELLER_CENTER:
                if (!hasCoinSellerAccess(user)) {
                    Toast.makeText(context, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                    return true;
                }
                openPhonePanel(context, user.getCoinSellerLoginString(), user.getId(), "coinseller",
                        context.getString(R.string.coin_seller_center_text));
                return true;
            case ACTION_SUB_ADMIN:
                if (!hasSubAdminAccess(user)) {
                    Toast.makeText(context, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                    return true;
                }
                openPhonePanel(context, user.getSubAdminLoginString(), user.getId(), "sub_admin",
                        context.getString(R.string.sub_admin_center_text));
                return true;
            case ACTION_COUNTRY_MANAGER:
                if (!hasCountryManagerAccess(user)) {
                    Toast.makeText(context, R.string.role_panel_access_denied, Toast.LENGTH_SHORT).show();
                    return true;
                }
                openPhonePanel(context, user.getCountryManagerLoginString(), user.getId(), "country_manager",
                        context.getString(R.string.cm_center_text));
                return true;
            case ACTION_USER_PANEL:
                openPhonePanel(context, null, user.getId(), "user",
                        context.getString(R.string.user_panel_text));
                return true;
            case ACTION_WALLET:
                context.startActivity(new Intent(context, MyWalletActivity.class));
                return true;
            case ACTION_MY_INCOME:
                context.startActivity(new Intent(context, MyIncomeActivity.class));
                return true;
            case ACTION_SELLER_RECHARGE:
                context.startActivity(new Intent(context, SellerOfflineRechargeActivity.class));
                return true;
            case ACTION_COUPLE_FRIENDSHIP:
                context.startActivity(new Intent(context, CoupleFriendshipActivity.class));
                return true;
            case ACTION_COIN_SELLER:
                context.startActivity(new Intent(context, CoinSellerListActivity.class));
                return true;
            case ACTION_MY_POST:
                context.startActivity(new Intent(context, MyPostsActivity.class).putExtra(Const.DATA, new Gson().toJson(user)));
                return true;
            case ACTION_MY_REELS:
                context.startActivity(new Intent(context, MyRelitesActivity.class).putExtra(Const.DATA, new Gson().toJson(user)));
                return true;
            case ACTION_HOST_REQUEST:
                context.startActivity(new Intent(context, HostRequestActivity.class));
                return true;
            case ACTION_STORE:
                context.startActivity(new Intent(context, StoreActivity.class));
                return true;
            case ACTION_INVITE_FRIEND:
                context.startActivity(new Intent(context, InviteReferralActivity.class));
                return true;
            case ACTION_BECOME_VIP:
                context.startActivity(new Intent(context, VipPlanActivity.class));
                return true;
            case ACTION_ACHIEVEMENTS:
                Intent walletIntent = new Intent(context, MyWalletActivity.class);
                walletIntent.putExtra("statusBtn", "2");
                context.startActivity(walletIntent);
                return true;
            case ACTION_LEVEL:
                context.startActivity(new Intent(context, MyLevelListActivity.class));
                return true;
            case ACTION_RANDOM_CALL:
                if (context instanceof MainActivity) {
                    ((MainActivity) context).showRandomCall();
                } else {
                    Intent randomCallIntent = new Intent(context, MainActivity.class);
                    randomCallIntent.putExtra(MainActivity.EXTRA_OPEN_RANDOM_CALL, true);
                    randomCallIntent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                    context.startActivity(randomCallIntent);
                }
                return true;
            case ACTION_SETTINGS:
                context.startActivity(new Intent(context, SettingActivity.class));
                return true;
            case ACTION_VERIFIED_ACCOUNT:
                try {
                    context.startActivity(new Intent(context, KycSubmitActivity.class));
                } catch (Exception e) {
                    Toast.makeText(context, R.string.something_went_wrong_text, Toast.LENGTH_SHORT).show();
                }
                return true;
            default:
                return false;
        }
    }

    public static void openPhonePanel(Context context, String rawLoginString, String userId, String role, String title) {
        openWebCenter(context, buildRolePortalUrl(rawLoginString, userId, role), title, PHONE_PANEL_URL);
    }

    public static void openWebCenter(Context context, String url, String title, String trustedPortalBase) {
        String safeUrl = normalizePortalUrl(url, trustedPortalBase);
        if (isUsableLogin(safeUrl)) {
            WebActivity.open(context, title, safeUrl, false);
        } else {
            Toast.makeText(context, R.string.link_not_available, Toast.LENGTH_SHORT).show();
        }
    }

    public static String extractQueryId(String raw) {
        if (raw == null || raw.trim().isEmpty()) {
            return "";
        }
        try {
            String id = Uri.parse(raw.trim()).getQueryParameter("id");
            return id != null ? id : "";
        } catch (Exception ignored) {
            return "";
        }
    }

    public static String buildRolePortalUrl(String rawLoginString, String userId, String role) {
        String targetId = extractQueryId(rawLoginString);
        if (targetId == null || targetId.isEmpty()) {
            targetId = userId;
        }
        if (targetId == null || targetId.isEmpty()) {
            return "";
        }
        String roleQuery = role != null && !role.trim().isEmpty() ? "&role=" + role.trim() : "";
        return PHONE_PANEL_URL + "?id=" + targetId + roleQuery;
    }

    public static String normalizePortalUrl(String storedUrl, String trustedPortalBase) {
        if (storedUrl == null || storedUrl.trim().isEmpty()
                || storedUrl.equalsIgnoreCase("null")) {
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
                return trustedBase.buildUpon()
                        .encodedQuery(storedQuery)
                        .build()
                        .toString();
            }
            return trimmed;
        } catch (Exception ignored) {
            return trimmed;
        }
    }
}
