import React, { useState, useEffect } from "react";
import { apiInstanceFetch } from "../../util/api";
import { baseURL } from "../../util/Config";
import RoleAnalyticsChart from "../../component/phone/RoleAnalyticsChart";

const viewerQuery = (user) => {
  const id = user?._id || user?.id || "";
  const role = String(user?.roleType || user?.role || "bd").toLowerCase();
  if (!id) return "";
  return `&viewerId=${encodeURIComponent(id)}&role=${encodeURIComponent(role)}`;
};

export const BdPart = ({
  phoneScreen,
  setPhoneScreen,
  Toast,
  user,
}) => {
  const [bdNoticeTitle, setBdNoticeTitle] = useState("");
  const [bdNoticeBody, setBdNoticeBody] = useState("");
  const [bdNoticePriority, setBdNoticePriority] = useState("Incentive Alert");

  // ── Dynamic State ──────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [dynamicAgencies, setDynamicAgencies] = useState([]);
  const [dynamicAgencyApps, setDynamicAgencyApps] = useState([]);
  const [dynamicNoticeHistory, setDynamicNoticeHistory] = useState([]);
  const [dynamicCommissionRates, setDynamicCommissionRates] = useState(null);
  const [ledgerMonthFilter, setLedgerMonthFilter] = useState("current");

  // ── Analytics Dashboard State ──────────────────────────────────────────────
  const [bdPeriod, setBdPeriod] = useState("daily");
  const [bdAnalyticsData, setBdAnalyticsData] = useState(null);
  const [bdAnalyticsLoading, setBdAnalyticsLoading] = useState(false);

  useEffect(() => {
    if (phoneScreen === "bdAnalyticsDashboard") {
      setBdAnalyticsLoading(true);
      const uid = user?._id || user?.id || "";
      apiInstanceFetch
        .get(`dashboard/roleAnalytics?role=bd&userId=${encodeURIComponent(uid)}&period=${bdPeriod}`)
        .then((res) => {
          if (res && res.status) {
            setBdAnalyticsData(res);
          }
        })
        .catch(() => {})
        .finally(() => setBdAnalyticsLoading(false));
    }
  }, [phoneScreen, bdPeriod, user]);

  // ── Data Fetching ──────────────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);

    // 1. Fetch all agencies under this BD
    apiInstanceFetch.get(`agency/index?start=1&limit=100${viewerQuery(user)}`)
      .then((res) => {
        if (res && res.status && Array.isArray(res.data)) {
          setDynamicAgencies(res.data);
        }
      })
      .catch(() => {});

    // 2. Fetch pending agency applications (recruitment funnel)
    apiInstanceFetch.get("roleApplication/adminList")
      .then((res) => {
        if (res && res.status && Array.isArray(res.data)) {
          setDynamicAgencyApps(res.data.filter(app => app.requestedRole === "agency" || app.roleType === "agency"));
        }
      })
      .catch(() => {});

    // 3. Fetch commission rates
    apiInstanceFetch.get("commissionRate/get")
      .then((res) => {
        if (res && res.status && Array.isArray(res.data)) {
          setDynamicCommissionRates(res.data);
        } else if (res && res.commissionRate) {
          setDynamicCommissionRates(res.commissionRate);
        }
      })
      .catch(() => {});

    // 4. Fetch notification history for BD broadcasts
    apiInstanceFetch.get("notification")
      .then((res) => {
        if (res && res.status && Array.isArray(res.data)) {
          setDynamicNoticeHistory(res.data.slice(0, 20));
        } else if (res && Array.isArray(res.notification)) {
          setDynamicNoticeHistory(res.notification.slice(0, 20));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  // ── Media URL helper ───────────────────────────────────────────────────────
  const getMediaUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    const cleanPath = path.replace(/\\/g, "/");
    return `${baseURL}/${cleanPath.startsWith("/") ? cleanPath.slice(1) : cleanPath}`;
  };

  // ── Compute Stats from Dynamic Data ────────────────────────────────────────
  const activeAgencies = dynamicAgencies.filter(a => a.isActive !== false);
  const totalAgencies = activeAgencies.length;
  const totalHosts = activeAgencies.reduce((sum, a) => sum + (a.totalHost || 0), 0);
  const totalHostCoins = activeAgencies.reduce((sum, a) => sum + (a.currentHostCoin || 0), 0);
  const totalAgencyCoins = activeAgencies.reduce((sum, a) => sum + (a.currentCoin || a.rCoin || 0), 0);

  // BD override rate (3% default, or from commissionRate DB)
  const bdOverrideRate = (() => {
    if (Array.isArray(dynamicCommissionRates)) {
      const bdRate = dynamicCommissionRates.find(r => r.type === 3 || r.roleType === "bd");
      if (bdRate) return bdRate.amountPercentage || 3;
    }
    return 3;
  })();

  const bdOverrideIncome = (totalHostCoins * bdOverrideRate / 100 / 100).toFixed(2); // coins to USD
  const bdOverrideIncomeBDT = (parseFloat(bdOverrideIncome) * 120).toFixed(0);

  // ── Display State (no fallbacks - show empty if no data) ───────────────────
  const displayAgencies = activeAgencies;
  const displayApps = dynamicAgencyApps;
  const displayNotices = dynamicNoticeHistory;

  // ── Computed display values ────────────────────────────────────────────────
  const displayTotalAgencies = totalAgencies;
  const displayTotalHosts = totalHosts;
  const displayBdIncome = parseFloat(bdOverrideIncome) > 0 ? bdOverrideIncome : "0.00";
  const displayBdIncomeBDT = parseInt(bdOverrideIncomeBDT) > 0 ? bdOverrideIncomeBDT : "0";

  // Format helpers
  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" }) + ", " +
             d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    } catch { return dateStr; }
  };

  const formatCoin = (coins) => {
    if (!coins && coins !== 0) return "$0.00";
    const usd = (coins / 100).toFixed(2);
    return `$${usd} USD`;
  };

  const formatJoinDate = (dateStr) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      return `Joined ${d.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" })}`;
    } catch { return ""; }
  };

  // ── Guard ──────────────────────────────────────────────────────────────────
  if (
    phoneScreen !== "bdAgencyBoard" &&
    phoneScreen !== "agencyRecruitment" &&
    phoneScreen !== "bdBroadcast" &&
    phoneScreen !== "bdCommissionLedger" &&
    phoneScreen !== "bdAnalyticsDashboard"
  ) {
    return null;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {/* Loading Indicator */}
      {loading && (
        <div style={{ textAlign: "center", padding: "8px", fontSize: "10px", color: "#747d8c" }}>
          <i className="fas fa-spinner fa-spin me-1"></i> Loading live data...
        </div>
      )}

      {/* 0. BD Dedicated Deep Analytics Dashboard with Interactive Graphs */}
      {phoneScreen === "bdAnalyticsDashboard" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              BD NETWORK ANALYTICS & INSIGHTS
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          {/* Quick Metrics Bar */}
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "14px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              border: "1px solid #f1f2f6",
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>Hierarchy Overview</span>
              <span style={{ fontSize: "8px", fontWeight: "700", color: "#10ac84", backgroundColor: "#d1fae5", padding: "2px 6px", borderRadius: "6px" }}>
                3% BD Override Active
              </span>
            </div>
            <div className="row g-2 text-center">
              <div className="col-3">
                <div style={{ fontSize: "7.5px", color: "#747d8c" }}>Agencies</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#2f3542" }}>
                  {bdAnalyticsData?.summary?.totalAgencies || displayTotalAgencies}
                </div>
                <div style={{ fontSize: "6.5px", color: "#10ac84" }}>
                  {bdAnalyticsData?.summary?.activeAgencies || displayTotalAgencies} Active
                </div>
              </div>
              <div className="col-3">
                <div style={{ fontSize: "7.5px", color: "#747d8c" }}>Hosts</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#6c5ce7" }}>
                  {bdAnalyticsData?.summary?.totalHosts || displayTotalHosts}
                </div>
                <div style={{ fontSize: "6.5px", color: "#a29bfe" }}>Under Network</div>
              </div>
              <div className="col-3">
                <div style={{ fontSize: "7.5px", color: "#747d8c" }}>Total Diamonds</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#0984e3" }}>
                  {(bdAnalyticsData?.summary?.totalDiamonds || totalHostCoins).toLocaleString()}
                </div>
                <div style={{ fontSize: "6.5px", color: "#74b9ff" }}>Generated</div>
              </div>
              <div className="col-3">
                <div style={{ fontSize: "7.5px", color: "#747d8c" }}>BD Earnings</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#10ac84" }}>
                  ৳{(bdAnalyticsData?.summary?.bdCommissionBDT || displayBdIncomeBDT).toLocaleString()}
                </div>
                <div style={{ fontSize: "6.5px", color: "#10ac84" }}>
                  ${bdAnalyticsData?.summary?.bdCommissionUSD || displayBdIncome} USD
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Chart */}
          <RoleAnalyticsChart
            title="Agency Network Diamond Turnover"
            subtitle={`Visual ${bdPeriod} diamond stream production`}
            period={bdPeriod}
            onPeriodChange={(p) => setBdPeriod(p)}
            labels={bdAnalyticsData?.chartData?.labels || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
            data={bdAnalyticsData?.chartData?.volumeSeries || [12000, 18000, 15000, 26000, 22000, 31000, 39000]}
            metricName="Diamonds"
            theme="emerald"
            loading={bdAnalyticsLoading}
            extraKpis={
              <div className="d-flex justify-content-between align-items-center" style={{ fontSize: "8.5px" }}>
                <span style={{ color: "#747d8c" }}>
                  Period BD Commission: <strong style={{ color: "#10ac84" }}>৳{((bdAnalyticsData?.chartData?.volumeSeries ? bdAnalyticsData.chartData.volumeSeries.reduce((a, b) => a + b, 0) : 163000) * 0.03 * 1.2).toFixed(0)} BDT</strong>
                </span>
                <span style={{ color: "#3867d6", fontWeight: "700" }}>Live Aggregated 📈</span>
              </div>
            }
          />

          {/* Top Agencies Performance Roster */}
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "16px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              border: "1px solid #f1f2f6",
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", margin: 0 }}>
                Top Agencies Contribution ({bdAnalyticsData?.breakdown?.length || displayAgencies.length})
              </h6>
              <span style={{ fontSize: "8px", color: "#747d8c" }}>Ranked by Diamonds</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {(bdAnalyticsData?.breakdown || displayAgencies).map((ag, idx) => {
                const name = ag.name || "Agency";
                const code = ag.code || ag.agencyCode || ag.uniqueId || idx + 1;
                const hostsCount = ag.hostCount || ag.totalHost || 0;
                const dia = ag.diamonds || ag.currentHostCoin || 0;
                return (
                  <div key={ag.id || ag._id || idx} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <span style={{ fontSize: "10px", fontWeight: "800", color: "#2f3542" }}>
                          #{idx + 1} {name} (AGE-{code})
                        </span>
                        <div style={{ fontSize: "7.5px", color: "#747d8c" }}>
                          👥 {hostsCount} active hosts in network
                        </div>
                      </div>
                      <div className="text-end">
                        <strong style={{ fontSize: "10.5px", color: "#10ac84" }}>
                          {Number(dia).toLocaleString()} 💎
                        </strong>
                        <div style={{ fontSize: "7px", color: "#747d8c" }}>
                          Override: +৳{(dia * 0.03 * 1.2).toFixed(0)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {(bdAnalyticsData?.breakdown?.length === 0 || (!bdAnalyticsData?.breakdown && displayAgencies.length === 0)) && (
                <div style={{ textAlign: "center", padding: "16px", color: "#747d8c", fontSize: "10px" }}>
                  No agency data yet. Recruit agencies to build your network!
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* 1. BD Agency Network Board */}
      {phoneScreen === "bdAgencyBoard" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              BD AGENCY NETWORK BOARD
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "16px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              border: "1px solid #f1f2f6",
            }}
          >
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "8px" }}>
              Network Overview
            </h6>
            <div className="row g-2 mb-2">
              <div className="col-4 text-center">
                <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Total Agencies</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#2f3542" }}>{displayTotalAgencies} Agencies</div>
                <div style={{ fontSize: "7px", color: "#10ac84" }}>Active Network</div>
              </div>
              <div className="col-4 text-center">
                <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Active Hosts</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#10ac84" }}>{displayTotalHosts} Hosts</div>
                <div style={{ fontSize: "7px", color: "#10ac84" }}>Across All Agencies</div>
              </div>
              <div className="col-4 text-center">
                <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Total Coin Volume</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#3867d6" }}>{totalHostCoins > 0 ? (totalHostCoins / 100).toLocaleString() : "—"}</div>
                <div style={{ fontSize: "7px", color: "#3867d6" }}>USD from Hosts</div>
              </div>
            </div>
            <div
              style={{
                fontSize: "11px",
                fontWeight: "800",
                color: "#2f3542",
                textAlign: "center",
                padding: "8px",
                backgroundColor: "#f8f9fa",
                borderRadius: "8px",
                border: "1px solid #e9ecef",
              }}
            >
              BD {bdOverrideRate}% Override Income: <span style={{ color: "#10ac84" }}>${displayBdIncome} USD (৳{displayBdIncomeBDT} BDT)</span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "16px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              border: "1px solid #f1f2f6",
            }}
          >
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>
              Agency Roster & Performance Grades ({displayAgencies.length} Agencies)
            </h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {displayAgencies.map((ag, idx) => {
                const agName = ag.name || "Unknown Agency";
                const agCode = ag.agencyCode || "N/A";
                const ownerName = ag.user?.name || "Unknown";
                const hostCount = ag.totalHost || 0;
                const hostCoins = ag.currentHostCoin || 0;
                const agencyCut = formatCoin(ag.currentCoin || ag.rCoin || 0);
                const joinDate = formatJoinDate(ag.createdAt);
                const liveHosts = ag.liveHostCount || 0;

                // Compute grade from host count
                let grade = "Grade C";
                if (hostCount >= 20) grade = "Grade A 🌟";
                else if (hostCount >= 10) grade = "Grade B";

                return (
                  <div key={ag._id || idx} style={{ padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "10px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <strong style={{ fontSize: "11px", color: "#2f3542" }}>{agName} (AGE-{agCode})</strong>
                      <span style={{ fontSize: "8px", color: "#10ac84", fontWeight: "700" }}>
                        {liveHosts > 0 ? `${liveHosts} Live 🟢` : `${hostCount} Hosts`}
                      </span>
                    </div>
                    <div style={{ fontSize: "8.5px", color: "#747d8c", marginBottom: "4px" }}>
                      Leader: {ownerName} • {joinDate}
                    </div>
                    <div className="d-flex justify-content-between" style={{ fontSize: "8.5px", color: "#747d8c", marginBottom: "6px" }}>
                      <span>Hosts: {hostCount} | Coins: {(hostCoins / 100).toLocaleString()}</span>
                      <strong style={{ color: "#10ac84" }}>{bdOverrideRate}% Cut: {agencyCut}</strong>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span style={{ fontSize: "8px", fontWeight: "700", color: "#e84393" }}>{grade}</span>
                      <button
                        onClick={() => Toast("info", `Contacting owner ${ownerName} via WhatsApp...`)}
                        className="btn btn-outline-success btn-sm"
                        style={{ fontSize: "8.5px", fontWeight: "700", padding: "3px 8px", borderRadius: "6px" }}
                      >
                        <i className="fab fa-whatsapp me-1"></i> WhatsApp Leader
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* 2. Agency Recruitment Funnel */}
      {phoneScreen === "agencyRecruitment" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              AGENCY RECRUITMENT FUNNEL
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "16px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              border: "1px solid #f1f2f6",
            }}
          >
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>
              Pending Agency Applications ({displayApps.filter(a => a.status === 1 || a.status === "Pending").length})
            </h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {displayApps.map((app) => {
                const appId = app._id || app.id;
                const appName = app.applicantName || app.agencyName || app.user?.name || "Unknown";
                const appLeader = app.user?.name || "Unknown";
                const appUid = app.user?.uniqueId || app.uniqueId || "N/A";
                const appPhone = app.phone || app.mobile || "N/A";
                const appCity = app.city || app.user?.country || "N/A";
                const appHosts = app.hostCount || app.initialHosts || "N/A";
                const appDate = formatDate(app.createdAt);
                const appStatus = app.status === 1 ? "Pending" : app.status === 2 ? "Approved" : app.status === 3 ? "Rejected" : (app.status || "Pending");
                const isPending = appStatus === "Pending" || app.status === 1;

                return (
                  <div key={appId} style={{ padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "10px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <strong style={{ fontSize: "11px", color: "#2f3542" }}>{appName}</strong>
                      <span style={{ fontSize: "8px", color: "#747d8c" }}>{appDate}</span>
                    </div>
                    <div style={{ fontSize: "9px", color: "#747d8c" }}>Leader: <strong>{appLeader}</strong> ({appUid}) • {appPhone}</div>
                    <div style={{ fontSize: "9px", color: "#3867d6", fontWeight: "700", marginBottom: "8px" }}>
                      Location: {appCity} | Hosts: {appHosts}
                    </div>

                    {isPending ? (
                      <div className="d-flex gap-2">
                        <button
                          onClick={() => {
                            // Call API to approve
                            apiInstanceFetch.patch(`roleApplication/adminDecide?requestId=${appId}&type=accept`)
                              .then((res) => {
                                if (res && res.status) {
                                  setDynamicAgencyApps(prev => prev.map(a => a._id === appId ? { ...a, status: 2 } : a));
                                  Toast("success", `${appName} approved!`);
                                } else {
                                  Toast("error", res?.message || "Failed to approve application");
                                }
                              })
                              .catch((err) => {
                                Toast("error", err?.response?.data?.message || "Failed to approve. Please try again.");
                              });
                          }}
                          className="btn btn-success btn-sm flex-fill"
                          style={{ fontSize: "9.5px", fontWeight: "700", borderRadius: "6px" }}
                        >
                          Approve Agency
                        </button>
                        <button
                          onClick={() => {
                            apiInstanceFetch.patch(`roleApplication/adminDecide?requestId=${appId}&type=decline`)
                              .then((res) => {
                                if (res && res.status) {
                                  setDynamicAgencyApps(prev => prev.map(a => a._id === appId ? { ...a, status: 3 } : a));
                                  Toast("warn", `${appName} application rejected.`);
                                } else {
                                  Toast("error", res?.message || "Failed to reject application");
                                }
                              })
                              .catch((err) => {
                                Toast("error", err?.response?.data?.message || "Failed to reject. Please try again.");
                              });
                          }}
                          className="btn btn-outline-danger btn-sm"
                          style={{ fontSize: "9.5px", fontWeight: "700", borderRadius: "6px" }}
                        >
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize: "8.5px", fontWeight: "700", color: appStatus === "Approved" || app.status === 2 ? "#155724" : "#d63031" }}>
                        Status: {appStatus === "Approved" || app.status === 2 ? "Approved ✅" : "Rejected ❌"}
                      </span>
                    )}
                  </div>
                );
              })}
              {displayApps.length === 0 && (
                <div style={{ textAlign: "center", fontSize: "10px", color: "#747d8c", padding: "20px" }}>
                  No pending applications at this time.
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* 3. BD Broadcast to Agencies */}
      {phoneScreen === "bdBroadcast" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              BROADCAST TO AGENCIES
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "16px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              border: "1px solid #f1f2f6",
            }}
          >
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>
              Compose BD Directive to all {displayTotalAgencies} Agencies
            </h6>
            <div style={{ marginBottom: "8px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Notice Category</label>
              <select
                value={bdNoticePriority}
                onChange={(e) => setBdNoticePriority(e.target.value)}
                className="form-select form-select-sm"
                style={{ fontSize: "10px" }}
              >
                <option>Incentive Alert</option>
                <option>Policy Update</option>
                <option>Urgent Meeting</option>
                <option>General Announcement</option>
              </select>
            </div>
            <div style={{ marginBottom: "8px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Notice Title</label>
              <input
                type="text"
                value={bdNoticeTitle}
                onChange={(e) => setBdNoticeTitle(e.target.value)}
                placeholder="e.g. Host Recruitment Bonus"
                className="form-control form-control-sm"
                style={{ fontSize: "10.5px" }}
              />
            </div>
            <div style={{ marginBottom: "12px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Notice Content</label>
              <textarea
                rows="3"
                value={bdNoticeBody}
                onChange={(e) => setBdNoticeBody(e.target.value)}
                placeholder="Type your official announcement..."
                className="form-control"
                style={{ fontSize: "10.5px" }}
              ></textarea>
            </div>
            <button
              onClick={() => {
                if (!bdNoticeTitle || !bdNoticeBody) {
                  Toast("error", "Please provide title and content.");
                  return;
                }
                // Send via API
                apiInstanceFetch.post("notification/all", {
                  title: bdNoticeTitle,
                  description: bdNoticeBody,
                  priority: bdNoticePriority,
                })
                  .then((res) => {
                    if (res && res.status) {
                      Toast("success", `Broadcast sent to all ${displayTotalAgencies} agency owners!`);
                      // Optimistic local update only on success
                      setDynamicNoticeHistory(prev => [
                        { _id: Date.now().toString(), priority: bdNoticePriority, title: bdNoticeTitle, body: bdNoticeBody, createdAt: new Date().toISOString(), readCount: `0/${displayTotalAgencies}` },
                        ...prev,
                      ]);
                      setBdNoticeTitle("");
                      setBdNoticeBody("");
                    } else {
                      Toast("error", res?.message || "Failed to send broadcast");
                    }
                  })
                  .catch((err) => {
                    Toast("error", err?.response?.data?.message || "Failed to send broadcast. Please try again.");
                  });
              }}
              className="btn btn-primary btn-sm w-100"
              style={{ fontSize: "11px", fontWeight: "800", borderRadius: "8px" }}
            >
              Send Notice to Agencies
            </button>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "16px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              border: "1px solid #f1f2f6",
            }}
          >
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>
              Notice Broadcast History
            </h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {displayNotices.map((item) => (
                <div key={item._id || item.id} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span style={{ fontSize: "10.5px", fontWeight: "700", color: "#2f3542" }}>{item.title}</span>
                    <span style={{ fontSize: "8px", fontWeight: "700", color: "#e84393" }}>{item.priority || "Notice"}</span>
                  </div>
                  <div style={{ fontSize: "9px", color: "#747d8c", marginBottom: "4px" }}>{item.body || item.description || ""}</div>
                  <div className="d-flex justify-content-between" style={{ fontSize: "7.5px", color: "#747d8c" }}>
                    <span>🕒 {formatDate(item.createdAt)}</span>
                    <span style={{ color: "#3867d6" }}>Read: {item.readCount || "—"}</span>
                  </div>
                </div>
              ))}
              {displayNotices.length === 0 && (
                <div style={{ textAlign: "center", fontSize: "10px", color: "#747d8c", padding: "16px" }}>
                  No broadcast history yet.
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* 4. 3% Override Commission Ledger */}
      {phoneScreen === "bdCommissionLedger" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              {bdOverrideRate}% OVERRIDE COMMISSION LEDGER
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "16px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              border: "1px solid #f1f2f6",
            }}
          >
            <div className="d-flex justify-content-between align-items-center mb-1">
              <span style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Monthly BD {bdOverrideRate}% Override Earned</span>
              <select
                value={ledgerMonthFilter}
                onChange={(e) => setLedgerMonthFilter(e.target.value)}
                className="form-select form-select-sm"
                style={{ fontSize: "8.5px", width: "auto", padding: "1px 18px 1px 4px" }}
              >
                <option value="current">Current Month (Active)</option>
                <option value="previous">Previous Month (Settled)</option>
              </select>
            </div>
            <div style={{ fontSize: "18px", fontWeight: "800", color: "#2f3542" }}>
              ${displayBdIncome} USD <span style={{ fontSize: "11px", color: "#10ac84" }}>(approx ৳{displayBdIncomeBDT} BDT)</span>
            </div>
            <div style={{ fontSize: "8.5px", color: "#747d8c", marginTop: "2px" }}>
              Active Network Gross Turnover: ${(totalHostCoins / 100).toLocaleString()} USD ({totalHostCoins.toLocaleString()} Coins)
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "16px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              border: "1px solid #f1f2f6",
            }}
          >
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>
              Agency-wise Commission Breakdown
            </h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {displayAgencies.map((ag, idx) => {
                const agName = ag.name || "Unknown";
                const agCode = ag.agencyCode || "N/A";
                const hostVol = ag.currentHostCoin || 0;
                const volUsd = (hostVol / 100).toFixed(2);
                const cutUsd = (hostVol * bdOverrideRate / 100 / 100).toFixed(2);
                const lastUpdate = formatDate(ag.updatedAt || ag.createdAt);

                return (
                  <div key={ag._id || idx} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <strong style={{ fontSize: "10.5px", color: "#2f3542" }}>{agName} (AGE-{agCode})</strong>
                      <span style={{ fontSize: "8px", fontWeight: "700", color: "#10ac84" }}>Credited ✅</span>
                    </div>
                    <div className="d-flex justify-content-between" style={{ fontSize: "8.5px", color: "#747d8c" }}>
                      <span>Turnover: ${volUsd} USD</span>
                      <strong style={{ color: "#2f3542" }}>+${cutUsd} USD ({bdOverrideRate}%)</strong>
                    </div>
                    <div style={{ fontSize: "7px", color: "#a4b0be", marginTop: "2px" }}>🕒 {lastUpdate}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
export default BdPart;
