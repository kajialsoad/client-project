const express = require("express");
const route = express.Router();
const Setting = require("./server/setting/setting.model");

// ── Global Audit Logger (intercepts all mutating requests) ───
const auditLogger = require("./server/middleware/auditLogger.middleware");
route.use(auditLogger);

// ── Global OPTIONS Handler for CORS Preflight ───
route.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Authorization, Content-Type, key');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.sendStatus(200);
});

//user route
const UserRoute = require("./server/user/user.route");
route.use("/user", UserRoute);
const badgeRoutes = require("./server/badge/badge.route");
route.use("/badge", badgeRoutes);
const tagsRoutes = require("./server/tags/tag.route");
route.use("/tag", tagsRoutes);
//live user route
const LiveUserRoute = require("./server/liveUser/liveUser.route");
route.use("/liveUser", LiveUserRoute);

const AdminRoute = require("./server/admin/admin.route");
route.use("/admin", AdminRoute);

//wallet route
const WalletRoute = require("./server/wallet/wallet.route");
route.use("/history", WalletRoute);
route.use("/wallet", WalletRoute);


const CurrencyRoute = require("./server/currency/currency.route");
route.use("/currency", CurrencyRoute);


//dashboard route
const DashboardRoute = require("./server/dashboard/dashboard.route");
route.use("/dashboard", DashboardRoute);

//chat topic route
const ChatTopicRoute = require("./server/chatTopic/chatTopic.route");
route.use("/chatTopic", ChatTopicRoute);

//chat route
const ChatRoute = require("./server/chat/chat.route");
route.use("/chat", ChatRoute);

//post route
const PostRoute = require("./server/post/post.route");
route.use("/post", PostRoute);

//video route
const VideoRoute = require("./server/video/video.route");
route.use("/video", VideoRoute);

//favorite route
const FavoriteRoute = require("./server/favorite/favorite.route");
route.use("/favorite", FavoriteRoute);

//comment route
const CommentRoute = require("./server/comment/comment.route");
route.use("/comment", CommentRoute);

//svga
const SvgaRoute = require("./server/svga/svga.route");
route.use("/svga", SvgaRoute);

//gift route
const GiftRoute = require("./server/gift/gift.route");
route.use("/gift", GiftRoute);

//setting route
const SettingRoute = require("./server/setting/setting.route");
route.use("/setting", SettingRoute);

//live streaming history route
const LiveStreamingHistoryRoute = require("./server/liveStreamingHistory/liveStreamingHistory.route");
route.use("/getStreamingSummary", LiveStreamingHistoryRoute);

//banner route
const BannerRoute = require("./server/banner/banner.route");
route.use("/banner", BannerRoute);

//brodcastbanner route
const BrodcastBannerRoute = require("./server/brodcastbanner/brodcastbanner.route");
route.use("/brodcastbanner", BrodcastBannerRoute);

//reaction route
const reactionRoute = require("./server/reaction/reaction.route");
route.use("/reaction", reactionRoute);

//coinPlan route
const CoinPlanRoute = require("./server/coinPlan/coinPlan.route");
route.use("/coinPlan", CoinPlanRoute);

//vipPlan route
const VIPPlanRoute = require("./server/vipPlan/vipPlan.route");
route.use("/vipPlan", VIPPlanRoute);

//gift category route
const GiftCategoryRoute = require("./server/giftCategory/giftCategory.route");
route.use("/giftCategory", GiftCategoryRoute);

//lucky gift coin route
const LuckyGiftCoinRoute = require("./server/luckyGiftCoin/luckyGiftCoin.route");
route.use("/luckyGiftCoin", LuckyGiftCoinRoute);

//lucky bag route
const LuckyBagRoute = require("./server/luckyBag/luckyBag.route");
route.use("/luckyBag", LuckyBagRoute);

//lucky gift coin slab route
const LuckyGiftCoinSlabRoute = require("./server/luckyGiftCoinSlab/luckyGiftCoinSlab.route");
route.use("/luckyGiftCoinSlab", LuckyGiftCoinSlabRoute);

//fake comment route
const FakeCommentRoute = require("./server/fakeComment/fakeComment.route");
route.use("/fakeComment", FakeCommentRoute);

//location route
const LocationRoute = require("./server/location/location.route");
route.use("/location", LocationRoute);

//song route
const SongRoute = require("./server/song/song.route");
route.use("/song", SongRoute);

//hashtag route
const HashtagRoute = require("./server/hashtag/hashtag.route");
route.use("/hashtag", HashtagRoute);

//level route
const LevelRoute = require("./server/level/level.route");
route.use("/level", LevelRoute);

//badge route
const BadgeRoute = require("./server/badge/badge.route");
route.use("/badge", BadgeRoute);

//tags route
const TagRoute = require("./server/tags/tag.route");
route.use("/tags", TagRoute);

//relationLevel route
const RelationLevelRoute = require("./server/relationLevel/relationLevel.route");
route.use("/relationLevel", RelationLevelRoute);

//relationship route
const RelationshipRoute = require("./server/relationship/relationship.route");
route.use("/relationship", RelationshipRoute);

//complain route
const ComplainRoute = require("./server/complain/complain.route");
route.use("/complain", ComplainRoute);

//advertisement route
const AdvertisementRoute = require("./server/advertisement/advertisement.route");
route.use("/advertisement", AdvertisementRoute);

//theme route
const ThemeRoute = require("./server/theme/theme.route");
route.use("/theme", ThemeRoute);
const paymentMethod = require("./server/paymentMethod/paymentMethod.route");
route.use("/paymentMethod", paymentMethod);
//redeem route
const RedeemRoute = require("./server/redeem/redeem.route");
route.use("/redeem", RedeemRoute);

//report route
const ReportRoute = require("./server/report/report.route");
route.use("/report", ReportRoute);

//gameAdminCoin route
const gameAdminCoinRoute = require("./server/gameAdminCoin/gameAdminCoin.route");
route.use("/gameAdminCoin", gameAdminCoinRoute);

//sticker route
const StickerRoute = require("./server/sticker/sticker.route");
route.use("/sticker", StickerRoute);

//pkGiftHistory route
const PkGiftHistoryRoute = require("./server/pkGiftHistory/pkGiftHistory.route");
route.use("/pkGiftHistory", PkGiftHistoryRoute);

//giftHistory route (Broadcast Data)
const GiftHistoryRoute = require("./server/giftHistory/giftHistory.route");
route.use("/giftHistory", GiftHistoryRoute);

//follower route
const FollowerRoute = require("./server/follower/follower.route");
route.use("/follower", FollowerRoute);

const BlockRoute = require("./server/block/block.route");
route.use("/block", BlockRoute);

//notification route
const NotificationRoute = require("./server/notification/notification.route");
route.use("/notification", NotificationRoute);

const agencyRoute = require("./server/agency/agency.route");
route.use("/agency", agencyRoute);

const coinSellerRoute = require("./server/coinSeller/coinSeller.route");
route.use("/coinSeller", coinSellerRoute);

const coinSellerHistoryRoute = require("./server/coinSellerHistory/coinSellerHistory.route");
route.use("/coinSellerHistory", coinSellerHistoryRoute);

const hostRequestRoute = require("./server/hostRequest/hostRequest.route");
route.use("/hostRequest", hostRequestRoute);

const hostRoute = require("./server/host/host.route");
route.use("/host", hostRoute);

const commissionRoute = require("./server/commissionRate/commissionRate.route");
route.use("/commission", commissionRoute);

const hostSettlementRoute = require("./server/hostSettlementHistory/hostSettlementHistory.route");
route.use("/hostSettlement", hostSettlementRoute);

const agencySettlementRoute = require("./server/agencySettlementHistory/agencySettlementHistory.route");
route.use("/agencySettlement", agencySettlementRoute);

const cmSettlementRoute = require("./server/cmSettlement/cmSettlement.route");
route.use("/cmSettlement", cmSettlementRoute);

const agencyRedeemRoute = require("./server/agencyRedeem/agencyRedeem.route");
route.use("/agencyRedeem", agencyRedeemRoute);

const salaryRoute = require("./server/salary/salary.route");
route.use("/salary", salaryRoute);

// App-facing (host self) salary progress — key-protected, not admin-only.
const salaryPublicRoute = require("./server/salary/salary.public.route");
route.use("/salaryProgress", salaryPublicRoute);

// KYC verification (submit from app + admin review)
const kycRoute = require("./server/kyc/kyc.route");
route.use("/kyc", kycRoute);

// Coin requests (Buy / Sell / Recharge) from phone panel + admin review
const coinRequestRoute = require("./server/coinRequest/coinRequest.route");
route.use("/coinRequest", coinRequestRoute);

// Portal login / sign up (user ID + password) for role panels
const portalAuthRoute = require("./server/portalAuth/portalAuth.route");
route.use("/portalAuth", portalAuthRoute);

// Role applications (Apply Hub, upline inboxes, direct add, admin oversight)
const roleApplicationRoute = require("./server/roleApplication/roleApplication.route");
route.use("/roleApplication", roleApplicationRoute);

// Hierarchy commission earnings + coin transfer from a role wallet.
// Mounted as /roleEarning because /commission already serves commissionRate.
const roleEarningRoute = require("./server/commission/commission.route");
route.use("/roleEarning", roleEarningRoute);

const managementAccountRoute = require("./server/managementAccount/managementAccount.route");
route.use("/managementAccount", managementAccountRoute);

const giftStoreRoute = require("./server/giftStore/giftStore.route");
route.use("/giftStore", giftStoreRoute);

const hostProfileRoute = require("./server/hostProfile/hostProfile.route");
route.use("/hostProfile", hostProfileRoute);

//login route
const LoginRoute = require("./server/login/login.route");
route.use("/", LoginRoute);

//accessRole route
const AccessRoleRoute = require("./server/accessRole/accessRole.route");
route.use("/accessRole", AccessRoleRoute);

//staff route
const StaffRoute = require("./server/staff/staff.route");
route.use("/staff", StaffRoute);

//auditHistory route
const AuditHistoryRoute = require("./server/auditHistory/auditHistory.route");
route.use("/auditHistory", AuditHistoryRoute);

// Share, Invite & Referral routes
const InviteRoute = require("./server/invite/invite.route");
route.use("/invite", InviteRoute);

const ShareRoute = require("./server/share/share.route");
route.use("/share", ShareRoute);

const ReferralSettingRoute = require("./server/referralSetting/referralSetting.route");
route.use("/referralSetting", ReferralSettingRoute);

const HostMissionRoute = require("./server/hostMission/hostMission.route");
route.use("/hostMission", HostMissionRoute);

const LiveScheduleRoute = require("./server/liveSchedule/liveSchedule.route");
route.use("/liveSchedule", LiveScheduleRoute);

const HostCenterRoute = require("./server/hostCenter/hostCenter.route");
route.use("/hostCenter", HostCenterRoute);

const PermissionRoute = require("./server/permission/permission.route");
route.use("/permission", PermissionRoute);

const StealthRoute = require("./server/stealth/stealth.route");
route.use("/stealth", StealthRoute);

const DailyRewardRoute = require("./server/dailyReward/dailyReward.route");
route.use("/dailyReward", DailyRewardRoute);

module.exports = route;
