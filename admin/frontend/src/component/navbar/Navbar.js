import React, { useEffect } from 'react';

// routing
import { NavLink as Link } from 'react-router-dom';

// alert
import { warning } from '../../util/Alert';

// redux
import { useDispatch } from 'react-redux';

// types
import { UNSET_ADMIN } from '../../store/admin/types';
import { ReactComponent as Settlement } from '../../assets/images/settlement.svg';
import { ReactComponent as HostSettleMent } from '../../assets/images/hostSettlement.svg';

// jquery
import $ from 'jquery';
import { useNavigate } from 'react-router-dom';
import { projectName } from '../../util/Config';

// ─── Permission Helper ───────────────────────────────────────────────────────
// Returns the staffInfo permissions object if logged in as staff, else null
const getStaffPermissions = () => {
  try {
    const raw = sessionStorage.getItem('staffInfo');
    if (!raw) return null;
    const info = JSON.parse(raw);
    return info?.permissions || null;
  } catch {
    return null;
  }
};

// Check if a staff has List access to a module path (e.g. "admin/dashboard")
const canView = (permissions, modulePath) => {
  if (!permissions) return true; // Admin — show all
  return permissions[modulePath]?.List === true;
};

// Check if at least one sub-module in a group is visible
const canViewAny = (permissions, modulePaths) => {
  if (!permissions) return true;
  return modulePaths.some((p) => permissions[p]?.List === true);
};

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const staffPerms = getStaffPermissions();
  const preventAnchorNavigation = (event) => event.preventDefault();

  const handleLogout = () => {
    const data = warning();
    data.then((isLogout) => {
      if (isLogout) {
        dispatch({ type: UNSET_ADMIN });
        sessionStorage.removeItem('staffInfo');
        navigate('/');
      }
    });
  };

  useEffect(() => {
    $('').addClass('submenu-margin');
  }, []);

  return (
    <>
      <div className="page-sidebar">
        <Link to="/admin/dashboard">
          <span className="logo text-danger text-capitalize">
            {projectName}
          </span>
        </Link>
        <ul className="list-unstyled accordion-menu">

          {canView(staffPerms, 'admin/dashboard') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Dashboard">
              <Link to="/admin/dashboard" className="nav-link">
                <span className="sidenav__icon">
                  <i data-feather="activity"></i>
                </span>
                Dashboard
              </Link>
            </li>
          )}

          {/* Salary Management Group */}
          {canViewAny(staffPerms, ['admin/salary']) && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Salary Management" className="pointer-cursor">
              <a href="#!" onClick={preventAnchorNavigation} className="add-collapse-margin" style={{ marginLeft: 0 }}>
                <span className="sidenav__icon"><i className="fas fa-money-check-alt"></i></span>
                Salary Management
                <i className="fas fa-chevron-right dropdown-icon"></i>
              </a>
              <ul className="">
                <li>
                  <Link to="/admin/salary/rules" className="nav-link">
                    <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                    Salary Target Rules
                  </Link>
                </li>
                <li>
                  <Link to="/admin/salary/sheet" className="nav-link">
                    <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                    Host Salaries
                  </Link>
                </li>
                <li>
                  <Link to="/admin/salary/tracker" className="nav-link">
                    <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                    Live Target Tracker
                  </Link>
                </li>
              </ul>
            </li>
          )}

          {canView(staffPerms, 'admin/banner') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Banner">
              <Link to="/admin/banner" className="nav-link">
                <span className="sidenav__icon">
                  <i data-feather="image"></i>
                </span>
                Banner
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/broadcastgift') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Broadcast Gift">
              <Link to="/admin/broadcastgift" className="nav-link">
                <span className="sidenav__icon">
                  <i data-feather="image"></i>
                </span>
                Broadcast Gift
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/broadcastgame') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Broadcast Game">
              <Link to="/admin/broadcastgame" className="nav-link">
                <span className="sidenav__icon">
                  <i data-feather="image"></i>
                </span>
                Broadcast Game
              </Link>
            </li>
          )}

          {canViewAny(staffPerms, ['admin/user', 'admin/fakeUser', 'admin/liveuser']) && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="User" className="pointer-cursor">
              <a href="#!" onClick={preventAnchorNavigation} className="add-collapse-margin" style={{ marginLeft: 0 }}>
                <span className="sidenav__icon"><i data-feather="users"></i></span>
                Users
                <i className="fas fa-chevron-right dropdown-icon"></i>
              </a>
              <ul className="">
                {canView(staffPerms, 'admin/user') && (
                  <li><Link to="/admin/user" className="nav-link"><i className="far fa-circle"></i>Real</Link></li>
                )}
                {canView(staffPerms, 'admin/fakeUser') && (
                  <li><Link to="/admin/fakeUser" className="nav-link"><i className="far fa-circle"></i>Fake</Link></li>
                )}
                {canView(staffPerms, 'admin/liveuser') && (
                  <li><Link to="/admin/liveuser" className="nav-link"><i className="far fa-circle"></i>Live</Link></li>
                )}
              </ul>
            </li>
          )}

          {canViewAny(staffPerms, ['admin/agency', 'admin/agencyHistory', 'admin/agencyRedeemRequest']) && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Agency" className="pointer-cursor">
              <a href="#!" onClick={preventAnchorNavigation} className="add-collapse-margin" style={{ marginLeft: 0 }}>
                <span className="sidenav__icon"><i data-feather="image"></i></span>
                Agency
                <i className="fas fa-chevron-right dropdown-icon"></i>
              </a>
              <ul className="">
                {canView(staffPerms, 'admin/agency') && (
                  <li><Link to="/admin/agency" className="nav-link"><i className="far fa-circle"></i>Agency</Link></li>
                )}
                {canView(staffPerms, 'admin/agencyHistory') && (
                  <li><Link to="/admin/agencyHistory" className="nav-link"><i className="far fa-circle"></i>Agency History</Link></li>
                )}
                {canView(staffPerms, 'admin/agencyRedeemRequest') && (
                  <li><Link to="/admin/agencyRedeemRequest" className="nav-link"><i className="far fa-circle"></i>Agency Redeem</Link></li>
                )}
              </ul>
            </li>
          )}

          {canView(staffPerms, 'admin/hostRequest') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Host Request">
              <Link to="/admin/hostRequest" className="nav-link">
                <span className="sidenav__icon"><i data-feather="user-check"></i></span>
                Host Request
              </Link>
            </li>
          )}

          {!staffPerms && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Coin Seller">
              <Link to="/admin/coinSeller" className="nav-link">
                <span className="sidenav__icon"><i data-feather="dollar-sign"></i></span>
                Coin Seller
              </Link>
            </li>
          )}

          {canViewAny(staffPerms, [
            'admin/user', 'admin/host', 'admin/agency',
            'admin/bd', 'admin/directSeller', 'admin/coinSeller', 'admin/subAdmin',
            'admin/superAdmin', 'admin/masterAdmin'
          ]) && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="User Management" className="pointer-cursor">
              <a href="#!" onClick={preventAnchorNavigation} className="add-collapse-margin" style={{ marginLeft: 0 }}>
                <span className="sidenav__icon"><i data-feather="users"></i></span>
                User Management
                <i className="fas fa-chevron-right dropdown-icon"></i>
              </a>
              <ul className="">
                {canView(staffPerms, 'admin/user') && (
                  <li>
                    <Link to="/admin/userManagement/allUsers" className="nav-link">
                      <i className="fas fa-users" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                      All Users
                    </Link>
                  </li>
                )}
                {canView(staffPerms, 'admin/host') && (
                  <li>
                    <Link to="/admin/userManagement/host" className="nav-link">
                      <i className="fas fa-users" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                      Host
                    </Link>
                  </li>
                )}
                {canView(staffPerms, 'admin/agency') && (
                  <li>
                    <Link to="/admin/userManagement/agency" className="nav-link">
                      <i className="fas fa-users" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                      Agency
                    </Link>
                  </li>
                )}
                {canView(staffPerms, 'admin/bd') && (
                  <li>
                    <Link to="/admin/bd" className="nav-link">
                      <i className="fas fa-users" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                      BD
                    </Link>
                  </li>
                )}

                {/* Seller Center nested menu */}
                {canViewAny(staffPerms, ['admin/directSeller', 'admin/coinSeller']) && (
                  <li className="pointer-cursor">
                    <a href="#!" onClick={preventAnchorNavigation} className="nav-link d-flex justify-content-between align-items-center" style={{ paddingLeft: '15px' }}>
                      <span className="d-flex align-items-center">
                        <span style={{ marginRight: '15px', fontSize: '18px', lineHeight: '1' }}>•</span>
                        Seller Center
                      </span>
                      <i className="fas fa-chevron-right dropdown-icon" style={{ fontSize: '10px' }}></i>
                    </a>
                    <ul className="" style={{ paddingLeft: '15px' }}>
                      {canView(staffPerms, 'admin/directSeller') && (
                        <li>
                          <Link to="/admin/directSeller" className="nav-link">
                            <i className="fas fa-users" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                            Direct Seller
                          </Link>
                        </li>
                      )}
                      {(!staffPerms || canView(staffPerms, 'admin/coinSeller')) && (
                        <li>
                          <Link to="/admin/userManagement/coinSeller" className="nav-link">
                            <i className="fas fa-users" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                            Coin Seller
                          </Link>
                        </li>
                      )}
                    </ul>
                  </li>
                )}

                {canView(staffPerms, 'admin/subAdmin') && (
                  <li>
                    <Link to="/admin/subAdmin" className="nav-link">
                      <i className="fas fa-users" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                      Sub Admin
                    </Link>
                  </li>
                )}
                {canView(staffPerms, 'admin/superAdmin') && (
                  <li>
                    <Link to="/admin/superAdmin" className="nav-link">
                      <i className="fas fa-users" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                      Country Manager
                    </Link>
                  </li>
                )}

                {/* Master Admin nested menu */}
                {canView(staffPerms, 'admin/masterAdmin') && (
                  <li className="pointer-cursor">
                    <a href="#!" onClick={preventAnchorNavigation} className="nav-link d-flex justify-content-between align-items-center" style={{ paddingLeft: '15px' }}>
                      <span className="d-flex align-items-center">
                        <span style={{ marginRight: '15px', fontSize: '18px', lineHeight: '1' }}>•</span>
                        Master Admin
                      </span>
                      <i className="fas fa-chevron-right dropdown-icon" style={{ fontSize: '10px' }}></i>
                    </a>
                    <ul className="" style={{ paddingLeft: '15px' }}>
                      <li>
                        <Link to="/admin/masterAdmin/rechargeCoinManagement" className="nav-link">
                          <i className="fas fa-coins" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                          Recharge Coin Management
                        </Link>
                      </li>
                      <li>
                        <Link to="/admin/masterAdmin/sellCoinManagement" className="nav-link">
                          <i className="fas fa-hand-holding-usd" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                          Sell Coin Management
                        </Link>
                      </li>
                      <li>
                        <Link to="/admin/masterAdmin/requestApproval" className="nav-link">
                          <i className="fas fa-clipboard-check" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                          Request Approval
                        </Link>
                      </li>
                      <li>
                        <Link to="/admin/masterAdmin/paymentApproval" className="nav-link">
                          <i className="fas fa-file-invoice-dollar" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                          Payment Approval
                        </Link>
                      </li>
                      <li className="pointer-cursor">
                        <a href="#!" onClick={preventAnchorNavigation} className="nav-link d-flex justify-content-between align-items-center" style={{ paddingLeft: '15px' }}>
                          <span className="d-flex align-items-center">
                            <i className="fas fa-magic" style={{ marginRight: '10px', fontSize: '13px', color: '#ffb300' }}></i>
                            Assets & Store (Upload)
                          </span>
                          <i className="fas fa-chevron-right dropdown-icon" style={{ fontSize: '10px' }}></i>
                        </a>
                        <ul className="" style={{ paddingLeft: '15px' }}>
                          <li>
                            <Link to="/admin/avatarFrame" className="nav-link">
                              <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '10px' }}></i>
                              Avatar Frames
                            </Link>
                          </li>
                          <li>
                            <Link to="/admin/entryEffect" className="nav-link">
                              <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '10px' }}></i>
                              Entry Effects (SVGA)
                            </Link>
                          </li>
                          <li>
                            <Link to="/admin/badge" className="nav-link">
                              <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '10px' }}></i>
                              Badges
                            </Link>
                          </li>
                          <li>
                            <Link to="/admin/level" className="nav-link">
                              <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '10px' }}></i>
                              Levels
                            </Link>
                          </li>
                          <li>
                            <Link to="/admin/theme" className="nav-link">
                              <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '10px' }}></i>
                              Themes
                            </Link>
                          </li>
                        </ul>
                      </li>
                      <li className="pointer-cursor">
                        <a href="#!" onClick={preventAnchorNavigation} className="nav-link d-flex justify-content-between align-items-center" style={{ paddingLeft: '15px' }}>
                          <span className="d-flex align-items-center">
                            <i className="fas fa-chart-bar" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                            Report
                          </span>
                          <i className="fas fa-chevron-right dropdown-icon" style={{ fontSize: '10px' }}></i>
                        </a>
                        <ul className="" style={{ paddingLeft: '15px' }}>
                          <li>
                            <Link to="/admin/masterAdmin/report/rechargeCoin" className="nav-link">
                              <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '10px' }}></i>
                              Recharge Coin
                            </Link>
                          </li>
                          <li>
                            <Link to="/admin/masterAdmin/report/sellCoin" className="nav-link">
                              <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '10px' }}></i>
                              sell Coin
                            </Link>
                          </li>
                          <li>
                            <Link to="/admin/masterAdmin/report/userRequest" className="nav-link">
                              <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '10px' }}></i>
                              User Request
                            </Link>
                          </li>
                          <li>
                            <Link to="/admin/masterAdmin/report/paymentRequest" className="nav-link">
                              <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '10px' }}></i>
                              Payment Request
                            </Link>
                          </li>
                        </ul>
                      </li>
                    </ul>
                  </li>
                )}
              </ul>
            </li>
          )}

          {canView(staffPerms, 'admin/gift') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Country Manager Gift Store" className="pointer-cursor">
              <a href="#!" onClick={preventAnchorNavigation} className="add-collapse-margin" style={{ marginLeft: 0 }}>
                <span className="sidenav__icon"><i className="fas fa-gift"></i></span>
                Country Manager Gift Store
                <i className="fas fa-chevron-right dropdown-icon"></i>
              </a>
              <ul className="">
                <li>
                  <Link to="/admin/giftStore/headFrame" className="nav-link">
                    <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                    Head Frame
                  </Link>
                </li>
                <li>
                  <Link to="/admin/giftStore/antiEffect" className="nav-link">
                    <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                    Anti Effect
                  </Link>
                </li>
                <li>
                  <Link to="/admin/giftStore/medal" className="nav-link">
                    <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                    Medal
                  </Link>
                </li>
                <li>
                  <Link to="/admin/giftStore/chatBubble" className="nav-link">
                    <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                    Chat Bubble
                  </Link>
                </li>
                <li>
                  <Link to="/admin/giftStore/profileSort" className="nav-link">
                    <i className="far fa-circle" style={{ marginRight: '10px', fontSize: '13px' }}></i>
                    Profile Sort
                  </Link>
                </li>
              </ul>
            </li>
          )}

          {canView(staffPerms, 'admin/userRedeemRequest') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Redeem" className="pointer-cursor">
              <Link to="/admin/userRedeemRequest" className="nav-link">
                <span className="sidenav__icon"><i data-feather="key"></i></span>
                User Redeem
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/mainPlan') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Plan" className="pointer-cursor">
              <Link to="/admin/mainPlan" className="nav-link">
                <span className="sidenav__icon"><i data-feather="layout"></i></span>
                Plan
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/badge') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Badges" className="pointer-cursor">
              <Link to="/admin/badge" className="nav-link">
                <span className="sidenav__icon"><i data-feather="layout"></i></span>
                Badges
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/tags') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Tags" className="pointer-cursor">
              <Link to="/admin/tags" className="nav-link">
                <span className="sidenav__icon"><i data-feather="layout"></i></span>
                Tags
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/planHistory') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Purchase Plan History" className="pointer-cursor">
              <Link to="/admin/planHistory" className="nav-link">
                <span className="sidenav__icon"><i data-feather="clock"></i></span>
                Plan History
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/game') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Game History">
              <Link to="/admin/game" className="nav-link" style={{ display: 'flex' }}>
                <span className="sidenav__icon" style={{ display: 'flex', alignItems: 'center' }}>
                  <i className="far fa-gamepad" style={{ fontSize: '23px' }}></i>
                </span>
                <span> Game</span>
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/gameHistory') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Game History">
              <Link to="/admin/gameHistory" className="nav-link">
                <span className="sidenav__icon"><i data-feather="hash"></i></span>
                Game History
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/liveuser') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Broadcast Data">
              <Link to="/admin/broadcastData" className="nav-link">
                <span className="sidenav__icon"><i data-feather="radio"></i></span>
                Broadcast Data
              </Link>
            </li>
          )}

          {canViewAny(staffPerms, ['admin/giftCategory', 'admin/gift', 'admin/luckyGiftCoin', 'admin/luckyGiftCoinSlab']) && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Gift" className="pointer-cursor">
              <a href="#!" onClick={preventAnchorNavigation} className="add-collapse-margin" style={{ marginLeft: 0 }}>
                <span className="sidenav__icon"><i data-feather="gift"></i></span>
                Gift
                <i className="fas fa-chevron-right dropdown-icon"></i>
              </a>
              <ul className="">
                {canView(staffPerms, 'admin/giftCategory') && (
                  <li>
                    <Link to="/admin/giftCategory" className="nav-link" onClick={() => sessionStorage.removeItem('GiftClick')}>
                      <i className="far fa-circle"></i>Category
                    </Link>
                  </li>
                )}
                {canView(staffPerms, 'admin/gift') && (
                  <li>
                    <Link to="/admin/gift" className="nav-link" onClick={() => sessionStorage.setItem('GiftClick', true)}>
                      <i className="far fa-circle"></i>Gift
                    </Link>
                  </li>
                )}
                {canView(staffPerms, 'admin/luckyGiftCoin') && (
                  <li>
                    <Link to="/admin/luckyGiftCoin" className="nav-link">
                      <i className="far fa-circle"></i>Lucky Gift Coin
                    </Link>
                  </li>
                )}
                {canView(staffPerms, 'admin/luckyGiftCoinSlab') && (
                  <li>
                    <Link to="/admin/luckyGiftCoinSlab" className="nav-link">
                      <i className="far fa-circle"></i>Lucky Gift Coin Slab
                    </Link>
                  </li>
                )}
              </ul>
            </li>
          )}

          {canView(staffPerms, 'admin/luckybag') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Lucky Bag">
              <Link to="/admin/luckybag" className="nav-link" style={{ display: 'flex' }}>
                <span className="sidenav__icon" style={{ display: 'flex', alignItems: 'center' }}>
                  <i className="far fa-envelope-open" style={{ fontSize: '23px' }}></i>
                </span>
                <span>Lucky Bag</span>
              </Link>
            </li>
          )}


          {canView(staffPerms, 'admin/reaction') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Reaction">
              <Link to="/admin/reaction" className="nav-link" style={{ display: 'flex' }}>
                <span className="sidenav__icon" style={{ display: 'flex', alignItems: 'center' }}>
                  <i className="far fa-smile-wink" style={{ fontSize: '23px' }} />
                </span>
                Reaction
              </Link>
            </li>
          )}

          {canViewAny(staffPerms, ['admin/entryEffect', 'admin/avatarFrame']) && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Store" className="pointer-cursor">
              <a href="#!" onClick={preventAnchorNavigation} className="add-collapse-margin" style={{ marginLeft: 0 }}>
                <span className="sidenav__icon"><i data-feather="loader"></i></span>
                Store
                <i className="fas fa-chevron-right dropdown-icon"></i>
              </a>
              <ul className="">
                {canView(staffPerms, 'admin/entryEffect') && (
                  <li>
                    <Link to="/admin/entryEffect" className="nav-link" onClick={() => sessionStorage.removeItem('GiftClick')}>
                      <i className="far fa-circle"></i>Entry Effect
                    </Link>
                  </li>
                )}
                {canView(staffPerms, 'admin/avatarFrame') && (
                  <li>
                    <Link to="/admin/avatarFrame" className="nav-link" onClick={() => sessionStorage.setItem('GiftClick', true)}>
                      <i className="far fa-circle"></i>Avatar Frame
                    </Link>
                  </li>
                )}
              </ul>
            </li>
          )}

          {canView(staffPerms, 'admin/theme') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Theme">
              <Link to="/admin/theme" className="nav-link">
                <span className="sidenav__icon"><i data-feather="image"></i></span>
                Theme
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/song') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Song">
              <Link to="/admin/song" className="nav-link">
                <span className="sidenav__icon"><i data-feather="music"></i></span>
                Song
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/hashtag') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Hashtag">
              <Link to="/admin/hashtag" className="nav-link">
                <span className="sidenav__icon"><i data-feather="hash"></i></span>
                Hashtag
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/level') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Level">
              <Link to="/admin/level" className="nav-link">
                <span className="sidenav__icon"><i data-feather="bar-chart"></i></span>
                Level
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/couple') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="CP Manage">
              <Link to="/admin/couple" className="nav-link">
                <span className="sidenav__icon"><i data-feather="heart"></i></span>
                CP Manage
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/friend') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Friend Manage">
              <Link to="/admin/friend" className="nav-link">
                <span className="sidenav__icon"><i data-feather="users"></i></span>
                Friend Manage
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/mainPost') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Post" className="pointer-cursor">
              <Link to={'/admin/mainPost'} className="nav-link" style={{ marginLeft: 0 }}>
                <span className="sidenav__icon"><i data-feather="maximize"></i></span>
                Post
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/mainVideo') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Video" className="pointer-cursor">
              <Link to={'/admin/mainVideo'} className="nav-link" style={{ marginLeft: 0 }}>
                <span className="sidenav__icon"><i data-feather="film"></i></span>
                Video
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/reportedUser') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Video">
              <Link to="/admin/reportedUser" className="nav-link">
                <span className="sidenav__icon"><i data-feather="flag"></i></span>
                Reported User
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/complainRequest') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Complain">
              <Link to="/admin/complainRequest" className="nav-link">
                <span className="sidenav__icon"><i data-feather="help-circle"></i></span>
                Complain Request
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/advertisement') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Google Ad">
              <Link to="/admin/advertisement" className="nav-link">
                <span className="sidenav__icon"><i data-feather="book"></i></span>
                Google Ad
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/accessRoles') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Access Roles">
              <Link to="/admin/accessRoles" className="nav-link">
                <span className="sidenav__icon"><i data-feather="shield"></i></span>
                Access Roles
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/staff') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Staff">
              <Link to="/admin/staff" className="nav-link">
                <span className="sidenav__icon"><i data-feather="users"></i></span>
                Staff
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/auditHistory') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Audit History">
              <Link to="/admin/auditHistory" className="nav-link">
                <span className="sidenav__icon"><i data-feather="file-text"></i></span>
                Audit History
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/dashboard') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Share & Invite">
              <Link to="/admin/referral-dashboard" className="nav-link">
                <span className="sidenav__icon"><i data-feather="share-2"></i></span>
                Share & Invite
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/roomSettings') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Room Config">
              <Link to="/admin/roomSettings" className="nav-link">
                <span className="sidenav__icon"><i data-feather="sliders"></i></span>
                Room Config
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/setting') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Setting">
              <Link to="/admin/Setting" className="nav-link">
                <span className="sidenav__icon"><i data-feather="settings"></i></span>
                Setting
              </Link>
            </li>
          )}

          {canView(staffPerms, 'admin/adminProfile') && (
            <li data-bs-toggle="tooltip" data-bs-placement="top" title="Profile">
              <Link to="/admin/adminProfile" className="nav-link">
                <span className="sidenav__icon"><i data-feather="user"></i></span>
                Profile
              </Link>
            </li>
          )}

          <li data-bs-toggle="tooltip" data-bs-placement="top" title="Logout">
            <a
              href="#!"
              onClick={(event) => {
                event.preventDefault();
                handleLogout();
              }}
              className="add-collapse-margin cursor-pointer"
              role="button"
              tabIndex={0}
            >
              <span className="sidenav__icon"><i data-feather="log-out"></i></span>
              Logout
            </a>
          </li>

        </ul>
        <a
          href="#!"
          onClick={preventAnchorNavigation}
          id="sidebar-collapsed-toggle"
          style={{ opacity: 0, pointerEvents: 'none' }}
        >
          <i data-feather="arrow-right"></i>
        </a>
      </div>
    </>
  );
};
export default Navbar;
