import React from "react";
import { MdNotificationsActive } from "react-icons/md";

// images
import Card1 from "../../assets/images/card.jpeg";
import Card2 from "../../assets/images/card2.jpg";

// routing
import { Link, useLocation } from "react-router-dom";

// alert
import { warning } from "../../util/Alert";

// jquery
import $ from "jquery";

// redux
import { useDispatch, useSelector } from "react-redux";

// types
import { UNSET_ADMIN } from "../../store/admin/types";

//serverpath
import { resolveMediaUrl } from "../../util/Config";
import { connect } from "react-redux";

import { getProfile } from "../../store/admin/action";
import { useEffect, useState } from "react";

//modl

import { OPEN_NOTIFICATION_DIALOG } from "../../store/notification/types";
import NotificationDialog from "../dialog/NotificationDialog";


// ── Page Title Map: route path → display name ───────────────────────────────
const PAGE_TITLE_MAP = {
  '/admin/dashboard':           null,           // Dashboard — no title bar
  '/admin/banner':              'Banner',
  '/admin/luckyGiftCoin':       'Lucky Gift Coin',
  '/admin/luckyGiftCoinSlab':   'Lucky Gift Coin Slab',
  '/admin/luckybag':            'Lucky Bag',
  '/admin/adminProfile':        'Admin Profile',
  '/admin/mainPlan':            'Plans',
  '/admin/coinplan':            'Coin Plan',
  '/admin/vipplan':             'VIP Plan',
  '/admin/planHistory':         'Plan History',
  '/admin/coinplan/history':    'Coin Plan History',
  '/admin/vipplan/history':     'VIP Plan History',
  '/admin/giftCategory':        'Gift Category',
  '/admin/gift':                'Gift',
  '/admin/gift/dialog':         'Add Gift',
  '/admin/giftStore/headFrame': 'Gift Store / Head Frame',
  '/admin/giftStore/antiEffect': 'Gift Store / Anti Effect',
  '/admin/giftStore/medal':     'Gift Store / Medal',
  '/admin/giftStore/chatBubble': 'Gift Store / Chat Bubble',
  '/admin/giftStore/profileSort': 'Gift Store / Profile Sort',
  '/admin/song':                'Song',
  '/admin/song/dialog':         'Add Song',
  '/admin/hashtag':             'Hashtag',
  '/admin/level':               'Level',
  '/admin/user':                'Users',
  '/admin/user/detail':         'User Detail',
  '/admin/user/history':        'User History',
  '/admin/liveuser':            'Live Users',
  '/admin/badge':               'Badge',
  '/admin/tags':                'Tags',
  '/admin/fakeUser':            'Fake User',
  '/admin/fake/fakeUserdialog': 'Fake User Dialog',
  '/admin/fake/fakePkUserdialog':    'Fake PK User',
  '/admin/fake/fakeAudioUserdialog': 'Fake Audio User',
  '/admin/mainPost':            'Posts',
  '/admin/post':                'Post',
  '/admin/post/fake':           'Fake Post',
  '/admin/post/detail':         'Post Detail',
  '/admin/post/dialog':         'Add Fake Post',
  '/admin/mainVideo':           'Videos',
  '/admin/video':               'Video',
  '/admin/video/fake':          'Fake Video',
  '/admin/video/detail':        'Video Detail',
  '/admin/video/dialog':        'Add Fake Video',
  '/admin/setting':             'Settings',
  '/admin/Setting':             'Settings',
  '/admin/reportedUser':        'Reported Users',
  '/admin/advertisement':       'Advertisement',
  '/admin/accessRoles':         'Access Roles',
  '/admin/staff':               'Staff',
  '/admin/auditHistory':        'Audit History',
  '/admin/coinSeller':          'Coin Seller',
  '/admin/coinSeller/history':  'Coin Seller History',
  '/admin/userRedeemRequest':   'User Redeem Request',
  '/admin/hostRequest':         'Host Request',
  '/admin/sticker':             'Sticker',
  '/admin/avatarFrame':         'Avatar Frame',
  '/admin/entryEffect':         'Entry Effect',
  '/admin/game':                'Game',
  '/admin/gameHistory':         'Game History',
  '/admin/reaction':            'Reaction',
  '/admin/theme':               'Theme',
  '/admin/agency':              'Agency',
  '/admin/agencyHistory':       'Agency History',
  '/admin/agencyRedeemRequest': 'Agency Redeem Request',
  '/admin/agency/agencyWiseHost': 'Agency Wise Host',
  '/admin/allSettlement':       'All Settlement',
  '/admin/pending':             'Settlement Pending',
  '/admin/solved':              'Settlement Solved',
  '/admin/hostpending':         'Host Settlement Pending',
  '/admin/hostsolved':          'Host Settlement Solved',
  '/admin/complainRequest':     'Complain Request',
  '/admin/comment':             'Fake Comment',
};

// Returns display name for the current path, or auto-generates from path segment
const getPageTitle = (pathname) => {
  if (PAGE_TITLE_MAP.hasOwnProperty(pathname)) {
    return PAGE_TITLE_MAP[pathname];
  }
  // fallback: extract last segment and title-case it
  const segment = pathname.split('/').filter(Boolean).pop() || '';
  return segment
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
};
// ────────────────────────────────────────────────────────────────────────────

// Returns true if logged-in user is a Staff member
const isStaffLogin = () => {
  try {
    return !!sessionStorage.getItem('staffInfo');
  } catch {
    return false;
  }
};

const Topnav = (props) => {
  const [modalOpen, setModalOpen] = useState(false);
  const isStaff = isStaffLogin();
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);


  const handleClose = () => setModalOpen(false);

  const dispatch = useDispatch();
  const admin = useSelector((state) => state.admin.admin);

  useEffect(() => {
    dispatch(getProfile());
  }, [dispatch]);

  const handleDrawer = () => {
    $(".profile-drop-menu").toggleClass("show");
  };

  const closePopup = () => {
    $("body").removeClass("activity-sidebar-show");
  };

  const handleLogout = () => {
    const data = warning();
    data.then((isLogout) => {
      if (isLogout) {
        dispatch({ type: UNSET_ADMIN });
        window.location.href = "/";
      }
    });
  };

  const handleOpen = () => {
    dispatch({ type: OPEN_NOTIFICATION_DIALOG });
  };

  const handleSidebarToggle = (event) => {
    event.preventDefault();
    event.stopPropagation();
    document.body.classList.toggle("sidebar-hidden");
  };

  return (
    <>
      <div className="page-header">
        <nav className="navbar navbar-expand-lg d-flex justify-content-between">
          <div className="header-title flex-fill d-flex align-items-center">
            <a
              href="#!"
              id="sidebar-toggle"
              onClick={handleSidebarToggle}
              style={{ color: "#ffffff", fontSize: "20px", marginRight: "20px" }}
            >
              <i className="fas fa-bars"></i>
            </a>

            {pageTitle && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
              }}>
                <span style={{
                  color: '#ff3b82',
                  fontSize: '11px',
                  fontWeight: '500',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  opacity: 0.6,
                }}>
                  Admin
                </span>
                <span style={{ color: 'rgba(255,255,255,0.2)', margin: '0 10px', fontSize: '12px' }}>/</span>
                <span style={{
                  color: '#fff',
                  fontSize: '13px',
                  fontWeight: '500',
                  letterSpacing: '0.5px',
                }}>
                  {pageTitle}
                </span>
              </div>
            )}
          </div>

          <div className="d-flex align-items-center ">
            {/* Notification bell — Admin only, hidden for Staff */}
            {!isStaff && (
              <div className="col-xs-12 col-sm-12 mt-3 col-md-6 col-lg-8 float-left">
                <button
                  type="button"
                  className="btn waves-effect waves-light btn-danger btn-sm float-left"
                  onClick={handleOpen}
                >
                  <span className="icon_margin"><MdNotificationsActive size={20} /></span>
                </button>
              </div>
            )}
            <div className="flex-fill" id="headerNav">

              <ul className="navbar-nav">

                <li className="nav-item dropdown mb-2" onClick={handleDrawer}>
                  <a
                    className="nav-link profile-dropdown"
                    href="#!"
                    id="profileDropDown"
                    role="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <img
                      src={admin?.image ? resolveMediaUrl(admin?.image) : Card1}
                      alt="profile"
                      style={{ width: "30px", height: "30px" }}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = Card1;
                      }}
                    />

                  </a>
                  <div
                    className="dropdown-menu dropdown-menu-end profile-drop-menu"
                    aria-labelledby="profileDropDown"
                    style={{ right: 0, left: "auto" }}
                  >
                    <Link
                      className="dropdown-item"
                      to="/admin/adminProfile"
                      onClick={handleDrawer}
                    >
                      <i data-feather="user"></i>Profile
                    </Link>

                    {/* Settings — Admin only, hidden for Staff */}
                    {!isStaff && (
                      <>
                        <div className="dropdown-divider"></div>
                        <Link
                          className="dropdown-item"
                          to="/admin/setting"
                          onClick={handleDrawer}
                        >
                          <i data-feather="settings"></i>Settings
                        </Link>
                      </>
                    )}

                    <a
                      href="#!"
                      className="dropdown-item"
                      onClick={handleLogout}
                    >
                      <i data-feather="log-out"></i>Logout
                    </a>
                  </div>
                </li>

              </ul>
            </div></div>
        </nav>

        <NotificationDialog />
      </div>

      <div className="activity-sidebar-overlay"></div>

    </>
  );
};

export default connect(null, { getProfile })(Topnav);
