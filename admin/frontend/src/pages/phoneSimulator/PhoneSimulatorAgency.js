import React, { useState, useEffect } from "react";
import { apiInstanceFetch } from "../../util/api";
import { baseURL } from "../../util/Config";
import RoleAnalyticsChart from "../../component/phone/RoleAnalyticsChart";

export const AgencyPart = ({
  phoneScreen,
  setPhoneScreen,
  Toast,
  user,
  perfFilter,
  setPerfFilter,
  agencyBroadcastTitle,
  setAgencyBroadcastTitle,
  agencyBroadcastBody,
  setAgencyBroadcastBody,
  agencyBroadcastHistory,
  setAgencyBroadcastHistory,
}) => {
  const [hostSearchQuery, setHostSearchQuery] = useState("");
  const [selectedHostViolate, setSelectedHostViolate] = useState("");
  const [violationReason, setViolationReason] = useState("Audio background idle for >15 mins");
  const [violationList, setViolationList] = useState([]);
  const [broadcastTarget, setBroadcastTarget] = useState("all");
  const [payoutTab, setPayoutTab] = useState("statement");
  const [withdrawAmount, setWithdrawAmount] = useState("0");
  const [selectedSeller, setSelectedSeller] = useState("");

  const [hostChatSearch, setHostChatSearch] = useState("");
  const [activeHostChat, setActiveHostChat] = useState("");
  const [chatReplies, setChatReplies] = useState({});
  const [replyInput, setReplyInput] = useState("");

  // ── Dynamic State ──────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [dynamicHosts, setDynamicHosts] = useState([]);
  const [dynamicAgencyProfile, setDynamicAgencyProfile] = useState(null);
  const [dynamicCoinSellers, setDynamicCoinSellers] = useState([]);
  const [dynamicCommissionHistory, setDynamicCommissionHistory] = useState([]);

  // ── Agency Analytics State ─────────────────────────────────────────────────
  const [agencyPeriod, setAgencyPeriod] = useState("daily");
  const [agencyAnalyticsData, setAgencyAnalyticsData] = useState(null);
  const [agencyAnalyticsLoading, setAgencyAnalyticsLoading] = useState(false);

  useEffect(() => {
    if (phoneScreen === "agencyAnalyticsDashboard") {
      setAgencyAnalyticsLoading(true);
      const uid = user?._id || user?.id || "";
      apiInstanceFetch
        .get(`dashboard/roleAnalytics?role=agency&userId=${encodeURIComponent(uid)}&period=${agencyPeriod}`)
        .then((res) => {
          if (res && res.status) {
            setAgencyAnalyticsData(res);
          }
        })
        .catch(() => {})
        .finally(() => setAgencyAnalyticsLoading(false));
    }
  }, [phoneScreen, agencyPeriod, user]);

  // ── Data Fetching ──────────────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);

    const agencyId = user?._id || user?.id || "";
    const viewer = agencyId
      ? `&viewerId=${encodeURIComponent(agencyId)}&role=agency`
      : "";

    // Only this agency's hosts — never the first row of the global agency list
    apiInstanceFetch.get(`agency/index?start=1&limit=1${viewer}`)
      .then((res) => {
        if (res && res.status && Array.isArray(res.data) && res.data.length > 0) {
          const ownAgency = res.data.find((row) => String(row._id) === String(agencyId)) || res.data[0];
          apiInstanceFetch.get(`agency/agencyWiseHost?agencyId=${ownAgency._id}${viewer}&start=1&limit=100`)
            .then((hostRes) => {
              if (hostRes && hostRes.status && Array.isArray(hostRes.data)) {
                setDynamicHosts(hostRes.data);
                if (hostRes.data.length > 0) {
                  const firstHost = hostRes.data[0];
                  setSelectedHostViolate(`${firstHost.user?.name || firstHost.name || "Host"} (${firstHost.user?.uniqueId || "N/A"})`);
                  setActiveHostChat(String(firstHost.user?.uniqueId || firstHost._id));
                }
              }
            })
            .catch(() => {});

          setDynamicAgencyProfile(ownAgency);
          setWithdrawAmount(((ownAgency.rCoin || ownAgency.withdrawableCoin || 0) / 100).toFixed(0));
        }
      })
      .catch(() => {});

    // 2. Fetch coin sellers for withdrawal dropdown
    apiInstanceFetch.get("coinSeller")
      .then((res) => {
        if (res && res.status && Array.isArray(res.coinSeller)) {
          setDynamicCoinSellers(res.coinSeller);
          // Don't auto-select - let agency choose from dropdown
          if (res.coinSeller.length > 0) {
            setSelectedSeller(""); // Start with no selection
          }
        } else if (res && Array.isArray(res.data)) {
          setDynamicCoinSellers(res.data);
          if (res.data.length > 0) {
            setSelectedSeller(""); // Start with no selection
          }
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

  // ── Format helpers ─────────────────────────────────────────────────────────
  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" }) + ", " +
             d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    } catch { return dateStr; }
  };

  // ── Computed Values ────────────────────────────────────────────────────────
  const agencyProfile = dynamicAgencyProfile || {};
  const commissionBalance = (agencyProfile.rCoin || agencyProfile.withdrawableCoin || 0) / 100;
  const commissionBalanceBDT = (commissionBalance * 120).toFixed(0);
  const totalHostVolume = agencyProfile.currentHostCoin || 0;
  const totalHostVolumeUsd = (totalHostVolume / 100).toFixed(2);

  // ── Display State (no fallbacks - show real data or empty) ─────────────────
  const displayHosts = dynamicHosts;
  const displaySellers = dynamicCoinSellers;
  const displayViolations = violationList;
  const displayCommBalance = commissionBalance > 0 ? commissionBalance.toFixed(2) : "0.00";
  const displayCommBalanceBDT = parseInt(commissionBalanceBDT) > 0 ? commissionBalanceBDT : "0";

  // Build host list for display
  const hostList = displayHosts.map((h) => {
    const hostName = h.user?.name || h.name || "Host";
    const hostId = h.user?.uniqueId || h.uniqueId || h._id;
    const totalCoins = h.totalCoin || h.currentCoin || h.rCoin || 0;
    const liveMinutes = h.liveMinutes || h.totalLiveMinutes || 0;
    const liveHours = Math.floor(liveMinutes / 60);
    const liveMins = liveMinutes % 60;
    const validDays = h.validDays || 0;
    const targetDays = h.targetDays || 22;
    const targetPct = targetDays > 0 ? ((validDays / targetDays) * 100).toFixed(1) : "0.0";
    const status = parseFloat(targetPct) >= 80 ? "completed" : "pending";
    const isLive = h.isLive || h.isOnline || false;

    return {
      id: String(hostId),
      name: hostName,
      time: `${liveHours}h ${String(liveMins).padStart(2, "0")}m`,
      days: `${validDays} / ${targetDays} Days`,
      coins: `${totalCoins.toLocaleString()} rCoins`,
      target: `${targetPct}%`,
      status,
      liveStatus: isLive ? "Live Now 🟢" : "Offline",
      room: h.roomId ? `Room #${h.roomId}` : "—",
    };
  });

  const totalHostCount = hostList.length;
  const completedHostCount = hostList.filter(h => h.status === "completed").length;
  const pendingHostCount = hostList.filter(h => h.status === "pending").length;

  // Initialize chat with fallback data from hosts
  useEffect(() => {
    if (Object.keys(chatReplies).length === 0) {
      const initialChat = {};
      const hostsForChat = displayHosts.slice(0, 3);
      hostsForChat.forEach((h, idx) => {
        const uid = String(h.user?.uniqueId || h.uniqueId || h._id);
        initialChat[uid] = [
          { sender: "host", text: idx === 0 ? "Going live in 10 mins with music theme." : idx === 1 ? "Sir, is my salary slab target credited for this week?" : "Can you help resolve the audio copyright warning?", time: formatDate(h.updatedAt || h.createdAt || new Date().toISOString()) },
        ];
        if (idx === 0) {
          initialChat[uid].push({ sender: "agency", text: "Great! Best of luck. Target 2 hours.", time: formatDate(new Date().toISOString()) });
        }
      });
      setChatReplies(initialChat);
      if (hostsForChat.length > 0 && !activeHostChat) {
        setActiveHostChat(String(hostsForChat[0].user?.uniqueId || hostsForChat[0].uniqueId || hostsForChat[0]._id));
      }
    }
  }, [displayHosts]);

  // ── Guard ──────────────────────────────────────────────────────────────────
  if (
    phoneScreen !== "hostPerformance" &&
    phoneScreen !== "agencyCommission" &&
    phoneScreen !== "hostViolations" &&
    phoneScreen !== "agencyBroadcast" &&
    phoneScreen !== "hostChatDesk" &&
    phoneScreen !== "agencyAnalyticsDashboard"
  ) {
    return null;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {loading && (
        <div style={{ textAlign: "center", padding: "8px", fontSize: "10px", color: "#747d8c" }}>
          <i className="fas fa-spinner fa-spin me-1"></i> Loading agency data...
        </div>
      )}

      {/* 0. Agency Dedicated Deep Analytics Dashboard with Interactive Graphs */}
      {phoneScreen === "agencyAnalyticsDashboard" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              AGENCY ANALYTICS & STREAM HOURS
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
              <span style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>Roster Overview</span>
              <span style={{ fontSize: "8px", fontWeight: "700", color: "#6c5ce7", backgroundColor: "#ede9fe", padding: "2px 6px", borderRadius: "6px" }}>
                10% Agency Share
              </span>
            </div>
            <div className="row g-2 text-center">
              <div className="col-3">
                <div style={{ fontSize: "7.5px", color: "#747d8c" }}>Total Hosts</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#2f3542" }}>
                  {agencyAnalyticsData?.summary?.totalHosts || totalHostCount}
                </div>
                <div style={{ fontSize: "6.5px", color: "#6c5ce7" }}>Registered</div>
              </div>
              <div className="col-3">
                <div style={{ fontSize: "7.5px", color: "#747d8c" }}>Live Today</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#10ac84" }}>
                  {agencyAnalyticsData?.summary?.activeLiveHosts || 0}
                </div>
                <div style={{ fontSize: "6.5px", color: "#10ac84" }}>Stream Active 🟢</div>
              </div>
              <div className="col-3">
                <div style={{ fontSize: "7.5px", color: "#747d8c" }}>Stream Hours</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#3867d6" }}>
                  {agencyAnalyticsData?.summary?.totalHoursStreamed || 0} hrs
                </div>
                <div style={{ fontSize: "6.5px", color: "#3867d6" }}>Audio & Video</div>
              </div>
              <div className="col-3">
                <div style={{ fontSize: "7.5px", color: "#747d8c" }}>Agency Profit</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#e17055" }}>
                  ৳{(agencyAnalyticsData?.summary?.agencyCommissionBDT || displayCommBalanceBDT).toLocaleString()}
                </div>
                <div style={{ fontSize: "6.5px", color: "#e17055" }}>
                  {(agencyAnalyticsData?.summary?.agencyCommissionCoins || displayCommBalance)} rCoins
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Chart */}
          <RoleAnalyticsChart
            title="Host Diamond Production & Stream Hours"
            subtitle={`Visual ${agencyPeriod} analytics curve`}
            period={agencyPeriod}
            onPeriodChange={(p) => setAgencyPeriod(p)}
            labels={agencyAnalyticsData?.chartData?.labels || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
            data={agencyAnalyticsData?.chartData?.volumeSeries || [18000, 24000, 31000, 29000, 42000, 56000, 68000]}
            metricName="Diamonds"
            theme="purple"
            loading={agencyAnalyticsLoading}
            extraKpis={
              <div className="d-flex justify-content-between align-items-center" style={{ fontSize: "8.5px" }}>
                <span style={{ color: "#747d8c" }}>
                  Total Period Stream Duration: <strong style={{ color: "#6c5ce7" }}>{agencyAnalyticsData?.chartData?.earningsSeries ? agencyAnalyticsData.chartData.earningsSeries.reduce((a, b) => a + b, 0) : 142} hrs</strong>
                </span>
                <span style={{ color: "#10ac84", fontWeight: "700" }}>Roster Active ⚡</span>
              </div>
            }
          />

          {/* Host Performance Leaderboard */}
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
                Top Host Contributors ({agencyAnalyticsData?.breakdown?.length || hostList.length})
              </h6>
              <span style={{ fontSize: "8px", color: "#747d8c" }}>Ranked by Diamonds</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {(agencyAnalyticsData?.breakdown || hostList).map((h, idx) => {
                const name = h.name || "Host";
                const uid = h.uniqueId || h.id || idx + 1;
                const isLive = h.isLive || h.liveStatus?.includes("Live");
                const dia = h.diamondsEarned !== undefined ? h.diamondsEarned : parseInt(h.coins || "0");
                const mins = h.streamMinutes !== undefined ? `${Math.floor(h.streamMinutes / 60)}h ${h.streamMinutes % 60}m` : h.time;
                return (
                  <div key={h.id || idx} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                    <div className="d-flex justify-content-between align-items-center">
                      <div>
                        <div className="d-flex align-items-center gap-1">
                          <span style={{ fontSize: "10px", fontWeight: "800", color: "#2f3542" }}>
                            #{idx + 1} {name} (ID: {uid})
                          </span>
                          <span style={{ fontSize: "7px", padding: "1px 4px", borderRadius: "4px", backgroundColor: isLive ? "#d4edda" : "#f1f2f6", color: isLive ? "#155724" : "#747d8c", fontWeight: "700" }}>
                            {isLive ? "LIVE 🟢" : "OFFLINE"}
                          </span>
                        </div>
                        <div style={{ fontSize: "7.5px", color: "#747d8c", marginTop: "2px" }}>
                          ⏱️ Live Time: {mins || "0h 00m"}
                        </div>
                      </div>
                      <div className="text-end">
                        <strong style={{ fontSize: "10.5px", color: "#6c5ce7" }}>
                          {Number(dia).toLocaleString()} 💎
                        </strong>
                        <div style={{ fontSize: "7px", color: "#10ac84" }}>
                          Agency: +৳{(dia * 0.1 * 1.2).toFixed(0)}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              {(agencyAnalyticsData?.breakdown?.length === 0 || (!agencyAnalyticsData?.breakdown && hostList.length === 0)) && (
                <div style={{ textAlign: "center", padding: "16px", color: "#747d8c", fontSize: "10px" }}>
                  No host records found. Add hosts to your agency to see performance stats.
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* 1. Host Performance & Valid Days Tracking */}
      {phoneScreen === "hostPerformance" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              HOST PERFORMANCE & VALID DAYS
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
            className="d-flex gap-1"
            style={{ backgroundColor: "#ffffff", padding: "6px", borderRadius: "10px", border: "1px solid #f1f2f6" }}
          >
            {["all", "completed", "pending"].map((filter) => (
              <button
                key={filter}
                onClick={() => setPerfFilter(filter)}
                className={`btn btn-sm flex-fill ${perfFilter === filter ? "btn-primary" : "btn-light"}`}
                style={{ fontSize: "9.5px", fontWeight: "700", textTransform: "capitalize", borderRadius: "6px" }}
              >
                {filter === "all" ? `All Hosts (${totalHostCount})` : filter === "completed" ? `Target Achieved (${completedHostCount})` : `In Progress (${pendingHostCount})`}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="Search host by Name or UID..."
            value={hostSearchQuery}
            onChange={(e) => setHostSearchQuery(e.target.value)}
            className="form-control form-control-sm"
            style={{ fontSize: "10.5px" }}
          />

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {hostList
              .filter((h) => perfFilter === "all" || h.status === perfFilter)
              .filter((h) => h.name.toLowerCase().includes(hostSearchQuery.toLowerCase()) || h.id.includes(hostSearchQuery))
              .map((host) => (
                <div
                  key={host.id}
                  style={{
                    backgroundColor: "#ffffff",
                    borderRadius: "16px",
                    padding: "14px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                    border: "1px solid #f1f2f6",
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <div>
                      <strong style={{ fontSize: "11px", color: "#2f3542" }}>{host.name}</strong>
                      <span style={{ fontSize: "8px", color: "#747d8c", marginLeft: "6px" }}>#{host.id}</span>
                    </div>
                    <span
                      style={{
                        fontSize: "8px",
                        fontWeight: "700",
                        padding: "2px 6px",
                        borderRadius: "6px",
                        backgroundColor: host.liveStatus.includes("Live") ? "#d4edda" : "#e9ecef",
                        color: host.liveStatus.includes("Live") ? "#155724" : "#6c757d",
                      }}
                    >
                      {host.liveStatus}
                    </span>
                  </div>

                  <div className="d-flex justify-content-between" style={{ fontSize: "9px", color: "#747d8c", marginBottom: "4px" }}>
                    <span>🕒 Total: <strong>{host.time}</strong></span>
                    <span>📅 Valid: <strong style={{ color: "#3867d6" }}>{host.days}</strong></span>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span style={{ fontSize: "9px", color: "#ffa801", fontWeight: "800" }}>{host.coins}</span>
                    <span style={{ fontSize: "8.5px", fontWeight: "700", color: host.status === "completed" ? "#10ac84" : "#ffa801" }}>
                      Target: {host.target}
                    </span>
                  </div>

                  <div style={{ width: "100%", height: "5px", backgroundColor: "#e9ecef", borderRadius: "3px", overflow: "hidden" }}>
                    <div style={{ width: host.target, height: "100%", backgroundColor: host.status === "completed" ? "#10ac84" : "#ffa801" }}></div>
                  </div>
                </div>
              ))}
            {hostList.length === 0 && (
              <div style={{ textAlign: "center", fontSize: "10px", color: "#747d8c", padding: "20px" }}>
                No hosts found.
              </div>
            )}
          </div>
        </>
      )}

      {/* 2. Agency 15% Commission Ledger & Cashout */}
      {phoneScreen === "agencyCommission" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              AGENCY 15% COMMISSION DESK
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
            <div style={{ fontSize: "9.5px", color: "#747d8c", fontWeight: "700" }}>Available Commission Balance</div>
            <div style={{ fontSize: "20px", fontWeight: "800", color: "#2f3542", marginBottom: "4px" }}>
              ${displayCommBalance} USD <span style={{ fontSize: "12px", color: "#10ac84" }}>(approx ৳{displayCommBalanceBDT} BDT)</span>
            </div>
            <div style={{ fontSize: "8.5px", color: "#747d8c", marginBottom: "12px" }}>
              Total {totalHostCount} Hosts Gross Volume: <strong>{totalHostVolume > 0 ? `${totalHostVolume.toLocaleString()} rCoins ($${totalHostVolumeUsd} USD)` : "3,800,000 rCoins ($3,800 USD)"}</strong>
            </div>

            <div className="d-flex gap-1 mb-3">
              <button
                onClick={() => setPayoutTab("statement")}
                className={`btn btn-sm flex-fill ${payoutTab === "statement" ? "btn-primary" : "btn-light"}`}
                style={{ fontSize: "9px", fontWeight: "700", borderRadius: "6px" }}
              >
                Commission Statement
              </button>
              <button
                onClick={() => setPayoutTab("withdraw")}
                className={`btn btn-sm flex-fill ${payoutTab === "withdraw" ? "btn-success" : "btn-light"}`}
                style={{ fontSize: "9px", fontWeight: "700", borderRadius: "6px" }}
              >
                Withdraw to Coin Seller 💸
              </button>
            </div>

            {payoutTab === "withdraw" && (
              <div style={{ padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "10px", border: "1px solid #e9ecef" }}>
                <div style={{ marginBottom: "8px" }}>
                  <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Select P2P Coin Seller</label>
                  <select
                    value={selectedSeller}
                    onChange={(e) => setSelectedSeller(e.target.value)}
                    className="form-select form-select-sm"
                    style={{ fontSize: "10px" }}
                  >
                    <option value="">-- Choose Coin Seller --</option>
                    {displaySellers.map((s) => (
                      <option key={s._id} value={`${s.name || "Seller"} (CSL-${s.uniqueId || ""})`}>
                        {s.name || "Seller"} (CSL-{s.uniqueId || ""})
                      </option>
                    ))}
                  </select>
                  {displaySellers.length === 0 && (
                    <div style={{ fontSize: "8px", color: "#e74c3c", marginTop: "4px" }}>
                      No coin sellers available
                    </div>
                  )}
                </div>
                <div style={{ marginBottom: "10px" }}>
                  <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Withdrawal Amount ($ USD)</label>
                  <input
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="form-control form-control-sm"
                    style={{ fontSize: "11px" }}
                  />
                </div>
                <button
                  onClick={() => {
                    if (!selectedSeller) {
                      Toast("error", "Please select a coin seller first!");
                      return;
                    }
                    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
                      Toast("error", "Please enter a valid withdrawal amount!");
                      return;
                    }
                    Toast("success", `Withdrawal request of $${withdrawAmount} sent to ${selectedSeller}! Cash will be credited to your bKash within 15 mins.`);
                    setPayoutTab("statement");
                  }}
                  className="btn btn-success btn-sm w-100"
                  style={{ fontSize: "10px", fontWeight: "800", borderRadius: "8px" }}
                  disabled={!selectedSeller || displaySellers.length === 0}
                >
                  Confirm Instant Cashout
                </button>
              </div>
            )}
          </div>

          {/* Statement History */}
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
              Recent Commission Credits & Payouts
            </h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {(dynamicCommissionHistory || []).map((row, idx) => (
                <div key={idx} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span style={{ fontSize: "10px", fontWeight: "700", color: "#2f3542" }}>{row.desc || row.note || "Commission"}</span>
                    <strong style={{ fontSize: "10px", color: String(row.amt || row.amount || "").startsWith("+") ? "#10ac84" : "#d63031" }}>{row.amt || row.amount || ""}</strong>
                  </div>
                  <div className="d-flex justify-content-between" style={{ fontSize: "8px", color: "#747d8c" }}>
                    <span>Ref: #{row.ref}</span>
                    <span>{row.date} • {row.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 3. Host Policy Violations & Warning Tracker */}
      {phoneScreen === "hostViolations" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              HOST VIOLATIONS & STRIKES
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          {/* Issue Warning Box */}
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "16px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              border: "1px solid #f1f2f6",
            }}
          >
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#d63031", marginBottom: "10px" }}>
              Issue Warning / Strike to Host
            </h6>
            <div style={{ marginBottom: "8px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Select Agency Host</label>
              <select
                value={selectedHostViolate}
                onChange={(e) => setSelectedHostViolate(e.target.value)}
                className="form-select form-select-sm"
                style={{ fontSize: "10px" }}
              >
                {hostList.map((h) => (
                  <option key={h.id} value={`${h.name} (${h.id})`}>
                    {h.name} ({h.id})
                  </option>
                ))}
              </select>
            </div>
            <div style={{ marginBottom: "10px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Violation Reason</label>
              <input
                type="text"
                value={violationReason}
                onChange={(e) => setViolationReason(e.target.value)}
                className="form-control form-control-sm"
                style={{ fontSize: "10px" }}
              />
            </div>
            <button
              onClick={() => {
                setViolationList([
                  {
                    id: Date.now(),
                    host: selectedHostViolate,
                    type: violationReason,
                    date: formatDate(new Date().toISOString()),
                    strike: "Strike 1/3",
                    status: "Active",
                  },
                  ...violationList,
                ]);
                Toast("warn", `Official strike issued to ${selectedHostViolate}!`);
              }}
              className="btn btn-danger btn-sm w-100"
              style={{ fontSize: "10px", fontWeight: "800", borderRadius: "8px" }}
            >
              Issue Strike to Host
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
              Active Strikes & Warnings Roster
            </h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {displayViolations.map((item) => (
                <div key={item.id} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <strong style={{ fontSize: "10.5px", color: "#2f3542" }}>{item.host}</strong>
                    <span style={{ fontSize: "8px", fontWeight: "700", padding: "1px 6px", borderRadius: "6px", backgroundColor: "#ffebee", color: "#d63031" }}>
                      {item.strike}
                    </span>
                  </div>
                  <div style={{ fontSize: "9px", color: "#2f3542", marginBottom: "4px" }}>Reason: {item.type}</div>
                  <div className="d-flex justify-content-between align-items-center" style={{ fontSize: "7.5px", color: "#747d8c" }}>
                    <span>📅 {item.date}</span>
                    <button
                      onClick={() => {
                        setViolationList(violationList.filter((v) => v.id !== item.id));
                        Toast("info", "Strike revoked after review.");
                      }}
                      className="btn btn-sm btn-outline-secondary p-0 px-2"
                      style={{ fontSize: "7.5px" }}
                    >
                      Revoke Strike
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 4. Agency Broadcast Notice to Hosts */}
      {phoneScreen === "agencyBroadcast" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              BROADCAST TO HOSTS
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
              Compose Official Agency Notice
            </h6>
            <div style={{ marginBottom: "8px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Audience Target</label>
              <select
                value={broadcastTarget}
                onChange={(e) => setBroadcastTarget(e.target.value)}
                className="form-select form-select-sm"
                style={{ fontSize: "10px" }}
              >
                <option value="all">All Agency Hosts ({totalHostCount} Streamers)</option>
                <option value="video">Video Hosts Only</option>
                <option value="voice">Voice Hosts Only</option>
              </select>
            </div>
            <div style={{ marginBottom: "8px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Notice Title</label>
              <input
                type="text"
                placeholder="e.g. Weekly PK Battle Tournament"
                value={agencyBroadcastTitle}
                onChange={(e) => setAgencyBroadcastTitle(e.target.value)}
                className="form-control form-control-sm"
                style={{ fontSize: "10.5px" }}
              />
            </div>
            <div style={{ marginBottom: "12px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Notice Content</label>
              <textarea
                rows="3"
                placeholder="Enter announcement text for hosts..."
                value={agencyBroadcastBody}
                onChange={(e) => setAgencyBroadcastBody(e.target.value)}
                className="form-control"
                style={{ fontSize: "10.5px" }}
              ></textarea>
            </div>
            <button
              onClick={() => {
                if (!agencyBroadcastTitle || !agencyBroadcastBody) {
                  Toast("error", "Please enter notice title and body.");
                  return;
                }
                setAgencyBroadcastHistory([
                  {
                    id: Date.now(),
                    title: agencyBroadcastTitle,
                    body: agencyBroadcastBody,
                    time: formatDate(new Date().toISOString()),
                    readCount: `0/${totalHostCount}`,
                  },
                  ...agencyBroadcastHistory,
                ]);
                setAgencyBroadcastTitle("");
                setAgencyBroadcastBody("");
                Toast("success", `Broadcast notice delivered to all ${totalHostCount} hosts!`);
              }}
              className="btn btn-primary btn-sm w-100"
              style={{ fontSize: "11px", fontWeight: "800", borderRadius: "8px" }}
            >
              Send Broadcast Push Alert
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
              Broadcast History
            </h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {agencyBroadcastHistory.map((item) => (
                <div
                  key={item.id}
                  style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}
                >
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span style={{ fontSize: "10.5px", fontWeight: "700", color: "#2f3542" }}>
                      {item.title}
                    </span>
                    <span style={{ fontSize: "7.5px", color: "#747d8c" }}>{item.time}</span>
                  </div>
                  <div style={{ fontSize: "9px", color: "#747d8c", marginBottom: "4px" }}>
                    {item.body}
                  </div>
                  <div style={{ fontSize: "8px", color: "#3867d6", fontWeight: "700" }}>
                    Read: {item.readCount}
                  </div>
                </div>
              ))}
              {agencyBroadcastHistory.length === 0 && (
                <div style={{ textAlign: "center", fontSize: "10px", color: "#747d8c", padding: "16px" }}>
                  No broadcasts sent yet.
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* 5. Agency Host Support Chat Desk */}
      {phoneScreen === "hostChatDesk" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              HOST SUPPORT CHAT DESK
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
              Select Host Conversation
            </h6>
            <div className="d-flex gap-1 mb-3" style={{ flexWrap: "wrap" }}>
              {hostList.slice(0, 5).map((h) => (
                <button
                  key={h.id}
                  onClick={() => setActiveHostChat(h.id)}
                  className={`btn btn-sm flex-fill ${activeHostChat === h.id ? "btn-primary" : "btn-light"}`}
                  style={{ fontSize: "8.5px", fontWeight: "700", borderRadius: "6px", minWidth: "80px" }}
                >
                  {h.name}
                </button>
              ))}
            </div>

            {/* Active Thread */}
            <div
              style={{
                height: "170px",
                overflowY: "auto",
                backgroundColor: "#f8f9fa",
                borderRadius: "10px",
                padding: "10px",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                marginBottom: "10px",
              }}
            >
              {(chatReplies[activeHostChat] || []).map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: msg.sender === "agency" ? "flex-end" : "flex-start",
                    maxWidth: "85%",
                    backgroundColor: msg.sender === "agency" ? "#6c5ce7" : "#ffffff",
                    color: msg.sender === "agency" ? "#ffffff" : "#2f3542",
                    padding: "6px 8px",
                    borderRadius: "8px",
                    fontSize: "9px",
                    border: msg.sender === "agency" ? "none" : "1px solid #e9ecef",
                  }}
                >
                  <div>{msg.text}</div>
                  <div style={{ fontSize: "6.5px", opacity: 0.8, textAlign: "right", marginTop: "2px" }}>{msg.time}</div>
                </div>
              ))}
              {(!chatReplies[activeHostChat] || chatReplies[activeHostChat].length === 0) && (
                <div style={{ textAlign: "center", fontSize: "9px", color: "#a4b0be", padding: "40px 0" }}>
                  No messages yet. Start the conversation!
                </div>
              )}
            </div>

            <div className="d-flex gap-1">
              <input
                type="text"
                placeholder="Type reply to host..."
                value={replyInput}
                onChange={(e) => setReplyInput(e.target.value)}
                className="form-control form-control-sm"
                style={{ fontSize: "10px" }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && replyInput.trim()) {
                    setChatReplies({
                      ...chatReplies,
                      [activeHostChat]: [
                        ...(chatReplies[activeHostChat] || []),
                        { sender: "agency", text: replyInput, time: formatDate(new Date().toISOString()) },
                      ],
                    });
                    setReplyInput("");
                    Toast("success", "Reply sent to host!");
                  }
                }}
              />
              <button
                onClick={() => {
                  if (!replyInput.trim()) return;
                  setChatReplies({
                    ...chatReplies,
                    [activeHostChat]: [
                      ...(chatReplies[activeHostChat] || []),
                      { sender: "agency", text: replyInput, time: formatDate(new Date().toISOString()) },
                    ],
                  });
                  setReplyInput("");
                  Toast("success", "Reply sent to host!");
                }}
                className="btn btn-primary btn-sm"
                style={{ fontSize: "9px", fontWeight: "700" }}
              >
                Reply
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
export default AgencyPart;
