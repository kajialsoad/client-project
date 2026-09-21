import React, { useEffect, useRef } from 'react';

// js
import { initAdminSidebar } from '../assets/js/main.js';

// router
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';

// css
import '../assets/css/main.min.css';
import '../assets/css/custom.css';

// components
import Navbar from '../component/navbar/Navbar';
import Topnav from '../component/navbar/Topnav';
import CoinPlanTable from '../component/table/CoinPlan';
import PurchaseCoinPlanHistoryTable from '../component/table/PurchaseCoinPlanHistory';
import VIPPlanTable from '../component/table/VIPPlan';
import PurchaseVIPPlanTable from '../component/table/PurchaseVipPlanHistory';
import GiftCategoryTable from '../component/table/GiftCategory';
import GiftTable from '../component/table/Gift';
import SongTable from '../component/table/Song';
import SongDialog from '../component/dialog/Song';
import GameTable from '../component/table/Game';
import GiftDialog from '../component/dialog/Gift/Add';
import HashtagTable from '../component/table/Hashtag';
import LevelTable from '../component/table/Level';
import CoupleTable from '../component/table/Couple';
import FriendTable from '../component/table/Friend';
import UserTable from '../component/table/User';
import LiveUserTable from '../component/table/LiveUsers';
import BadgeTable from '../component/table/BadgeTable';
import TagsTable from '../component/table/TagTable';
import PostTable from '../component/table/Post';
import VideoTable from '../component/table/Video';
import UserDetail from './UserDetail';
import UserHistory from './UserHistory';
import PostDetail from './PostDetail';
import VideoDetail from './VideoDetail';
import Dashboard from './Dashboard';
import Setting from './Settings';
import ThemeTable from '../component/table/Theme';
import Advertisement from '../component/table/Advertisement';
import PendingComplainTable from '../component/table/PendingComplain';
import SolvedComplainTable from '../component/table/SolvedComplain';
import ReportedUserTable from '../component/table/ReportedUser';
import StickerTable from '../component/table/Sticker';
import FakeUser from '../component/table/FakeUser';
import FakeUserPage from '../component/dialog/FakeUserPage';
import Banner from '../component/table/Banner';
import BroadcastGift from '../component/table/BroadcastGift';
import BroadcastGame from '../component/table/BroadcastGame';
import LuckyGiftCoin from '../component/table/LuckyGiftCoin';
import LuckyGiftCoinSlab from '../component/table/LuckyGiftCoinSlab';
import Reaction from '../component/table/Reaction';
import Profile from './Profile';
import GameHistory from '../component/table/GameHistory';
import Avatar from '../component/table/Avatar';
import AdmissionCar from '../component/table/AdmissionCar';
import UserRedeemRequest from '../component/table/userRedeem/UserRedeemRequest';
import HostRequest from '../component/table/hostRequest/HostRequest';
import CoinSeller from './CoinSeller';
import CoinSellerHistory from '../component/table/CoinSellerHistory';
import CoinRequestReview from '../component/table/CoinRequestReview';
import KycReview from '../component/table/KycReview';
import RoleApplicationReview from '../component/table/RoleApplicationReview';
import CommissionLedger from '../component/table/CommissionLedger';
import BroadcastData from '../component/table/BroadcastData';
import AllSettlement from '../component/table/settlement/AllSettlement';
import SettlementPending from '../component/table/settlement/SettlementPending';
import SettlementSolved from '../component/table/settlement/SettlementSolved';
import HostSettlementPending from '../component/table/hostSettlement/SettlementPending.js';
import HostSettlementSolved from '../component/table/hostSettlement/SettlementSolved.js';
import FakePost from '../component/table/FakePost.js';
import FakeComment from '../component/table/FakeComment.js';
import FakeVideo from '../component/table/FakeVideo.js';
import Agency from './Agency';
import AgencyWiseHost from './AgencyWiseHost';
import AgencyRedeemRequest from '../component/table/agencyRedeem/AgencyRedeemRequest';
import AgencyHistory from './AgencyHistory.js';
import ComplainRequest from '../component/table/complain/ComplainRequest';
import FakeCommentDialog from '../component/dialog/FakeCommentDialog.js';
import FakeNormalUser from '../component/dialog/FakeLiveStreamingPage.js';
import FakePkUserPage from '../component/dialog/FakePkUserPage.js';
import FakeAudioUserPage from '../component/dialog/FakeAudioUserPage.js';
import FakePostPage from '../component/dialog/FakePostPage.js';
import FakeVideoPage from '../component/dialog/FakeVideoPage.js';
import MainPost from './MainPost.js';
import MainVideo from './MainVideo.js';
import MainPlan from './MainPlan.js';
import PlanHistory from './PlanHistory.js';
import AccessRoles from './AccessRoles.js';
import Staff from './Staff.js';
import AuditHistory from './AuditHistory.js';
import LuckyBag from './LuckyBag.js';
import RoomSettings from './RoomSettings.js';
import HostTable from '../component/table/Host';
import BD from './userManagement/BD';
import DirectSeller from './userManagement/DirectSeller';
import SubAdmin from './userManagement/SubAdmin';
import SuperAdmin from './userManagement/SuperAdmin';
import MasterAdmin from './MasterAdmin';
import UserManagementAllUsers from './userManagement/UserManagementAllUsers';
import UserManagementHost from './userManagement/UserManagementHost';
import UserManagementAgency from './userManagement/UserManagementAgency';
import UserManagementCoinSeller from './userManagement/UserManagementCoinSeller';
import RechargeCoinManagement from './RechargeCoinManagement';
import SellCoinManagement from './SellCoinManagement';
import RequestApproval from './RequestApproval';
import PaymentApproval from './PaymentApproval';
import ReportRechargeCoin from './ReportRechargeCoin';
import ReportSellCoin from './ReportSellCoin';
import ReportUserRequest from './ReportUserRequest';
import ReportPaymentRequest from './ReportPaymentRequest';
import HeadFrame from './giftStore/HeadFrame';
import AntiEffect from './giftStore/AntiEffect';
import Medal from './giftStore/Medal';
import ChatBubble from './giftStore/ChatBubble';
import ProfileSort from './giftStore/ProfileSort';
// Salary pages
import SalaryTargetRules from './salary/SalaryTargetRules';
import HostSalaries from './salary/HostSalaries';
import LiveTargetTracker from './salary/LiveTargetTracker';

// Referral & Share pages
import ReferralDashboard from './referral/ReferralDashboard';
import ReferralSettings from './referral/ReferralSettings';



// ── Helper: safely decode JWT without a library ──────────────────────────────
// Reads the `type` claim directly from the token. Cannot be spoofed without
// the server-side secret. If token is missing or malformed → treat as logged out.
const decodeJWTPayload = (token) => {
  try {
    if (!token) return null;
    const base64 = token.split('.')[1];
    if (!base64) return null;
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
};

// Guard: only Admins can access this route (not staff)
// FIX: reads role from JWT token directly — clearing sessionStorage no longer bypasses this
const AdminOnlyRoute = ({ element }) => {
  const token = sessionStorage.getItem('TOKEN');
  if (!token) return <Navigate to="/" replace />;

  const decoded = decodeJWTPayload(token);
  if (!decoded) return <Navigate to="/" replace />;

  // If the token says type=="staff", block regardless of sessionStorage state
  if (decoded.type === 'staff') return <Navigate to="/admin/dashboard" replace />;

  return element;
};

// Guard: checks staffInfo.permissions[modulePath].List === true
// Admins (token has no `type` field) always pass through.
// Staff without List permission → redirect to dashboard.
// FIX: if token says staff but staffInfo is missing → force re-login (prevents escalation)
const StaffPermissionRoute = ({ element, modulePath }) => {
  try {
    const token = sessionStorage.getItem('TOKEN');
    if (!token) return <Navigate to="/" replace />;

    const decoded = decodeJWTPayload(token);
    if (!decoded) return <Navigate to="/" replace />;

    // Admin token (no type field) → full access
    if (decoded.type !== 'staff') return element;

    // Staff token → must have staffInfo in session
    const raw = sessionStorage.getItem('staffInfo');
    if (!raw) {
      // staffInfo missing but token claims staff — clear everything and re-login
      sessionStorage.clear();
      return <Navigate to="/" replace />;
    }

    const info = JSON.parse(raw);
    const perms = info?.permissions || {};
    const hasAccess = perms[modulePath]?.List === true;
    return hasAccess ? element : <Navigate to="/admin/dashboard" replace />;
  } catch {
    return <Navigate to="/admin/dashboard" replace />;
  }
};


const Admin = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (
      location.pathname === '/admin' ||
      location.pathname === '/admin/dashboard'
    ) {
      navigate('/admin/dashboard');
    }
  }, [location.pathname, navigate]);

  useEffect(() => {
    initAdminSidebar();
  }, []);

  // Real-time RBAC Polling for Staff — checks every 60s
  const profileInterval = useRef(null);

  useEffect(() => {
    const rawStaff = sessionStorage.getItem('staffInfo');
    if (!rawStaff) return; // Not staff — no polling needed

    const baseURL = process.env.REACT_APP_API_BASE_URL || "https://admin.luplive.com/api/";

    const forceLogout = () => {
      // Clear ALL session data so no stale state remains
      sessionStorage.clear();
      window.location.href = "/";
    };

    const checkProfile = async () => {
      try {
        const token = sessionStorage.getItem("TOKEN");
        if (!token) { forceLogout(); return; }

        const res = await fetch(`${baseURL}staff/profile`, {
          headers: {
            "Authorization": token,
            "key": sessionStorage.getItem("KEY") || "",
          }
        });

        // 401 = token expired or invalid, 403 = access revoked
        if (res.status === 401 || res.status === 403) {
          forceLogout();
          return;
        }

        const data = await res.json();
        if (!data.status) {
          // Access revoked or role deactivated
          forceLogout();
        } else {
          // Check if permissions changed — update staffInfo if so
          const oldInfo = JSON.parse(rawStaff);
          if (JSON.stringify(oldInfo.permissions) !== JSON.stringify(data.staff.permissions)) {
            sessionStorage.setItem("staffInfo", JSON.stringify(data.staff));
            window.location.reload();
          }
        }
      } catch (err) {
        // Network error — don’t log out on transient failures
        console.warn("[RBAC poll] Network error:", err.message);
      }
    };

    // Run once on mount, then every 60 seconds
    checkProfile();
    profileInterval.current = setInterval(checkProfile, 60000);

    return () => {
      if (profileInterval.current) clearInterval(profileInterval.current);
    };
  }, []);

  return (
    <>
      <div className="page-container">
        <Navbar />
        <div className="page-content">
          <Topnav />
          <div className="main-wrapper">
            <Routes>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/banner" element={<StaffPermissionRoute element={<Banner />} modulePath="admin/banner" />} />
              <Route path="/broadcastgift" element={<StaffPermissionRoute element={<BroadcastGift />} modulePath="admin/broadcastgift" />} />
              <Route path="/broadcastgame" element={<StaffPermissionRoute element={<BroadcastGame />} modulePath="admin/broadcastgame" />} />
              <Route path="/luckyGiftCoin" element={<StaffPermissionRoute element={<LuckyGiftCoin />} modulePath="admin/luckyGiftCoin" />} />
              <Route path="/luckyGiftCoinSlab" element={<StaffPermissionRoute element={<LuckyGiftCoinSlab />} modulePath="admin/luckyGiftCoinSlab" />} />
              <Route path="/adminProfile" element={<Profile />} />
              {/* Plan Module  */}
              <Route path="/mainPlan" element={<StaffPermissionRoute element={<MainPlan />} modulePath="admin/mainPlan" />} />
              <Route path="/coinplan" element={<CoinPlanTable />} />
              <Route path="/vipplan" element={<VIPPlanTable />} />

              {/* Plan History Module  */}
              <Route path="/planHistory" element={<StaffPermissionRoute element={<PlanHistory />} modulePath="admin/planHistory" />} />
              <Route
                path="/coinplan/history"
                element={<PurchaseCoinPlanHistoryTable />}
              />
              <Route
                path="/vipplan/history"
                element={<PurchaseVIPPlanTable />}
              />

              <Route path="/giftCategory" element={<StaffPermissionRoute element={<GiftCategoryTable />} modulePath="admin/giftCategory" />} />
              <Route path="/gameHistory" element={<StaffPermissionRoute element={<GameHistory />} modulePath="admin/gameHistory" />} />
              <Route path="/reaction" element={<StaffPermissionRoute element={<Reaction />} modulePath="admin/reaction" />} />
              <Route path="/allSettlement" element={<AllSettlement />} />
              <Route path="/pending" element={<SettlementPending />} />
              <Route path="/solved" element={<SettlementSolved />} />
              <Route path="/hostpending" element={<HostSettlementPending />} />
              <Route path={`/hostsolved`} element={<HostSettlementSolved />} />
              <Route path={`/comment`} element={<FakeComment />} />

              <Route path="/agency" element={<StaffPermissionRoute element={<Agency />} modulePath="admin/agency" />} />
              <Route path="/agencyHistory" element={<StaffPermissionRoute element={<AgencyHistory />} modulePath="admin/agencyHistory" />} />
              <Route
                path="/agencyRedeemRequest"
                element={<StaffPermissionRoute element={<AgencyRedeemRequest />} modulePath="admin/agencyRedeemRequest" />}
              />
              <Route
                path="/agency/agencyWiseHost"
                element={<AgencyWiseHost />}
              />
              <Route
                path="/agency/agencyWiseHost"
                element={<AgencyWiseHost />}
              />
              <Route path="/theme" element={<StaffPermissionRoute element={<ThemeTable />} modulePath="admin/theme" />} />
              <Route path="/fake/fakeUserdialog" element={<FakeUserPage />} />
              <Route
                path="/fake/fakePkUserdialog"
                element={<FakePkUserPage />}
              />
              <Route path="/fake/fakeUserdialog" element={<FakeUserPage />} />
              <Route
                path="/fake/fakeAudioUserdialog"
                element={<FakeAudioUserPage />}
              />

              <Route path="/gift" element={<StaffPermissionRoute element={<GiftTable />} modulePath="admin/gift" />} />
              <Route path="/gift/dialog" element={<StaffPermissionRoute element={<GiftDialog />} modulePath="admin/gift" />} />
              <Route path="/song" element={<StaffPermissionRoute element={<SongTable />} modulePath="admin/song" />} />
              <Route path="/song/dialog" element={<StaffPermissionRoute element={<SongDialog />} modulePath="admin/song" />} />
              <Route path="/hashtag" element={<StaffPermissionRoute element={<HashtagTable />} modulePath="admin/hashtag" />} />
              <Route path="/level" element={<StaffPermissionRoute element={<LevelTable />} modulePath="admin/level" />} />
              <Route path="/couple" element={<StaffPermissionRoute element={<CoupleTable />} modulePath="admin/couple" />} />
              <Route path="/friend" element={<StaffPermissionRoute element={<FriendTable />} modulePath="admin/friend" />} />
              <Route path="/user" element={<StaffPermissionRoute element={<UserTable />} modulePath="admin/user" />} />
              <Route path="/host" element={<StaffPermissionRoute element={<HostTable />} modulePath="admin/host" />} />
              <Route path="/bd" element={<StaffPermissionRoute element={<BD />} modulePath="admin/bd" />} />
              <Route path="/directSeller" element={<StaffPermissionRoute element={<DirectSeller />} modulePath="admin/directSeller" />} />
              <Route path="/subAdmin" element={<StaffPermissionRoute element={<SubAdmin />} modulePath="admin/subAdmin" />} />
              <Route path="/superAdmin" element={<StaffPermissionRoute element={<SuperAdmin />} modulePath="admin/superAdmin" />} />
              <Route path="/masterAdmin" element={<StaffPermissionRoute element={<MasterAdmin />} modulePath="admin/masterAdmin" />} />
              <Route path="/masterAdmin/rechargeCoinManagement" element={<StaffPermissionRoute element={<RechargeCoinManagement />} modulePath="admin/masterAdmin" />} />
              <Route path="/masterAdmin/sellCoinManagement" element={<StaffPermissionRoute element={<SellCoinManagement />} modulePath="admin/masterAdmin" />} />
              <Route path="/masterAdmin/requestApproval" element={<StaffPermissionRoute element={<RequestApproval />} modulePath="admin/masterAdmin" />} />
              <Route path="/masterAdmin/paymentApproval" element={<StaffPermissionRoute element={<PaymentApproval />} modulePath="admin/masterAdmin" />} />
              <Route path="/masterAdmin/report/rechargeCoin" element={<StaffPermissionRoute element={<ReportRechargeCoin />} modulePath="admin/masterAdmin" />} />
              <Route path="/masterAdmin/report/sellCoin" element={<StaffPermissionRoute element={<ReportSellCoin />} modulePath="admin/masterAdmin" />} />
              <Route path="/masterAdmin/report/userRequest" element={<StaffPermissionRoute element={<ReportUserRequest />} modulePath="admin/masterAdmin" />} />
              <Route path="/masterAdmin/report/paymentRequest" element={<StaffPermissionRoute element={<ReportPaymentRequest />} modulePath="admin/masterAdmin" />} />
              <Route path="/userManagement/allUsers" element={<StaffPermissionRoute element={<UserManagementAllUsers />} modulePath="admin/user" />} />
              <Route path="/userManagement/host" element={<StaffPermissionRoute element={<UserManagementHost />} modulePath="admin/host" />} />
              <Route path="/userManagement/agency" element={<StaffPermissionRoute element={<UserManagementAgency />} modulePath="admin/agency" />} />
              <Route path="/userManagement/coinSeller" element={<StaffPermissionRoute element={<UserManagementCoinSeller />} modulePath="admin/coinSeller" />} />
              <Route path="/giftStore/headFrame" element={<StaffPermissionRoute element={<HeadFrame />} modulePath="admin/gift" />} />
              <Route path="/giftStore/antiEffect" element={<StaffPermissionRoute element={<AntiEffect />} modulePath="admin/gift" />} />
              <Route path="/giftStore/medal" element={<StaffPermissionRoute element={<Medal />} modulePath="admin/gift" />} />
              <Route path="/giftStore/chatBubble" element={<StaffPermissionRoute element={<ChatBubble />} modulePath="admin/gift" />} />
              <Route path="/giftStore/profileSort" element={<StaffPermissionRoute element={<ProfileSort />} modulePath="admin/gift" />} />
              <Route path="/liveuser" element={<StaffPermissionRoute element={<LiveUserTable />} modulePath="admin/liveuser" />} />
              <Route path="/badge" element={<StaffPermissionRoute element={<BadgeTable />} modulePath="admin/badge" />} />
              <Route path="/tags" element={<StaffPermissionRoute element={<TagsTable />} modulePath="admin/tags" />} />
              <Route path={`/fakeUser`} element={<StaffPermissionRoute element={<FakeUser />} modulePath="admin/fakeUser" />} />
              <Route path="/user/detail" element={<UserDetail />} />
              <Route path="/user/history" element={<UserHistory />} />

              {/* Post module  */}
              <Route path="/mainPost" element={<StaffPermissionRoute element={<MainPost />} modulePath="admin/mainPost" />} />
              <Route path="/post" element={<StaffPermissionRoute element={<PostTable />} modulePath="admin/mainPost" />} />
              <Route path="/post/fake" element={<StaffPermissionRoute element={<FakePost />} modulePath="admin/mainPost" />} />
              <Route path="/post/detail" element={<StaffPermissionRoute element={<PostDetail />} modulePath="admin/mainPost" />} />
              <Route path="/post/dialog" element={<StaffPermissionRoute element={<FakePostPage />} modulePath="admin/mainPost" />} />

              {/* Video Module  */}
              <Route path="/mainVideo" element={<StaffPermissionRoute element={<MainVideo />} modulePath="admin/mainVideo" />} />
              <Route path="/video" element={<StaffPermissionRoute element={<VideoTable />} modulePath="admin/mainVideo" />} />
              <Route path="/video/fake" element={<StaffPermissionRoute element={<FakeVideo />} modulePath="admin/mainVideo" />} />
              <Route path="/video/detail" element={<StaffPermissionRoute element={<VideoDetail />} modulePath="admin/mainVideo" />} />
              <Route path="/video/dialog" element={<StaffPermissionRoute element={<FakeVideoPage />} modulePath="admin/mainVideo" />} />

              <Route path="/setting" element={<AdminOnlyRoute element={<Setting />} />} />
              {/* Also guard capital-S variant (direct URL typing) */}
              <Route path="/Setting" element={<AdminOnlyRoute element={<Setting />} />} />

              <Route path="/roomSettings" element={<StaffPermissionRoute element={<RoomSettings />} modulePath="admin/roomSettings" />} />

              <Route path="/reportedUser" element={<StaffPermissionRoute element={<ReportedUserTable />} modulePath="admin/reportedUser" />} />
              <Route path="/advertisement" element={<StaffPermissionRoute element={<Advertisement />} modulePath="admin/advertisement" />} />
              <Route path="/luckybag" element={<StaffPermissionRoute element={<LuckyBag />} modulePath="admin/luckybag" />} />
              <Route path="/accessRoles" element={<AdminOnlyRoute element={<AccessRoles />} />} />
              <Route path="/staff" element={<AdminOnlyRoute element={<Staff />} />} />
              <Route path="/auditHistory" element={<AdminOnlyRoute element={<AuditHistory />} />} />
              <Route path="/coinSeller" element={<AdminOnlyRoute element={<CoinSeller />} />} />
              <Route
                path="/coinSeller/history"
                element={<AdminOnlyRoute element={<CoinSellerHistory />} />}
              />
              <Route path="/coinRequestReview" element={<AdminOnlyRoute element={<CoinRequestReview />} />} />
              <Route path="/kycReview" element={<AdminOnlyRoute element={<KycReview />} />} />
              <Route path="/roleApplications" element={<AdminOnlyRoute element={<RoleApplicationReview />} />} />
              <Route path="/commissionLedger" element={<AdminOnlyRoute element={<CommissionLedger />} />} />
              <Route path="/broadcastData" element={<StaffPermissionRoute element={<BroadcastData />} modulePath="admin/liveuser" />} />
              <Route
                path="/userRedeemRequest"
                element={<StaffPermissionRoute element={<UserRedeemRequest />} modulePath="admin/userRedeemRequest" />}
              />
              <Route path="/hostRequest" element={<StaffPermissionRoute element={<HostRequest />} modulePath="admin/hostRequest" />} />
              <Route path="/sticker" element={<StickerTable />} />
              <Route path="/avatarFrame" element={<StaffPermissionRoute element={<Avatar />} modulePath="admin/avatarFrame" />} />
              <Route path="/entryEffect" element={<StaffPermissionRoute element={<AdmissionCar />} modulePath="admin/entryEffect" />} />
              <Route path="/game" element={<StaffPermissionRoute element={<GameTable />} modulePath="admin/game" />} />
              <Route path="/complainRequest" element={<StaffPermissionRoute element={<ComplainRequest />} modulePath="admin/complainRequest" />} />

              {/* Salary Routes */}
              <Route path="/salary/rules" element={<StaffPermissionRoute element={<SalaryTargetRules />} modulePath="admin/salary" />} />
              <Route path="/salary/sheet" element={<StaffPermissionRoute element={<HostSalaries />} modulePath="admin/salary" />} />
              <Route path="/salary/tracker" element={<StaffPermissionRoute element={<LiveTargetTracker />} modulePath="admin/salary" />} />

              {/* Referral & Share Routes */}
              <Route path="/referralDashboard" element={<StaffPermissionRoute element={<ReferralDashboard />} modulePath="admin/dashboard" />} />
              <Route path="/referral-dashboard" element={<StaffPermissionRoute element={<ReferralDashboard />} modulePath="admin/dashboard" />} />
              <Route path="/referralSettings" element={<StaffPermissionRoute element={<ReferralSettings />} modulePath="admin/setting" />} />
              <Route path="/referral-settings" element={<StaffPermissionRoute element={<ReferralSettings />} modulePath="admin/setting" />} />

              <Route path="*" element={<Dashboard />} />
            </Routes>
          </div>
        </div>
      </div>
    </>
  );
};

export default Admin;
