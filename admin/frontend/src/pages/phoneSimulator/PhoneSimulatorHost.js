import React, { useState, useEffect } from "react";
import { apiInstanceFetch } from "../../util/api";
import { baseURL } from "../../util/Config";
import RoleAnalyticsChart from "../../component/phone/RoleAnalyticsChart";

export const HostPart = ({
  phoneScreen,
  setPhoneScreen,
  Toast,
  user,
  hostScheduleTopic,
  setHostScheduleTopic,
  hostScheduleTime,
  setHostScheduleTime,
}) => {
  const [topFanPeriod, setTopFanPeriod] = useState("today");
  const [workspaceDateFilter, setWorkspaceDateFilter] = useState("current");
  const [scheduleList, setScheduleList] = useState([]);
  const [hostMissions, setHostMissions] = useState([]);
  const [missionSummary, setMissionSummary] = useState(null);
  const [missionLoading, setMissionLoading] = useState(false);
  const [claimingMissionCode, setClaimingMissionCode] = useState("");
  const [scheduleLoading, setScheduleLoading] = useState(false);
  const [scheduleSubmitting, setScheduleSubmitting] = useState(false);
  const [cancellingScheduleId, setCancellingScheduleId] = useState("");
  const [hostHub, setHostHub] = useState(null);
  const [hostHubLoading, setHostHubLoading] = useState(false);

  // ── Dynamic State ──────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [loadingTopFans, setLoadingTopFans] = useState(false);
  const [dynamicSessions, setDynamicSessions] = useState([]);
  const [dynamicHostProfile, setDynamicHostProfile] = useState(null);
  const [dynamicAgencyInfo, setDynamicAgencyInfo] = useState(null);
  const [dynamicTopFans, setDynamicTopFans] = useState([]);
  const [dynamicGiftHistory, setDynamicGiftHistory] = useState([]);
  const [dynamicPkAnalytics, setDynamicPkAnalytics] = useState(null);

  // ── Host Analytics Dashboard State ─────────────────────────────────────────
  const [hostPeriod, setHostPeriod] = useState("daily");
  const [hostAnalyticsData, setHostAnalyticsData] = useState(null);
  const [hostAnalyticsLoading, setHostAnalyticsLoading] = useState(false);

  const resolveHostUserId = () => user?._id || user?.id || user?.user?._id || user?.user?.id || "";

  const formatMissionProgress = (mission) => {
    const current = Number(mission?.currentValue || 0);
    const target = Number(mission?.targetValue || 0);

    if (mission?.metricType === "LIVE_MINUTES") {
      return `${current.toFixed(0)} / ${target.toFixed(0)} mins (${Math.round(Number(mission?.progressPercent || 0))}%)`;
    }
    if (mission?.metricType === "LIVE_HOURS") {
      return `${current.toFixed(2)} / ${target.toFixed(2)} hours (${Math.round(Number(mission?.progressPercent || 0))}%)`;
    }
    return `${current.toLocaleString()} / ${target.toLocaleString()} rCoins (${Math.round(Number(mission?.progressPercent || 0))}%)`;
  };

  const getMissionPeriodLabel = (periodType) =>
    periodType === "DAILY" ? "Resets daily" : "Tracks current week";

  const loadHostMissions = () => {
    const hostId = resolveHostUserId();
    if (!hostId) return;

    setMissionLoading(true);
    apiInstanceFetch
      .get(`hostMission/status?userId=${encodeURIComponent(hostId)}`)
      .then((res) => {
        if (res && res.status && res.data) {
          setHostMissions(Array.isArray(res.data.missions) ? res.data.missions : []);
          setMissionSummary(res.data.summary || null);
        } else {
          setHostMissions([]);
          setMissionSummary(null);
        }
      })
      .catch(() => {
        setHostMissions([]);
        setMissionSummary(null);
      })
      .finally(() => setMissionLoading(false));
  };

  const claimMission = (missionCode) => {
    const hostId = resolveHostUserId();
    if (!hostId || !missionCode) return;

    setClaimingMissionCode(missionCode);
    apiInstanceFetch
      .post("hostMission/claim", { userId: hostId, missionCode })
      .then((res) => {
        if (res && res.status) {
          Toast("success", res.message || "Mission reward claimed");
          loadHostMissions();
        } else {
          Toast("error", res?.message || "Mission claim failed");
        }
      })
      .catch(() => Toast("error", "Mission claim failed"))
      .finally(() => setClaimingMissionCode(""));
  };

  const loadLiveSchedules = () => {
    const hostId = resolveHostUserId();
    if (!hostId) return;

    setScheduleLoading(true);
    apiInstanceFetch
      .get(`liveSchedule?userId=${encodeURIComponent(hostId)}`)
      .then((res) => {
        if (res && res.status && res.data) {
          setScheduleList(Array.isArray(res.data.schedules) ? res.data.schedules : []);
        } else {
          setScheduleList([]);
        }
      })
      .catch(() => setScheduleList([]))
      .finally(() => setScheduleLoading(false));
  };

  const createLiveSchedule = () => {
    const hostId = resolveHostUserId();
    if (!hostId) return;
    if (!hostScheduleTopic.trim()) {
      Toast("error", "Please enter stream title.");
      return;
    }
    if (!hostScheduleTime) {
      Toast("error", "Please choose broadcast time.");
      return;
    }

    setScheduleSubmitting(true);
    apiInstanceFetch
      .post("liveSchedule", {
        userId: hostId,
        title: hostScheduleTopic.trim(),
        scheduledAt: new Date(hostScheduleTime).toISOString(),
        timezone: "Asia/Dhaka",
      })
      .then((res) => {
        if (res && res.status) {
          Toast("success", res.message || "Live schedule created");
          setHostScheduleTopic("");
          setHostScheduleTime("");
          loadLiveSchedules();
        } else {
          Toast("error", res?.message || "Failed to schedule live");
        }
      })
      .catch(() => Toast("error", "Failed to schedule live"))
      .finally(() => setScheduleSubmitting(false));
  };

  const cancelLiveSchedule = (scheduleId) => {
    const hostId = resolveHostUserId();
    if (!hostId || !scheduleId) return;

    setCancellingScheduleId(scheduleId);
    apiInstanceFetch
      .patch(`liveSchedule/${scheduleId}/cancel`, { userId: hostId })
      .then((res) => {
        if (res && res.status) {
          Toast("success", res.message || "Schedule cancelled");
          loadLiveSchedules();
        } else {
          Toast("error", res?.message || "Failed to cancel schedule");
        }
      })
      .catch(() => Toast("error", "Failed to cancel schedule"))
      .finally(() => setCancellingScheduleId(""));
  };

  useEffect(() => {
    if (phoneScreen === "hostAnalyticsDashboard") {
      setHostAnalyticsLoading(true);
      const uid = user?._id || user?.id || "";
      apiInstanceFetch
        .get(`dashboard/roleAnalytics?role=host&userId=${encodeURIComponent(uid)}&period=${hostPeriod}`)
        .then((res) => {
          if (res && res.status) {
            setHostAnalyticsData(res);
          }
        })
        .catch(() => {})
        .finally(() => setHostAnalyticsLoading(false));
    }
  }, [phoneScreen, hostPeriod, user]);

  const loadHostHub = () => {
    const hostId = resolveHostUserId();
    if (!hostId) return;

    setHostHubLoading(true);
    apiInstanceFetch
      .get(`hostCenter/hub?userId=${encodeURIComponent(hostId)}`)
      .then((res) => {
        if (res && res.status && res.data) {
          setHostHub(res.data);
        } else {
          setHostHub(null);
        }
      })
      .catch(() => setHostHub(null))
      .finally(() => setHostHubLoading(false));
  };

  useEffect(() => {
    if (phoneScreen === "hostMissions") {
      loadHostMissions();
    }
    if (phoneScreen === "hostLiveSchedule") {
      loadLiveSchedules();
    }
    if (
      phoneScreen === "hostLevelPrivileges" ||
      phoneScreen === "hostViewerAnalytics" ||
      phoneScreen === "hostAgencyChat" ||
      phoneScreen === "hostWarningCenter"
    ) {
      loadHostHub();
    }
    if (phoneScreen === "hostPkAnalytics") {
      const hostId = resolveHostUserId();
      if (!hostId) {
        setDynamicPkAnalytics(null);
        return;
      }
      apiInstanceFetch
        .get(`pkGiftHistory/hostAnalytics?userId=${encodeURIComponent(hostId)}`)
        .then((res) => {
          if (res && res.status && res.analytics) {
            setDynamicPkAnalytics(res.analytics);
          } else {
            setDynamicPkAnalytics(null);
          }
        })
        .catch(() => setDynamicPkAnalytics(null));
    }
  }, [phoneScreen, user]);

  // ── Data Fetching ──────────────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);

    // 1. Fetch live streaming history
    apiInstanceFetch.get("liveStreamingHistory")
      .then((res) => {
        if (res && res.status && Array.isArray(res.data)) {
          setDynamicSessions(res.data.slice(0, 10));
        } else if (res && Array.isArray(res.liveStreamingHistory)) {
          setDynamicSessions(res.liveStreamingHistory.slice(0, 10));
        }
      })
      .catch(() => {});

    // 2. Fetch first agency info (host's agency)
    apiInstanceFetch.get("agency/index?start=1&limit=1")
      .then((res) => {
        if (res && res.status && Array.isArray(res.data) && res.data.length > 0) {
          setDynamicAgencyInfo(res.data[0]);
        }
      })
      .catch(() => {});

    // 3. Load top fans from broadcast/gift history
    loadTopFans(topFanPeriod);

    // 4. Fetch dynamic PK analytics
    const hostId = resolveHostUserId();
    apiInstanceFetch.get(`pkGiftHistory/hostAnalytics${hostId ? `?userId=${encodeURIComponent(hostId)}` : ""}`)
      .then((res) => {
        if (res && res.status && res.analytics) {
          setDynamicPkAnalytics(res.analytics);
        }
      })
      .catch(() => {});

    setLoading(false);
  }, []);

  // Load top fans dynamically based on period
  const loadTopFans = (period) => {
    setLoadingTopFans(true);
    
    // Map period to date range
    const rangeMap = {
      today: "today",
      week: "last7days",
      month: "thismonth",
    };
    
    const range = rangeMap[period] || "today";
    
    // Fetch gift history for period
    apiInstanceFetch.get(`giftHistory/broadcastData?range=${range}&limit=1000`)
      .then((res) => {
        if (res && res.status && Array.isArray(res.data)) {
          // Group by sender and calculate totals
          const fanMap = {};
          
          res.data.forEach((gift) => {
            const senderId = gift.senderId?._id || gift.senderId;
            const senderName = gift.senderId?.name || gift.senderName || "Anonymous";
            const senderUid = gift.senderId?.uniqueId || "N/A";
            const senderLevel = gift.senderId?.level?.name || "Lv 1";
            const coins = gift.diamond || gift.coin || 0;
            
            if (!senderId) return;
            
            if (!fanMap[senderId]) {
              fanMap[senderId] = {
                id: senderId,
                name: senderName,
                uid: senderUid,
                level: senderLevel,
                totalCoins: 0,
                giftCount: 0,
                lastGift: gift.date || gift.createdAt,
              };
            }
            
            fanMap[senderId].totalCoins += coins;
            fanMap[senderId].giftCount += 1;
          });
          
          // Convert to array and sort
          const fansArray = Object.values(fanMap)
            .sort((a, b) => b.totalCoins - a.totalCoins)
            .slice(0, 10);
          
          setDynamicTopFans(fansArray);
        }
      })
      .catch((err) => {
        console.error("Failed to load top fans:", err);
        setDynamicTopFans([]);
      })
      .finally(() => setLoadingTopFans(false));
  };

  // Reload top fans when period changes
  useEffect(() => {
    loadTopFans(topFanPeriod);
  }, [topFanPeriod]);

  // ── Format helpers ─────────────────────────────────────────────────────────
  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" }) + ", " +
             d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    } catch { return dateStr; }
  };

  const getMediaUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    const cleanPath = path.replace(/\\/g, "/");
    return `${baseURL}/${cleanPath.startsWith("/") ? cleanPath.slice(1) : cleanPath}`;
  };

  // ── Display State (100% Dynamic - NO Fallbacks) ────────────────────────────
  
  // Session data from API only
  const sessionDisplay = dynamicSessions.length > 0
    ? dynamicSessions.map((s, idx) => ({
        session: `Session ${idx + 1}`,
        time: formatDate(s.startTime || s.createdAt),
        duration: s.duration ? `${Math.floor(s.duration / 60)}h ${s.duration % 60}m` : "—",
        coins: s.totalCoin ? `+${s.totalCoin.toLocaleString()} rCoins` : "—",
        valid: (s.duration || 0) >= 60 ? "Valid Day ✅" : "Recorded",
      }))
    : [];

  // Top fans from REAL API (gift history aggregation)
  const displayTopFans = dynamicTopFans.length > 0
    ? {
        top3: dynamicTopFans.slice(0, 3).map((fan, idx) => ({
          rank: idx + 1,
          name: fan.name,
          uid: `UID: ${fan.uid}`,
          todayCoins: fan.totalCoins.toLocaleString(),
          monthCoins: fan.totalCoins.toLocaleString(),
          crown: idx === 0 ? "👑" : idx === 1 ? "🥈" : "🥉",
          level: fan.level,
          topGift: `${fan.giftCount} gifts sent`,
        })),
        rest: dynamicTopFans.slice(3, 10).map((fan, idx) => ({
          rank: idx + 4,
          name: fan.name,
          uid: fan.uid,
          coins: `${fan.totalCoins.toLocaleString()} diamonds`,
          level: fan.level,
          lastGift: formatDate(fan.lastGift),
        })),
      }
    : { top3: [], rest: [] };

  // ── Computed Host Data ─────────────────────────────────────────────────────
  const agencyName = hostHub?.agency?.name || dynamicAgencyInfo?.name || "No Agency";
  const agencyCode = hostHub?.agency?.agencyCode || dynamicAgencyInfo?.agencyCode || "—";
  const agencyOwner = dynamicAgencyInfo?.user?.name || "—";
  const agencyMobile = hostHub?.agency?.mobile || "";

  // ── Guard ──────────────────────────────────────────────────────────────────
  if (
    phoneScreen !== "hostWorkspace" &&
    phoneScreen !== "hostTopFans" &&
    phoneScreen !== "hostMissions" &&
    phoneScreen !== "hostPkAnalytics" &&
    phoneScreen !== "hostLiveSchedule" &&
    phoneScreen !== "hostLevelPrivileges" &&
    phoneScreen !== "hostViewerAnalytics" &&
    phoneScreen !== "hostAgencyChat" &&
    phoneScreen !== "hostWarningCenter" &&
    phoneScreen !== "hostAnalyticsDashboard"
  ) {
    return null;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {loading && (
        <div style={{ textAlign: "center", padding: "8px", fontSize: "10px", color: "#747d8c" }}>
          <i className="fas fa-spinner fa-spin me-1"></i> Loading host data...
        </div>
      )}

      {/* 0. Host Dedicated Performance & Salary Analytics with Interactive Graphs */}
      {phoneScreen === "hostAnalyticsDashboard" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              HOST PERFORMANCE & SALARY TRACKER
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
              <span style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>Host Career Stats</span>
              <span style={{ fontSize: "8px", fontWeight: "700", color: "#6c5ce7", backgroundColor: "#ede9fe", padding: "2px 6px", borderRadius: "6px" }}>
                Active Host Verified ⭐
              </span>
            </div>
            <div className="row g-2 text-center">
              <div className="col-3">
                <div style={{ fontSize: "7.5px", color: "#747d8c" }}>Diamonds</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#6c5ce7" }}>
                  {(hostAnalyticsData?.summary?.totalDiamondsEarned || totalCoinSum).toLocaleString()}
                </div>
                <div style={{ fontSize: "6.5px", color: "#a29bfe" }}>Gifts Collected 💎</div>
              </div>
              <div className="col-3">
                <div style={{ fontSize: "7.5px", color: "#747d8c" }}>Stream Time</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#10ac84" }}>
                  {hostAnalyticsData?.summary?.totalHoursStreamed || totalStreamHours} hrs
                </div>
                <div style={{ fontSize: "6.5px", color: "#10ac84" }}>Live on Mic</div>
              </div>
              <div className="col-3">
                <div style={{ fontSize: "7.5px", color: "#747d8c" }}>Salary Target</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#3867d6" }}>
                  {hostAnalyticsData?.summary?.targetHoursProgress || "85%"}
                </div>
                <div style={{ fontSize: "6.5px", color: "#3867d6" }}>Monthly Quota</div>
              </div>
              <div className="col-3">
                <div style={{ fontSize: "7.5px", color: "#747d8c" }}>PK Win Rate</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#e17055" }}>
                  {hostAnalyticsData?.summary?.pkWinRate || "78%"}
                </div>
                <div style={{ fontSize: "6.5px", color: "#e17055" }}>
                  Streak: {hostAnalyticsData?.summary?.currentStreak || "4W"} 🔥
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Chart */}
          <RoleAnalyticsChart
            title="Diamond Earnings & Live Hours"
            subtitle={`Visual ${hostPeriod} performance analytics`}
            period={hostPeriod}
            onPeriodChange={(p) => setHostPeriod(p)}
            labels={hostAnalyticsData?.chartData?.labels || ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]}
            data={hostAnalyticsData?.chartData?.volumeSeries || [8500, 14200, 11000, 22000, 19500, 28000, 36000]}
            metricName="Diamonds"
            theme="purple"
            loading={hostAnalyticsLoading}
            extraKpis={
              <div className="d-flex justify-content-between align-items-center" style={{ fontSize: "8.5px" }}>
                <span style={{ color: "#747d8c" }}>
                  Period Live Time: <strong style={{ color: "#6c5ce7" }}>{hostAnalyticsData?.chartData?.earningsSeries ? hostAnalyticsData.chartData.earningsSeries.reduce((a, b) => a + b, 0) : 38} hrs</strong>
                </span>
                <span style={{ color: "#10ac84", fontWeight: "700" }}>Target on Track 🎯</span>
              </div>
            }
          />

          {/* Monthly Target Progress Bar */}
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
                Monthly Host Salary Quota
              </h6>
              <span style={{ fontSize: "9px", fontWeight: "800", color: "#10ac84" }}>
                {hostAnalyticsData?.summary?.targetHoursProgress || "85%"} Achieved
              </span>
            </div>
            <div style={{ height: "10px", width: "100%", backgroundColor: "#e2e8f0", borderRadius: "10px", overflow: "hidden", marginBottom: "8px" }}>
              <div
                style={{
                  height: "100%",
                  width: hostAnalyticsData?.summary?.targetHoursProgress || "85%",
                  background: "linear-gradient(90deg, #6c5ce7, #00cec9)",
                  borderRadius: "10px",
                  transition: "width 0.5s ease",
                }}
              />
            </div>
            <div className="d-flex justify-content-between" style={{ fontSize: "8px", color: "#747d8c" }}>
              <span>Completed: {hostAnalyticsData?.summary?.totalHoursStreamed || totalStreamHours} / 40 Valid Hours</span>
              <span>Target: 100,000 Diamonds</span>
            </div>
          </div>
        </>
      )}

      {/* 1. Host Live Workspace & Slabs */}
      {phoneScreen === "hostWorkspace" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              HOST LIVE WORKSPACE & SLABS
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div className="d-flex justify-content-between align-items-center p-2" style={{ backgroundColor: "#ffffff", borderRadius: "10px", border: "1px solid #f1f2f6" }}>
            <span style={{ fontSize: "9.5px", color: "#747d8c", fontWeight: "700" }}>Period:</span>
            <select
              value={workspaceDateFilter}
              onChange={(e) => setWorkspaceDateFilter(e.target.value)}
              className="form-select form-select-sm"
              style={{ fontSize: "10px", width: "auto", padding: "2px 24px 2px 8px" }}
            >
              <option value="current">Current Month (Active Cycle)</option>
              <option value="previous">Previous Month (Settled)</option>
            </select>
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
              Live Duration & Valid Days Breakdown
            </h6>
            <div className="row g-2 mb-3">
              <div className="col-4">
                <div style={{ backgroundColor: "#f8f9fa", borderRadius: "8px", padding: "8px", textAlign: "center" }}>
                  <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Today Live</div>
                  <div style={{ fontSize: "12px", fontWeight: "800", color: "#10ac84" }}>03h 45m</div>
                  <div style={{ fontSize: "7.5px", color: "#747d8c" }}>2 Sessions</div>
                </div>
              </div>
              <div className="col-4">
                <div style={{ backgroundColor: "#f8f9fa", borderRadius: "8px", padding: "8px", textAlign: "center" }}>
                  <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Monthly Total</div>
                  <div style={{ fontSize: "12px", fontWeight: "800", color: "#3867d6" }}>68 hrs 20m</div>
                  <div style={{ fontSize: "7.5px", color: "#747d8c" }}>Target: 60h ✅</div>
                </div>
              </div>
              <div className="col-4">
                <div style={{ backgroundColor: "#f8f9fa", borderRadius: "8px", padding: "8px", textAlign: "center" }}>
                  <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Valid Days</div>
                  <div style={{ fontSize: "12px", fontWeight: "800", color: "#ffa801" }}>18 / 22 Days</div>
                  <div style={{ fontSize: "7.5px", color: "#10ac84" }}>82% Reached</div>
                </div>
              </div>
            </div>

            <div style={{ marginBottom: "12px" }}>
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span style={{ fontSize: "9.5px", color: "#747d8c" }}>
                  Monthly Valid Days Bar (Min 60 mins/day)
                </span>
                <span style={{ fontSize: "9.5px", fontWeight: "700", color: "#10ac84" }}>18 / 22 (4 days left)</span>
              </div>
              <div style={{ width: "100%", height: "7px", backgroundColor: "#e9ecef", borderRadius: "4px", overflow: "hidden" }}>
                <div style={{ width: "82%", height: "100%", backgroundColor: "#10ac84" }}></div>
              </div>
            </div>

            <div style={{ padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "10px", border: "1px solid #e9ecef" }}>
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Current Salary Slab Tier</span>
                <span style={{ fontSize: "8.5px", fontWeight: "700", padding: "2px 6px", borderRadius: "6px", backgroundColor: "#d4edda", color: "#155724" }}>TIER 3 REACHED</span>
              </div>
              <div style={{ fontSize: "13px", fontWeight: "800", color: "#2f3542" }}>
                500,000 rCoins Target <span style={{ color: "#10ac84" }}>($656.00 USD / ৳78,720 BDT)</span>
              </div>
              <div style={{ fontSize: "8.5px", color: "#747d8c", marginTop: "3px" }}>
                Earned so far: <strong>412,500 rCoins (82.5%)</strong> • Gap: 87,500 rCoins to next slab
              </div>
            </div>
          </div>

          {/* Today Session Log */}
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
              Today's Live Sessions Log
            </h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {sessionDisplay.map((s, idx) => (
                <div key={idx} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center">
                    <strong style={{ fontSize: "10px", color: "#2f3542" }}>{s.session}</strong>
                    <span style={{ fontSize: "8.5px", fontWeight: "700", color: "#10ac84" }}>{s.valid}</span>
                  </div>
                  <div className="d-flex justify-content-between" style={{ fontSize: "8.5px", color: "#747d8c", marginTop: "2px" }}>
                    <span>{s.time} ({s.duration})</span>
                    <strong style={{ color: "#ffa801" }}>{s.coins}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 2. Host Top Fans & Gifter Leaderboard */}
      {phoneScreen === "hostTopFans" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              TOP FANS & GIFTERS LEADERBOARD
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div className="d-flex gap-1" style={{ backgroundColor: "#ffffff", padding: "6px", borderRadius: "10px", border: "1px solid #f1f2f6" }}>
            {["today", "week", "month"].map((p) => (
              <button
                key={p}
                onClick={() => setTopFanPeriod(p)}
                className={`btn btn-sm flex-fill ${topFanPeriod === p ? "btn-primary" : "btn-light"}`}
                style={{ fontSize: "9.5px", fontWeight: "700", textTransform: "capitalize", borderRadius: "6px" }}
              >
                {p === "today" ? "Today" : p === "week" ? "This Week" : "This Month"}
              </button>
            ))}
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>
              Top 3 Supporters ({topFanPeriod})
            </h6>
            <div className="row g-2 text-center">
              {displayTopFans.top3.map((fan, idx) => (
                <div key={idx} className="col-4">
                  <div style={{ padding: "8px 4px", backgroundColor: "#f8f9fa", borderRadius: "10px", border: fan.rank === 1 ? "1.5px solid #f1c40f" : "1px solid #f1f2f6" }}>
                    <div style={{ fontSize: "20px" }}>{fan.crown}</div>
                    <div style={{ fontSize: "9.5px", fontWeight: "800", color: "#2f3542" }}>{fan.name}</div>
                    <div style={{ fontSize: "7px", color: "#747d8c" }}>{fan.uid}</div>
                    <span style={{ fontSize: "7.5px", fontWeight: "700", padding: "1px 5px", borderRadius: "8px", backgroundColor: "#e84393", color: "#fff", display: "inline-block", margin: "2px 0" }}>
                      {fan.level}
                    </span>
                    <div style={{ fontSize: "9.5px", color: "#ffa801", fontWeight: "800" }}>{topFanPeriod === "today" ? fan.todayCoins : fan.monthCoins} 💎</div>
                    <div style={{ fontSize: "7.5px", color: "#6c5ce7", marginTop: "2px" }}>{fan.topGift}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>
              Supporters (Rank 4-10)
            </h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {displayTopFans.rest.map((item, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 8px", backgroundColor: "#f8f9fa", borderRadius: "6px" }}>
                  <div>
                    <div className="d-flex align-items-center gap-1">
                      <span style={{ fontSize: "10px", fontWeight: "700", color: "#747d8c", width: "16px" }}>#{item.rank}</span>
                      <span style={{ fontSize: "10px", fontWeight: "700", color: "#2f3542" }}>{item.name}</span>
                      <span style={{ fontSize: "7.5px", fontWeight: "700", padding: "1px 4px", borderRadius: "6px", backgroundColor: "#3867d6", color: "#fff" }}>
                        {item.level}
                      </span>
                    </div>
                    <div style={{ fontSize: "7.5px", color: "#747d8c", marginLeft: "18px" }}>Last Gift: {item.lastGift}</div>
                  </div>
                  <strong style={{ fontSize: "10px", color: "#ffa801" }}>{item.coins}</strong>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 3. Host Missions */}
      {phoneScreen === "hostMissions" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              DAILY & WEEKLY MISSIONS
            </span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          {missionLoading && (
            <div style={{ textAlign: "center", color: "#747d8c", fontSize: "11px" }}>
              Loading missions...
            </div>
          )}

          {missionSummary && (
            <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "12px 14px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
              <div className="d-flex justify-content-between" style={{ fontSize: "10px", color: "#747d8c", fontWeight: "700" }}>
                <span>Total: {missionSummary.total || 0}</span>
                <span>Claimable: {missionSummary.claimable || 0}</span>
                <span>Claimed: {missionSummary.claimed || 0}</span>
              </div>
            </div>
          )}

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", margin: 0 }}>Daily Missions</h6>
              <span style={{ fontSize: "8px", color: "#e17055", fontWeight: "700" }}>Reliable API-backed goals</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {hostMissions.filter((mission) => mission.periodType === "DAILY").map((mission) => (
                <div key={mission.code} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span style={{ fontSize: "10px", fontWeight: "700", color: "#2f3542" }}>{mission.title}</span>
                    <span style={{ fontSize: "8.5px", color: "#10ac84", fontWeight: "700" }}>+{Number(mission.rewardRCoin || 0).toLocaleString()} rCoins</span>
                  </div>
                  <div style={{ fontSize: "8.5px", color: "#747d8c", marginBottom: "6px" }}>
                    Progress: {formatMissionProgress(mission)}
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <span style={{ fontSize: "8px", color: "#6c757d" }}>{getMissionPeriodLabel(mission.periodType)}</span>
                    {mission.claimed ? (
                      <span style={{ fontSize: "8px", color: "#10ac84", fontWeight: "700" }}>Claimed</span>
                    ) : mission.claimable ? (
                      <button
                        disabled={claimingMissionCode === mission.code}
                        onClick={() => claimMission(mission.code)}
                        className="btn btn-success btn-sm"
                        style={{ fontSize: "8px", fontWeight: "700", padding: "2px 8px", borderRadius: "6px" }}
                      >
                        {claimingMissionCode === mission.code ? "Claiming..." : `Claim +${mission.rewardRCoin}`}
                      </button>
                    ) : (
                      <span style={{ fontSize: "8px", color: "#ffa801", fontWeight: "700" }}>In Progress</span>
                    )}
                  </div>
                </div>
              ))}
              {!missionLoading && hostMissions.filter((mission) => mission.periodType === "DAILY").length === 0 && (
                <div style={{ fontSize: "9px", color: "#747d8c" }}>No daily missions found.</div>
              )}
            </div>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Weekly Milestones</h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {hostMissions.filter((mission) => mission.periodType === "WEEKLY").map((mission) => (
                <div key={mission.code} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span style={{ fontSize: "10px", fontWeight: "700", color: "#2f3542" }}>{mission.title}</span>
                    <span style={{ fontSize: "8.5px", fontWeight: "700", color: "#10ac84" }}>+{Number(mission.rewardRCoin || 0).toLocaleString()} rCoins</span>
                  </div>
                  <div style={{ fontSize: "8.5px", color: "#747d8c", marginBottom: "6px" }}>
                    Progress: {formatMissionProgress(mission)}
                  </div>
                  <div className="d-flex justify-content-between align-items-center">
                    <span style={{ fontSize: "8px", color: "#6c757d" }}>{getMissionPeriodLabel(mission.periodType)}</span>
                    {mission.claimed ? (
                      <span style={{ fontSize: "8px", color: "#10ac84", fontWeight: "700" }}>Claimed</span>
                    ) : mission.claimable ? (
                      <button
                        disabled={claimingMissionCode === mission.code}
                        onClick={() => claimMission(mission.code)}
                        className="btn btn-success btn-sm"
                        style={{ fontSize: "8px", fontWeight: "700", padding: "2px 8px", borderRadius: "6px" }}
                      >
                        {claimingMissionCode === mission.code ? "Claiming..." : `Claim +${mission.rewardRCoin}`}
                      </button>
                    ) : (
                      <span style={{ fontSize: "8px", color: "#ffa801", fontWeight: "700" }}>In Progress</span>
                    )}
                  </div>
                </div>
              ))}
              {!missionLoading && hostMissions.filter((mission) => mission.periodType === "WEEKLY").length === 0 && (
                <div style={{ fontSize: "9px", color: "#747d8c" }}>No weekly missions found.</div>
              )}
            </div>
          </div>
        </>
      )}

      {/* 4. Host PK Battle Analytics */}
      {phoneScreen === "hostPkAnalytics" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>PK BATTLE ANALYTICS</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <div className="text-center mb-3">
              <div style={{ fontSize: "24px", fontWeight: "800", color: "#3867d6" }}>
                {dynamicPkAnalytics?.totalBattles || "0 Battles"}
              </div>
              <div style={{ fontSize: "9.5px", color: "#747d8c", fontWeight: "600" }}>
                {dynamicPkAnalytics?.activeStreak || "No win streak"}
              </div>
            </div>
            <div className="row g-2 text-center">
              <div className="col-4">
                <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Victories</div>
                <div style={{ fontSize: "12px", fontWeight: "800", color: "#10ac84" }}>
                  {dynamicPkAnalytics?.victories || "0"}
                </div>
              </div>
              <div className="col-4">
                <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Defeats</div>
                <div style={{ fontSize: "12px", fontWeight: "800", color: "#d63031" }}>
                  {dynamicPkAnalytics?.defeats ?? 0}
                </div>
              </div>
              <div className="col-4">
                <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Draws</div>
                <div style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542" }}>
                  {dynamicPkAnalytics?.draws ?? 0}
                </div>
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Recent PK Match History</h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {(!dynamicPkAnalytics?.recentMatches || dynamicPkAnalytics.recentMatches.length === 0) && (
                <div style={{ fontSize: "9px", color: "#747d8c" }}>No PK battles yet.</div>
              )}
              {(dynamicPkAnalytics?.recentMatches || []).map((match, idx) => (
                <div key={idx} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span style={{ fontSize: "10.5px", fontWeight: "700", color: "#2f3542" }}>vs. {match.vs}</span>
                    <span style={{
                      fontSize: "8px",
                      fontWeight: "700",
                      padding: "2px 6px",
                      borderRadius: "6px",
                      backgroundColor: match.result === "VICTORY" ? "#d4edda" : match.result === "DEFEAT" ? "#ffebee" : "#e9ecef",
                      color: match.result === "VICTORY" ? "#155724" : match.result === "DEFEAT" ? "#d63031" : "#6c757d",
                    }}>{match.result}</span>
                  </div>
                  <div className="d-flex justify-content-between" style={{ fontSize: "8.5px", color: "#747d8c" }}>
                    <span>{match.myScore} pts vs {match.opScore} pts</span>
                    <strong style={{ color: "#10ac84" }}>{match.coin}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 5. Host Live Schedule */}
      {phoneScreen === "hostLiveSchedule" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SCHEDULE UPCOMING LIVE</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>New Live Broadcast Schedule</h6>
            <div style={{ marginBottom: "10px" }}>
              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Live Topic / Stream Title</label>
              <input type="text" placeholder="e.g. Special Music Concert & PK Match" value={hostScheduleTopic} onChange={(e) => setHostScheduleTopic(e.target.value)} className="form-control form-control-sm" style={{ fontSize: "11px" }} />
            </div>
            <div style={{ marginBottom: "14px" }}>
              <label style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Broadcast Date & Time</label>
              <input type="datetime-local" value={hostScheduleTime} onChange={(e) => setHostScheduleTime(e.target.value)} className="form-control form-control-sm" style={{ fontSize: "11px" }} />
            </div>
            <button
              onClick={createLiveSchedule}
              disabled={scheduleSubmitting}
              className="btn btn-primary btn-sm w-100"
              style={{ fontSize: "11px", fontWeight: "800", borderRadius: "8px" }}
            >
              {scheduleSubmitting ? "Scheduling..." : "Schedule Live"}
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Broadcast Schedule Roster</h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {scheduleLoading && (
                <div style={{ fontSize: "9px", color: "#747d8c" }}>Loading schedules...</div>
              )}
              {!scheduleLoading && scheduleList.length === 0 && (
                <div style={{ fontSize: "9px", color: "#747d8c" }}>No scheduled live sessions yet.</div>
              )}
              {scheduleList.map((sc) => (
                <div key={sc._id || sc.id} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <strong style={{ fontSize: "10px", color: "#2f3542" }}>{sc.title}</strong>
                    <span style={{ fontSize: "7.5px", fontWeight: "700", padding: "2px 6px", borderRadius: "6px", backgroundColor: sc.status === "scheduled" ? "#d4edda" : sc.status === "notified" ? "#dbeafe" : "#e9ecef", color: sc.status === "scheduled" ? "#155724" : sc.status === "notified" ? "#1d4ed8" : "#6c757d" }}>{String(sc.status || "").toUpperCase()}</span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center" style={{ fontSize: "8.5px", color: "#747d8c" }}>
                    <span>{formatDate(sc.scheduledAt || sc.time)}</span>
                    <span>{Number(sc.followerCount || 0)} followers</span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center" style={{ fontSize: "8px", color: "#6c757d", marginTop: "6px" }}>
                    <span>{sc.notifiedAt ? `Notified: ${formatDate(sc.notifiedAt)}` : "Pending scheduled push"}</span>
                    {sc.status === "scheduled" ? (
                      <button
                        onClick={() => cancelLiveSchedule(sc._id || sc.id)}
                        disabled={cancellingScheduleId === (sc._id || sc.id)}
                        className="btn btn-outline-danger btn-sm"
                        style={{ fontSize: "8px", padding: "2px 8px", borderRadius: "6px" }}
                      >
                        {cancellingScheduleId === (sc._id || sc.id) ? "Cancelling..." : "Cancel"}
                      </button>
                    ) : (
                      <span>{sc.lastError ? `Error: ${sc.lastError}` : "Locked"}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 6. Host Level 1-50 Growth & Privileges */}
      {phoneScreen === "hostLevelPrivileges" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>HOST LEVEL & PRIVILEGES</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          {hostHubLoading && <div style={{ fontSize: "11px", color: "#747d8c" }}>Loading host level...</div>}

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div>
                <span style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Current Rank</span>
                <div style={{ fontSize: "16px", fontWeight: "800", color: "#e84393" }}>{hostHub?.level?.levelName || "No level data"}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <span style={{ fontSize: "9px", color: "#747d8c" }}>Live hours</span>
                <div style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542" }}>{Number(hostHub?.level?.totalLiveHours || 0).toFixed(2)}h</div>
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Level Privileges</h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {(hostHub?.level?.privileges || []).map((priv, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div>
                    <span style={{ fontSize: "8.5px", color: "#3867d6", fontWeight: "700" }}>Level {priv.min}</span>
                    <div style={{ fontSize: "10px", fontWeight: "700", color: "#2f3542" }}>{priv.title}</div>
                    <div style={{ fontSize: "7.5px", color: "#747d8c" }}>{priv.detail}</div>
                  </div>
                  <span style={{ fontSize: "8px", fontWeight: "700", padding: "2px 6px", borderRadius: "6px", backgroundColor: priv.unlocked ? "#d4edda" : "#e9ecef", color: priv.unlocked ? "#155724" : "#6c757d" }}>
                    {priv.unlocked ? "UNLOCKED" : "LOCKED"}
                  </span>
                </div>
              ))}
              {!hostHubLoading && (!hostHub?.level?.privileges || hostHub.level.privileges.length === 0) && (
                <div style={{ fontSize: "9px", color: "#747d8c" }}>No privilege data yet.</div>
              )}
            </div>
          </div>
        </>
      )}

      {/* 7. Host Real-time Viewer Analytics */}
      {phoneScreen === "hostViewerAnalytics" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>REAL-TIME VIEWER ANALYTICS</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          {hostHubLoading && <div style={{ fontSize: "11px", color: "#747d8c" }}>Loading viewer analytics...</div>}

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Last Broadcast Metrics</h6>
            <div className="row g-2 text-center">
              <div className="col-4">
                <div style={{ backgroundColor: "#f8f9fa", borderRadius: "8px", padding: "8px" }}>
                  <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Peak Viewers</div>
                  <div style={{ fontSize: "12px", fontWeight: "800", color: "#3867d6" }}>{hostHub?.viewers?.peakViewers || 0}</div>
                </div>
              </div>
              <div className="col-4">
                <div style={{ backgroundColor: "#f8f9fa", borderRadius: "8px", padding: "8px" }}>
                  <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Followers Gained</div>
                  <div style={{ fontSize: "12px", fontWeight: "800", color: "#10ac84" }}>+{hostHub?.viewers?.followersGained || 0}</div>
                </div>
              </div>
              <div className="col-4">
                <div style={{ backgroundColor: "#f8f9fa", borderRadius: "8px", padding: "8px" }}>
                  <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Avg Hours</div>
                  <div style={{ fontSize: "12px", fontWeight: "800", color: "#e84393" }}>{Number(hostHub?.viewers?.avgWatchHours || 0).toFixed(2)}h</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Recent Sessions</h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {(hostHub?.viewers?.recentSessions || []).map((session) => (
                <div key={session.id} className="d-flex justify-content-between" style={{ fontSize: "9px", color: "#747d8c", padding: "4px 6px", backgroundColor: "#f8f9fa", borderRadius: "6px" }}>
                  <span>{formatDate(session.startTime)}</span>
                  <strong style={{ color: "#2f3542" }}>{session.viewers} viewers • +{session.fans} fans</strong>
                </div>
              ))}
              {!hostHubLoading && (!hostHub?.viewers?.recentSessions || hostHub.viewers.recentSessions.length === 0) && (
                <div style={{ fontSize: "9px", color: "#747d8c" }}>No live sessions recorded yet.</div>
              )}
            </div>
          </div>
        </>
      )}

      {/* 8. One-Click Agency Support & Direct Chat */}
      {phoneScreen === "hostAgencyChat" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>AGENCY SUPPORT & DIRECT CHAT</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "12px 16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>{agencyName}{agencyCode !== "—" ? ` (AGE-${agencyCode})` : ""}</div>
                <div style={{ fontSize: "8.5px", color: "#747d8c" }}>
                  {hostHub?.agency?.linked
                    ? (agencyOwner !== "—" ? `Agency owner: ${agencyOwner}` : "Agency linked")
                    : "No agency linked"}
                </div>
              </div>
              <button
                onClick={() => {
                  if (!agencyMobile) {
                    Toast("error", "Agency WhatsApp number is not available");
                    return;
                  }
                  window.open(`https://wa.me/${String(agencyMobile).replace(/\D/g, "")}`, "_blank");
                }}
                className="btn btn-success btn-sm"
                style={{ fontSize: "9px", fontWeight: "700", borderRadius: "8px" }}
              >
                <i className="fab fa-whatsapp me-1"></i> WhatsApp
              </button>
            </div>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <div style={{ fontSize: "10px", color: "#2f3542", fontWeight: "700" }}>
              {hostHub?.agency?.linked ? "Contact your linked agency on WhatsApp." : "No agency is linked to this host yet."}
            </div>
            <div style={{ fontSize: "8.5px", color: "#747d8c", marginTop: "6px" }}>
              {agencyMobile ? `WhatsApp: ${agencyMobile}` : "WhatsApp number is not available"}
            </div>
          </div>
        </>
      )}

      {/* 9. Host Warning & Violation Center */}
      {phoneScreen === "hostWarningCenter" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>WARNING & COMMUNITY RULES</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          {hostHubLoading && <div style={{ fontSize: "11px", color: "#747d8c" }}>Loading account health...</div>}

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div style={{ fontSize: "11px", fontWeight: "800", color: "#10ac84" }}>Account Health: {hostHub?.health?.standing || "UNKNOWN"}</div>
                <div style={{ fontSize: "8.5px", color: "#747d8c" }}>{hostHub?.health?.reportCount || 0} reports | {hostHub?.health?.trustScore ?? 100}/100 Trust Score</div>
              </div>
              <span style={{ fontSize: "8.5px", fontWeight: "700", backgroundColor: "#d4edda", color: "#155724", padding: "3px 8px", borderRadius: "10px" }}>{hostHub?.health?.standing || "UNKNOWN"}</span>
            </div>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Community Streaming Guidelines</h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {(hostHub?.health?.guidelines || []).map((text, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "6px 8px", backgroundColor: "#f8f9fa", borderRadius: "6px", fontSize: "9px", color: "#2f3542" }}>
                  <span>{text}</span>
                </div>
              ))}
              {!hostHubLoading && (!hostHub?.health?.guidelines || hostHub.health.guidelines.length === 0) && (
                <div style={{ fontSize: "9px", color: "#747d8c" }}>No guideline data yet.</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default HostPart;
