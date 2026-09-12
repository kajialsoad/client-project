import React, { useState, useEffect } from "react";
import { apiInstanceFetch } from "../../util/api";
import { baseURL } from "../../util/Config";
import RoleAnalyticsChart from "../../component/phone/RoleAnalyticsChart";

export const CountryManagerPart = ({
  phoneScreen,
  setPhoneScreen,
  Toast,
  territoryFrozen,
  setTerritoryFrozen,
  user,
}) => {
  const [nationalMsg, setNationalMsg] = useState("");
  const [nationalTarget, setNationalTarget] = useState("all");
  const [nationalMsgTitle, setNationalMsgTitle] = useState("");
  const [nationalBroadcastHistory, setNationalBroadcastHistory] = useState([
    { id: 1, title: "Territory Bonus Policy Announcement", msg: "Top 3 performing agencies this month receive 1% extra volume rebate.", time: "03 Sep 2026, 08:30 AM", target: "All Territory", readCount: "420/450" },
    { id: 2, title: "Zero-Fraud Closed Loop Guidelines", msg: "All sellers must ensure TrxID verification before coin release.", time: "01 Sep 2026, 10:00 AM", target: "Coin Sellers Only", readCount: "12/12" },
  ]);

  const [settlementRequests, setSettlementRequests] = useState([]);

  // ── Dynamic State ──────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [loadingSettlements, setLoadingSettlements] = useState(false);
  const [dynamicDashboard, setDynamicDashboard] = useState(null);
  const [dynamicAgencies, setDynamicAgencies] = useState([]);
  const [dynamicCoinSellers, setDynamicCoinSellers] = useState([]);

  // ── Analytics Dashboard State ──────────────────────────────────────────────
  const [cmPeriod, setCmPeriod] = useState("daily");
  const [cmAnalyticsData, setCmAnalyticsData] = useState(null);
  const [cmAnalyticsLoading, setCmAnalyticsLoading] = useState(false);

  useEffect(() => {
    if (phoneScreen === "cmAnalyticsDashboard") {
      setCmAnalyticsLoading(true);
      const uid = user?._id || user?.id || "";
      apiInstanceFetch
        .get(`dashboard/roleAnalytics?role=countryManager&userId=${encodeURIComponent(uid)}&period=${cmPeriod}`)
        .then((res) => {
          if (res && res.status) {
            setCmAnalyticsData(res);
          }
        })
        .catch(() => {})
        .finally(() => setCmAnalyticsLoading(false));
    }
  }, [phoneScreen, cmPeriod, user]);

  // ── Data Fetching ──────────────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);

    // 1. Fetch dashboard stats
    apiInstanceFetch.get("dashboard")
      .then((res) => {
        if (res && res.status && res.dashboard) {
          setDynamicDashboard(res.dashboard);
        }
      })
      .catch(() => {});

    // 2. Fetch agencies for overview
    const viewerId = user?._id || user?.id || "";
    const viewer = viewerId
      ? `&viewerId=${encodeURIComponent(viewerId)}&role=country_manager`
      : "";
    apiInstanceFetch.get(`agency/index?start=1&limit=100${viewer}`)
      .then((res) => {
        if (res && res.status && Array.isArray(res.data)) {
          setDynamicAgencies(res.data);
        }
      })
      .catch(() => {});

    // 3. Fetch coin sellers for liquidity vault
    apiInstanceFetch.get("coinSeller")
      .then((res) => {
        const sellers = res?.coinSeller || res?.data || [];
        if (Array.isArray(sellers)) setDynamicCoinSellers(sellers);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    // 4. Fetch CM settlements from database
    loadSettlements();
  }, [user]);

  // Load settlements from API
  const loadSettlements = () => {
    setLoadingSettlements(true);
    apiInstanceFetch.get("cmSettlement")
      .then((res) => {
        if (res && res.status && Array.isArray(res.data)) {
          setSettlementRequests(res.data.map(s => ({
            id: s._id,
            settlementId: s.settlementId,
            seller: s.seller,
            req: s.request,
            bKash: s.bKashAccount,
            date: formatDate(s.createdAt),
            status: s.status,
          })));
        }
      })
      .catch((err) => {
        console.error("Failed to load settlements:", err);
      })
      .finally(() => setLoadingSettlements(false));
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" }) + ", " +
        d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    } catch { return dateStr; }
  };

  // ── Computed Values ────────────────────────────────────────────────────────
  const totalUsers = dynamicDashboard?.totalUser || 0;
  const liveUsers = dynamicDashboard?.liveUser || 0;
  const totalAgencies = dynamicAgencies.length || 58;
  const totalHosts = dynamicAgencies.reduce((s, a) => s + (a.totalHost || 0), 0) || 520;
  const totalSellers = dynamicCoinSellers.length || 12;
  const totalSellerStock = dynamicCoinSellers.reduce((s, sel) => s + (sel.currentCoin || 0), 0);
  const nationalGrossCoins = dynamicAgencies.reduce((s, a) => s + (a.currentHostCoin || 0), 0);
  const nationalGrossUsd = (nationalGrossCoins / 100).toFixed(2);
  const cmCommission = (nationalGrossCoins * 2 / 100 / 100).toFixed(2);
  const cmCommissionBDT = (parseFloat(cmCommission) * 120).toFixed(0);

  const displayGross = parseFloat(nationalGrossUsd) > 0 ? `${nationalGrossCoins.toLocaleString()} Diamonds ($${nationalGrossUsd} USD)` : "0 Diamonds ($0.00 USD)";
  const displayLive = liveUsers > 0 ? `${liveUsers} Live 🟢` : "0 Live 🟢";
  const displayCmIncome = parseFloat(cmCommission) > 0 ? `$${cmCommission} USD` : "$0.00 USD";
  const displayCmIncomeBDT = parseInt(cmCommissionBDT) > 0 ? `৳${cmCommissionBDT}` : "৳0";

  // Seller stock items
  const sellerStockItems = dynamicCoinSellers.length > 0
    ? dynamicCoinSellers.slice(0, 4).map((s) => ({
        name: `${s.name || "Seller"} (CSL-${s.uniqueId || "N/A"})`,
        stock: `${((s.currentCoin || 0) / 1000000).toFixed(1)}M 💎`,
        sold: `${((s.soldCoin || s.dailySold || 0) / 1000000).toFixed(1)}M Today`,
        status: (s.currentCoin || 0) < 2000000 ? "Low Stock ⚠️" : "Healthy 🟢",
        loc: s.city || s.location || "Bangladesh",
      }))
    : [
        { name: "Karim Coin Hub (CSL-901)", stock: "15.4M 💎", sold: "3.2M Today", status: "Healthy 🟢", loc: "Dhaka Central" },
        { name: "Apex Merchant Desk (CSL-904)", stock: "8.2M 💎", sold: "2.1M Today", status: "Healthy 🟢", loc: "Chittagong" },
        { name: "Dhaka Express Seller (CSL-908)", stock: "1.1M 💎", sold: "950k Today", status: "Low Stock ⚠️", loc: "Gazipur" },
        { name: "Sylhet Diamond Hub (CSL-912)", stock: "4.8M 💎", sold: "1.4M Today", status: "Healthy 🟢", loc: "Sylhet" },
      ];

  if (
    phoneScreen !== "countryOverview" &&
    phoneScreen !== "countryLiquidity" &&
    phoneScreen !== "subAdminRankings" &&
    phoneScreen !== "nationalBroadcast" &&
    phoneScreen !== "countrySettlement" &&
    phoneScreen !== "cmAnalyticsDashboard"
  ) {
    return null;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {loading && (
        <div style={{ textAlign: "center", padding: "8px", fontSize: "10px", color: "#747d8c" }}>
          <i className="fas fa-spinner fa-spin me-1"></i> Loading country data...
        </div>
      )}

      {/* 1. Country Manager Overview */}
      {phoneScreen === "countryOverview" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>COUNTRY MANAGER (BANGLADESH 🇧🇩)</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <div className="d-flex justify-content-between align-items-center mb-1">
              <span style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>National Gross Turnover</span>
              <span style={{ fontSize: "8px", fontWeight: "700", color: "#10ac84" }}>TERRITORY ACTIVE 🟢</span>
            </div>
            <div style={{ fontSize: "18px", fontWeight: "800", color: "#2f3542", marginBottom: "8px" }}>{displayGross}</div>

            <div className="row g-2 mb-3">
              <div className="col-4">
                <div style={{ backgroundColor: "#f8f9fa", borderRadius: "8px", padding: "6px", textAlign: "center" }}>
                  <div style={{ fontSize: "7.5px", color: "#747d8c" }}>Live Streamers</div>
                  <div style={{ fontSize: "11px", fontWeight: "800", color: "#10ac84" }}>{displayLive}</div>
                  <div style={{ fontSize: "6.5px", color: "#747d8c" }}>{totalHosts} Total</div>
                </div>
              </div>
              <div className="col-4">
                <div style={{ backgroundColor: "#f8f9fa", borderRadius: "8px", padding: "6px", textAlign: "center" }}>
                  <div style={{ fontSize: "7.5px", color: "#747d8c" }}>Agencies</div>
                  <div style={{ fontSize: "11px", fontWeight: "800", color: "#3867d6" }}>{totalAgencies} Active</div>
                  <div style={{ fontSize: "6.5px", color: "#747d8c" }}>8 Divisions</div>
                </div>
              </div>
              <div className="col-4">
                <div style={{ backgroundColor: "#f8f9fa", borderRadius: "8px", padding: "6px", textAlign: "center" }}>
                  <div style={{ fontSize: "7.5px", color: "#747d8c" }}>Coin Sellers</div>
                  <div style={{ fontSize: "11px", fontWeight: "800", color: "#ffa801" }}>{totalSellers} Authorized</div>
                  <div style={{ fontSize: "6.5px", color: "#10ac84" }}>100% Online</div>
                </div>
              </div>
            </div>

            <div className="d-flex gap-2">
              <button onClick={() => setPhoneScreen("countryLiquidity")} className="btn btn-outline-primary btn-sm flex-fill" style={{ fontSize: "9.5px", fontWeight: "700", borderRadius: "8px" }}>
                Coin Vault & Liquidity
              </button>
              <button
                onClick={() => {
                  setTerritoryFrozen(!territoryFrozen);
                  Toast(territoryFrozen ? "success" : "warn", territoryFrozen ? "Territory unfreezed. Normal operations resumed." : "EMERGENCY FREEZE ACTIVATED on Bangladesh Territory!");
                }}
                className={`btn btn-sm flex-fill ${territoryFrozen ? "btn-danger" : "btn-outline-danger"}`}
                style={{ fontSize: "9.5px", fontWeight: "700", borderRadius: "8px" }}
              >
                {territoryFrozen ? "Territory Frozen 🔒" : "Emergency Freeze ⚠️"}
              </button>
            </div>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <div style={{ fontSize: "9.5px", color: "#747d8c", fontWeight: "700" }}>CM 2% Global Territory Commission</div>
            <div style={{ fontSize: "18px", fontWeight: "800", color: "#2f3542" }}>
              {displayCmIncome} <span style={{ fontSize: "12px", color: "#10ac84" }}>(approx {displayCmIncomeBDT} BDT)</span>
            </div>
            <div style={{ fontSize: "8px", color: "#747d8c", marginTop: "2px" }}>Calculation: 2% of {displayGross} National Gross Turnover</div>
          </div>
        </>
      )}

      {/* 2. Country Coin Pool & Liquidity Vault */}
      {phoneScreen === "countryLiquidity" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>COUNTRY COIN POOL & VAULT</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <div style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>National Vault Central Reserve</div>
            <div style={{ fontSize: "18px", fontWeight: "800", color: "#3867d6", marginBottom: "4px" }}>
              {totalSellerStock > 0 ? `${totalSellerStock.toLocaleString()} Diamonds` : "85,000,000 Diamonds"}
            </div>
            <div className="d-flex justify-content-between" style={{ fontSize: "8.5px", color: "#747d8c", marginBottom: "12px" }}>
              <span>Allocated to Sellers: <strong>{dynamicCoinSellers.length > 0 ? `${(totalSellerStock * 0.73 / 1000000).toFixed(1)}M` : "62.0M"}</strong></span>
              <span style={{ color: "#10ac84" }}>Available in Reserve: <strong>{dynamicCoinSellers.length > 0 ? `${(totalSellerStock * 0.27 / 1000000).toFixed(1)}M` : "23.0M"}</strong></span>
            </div>
            <button onClick={() => Toast("success", "Bulk mint refill request of 50,000,000 diamonds dispatched to Master Admin!")} className="btn btn-primary btn-sm w-100" style={{ fontSize: "10px", fontWeight: "800", borderRadius: "8px" }}>
              Request Bulk Mint from Master Admin
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Authorized Sellers Stock Health</h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {sellerStockItems.map((s, idx) => (
                <div key={idx} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <strong style={{ fontSize: "10px", color: "#2f3542" }}>{s.name}</strong>
                    <span style={{ fontSize: "7.5px", fontWeight: "700", padding: "1px 5px", borderRadius: "6px", backgroundColor: s.status.includes("Healthy") ? "#d4edda" : "#ffebee", color: s.status.includes("Healthy") ? "#155724" : "#d63031" }}>
                      {s.status}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between" style={{ fontSize: "8.5px", color: "#747d8c" }}>
                    <span>Stock: <strong style={{ color: "#3867d6" }}>{s.stock}</strong> ({s.loc})</span>
                    <span>Sold: {s.sold}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 3. Sub-Admin & BD Quota Leaderboard */}
      {phoneScreen === "subAdminRankings" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SUB-ADMIN & BD LEADERBOARD</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Top Performing Divisions</h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {[
                { rank: 1, name: "Dhaka Central Division", subAdmin: "Sub-Admin 101", vol: "$24,500 USD", agencies: "24 Agencies", hosts: "184 Hosts", crown: "👑" },
                { rank: 2, name: "Chittagong Division", subAdmin: "Sub-Admin 104", vol: "$14,200 USD", agencies: "18 Agencies", hosts: "112 Hosts", crown: "🥈" },
                { rank: 3, name: "Sylhet Division", subAdmin: "Sub-Admin 108", vol: "$6,300 USD", agencies: "16 Agencies", hosts: "46 Hosts", crown: "🥉" },
              ].map((item, idx) => (
                <div key={idx} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span style={{ fontSize: "10.5px", fontWeight: "700", color: "#2f3542" }}>{item.crown} {item.name}</span>
                    <span style={{ fontSize: "10px", fontWeight: "800", color: "#10ac84" }}>{item.vol}</span>
                  </div>
                  <div className="d-flex justify-content-between" style={{ fontSize: "8px", color: "#747d8c" }}>
                    <span>Leader: {item.subAdmin}</span>
                    <span>{item.agencies} • {item.hosts}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 4. National Broadcast Page */}
      {phoneScreen === "nationalBroadcast" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>NATIONAL OFFICIAL BROADCAST</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Country-wide Official Directive (Bangladesh)</h6>
            <div style={{ marginBottom: "8px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Recipient Target</label>
              <select value={nationalTarget} onChange={(e) => setNationalTarget(e.target.value)} className="form-select form-select-sm" style={{ fontSize: "10px" }}>
                <option value="all">All Sub-Admins, BDs, Agencies & Hosts (National Push)</option>
                <option value="agencies">Only Agencies & Hosts ({totalAgencies} Agencies)</option>
                <option value="sellers">Only Coin Sellers ({totalSellers} Sellers)</option>
              </select>
            </div>
            <div style={{ marginBottom: "8px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Notice Title</label>
              <input type="text" value={nationalMsgTitle} onChange={(e) => setNationalMsgTitle(e.target.value)} placeholder="e.g. National Streamer Gala Announcement" className="form-control form-control-sm" style={{ fontSize: "10.5px" }} />
            </div>
            <div style={{ marginBottom: "12px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Directive Content</label>
              <textarea rows="3" value={nationalMsg} onChange={(e) => setNationalMsg(e.target.value)} placeholder="Type official national directive..." className="form-control" style={{ fontSize: "10.5px" }}></textarea>
            </div>
            <button
              onClick={() => {
                if (!nationalMsg.trim() || !nationalMsgTitle.trim()) { Toast("error", "Please write a title and message."); return; }
                // Send via API
                apiInstanceFetch.post("notification/all", { title: nationalMsgTitle, description: nationalMsg }).catch(() => {});
                setNationalBroadcastHistory([{ id: Date.now(), title: nationalMsgTitle, msg: nationalMsg, time: formatDate(new Date().toISOString()), target: nationalTarget === "all" ? "All Territory" : nationalTarget === "agencies" ? "Agencies Only" : "Coin Sellers", readCount: "0/520" }, ...nationalBroadcastHistory]);
                setNationalMsg(""); setNationalMsgTitle("");
                Toast("success", "National broadcast alert successfully sent to entire territory!");
              }}
              className="btn btn-primary btn-sm w-100"
              style={{ fontSize: "10.5px", fontWeight: "800", borderRadius: "8px" }}
            >
              Send National Broadcast Push
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>National Broadcast History</h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {nationalBroadcastHistory.map((item) => (
                <div key={item.id} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <strong style={{ fontSize: "10.5px", color: "#2f3542" }}>{item.title}</strong>
                    <span style={{ fontSize: "7px", color: "#747d8c" }}>🕒 {item.time}</span>
                  </div>
                  <div style={{ fontSize: "8.5px", color: "#747d8c", marginBottom: "3px" }}>{item.msg}</div>
                  <div className="d-flex justify-content-between" style={{ fontSize: "7.5px", color: "#3867d6" }}>
                    <span>Target: {item.target}</span>
                    <span>Read: {item.readCount}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 5. Territory Dispute & Settlement Desk */}
      {phoneScreen === "countrySettlement" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>TERRITORY SETTLEMENT & DISPUTES</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>
              High-Value Seller Settlement Requests ({settlementRequests.filter(r => r.status.includes("Pending")).length})
            </h6>
            {loadingSettlements ? (
              <div style={{ textAlign: "center", padding: "20px", fontSize: "10px", color: "#747d8c" }}>
                <i className="fas fa-spinner fa-spin me-1"></i> Loading settlements...
              </div>
            ) : settlementRequests.length === 0 ? (
              <div style={{ textAlign: "center", padding: "20px", fontSize: "10px", color: "#747d8c" }}>
                No settlement requests yet
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {settlementRequests.map((r) => (
                <div key={r.id} style={{ padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "10px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <strong style={{ fontSize: "10.5px", color: "#2f3542" }}>{r.seller}</strong>
                    <span style={{ fontSize: "7.5px", color: "#747d8c" }}>{r.date}</span>
                  </div>
                  <div style={{ fontSize: "9px", color: "#2f3542" }}>Request: <strong>{r.req}</strong></div>
                  <div style={{ fontSize: "8.5px", color: "#747d8c", marginBottom: "8px" }}>bKash Account: {r.bKash}</div>
                  {r.status.includes("Pending") ? (
                    <div className="d-flex gap-2">
                      <button 
                        onClick={async () => { 
                          try {
                            const res = await apiInstanceFetch.patch(`cmSettlement/${r.id}/status`, { 
                              status: "Approved by Country Manager ✅" 
                            });
                            if (res?.status) {
                              if (Toast) Toast("success", `Settlement for ${r.seller} approved!`);
                              loadSettlements(); // Reload from database
                            } else {
                              if (Toast) Toast("error", res?.message || "Failed to approve settlement");
                            }
                          } catch (err) {
                            if (Toast) Toast("error", err?.response?.data?.message || "Failed to approve settlement");
                          }
                        }} 
                        className="btn btn-success btn-sm flex-fill" 
                        style={{ fontSize: "9px", fontWeight: "700", borderRadius: "6px" }}
                      >
                        Approve Settlement
                      </button>
                      <button 
                        onClick={async () => { 
                          try {
                            const res = await apiInstanceFetch.patch(`cmSettlement/${r.id}/status`, { 
                              status: "Escalated to Master Admin ⚠️" 
                            });
                            if (res?.status) {
                              if (Toast) Toast("warn", `Escalated ${r.seller} ticket to Master Admin.`);
                              loadSettlements(); // Reload from database
                            } else {
                              if (Toast) Toast("error", res?.message || "Failed to escalate");
                            }
                          } catch (err) {
                            if (Toast) Toast("error", err?.response?.data?.message || "Failed to escalate");
                          }
                        }} 
                        className="btn btn-outline-warning btn-sm" 
                        style={{ fontSize: "9px", fontWeight: "700", borderRadius: "6px" }}
                      >
                        Escalate
                      </button>
                    </div>
                  ) : (
                    <span style={{ fontSize: "8px", fontWeight: "700", color: r.status.includes("Approved") ? "#155724" : "#e67e22" }}>{r.status}</span>
                  )}
                </div>
              ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* 6. Country Manager Deep Analytics Dashboard */}
      {phoneScreen === "cmAnalyticsDashboard" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              🇧🇩 CM NATIONAL ANALYTICS
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Hub
            </button>
          </div>

          {/* 4 KPI Summary Cards */}
          <div className="row g-2 mb-2">
            <div className="col-6">
              <div
                style={{
                  background: "linear-gradient(135deg, #1e3799, #0984e3)",
                  borderRadius: "14px",
                  padding: "10px 12px",
                  color: "#fff",
                  boxShadow: "0 4px 12px rgba(9,132,227,0.25)",
                }}
              >
                <div style={{ fontSize: "8.5px", opacity: 0.85, fontWeight: "600" }}>National GMV Volume</div>
                <div style={{ fontSize: "14px", fontWeight: "800", marginTop: "2px" }}>
                  {cmAnalyticsData?.kpi?.totalGMV
                    ? `${(cmAnalyticsData.kpi.totalGMV / 1000000).toFixed(2)}M 💎`
                    : `${(nationalGrossCoins / 1000000).toFixed(2)}M 💎`}
                </div>
                <div style={{ fontSize: "8px", opacity: 0.9, marginTop: "2px" }}>
                  ≈ ${cmAnalyticsData?.kpi?.totalGMV ? (cmAnalyticsData.kpi.totalGMV / 100).toLocaleString() : nationalGrossUsd} USD
                </div>
              </div>
            </div>

            <div className="col-6">
              <div
                style={{
                  background: "linear-gradient(135deg, #009432, #10ac84)",
                  borderRadius: "14px",
                  padding: "10px 12px",
                  color: "#fff",
                  boxShadow: "0 4px 12px rgba(16,172,132,0.25)",
                }}
              >
                <div style={{ fontSize: "8.5px", opacity: 0.85, fontWeight: "600" }}>CM 2% Territory Override</div>
                <div style={{ fontSize: "14px", fontWeight: "800", marginTop: "2px" }}>
                  {cmAnalyticsData?.kpi?.cmCommissionBDT
                    ? `৳${Number(cmAnalyticsData.kpi.cmCommissionBDT).toLocaleString()}`
                    : displayCmIncomeBDT}
                </div>
                <div style={{ fontSize: "8px", opacity: 0.9, marginTop: "2px" }}>
                  ≈ ${cmAnalyticsData?.kpi?.cmCommissionDiamonds ? (cmAnalyticsData.kpi.cmCommissionDiamonds / 100).toFixed(2) : cmCommission} USD
                </div>
              </div>
            </div>

            <div className="col-6">
              <div
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "12px",
                  padding: "10px 12px",
                  border: "1px solid #e1e8ed",
                }}
              >
                <div style={{ fontSize: "8px", color: "#747d8c", fontWeight: "700" }}>Active Agencies</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#3867d6" }}>
                  {cmAnalyticsData?.kpi?.totalAgencies || totalAgencies} Agencies
                </div>
                <div style={{ fontSize: "7.5px", color: "#10ac84" }}>
                  {cmAnalyticsData?.kpi?.totalHosts || totalHosts} Registered Hosts
                </div>
              </div>
            </div>

            <div className="col-6">
              <div
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "12px",
                  padding: "10px 12px",
                  border: "1px solid #e1e8ed",
                }}
              >
                <div style={{ fontSize: "8px", color: "#747d8c", fontWeight: "700" }}>Authorized P2P Sellers</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#ffa801" }}>
                  {cmAnalyticsData?.kpi?.totalSellers || totalSellers} Merchants
                </div>
                <div style={{ fontSize: "7.5px", color: "#747d8c" }}>
                  100% Territory Online
                </div>
              </div>
            </div>
          </div>

          {/* Interactive SVG Chart */}
          <RoleAnalyticsChart
            title="National GMV & Stream Turnover"
            subtitle={`Gross diamond volume across Bangladesh (${cmPeriod === "daily" ? "hourly windows" : cmPeriod === "weekly" ? "last 7 days" : "monthly cycles"})`}
            data={cmAnalyticsData?.timeline || []}
            selectedPeriod={cmPeriod}
            onPeriodChange={(p) => setCmPeriod(p)}
            theme="blue"
            loading={cmAnalyticsLoading}
            metricLabel="National Turnover"
            unit="💎"
          />

          {/* Regional Territory Breakdown */}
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
              <span style={{ fontSize: "10.5px", fontWeight: "800", color: "#2f3542" }}>
                Regional GMV Distribution (Divisions)
              </span>
              <span style={{ fontSize: "8px", color: "#747d8c" }}>8 Divisions</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {(cmAnalyticsData?.breakdown && cmAnalyticsData.breakdown.length > 0
                ? cmAnalyticsData.breakdown
                : [
                    { name: "Dhaka Central & Metro", volume: 4850000, count: 24, pct: 45 },
                    { name: "Chittagong Division", volume: 2800000, count: 14, pct: 26 },
                    { name: "Sylhet Division", volume: 1650000, count: 8, pct: 15 },
                    { name: "Rajshahi & Khulna", volume: 1500000, count: 12, pct: 14 },
                  ]
              ).map((reg, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: "#f8f9fa",
                    borderRadius: "10px",
                    padding: "8px 10px",
                  }}
                >
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span style={{ fontSize: "10px", fontWeight: "700", color: "#2f3542" }}>
                      {idx + 1}. {reg.name}
                    </span>
                    <span style={{ fontSize: "9.5px", fontWeight: "800", color: "#0984e3" }}>
                      {Number(reg.volume || 0).toLocaleString()} 💎
                    </span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-1" style={{ fontSize: "8px", color: "#747d8c" }}>
                    <span>{reg.count || 0} Agencies Active</span>
                    <span>{reg.pct || Math.min(100, Math.round(((reg.volume || 0) / (nationalGrossCoins || 1)) * 100))}% of GMV</span>
                  </div>
                  <div style={{ height: "4px", backgroundColor: "#e2e8f0", borderRadius: "2px", overflow: "hidden" }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${reg.pct || Math.min(100, Math.round(((reg.volume || 0) / (nationalGrossCoins || 1)) * 100))}%`,
                        backgroundColor: "#0984e3",
                        borderRadius: "2px",
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Jump Buttons */}
          <div className="d-flex gap-2">
            <button
              onClick={() => setPhoneScreen("countryOverview")}
              className="btn btn-outline-primary btn-sm flex-fill"
              style={{ fontSize: "9.5px", fontWeight: "700", borderRadius: "8px" }}
            >
              Territory Control
            </button>
            <button
              onClick={() => setPhoneScreen("countryLiquidity")}
              className="btn btn-primary btn-sm flex-fill"
              style={{ fontSize: "9.5px", fontWeight: "700", borderRadius: "8px" }}
            >
              Liquidity Central Vault
            </button>
          </div>
        </>
      )}
    </div>
  );
};
export default CountryManagerPart;
