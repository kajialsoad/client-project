import React, { useState, useEffect } from "react";
import { apiInstanceFetch } from "../../util/api";
import { baseURL } from "../../util/Config";

export const SubAdminPart = ({
  phoneScreen,
  setPhoneScreen,
  Toast,
  user,
}) => {
  const [stockAmount, setStockAmount] = useState("500000");
  const [selectedSeller, setSelectedSeller] = useState("Seller DS-101 (Dhaka North)");
  const [regNotice, setRegNotice] = useState("");
  const [regNoticeTarget, setRegNoticeTarget] = useState("all");
  const [regNoticeList, setRegNoticeList] = useState([
    { id: 1, title: "Regional Strategy Meeting (Dhaka Division)", text: "All BD leaders are invited to the regional coordination session on Friday 4 PM.", date: "03 Sep 2026, 09:30 AM", target: "All BDs & Agencies" },
    { id: 2, title: "Sub-Seller Stock Refill Guidelines", text: "Please ensure sellers maintain a minimum 1,000,000 diamond liquidity reserve.", date: "01 Sep 2026, 02:00 PM", target: "Direct Sellers Only" },
  ]);

  const [stockTransferLogs, setStockTransferLogs] = useState([
    { ref: "STK-8812", seller: "Seller DS-101 (Dhaka North)", amt: "500,000 💎", date: "03 Sep 2026, 11:00 AM", status: "Transferred ✅" },
    { ref: "STK-8790", seller: "Seller DS-104 (Dhaka South)", amt: "1,000,000 💎", date: "02 Sep 2026, 03:20 PM", status: "Transferred ✅" },
  ]);

  // ── Dynamic State ──────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [dynamicAgencies, setDynamicAgencies] = useState([]);
  const [dynamicHosts, setDynamicHosts] = useState([]);
  const [dynamicCoinSellers, setDynamicCoinSellers] = useState([]);
  const [dynamicDashboard, setDynamicDashboard] = useState(null);

  // ── Data Fetching ──────────────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);

    // 1. Dashboard metrics
    apiInstanceFetch.get("dashboard")
      .then((res) => {
        if (res?.status && res?.dashboard) setDynamicDashboard(res.dashboard);
      })
      .catch(() => {});

    // 2. Agency list (for BD tracker)
    const viewerId = user?._id || user?.id || "";
    const viewer = viewerId
      ? `&viewerId=${encodeURIComponent(viewerId)}&role=sub_admin`
      : "";
    apiInstanceFetch.get(`agency/index?start=1&limit=200${viewer}`)
      .then((res) => {
        if (res?.status && Array.isArray(res.data)) setDynamicAgencies(res.data);
      })
      .catch(() => {});

    // 3. Coin sellers (for stock allocation)
    apiInstanceFetch.get("coinSeller")
      .then((res) => {
        const sellers = res?.coinSeller || res?.data || [];
        if (Array.isArray(sellers) && sellers.length > 0) setDynamicCoinSellers(sellers);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" }) + ", " +
        d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    } catch { return dateStr; }
  };

  // ── Computed Values ────────────────────────────────────────────────────────
  const totalAgencies = dynamicAgencies.length || 24;
  const totalHosts = dynamicAgencies.reduce((s, a) => s + (a.totalHost || 0), 0) || 184;
  const totalLive = dynamicDashboard?.liveUser || 112;
  const regionalTurnover = dynamicAgencies.reduce((s, a) => s + (a.currentHostCoin || 0), 0);
  const regionalUsd = (regionalTurnover / 100).toFixed(2);
  const regionalBDT = (parseFloat(regionalUsd) * 120).toFixed(0);
  const subAdminCut = (regionalTurnover * 1.5 / 100 / 100).toFixed(2);
  const subAdminCutBDT = (parseFloat(subAdminCut) * 120).toFixed(0);

  const displayTurnover = parseFloat(regionalUsd) > 0 ? `${regionalTurnover.toLocaleString()} Coins ($${regionalUsd} USD)` : "18,500,000 Coins ($18,500 USD)";
  const displayCut = parseFloat(subAdminCut) > 0 ? `$${subAdminCut} USD` : "$277.50 USD";
  const displayCutBDT = parseInt(subAdminCutBDT) > 0 ? `৳${subAdminCutBDT} BDT` : "৳33,300 BDT";

  // Seller options from API
  const sellerOptions = dynamicCoinSellers.length > 0
    ? dynamicCoinSellers.map(s => `${s.name || "Seller"} (${s.uniqueId || "CSL"})`)
    : ["Seller DS-101 (Dhaka North)", "Seller DS-104 (Dhaka South)", "Seller DS-109 (Gazipur Point)"];

  if (
    phoneScreen !== "subAdminRegional" &&
    phoneScreen !== "bdQuotaTracker" &&
    phoneScreen !== "regionalStock" &&
    phoneScreen !== "regionalNotice"
  ) {
    return null;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {loading && (
        <div style={{ textAlign: "center", padding: "8px", fontSize: "10px", color: "#747d8c" }}>
          <i className="fas fa-spinner fa-spin me-1"></i> Loading regional data...
        </div>
      )}

      {/* 1. Sub-Admin Regional Activity & Turnover */}
      {phoneScreen === "subAdminRegional" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SUB-ADMIN (DHAKA REGION)</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Dhaka Territory Metrics</h6>
            <div className="row g-2 mb-3">
              <div className="col-6">
                <div style={{ backgroundColor: "#f8f9fa", borderRadius: "8px", padding: "8px", textAlign: "center" }}>
                  <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Regional Turnover</div>
                  <div style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542" }}>{displayTurnover}</div>
                </div>
              </div>
              <div className="col-6">
                <div style={{ backgroundColor: "#f8f9fa", borderRadius: "8px", padding: "8px", textAlign: "center" }}>
                  <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Active Live Hosts</div>
                  <div style={{ fontSize: "12px", fontWeight: "800", color: "#10ac84" }}>{totalLive} Live 🟢</div>
                  <div style={{ fontSize: "7px", color: "#747d8c" }}>Total {totalHosts} Hosts</div>
                </div>
              </div>
            </div>

            <div style={{ padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "10px", border: "1px solid #e9ecef" }}>
              <div style={{ fontSize: "9.5px", color: "#747d8c", fontWeight: "600" }}>Sub-Admin 1.5% Regional Cut</div>
              <div style={{ fontSize: "18px", fontWeight: "800", color: "#2f3542" }}>
                {displayCut} <span style={{ fontSize: "11px", color: "#10ac84" }}>(approx {displayCutBDT})</span>
              </div>
              <div style={{ fontSize: "8px", color: "#747d8c", marginTop: "2px" }}>Auto-calculated on gross territory turnover.</div>
            </div>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>District & Zone Activity Breakdown</h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {[
                { zone: "Dhaka North (Gulshan, Uttara, Mirpur)", vol: "$8,400 USD", hosts: "52 Live 🟢" },
                { zone: "Dhaka South (Dhanmondi, Motijheel, Old Dhaka)", vol: "$6,200 USD", hosts: "38 Live 🟢" },
                { zone: "Gazipur & Narayanganj Industrial Point", vol: "$3,900 USD", hosts: "22 Live 🟢" },
              ].map((z, idx) => (
                <div key={idx} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <strong style={{ fontSize: "10px", color: "#2f3542" }}>{z.zone}</strong>
                    <span style={{ fontSize: "8px", color: "#10ac84", fontWeight: "700" }}>{z.hosts}</span>
                  </div>
                  <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Volume: {z.vol}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 2. BD Target & Quota Tracker */}
      {phoneScreen === "bdQuotaTracker" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>BD TARGET & QUOTA TRACKER</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", margin: 0 }}>Regional BD Performance</h6>
              <span style={{ fontSize: "8px", color: "#747d8c" }}>Deadline: 30 Sep 2026</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {[
                { name: "Rahim BD (BD-201)", target: "8 / 10 Agencies", pct: 80, vol: "$4,200 USD", status: "On Track", grade: "Grade A" },
                { name: "Karim BD (BD-204)", target: "4 / 10 Agencies", pct: 40, vol: "$1,850 USD", status: "Needs Boost", grade: "Grade C" },
                { name: "Sohel BD (BD-209)", target: "9 / 10 Agencies", pct: 90, vol: "$5,100 USD", status: "Top Performer 🌟", grade: "Grade A+" },
              ].map((bd, idx) => (
                <div key={idx} style={{ padding: "10px", backgroundColor: "#f8f9fa", borderRadius: "10px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <div>
                      <strong style={{ fontSize: "10.5px", color: "#2f3542" }}>{bd.name}</strong>
                      <span style={{ fontSize: "7.5px", color: "#6c5ce7", marginLeft: "4px" }}>({bd.grade})</span>
                    </div>
                    <span style={{ fontSize: "8px", fontWeight: "700", padding: "2px 6px", borderRadius: "8px", backgroundColor: bd.status.includes("Needs") ? "#fff3cd" : "#d4edda", color: bd.status.includes("Needs") ? "#856404" : "#155724" }}>
                      {bd.status}
                    </span>
                  </div>
                  <div style={{ fontSize: "8.5px", color: "#747d8c", marginBottom: "4px" }}>Target: {bd.target} | Volume: {bd.vol}</div>
                  <div style={{ width: "100%", height: "6px", backgroundColor: "#e9ecef", borderRadius: "3px", overflow: "hidden" }}>
                    <div style={{ width: `${bd.pct}%`, height: "100%", backgroundColor: bd.pct < 50 ? "#ff9f43" : "#10ac84" }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 3. Sub-Seller Stock Allocation */}
      {phoneScreen === "regionalStock" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>SUB-SELLER STOCK ALLOCATION</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Allocate Diamonds to Direct Seller</h6>
            <div style={{ marginBottom: "8px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Select Direct Seller</label>
              <select value={selectedSeller} onChange={(e) => setSelectedSeller(e.target.value)} className="form-select form-select-sm" style={{ fontSize: "10.5px" }}>
                {sellerOptions.map((s, idx) => <option key={idx}>{s}</option>)}
              </select>
            </div>
            <div style={{ marginBottom: "12px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Diamond Quantity</label>
              <input type="number" value={stockAmount} onChange={(e) => setStockAmount(e.target.value)} className="form-control form-control-sm" style={{ fontSize: "11px" }} />
            </div>
            <button
              onClick={() => {
                setStockTransferLogs([{ ref: `STK-${Math.floor(Math.random() * 9000 + 1000)}`, seller: selectedSeller, amt: `${Number(stockAmount).toLocaleString()} 💎`, date: formatDate(new Date().toISOString()), status: "Transferred ✅" }, ...stockTransferLogs]);
                if (Toast) Toast("success", `Successfully allocated ${Number(stockAmount).toLocaleString()} diamonds to ${selectedSeller}!`);
              }}
              className="btn btn-primary btn-sm w-100"
              style={{ fontSize: "10.5px", fontWeight: "800", borderRadius: "8px" }}
            >
              Transfer Stock to Seller
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Stock Allocation History</h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {stockTransferLogs.map((log) => (
                <div key={log.ref} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <strong style={{ fontSize: "10px", color: "#2f3542" }}>{log.seller}</strong>
                    <span style={{ fontSize: "8px", fontWeight: "700", color: "#10ac84" }}>{log.status}</span>
                  </div>
                  <div className="d-flex justify-content-between" style={{ fontSize: "8.5px", color: "#747d8c" }}>
                    <span>Quantity: <strong style={{ color: "#3867d6" }}>{log.amt}</strong></span>
                    <span>Ref: #{log.ref}</span>
                  </div>
                  <div style={{ fontSize: "7px", color: "#a4b0be", marginTop: "2px" }}>🕒 {log.date}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 4. Regional Notice Desk */}
      {phoneScreen === "regionalNotice" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>REGIONAL NOTICE DESK</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Post Regional Notice</h6>
            <div style={{ marginBottom: "8px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Target Audience</label>
              <select value={regNoticeTarget} onChange={(e) => setRegNoticeTarget(e.target.value)} className="form-select form-select-sm" style={{ fontSize: "10px" }}>
                <option value="all">All Regional BDs & Agencies (Dhaka Division)</option>
                <option value="bds">BDs Only</option>
                <option value="agencies">Agencies Only</option>
              </select>
            </div>
            <textarea rows="3" value={regNotice} onChange={(e) => setRegNotice(e.target.value)} placeholder="Type regional meeting notice or guidelines..." className="form-control mb-3" style={{ fontSize: "10.5px" }}></textarea>
            <button
              onClick={() => {
                if (!regNotice.trim()) { 
                  if (Toast) Toast("error", "Please type notice text."); 
                  return; 
                }
                // Send notification
                apiInstanceFetch.post("notification/all", { title: "Regional Notice", description: regNotice })
                  .then((res) => {
                    if (res?.status) {
                      setRegNoticeList([{ id: Date.now(), title: "Official Regional Announcement", text: regNotice, date: formatDate(new Date().toISOString()), target: regNoticeTarget }, ...regNoticeList]);
                      setRegNotice("");
                      if (Toast) Toast("success", "Regional notice broadcasted to all BDs and Agencies in Dhaka!");
                    } else {
                      if (Toast) Toast("error", res?.message || "Failed to broadcast notice");
                    }
                  })
                  .catch((err) => {
                    if (Toast) Toast("error", err?.response?.data?.message || "Failed to broadcast notice");
                  });
              }}
              className="btn btn-primary btn-sm w-100"
              style={{ fontSize: "10.5px", fontWeight: "800", borderRadius: "8px" }}
            >
              Broadcast Regional Notice
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Regional Bulletins History</h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {regNoticeList.map((n) => (
                <div key={n.id} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <strong style={{ fontSize: "10px", color: "#2f3542" }}>{n.title}</strong>
                    <span style={{ fontSize: "7px", color: "#747d8c" }}>{n.date}</span>
                  </div>
                  <div style={{ fontSize: "8.5px", color: "#747d8c", marginBottom: "3px" }}>{n.text}</div>
                  <div style={{ fontSize: "7.5px", color: "#3867d6" }}>Target: {n.target}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
export default SubAdminPart;
