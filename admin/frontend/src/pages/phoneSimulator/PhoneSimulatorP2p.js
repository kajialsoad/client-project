import React, { useState, useEffect } from "react";
import { apiInstanceFetch } from "../../util/api";
import { baseURL } from "../../util/Config";

export const P2pPart = ({
  phoneScreen,
  setPhoneScreen,
  Toast,
  p2pTab,
  setP2pTab,
  p2pOrdersList,
  setP2pOrdersList,
  p2pOnlineState,
  setP2pOnlineState,
  p2pSellRateVal,
  setP2pSellRateVal,
  p2pBuyRateVal,
  setP2pBuyRateVal,
  p2pBkashVal,
  setP2pBkashVal,
  p2pNagadVal,
  setP2pNagadVal,
}) => {
  const [disputeOrder, setDisputeOrder] = useState("#P2P-8841");
  const [disputeReason, setDisputeReason] = useState("Fake TrxID submitted by buyer");
  const [minOrderLimit, setMinOrderLimit] = useState("1000");
  const [maxOrderLimit, setMaxOrderLimit] = useState("500000");
  const [ledgerDateFilter, setLedgerDateFilter] = useState("today");

  const [disputeTickets, setDisputeTickets] = useState([]);

  // ── Dynamic State ──────────────────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [dynamicCoinSellerProfile, setDynamicCoinSellerProfile] = useState(null);
  const [dynamicTransactions, setDynamicTransactions] = useState([]);

  // ── Data Fetching ──────────────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);

    apiInstanceFetch.get("coinSeller")
      .then((res) => {
        const sellers = res?.coinSeller || res?.data || [];
        if (Array.isArray(sellers) && sellers.length > 0) {
          const seller = sellers[0];
          setDynamicCoinSellerProfile(seller);
          if (seller.sellRate) setP2pSellRateVal(String(seller.sellRate));
          if (seller.buyRate) setP2pBuyRateVal(String(seller.buyRate));
          if (seller.bKash) setP2pBkashVal(seller.bKash);
          if (seller.nagad) setP2pNagadVal(seller.nagad);
          if (seller.isOnline !== undefined) setP2pOnlineState(seller.isOnline);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" }) + ", " +
             d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    } catch { return dateStr; }
  };

  const sellerName = dynamicCoinSellerProfile?.name || "Karim Coin Hub";
  const sellerId = dynamicCoinSellerProfile?.uniqueId || "CSL-901";
  const sellerBalance = dynamicCoinSellerProfile?.currentCoin || dynamicCoinSellerProfile?.rCoin || 0;
  const sellerBalanceUsd = (sellerBalance / 100).toFixed(2);

  // No fallback ledger - show empty if no data
  const displayLedger = dynamicTransactions;

  if (
    phoneScreen !== "p2pOrders" &&
    phoneScreen !== "p2pSettings" &&
    phoneScreen !== "p2pLedger" &&
    phoneScreen !== "p2pDisputeDesk"
  ) {
    return null;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {loading && (
        <div style={{ textAlign: "center", padding: "8px", fontSize: "10px", color: "#747d8c" }}>
          <i className="fas fa-spinner fa-spin me-1"></i> Loading P2P data...
        </div>
      )}

      {/* 1. P2P Order Management & Escrow Release */}
      {phoneScreen === "p2pOrders" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>P2P ORDER MANAGEMENT</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "12px", padding: "10px 14px", border: "1px solid #f1f2f6", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>{sellerName} ({sellerId})</div>
              <div style={{ fontSize: "8px", color: "#10ac84" }}>Balance: {sellerBalance > 0 ? `${sellerBalance.toLocaleString()} Diamonds ($${sellerBalanceUsd} USD)` : "Loading..."}</div>
            </div>
            <span style={{ fontSize: "9px", fontWeight: "700", padding: "3px 8px", borderRadius: "10px", backgroundColor: p2pOnlineState ? "#d4edda" : "#f8d7da", color: p2pOnlineState ? "#155724" : "#721c24" }}>
              {p2pOnlineState ? "ONLINE 🟢" : "OFFLINE 🔴"}
            </span>
          </div>

          <div className="d-flex gap-1" style={{ backgroundColor: "#ffffff", padding: "6px", borderRadius: "10px", border: "1px solid #f1f2f6" }}>
            {["all", "pending", "completed"].map((tab) => (
              <button key={tab} onClick={() => setP2pTab(tab)} className={`btn btn-sm flex-fill ${p2pTab === tab ? "btn-primary" : "btn-light"}`} style={{ fontSize: "9.5px", fontWeight: "700", textTransform: "capitalize", borderRadius: "6px" }}>
                {tab === "all" ? "All Orders" : tab === "pending" ? `Pending (${p2pOrdersList.filter(o => o.status === "pending").length})` : "Completed"}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {p2pOrdersList.filter((o) => p2pTab === "all" || o.status === p2pTab).map((order) => (
              <div key={order.id} style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "14px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span style={{ fontSize: "11.5px", fontWeight: "800", color: "#2f3542" }}>Order #{order.id}</span>
                  <span style={{ fontSize: "8.5px", fontWeight: "700", padding: "2px 8px", borderRadius: "10px", backgroundColor: order.status === "completed" ? "#d4edda" : "#fff3cd", color: order.status === "completed" ? "#155724" : "#856404" }}>
                    {order.status === "completed" ? "Completed ✅" : "Buyer Paid (Action Required)"}
                  </span>
                </div>
                <div className="d-flex justify-content-between" style={{ fontSize: "9px", color: "#747d8c", marginBottom: "4px" }}>
                  <span>Buyer: <strong style={{ color: "#2f3542" }}>{order.buyer}</strong></span>
                  <span>🕒 {order.time}</span>
                </div>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span style={{ fontSize: "12px", fontWeight: "800", color: "#3867d6" }}>{order.coins?.toLocaleString()} Diamonds</span>
                  <span style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>৳{order.price?.toLocaleString()} BDT ({order.method})</span>
                </div>
                <div style={{ fontSize: "9px", color: "#747d8c", backgroundColor: "#f8f9fa", padding: "6px 8px", borderRadius: "6px", marginBottom: "10px", border: "1px dashed #dcdde1" }}>
                  TrxID: <strong style={{ color: "#2f3542" }}>{order.trxId}</strong>
                  <span style={{ float: "right", color: "#e17055", fontSize: "7.5px" }}>Escrow auto-expires in 12m</span>
                </div>
                {order.status === "pending" && (
                  <div className="d-flex gap-2">
                    <button
                      onClick={() => {
                        setP2pOrdersList((prev) => prev.map((item) => item.id === order.id ? { ...item, status: "completed" } : item));
                        Toast("success", `${order.coins?.toLocaleString()} Diamonds released to buyer!`);
                      }}
                      className="btn btn-success btn-sm flex-fill"
                      style={{ fontSize: "10px", fontWeight: "800", borderRadius: "8px" }}
                    >
                      Confirm & Release Coins
                    </button>
                    <button onClick={() => { setDisputeOrder(order.id); setPhoneScreen("p2pDisputeDesk"); }} className="btn btn-outline-danger btn-sm" style={{ fontSize: "9.5px", fontWeight: "700", borderRadius: "8px" }}>
                      Dispute
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* 2. P2P Settings */}
      {phoneScreen === "p2pSettings" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>P2P MERCHANT SETTINGS</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <div style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>Merchant Online Status</div>
                <div style={{ fontSize: "8.5px", color: "#747d8c" }}>List active on user recharge page</div>
              </div>
              <button
                onClick={() => {
                  setP2pOnlineState(!p2pOnlineState);
                  apiInstanceFetch.patch("coinSeller/update", { isOnline: !p2pOnlineState }).catch(() => {});
                  Toast("info", p2pOnlineState ? "You are now OFFLINE on user recharge list." : "You are now ONLINE!");
                }}
                className={`btn btn-sm ${p2pOnlineState ? "btn-success" : "btn-secondary"}`}
                style={{ fontSize: "9.5px", fontWeight: "700", borderRadius: "20px", padding: "4px 14px" }}
              >
                {p2pOnlineState ? "ONLINE 🟢" : "OFFLINE 🔴"}
              </button>
            </div>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Exchange Rate & Limits Config</h6>
            <div style={{ marginBottom: "8px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Selling Rate to Users (per 10,000 Diamonds)</label>
              <div className="input-group input-group-sm">
                <span className="input-group-text" style={{ fontSize: "10px" }}>৳ BDT</span>
                <input type="number" value={p2pSellRateVal} onChange={(e) => setP2pSellRateVal(e.target.value)} className="form-control" style={{ fontSize: "11px" }} />
              </div>
            </div>
            <div style={{ marginBottom: "8px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Cashout Buy Rate from Hosts (per 10,000 rCoins)</label>
              <div className="input-group input-group-sm">
                <span className="input-group-text" style={{ fontSize: "10px" }}>৳ BDT</span>
                <input type="number" value={p2pBuyRateVal} onChange={(e) => setP2pBuyRateVal(e.target.value)} className="form-control" style={{ fontSize: "11px" }} />
              </div>
            </div>
            <div className="row g-2 mb-3">
              <div className="col-6">
                <label style={{ fontSize: "8px", color: "#747d8c", fontWeight: "700" }}>Min Order (Diamonds)</label>
                <input type="number" value={minOrderLimit} onChange={(e) => setMinOrderLimit(e.target.value)} className="form-control form-control-sm" style={{ fontSize: "10px" }} />
              </div>
              <div className="col-6">
                <label style={{ fontSize: "8px", color: "#747d8c", fontWeight: "700" }}>Max Order (Diamonds)</label>
                <input type="number" value={maxOrderLimit} onChange={(e) => setMaxOrderLimit(e.target.value)} className="form-control form-control-sm" style={{ fontSize: "10px" }} />
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "12px" }}>Payment Receiving Accounts</h6>
            <div style={{ marginBottom: "10px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>bKash Personal Number (Verified)</label>
              <input type="text" value={p2pBkashVal} onChange={(e) => setP2pBkashVal(e.target.value)} className="form-control form-control-sm" style={{ fontSize: "11px" }} />
            </div>
            <div style={{ marginBottom: "14px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Nagad Personal Number (Verified)</label>
              <input type="text" value={p2pNagadVal} onChange={(e) => setP2pNagadVal(e.target.value)} className="form-control form-control-sm" style={{ fontSize: "11px" }} />
            </div>
            <button
              onClick={() => {
                apiInstanceFetch.patch("coinSeller/update", { sellRate: parseInt(p2pSellRateVal), buyRate: parseInt(p2pBuyRateVal), bKash: p2pBkashVal, nagad: p2pNagadVal }).catch(() => {});
                Toast("success", "P2P rates & payment settings updated successfully!");
              }}
              className="btn btn-primary btn-sm w-100"
              style={{ fontSize: "11px", fontWeight: "800", borderRadius: "8px" }}
            >
              Save Settings
            </button>
          </div>
        </>
      )}

      {/* 3. P2P Completed Transaction Ledger */}
      {phoneScreen === "p2pLedger" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>P2P TRANSACTION LEDGER</span>
            <button onClick={() => setPhoneScreen("grid")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Dashboard
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Period Volume</span>
              <select value={ledgerDateFilter} onChange={(e) => setLedgerDateFilter(e.target.value)} className="form-select form-select-sm" style={{ fontSize: "9px", width: "auto", padding: "2px 20px 2px 6px" }}>
                <option value="today">Today</option>
                <option value="month">This Month</option>
                <option value="all">All Time</option>
              </select>
            </div>
            <div style={{ fontSize: "18px", fontWeight: "800", color: "#2f3542" }}>
              150,000 Diamonds <span style={{ fontSize: "12px", color: "#10ac84" }}>(৳16,500 BDT)</span>
            </div>
            <div style={{ fontSize: "9px", color: "#10ac84", fontWeight: "700", marginTop: "4px" }}>Net Retail Spread Margin Earned: +৳1,500 BDT (10% profit margin)</div>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Completed Deals Log</h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {displayLedger.map((row, idx) => (
                <div key={idx} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span style={{ fontSize: "10.5px", fontWeight: "700", color: "#2f3542" }}>Order #{row.id} • {row.buyer}</span>
                    <span style={{ fontSize: "8px", fontWeight: "700", color: "#10ac84" }}>Completed ✅</span>
                  </div>
                  <div className="d-flex justify-content-between" style={{ fontSize: "8.5px", color: "#747d8c" }}>
                    <span>{row.coins} ({row.fiat} via {row.method})</span>
                    <strong style={{ color: "#10ac84" }}>Profit: {row.profit}</strong>
                  </div>
                  <div style={{ fontSize: "7.5px", color: "#a4b0be", marginTop: "2px" }}>🕒 {row.date}</div>
                </div>
              ))}
              {displayLedger.length === 0 && (
                <div style={{ textAlign: "center", fontSize: "10px", color: "#747d8c", padding: "20px" }}>
                  No completed transactions yet.
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* 4. P2P Dispute & Appeal Center */}
      {phoneScreen === "p2pDisputeDesk" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>DISPUTE & APPEAL CENTER</span>
            <button onClick={() => setPhoneScreen("p2pOrders")} className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none" style={{ fontSize: "11px", fontWeight: "700" }}>
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Orders
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#d63031", marginBottom: "12px" }}>File Dispute for Order #{disputeOrder}</h6>
            <div style={{ marginBottom: "8px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Dispute Reason</label>
              <select value={disputeReason} onChange={(e) => setDisputeReason(e.target.value)} className="form-select form-select-sm" style={{ fontSize: "10px" }}>
                <option>Fake TrxID submitted by buyer</option>
                <option>Amount received is less than ordered value</option>
                <option>Buyer did not send payment within 15 minutes</option>
                <option>Other banking issue</option>
              </select>
            </div>
            <div style={{ marginBottom: "12px" }}>
              <label style={{ fontSize: "8.5px", color: "#747d8c", fontWeight: "700" }}>Attach Evidence (bKash/Nagad Statement)</label>
              <input type="file" className="form-control form-control-sm" style={{ fontSize: "9px" }} />
            </div>
            <button
              onClick={() => {
                setDisputeTickets([{ id: `DISP-${Math.floor(Math.random() * 900 + 100)}`, order: disputeOrder, buyer: "Buyer Account", reason: disputeReason, date: "Just now", status: "Under Admin Audit ⏳", adminNotes: "Submitted by seller" }, ...disputeTickets]);
                Toast("warn", "Dispute submitted! Admin will audit the TrxID and escrow funds are frozen.");
              }}
              className="btn btn-danger btn-sm w-100"
              style={{ fontSize: "10px", fontWeight: "800", borderRadius: "8px" }}
            >
              Submit Dispute to Admin
            </button>
          </div>

          <div style={{ backgroundColor: "#ffffff", borderRadius: "16px", padding: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", border: "1px solid #f1f2f6" }}>
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "10px" }}>Dispute Tickets History</h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {disputeTickets.map((t) => (
                <div key={t.id} style={{ padding: "8px 10px", backgroundColor: "#f8f9fa", borderRadius: "8px" }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span style={{ fontSize: "10px", fontWeight: "700", color: "#2f3542" }}>Ticket #{t.id} ({t.order})</span>
                    <span style={{ fontSize: "7.5px", fontWeight: "700", color: "#d63031" }}>{t.status}</span>
                  </div>
                  <div style={{ fontSize: "8.5px", color: "#2f3542", marginBottom: "2px" }}>Reason: {t.reason}</div>
                  <div style={{ fontSize: "7.5px", color: "#747d8c" }}>📅 {t.date} • Admin Note: {t.adminNotes}</div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
export default P2pPart;
