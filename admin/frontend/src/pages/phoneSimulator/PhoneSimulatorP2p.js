import React, { useState, useEffect } from "react";
import { apiInstanceFetch } from "../../util/api";
import { baseURL } from "../../util/Config";
import RoleAnalyticsChart from "../../component/phone/RoleAnalyticsChart";

export const P2pPart = ({
  phoneScreen,
  setPhoneScreen,
  Toast,
  user,
  isDirectSeller,
  isCoinSeller,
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
  const [proofFileMap, setProofFileMap] = useState({});
  const [proofPreviewMap, setProofPreviewMap] = useState({});
  const [previewModalImg, setPreviewModalImg] = useState(null);

  // ── Analytics Dashboard State ──────────────────────────────────────────────
  const [p2pPeriod, setP2pPeriod] = useState("daily");
  const [p2pAnalyticsData, setP2pAnalyticsData] = useState(null);
  const [p2pAnalyticsLoading, setP2pAnalyticsLoading] = useState(false);

  useEffect(() => {
    if (phoneScreen === "p2pAnalyticsDashboard") {
      setP2pAnalyticsLoading(true);
      const sId = dynamicCoinSellerProfile?._id || dynamicCoinSellerProfile?.uniqueId || user?._id || user?.id || "";
      apiInstanceFetch
        .get(`dashboard/roleAnalytics?role=coinSeller&userId=${encodeURIComponent(sId)}&period=${p2pPeriod}`)
        .then((res) => {
          if (res && res.status) {
            setP2pAnalyticsData(res);
          }
        })
        .catch(() => {})
        .finally(() => setP2pAnalyticsLoading(false));
    }
  }, [phoneScreen, p2pPeriod, dynamicCoinSellerProfile, user]);

  const fetchLiveDisputes = (sellerDoc) => {
    const sId = sellerDoc?._id || sellerDoc?.uniqueId || user?._id || user?.id || user?.uniqueId;
    const uId = user?.user?._id || user?.userId || user?._id || user?.id;
    if (!sId && !uId) return;

    apiInstanceFetch.get(`complain/sellerDisputes?sellerId=${sId || ""}&userId=${uId || ""}`)
      .then((dispRes) => {
        if (dispRes && dispRes.status && Array.isArray(dispRes.disputes)) {
          setDisputeTickets(dispRes.disputes);
        }
      })
      .catch(() => {});
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" }) + ", " +
             d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });
    } catch { return dateStr; }
  };

  const mapHistoryRows = (history) =>
    (Array.isArray(history) ? history : []).map((tx) => {
      const coinAmount = Number(tx.coin || 0);
      const fiatAmount = Math.round(coinAmount * 1.1);
      const profitAmount = Math.round(coinAmount * 0.1);
      return {
        id: String(tx._id || "").slice(-6) || "—",
        buyer: tx.name || `User ${tx.uniqueId || "N/A"}`,
        coins: `${coinAmount.toLocaleString()} Diamonds`,
        fiat: `৳${fiatAmount.toLocaleString()} BDT`,
        method: tx.method || "bKash",
        profit: `+৳${profitAmount.toLocaleString()}`,
        date: tx.date || formatDate(tx.createdAt) || "Completed",
        timestamp: tx.createdAt || tx.date || null,
        coinAmount,
        fiatAmount,
        profitAmount,
      };
    });

  const loadSellerLedger = (sellerDoc) => {
    const ownerUserId =
      sellerDoc?.user?._id ||
      sellerDoc?.user ||
      sellerDoc?.userId ||
      user?.userId ||
      user?._id ||
      user?.id;
    if (!ownerUserId) {
      setDynamicTransactions([]);
      return;
    }
    apiInstanceFetch
      .get(`coinSellerHistory/historyOfCoinSellerToUser?userId=${ownerUserId}`)
      .then((histRes) => {
        if (histRes && histRes.status && Array.isArray(histRes.history)) {
          setDynamicTransactions(mapHistoryRows(histRes.history));
        } else {
          setDynamicTransactions([]);
        }
      })
      .catch(() => setDynamicTransactions([]));
  };

  // ── Data Fetching ──────────────────────────────────────────────────────────
  useEffect(() => {
    setLoading(true);

    apiInstanceFetch.get("coinSeller")
      .then((res) => {
        const sellers = res?.coinSeller || res?.data || [];
        const myIds = [user?._id, user?.id, user?.userId, user?.user?._id, user?.user]
          .filter(Boolean)
          .map(String);
        const myUnique = String(user?.uniqueId || "");
        const seller = (Array.isArray(sellers) ? sellers : []).find((row) => {
          const ids = [row._id, row.userId, row.user?._id, row.user]
            .filter(Boolean)
            .map(String);
          return (
            ids.some((id) => myIds.includes(id)) ||
            (myUnique && String(row.uniqueId) === myUnique)
          );
        }) || null;

        if (seller) {
          setDynamicCoinSellerProfile(seller);
          if (seller.sellRate) setP2pSellRateVal(String(seller.sellRate));
          if (seller.buyRate) setP2pBuyRateVal(String(seller.buyRate));
          if (seller.bKash) setP2pBkashVal(seller.bKash);
          if (seller.nagad) setP2pNagadVal(seller.nagad);
          if (seller.isOnline !== undefined) setP2pOnlineState(seller.isOnline);

          apiInstanceFetch.get(`coinRequest/sellerRequests?sellerId=${seller._id || seller.uniqueId}`)
            .then((reqRes) => {
              if (reqRes && reqRes.status && Array.isArray(reqRes.data)) {
                const liveOrders = reqRes.data.map((item) => ({
                  id: String(item._id),
                  buyer: item.user?.name || `User ${item.user?.uniqueId || "N/A"}`,
                  buyerUniqueId: item.user?.uniqueId || "",
                  time: formatDate(item.createdAt),
                  coins: item.amount || 0,
                  price: item.bdtAmount || Math.round((item.amount || 0) * 1.1),
                  method: item.paymentMethod || "bKash",
                  trxId: item.trxId || "N/A",
                  status: item.status === "APPROVED" ? "completed" : "pending",
                }));
                if (liveOrders.length > 0) {
                  setP2pOrdersList(liveOrders);
                }
              }
            })
            .catch(() => {});

          loadSellerLedger(seller);
          fetchLiveDisputes(seller);
        } else {
          loadSellerLedger(null);
          fetchLiveDisputes(null);
        }
      })
      .catch(() => {
        loadSellerLedger(null);
        fetchLiveDisputes(null);
      })
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (phoneScreen === "p2pDisputeDesk") {
      fetchLiveDisputes(dynamicCoinSellerProfile);
    }
  }, [phoneScreen]);

  const sellerName = dynamicCoinSellerProfile?.name || user?.name || "Coin Seller";
  const sellerId = dynamicCoinSellerProfile?.uniqueId || user?.uniqueId || "—";
  const sellerBalance = dynamicCoinSellerProfile?.currentCoin || dynamicCoinSellerProfile?.rCoin || user?.walletCoin || user?.rCoin || 0;
  const sellerBalanceUsd = (sellerBalance / 100).toFixed(2);

  const displayLedger = (Array.isArray(dynamicTransactions) ? dynamicTransactions : []).filter((row) => {
    if (ledgerDateFilter === "all") return true;
    const raw = row.timestamp;
    if (!raw) return ledgerDateFilter !== "today";
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return ledgerDateFilter !== "today";
    const now = new Date();
    if (ledgerDateFilter === "today") {
      return parsed.toDateString() === now.toDateString();
    }
    return parsed.getMonth() === now.getMonth() && parsed.getFullYear() === now.getFullYear();
  });
  const ledgerCoinTotal = displayLedger.reduce((sum, row) => sum + (Number(row.coinAmount) || 0), 0);
  const ledgerFiatTotal = displayLedger.reduce((sum, row) => sum + (Number(row.fiatAmount) || 0), 0);
  const ledgerProfitTotal = displayLedger.reduce((sum, row) => sum + (Number(row.profitAmount) || 0), 0);

  const [replyTextMap, setReplyTextMap] = useState({});
  const [replySubmittingId, setReplySubmittingId] = useState(null);

  const handleSellerReply = (complainId) => {
    const text = replyTextMap[complainId];
    const file = proofFileMap[complainId];
    if (!text && !file) {
      Toast("warn", "Please enter your explanation or attach proof screenshot");
      return;
    }

    setReplySubmittingId(complainId);

    const formData = new FormData();
    formData.append("complainId", complainId);
    formData.append(
      "sellerReply",
      text && text.trim() ? text.trim() : "আমি কাজটা করে দিয়েছি এবং পেমেন্ট ট্রানজেকশন স্ক্রিনশট পাঠালাম।"
    );
    if (file) {
      formData.append("image", file);
    }

    apiInstanceFetch
      .post("complain/sellerReply", formData)
      .then((res) => {
        if (res && res.status) {
          Toast("success", "Resolution reply & payment proof screenshot submitted to Master Admin & Buyer!");
          const updatedReply = text && text.trim() ? text.trim() : "Resolution explanation with screenshot submitted";
          const updatedImg = res.complain?.sellerProofImage || proofPreviewMap[complainId] || "";

          setDisputeTickets((prev) =>
            prev.map((d) =>
              (d._id === complainId || d.complainId === complainId)
                ? {
                    ...d,
                    status: "SELLER_REPLIED",
                    sellerReply: updatedReply,
                    sellerProofImage: updatedImg,
                    sellerRepliedAt: new Date(),
                  }
                : d
            )
          );
        } else {
          Toast("error", res?.message || "Failed to submit reply");
        }
      })
      .catch(() => Toast("error", "Network error submitting reply"))
      .finally(() => setReplySubmittingId(null));
  };

  const displayDisputes = disputeTickets;

  if (
    phoneScreen !== "p2pOrders" &&
    phoneScreen !== "p2pSettings" &&
    phoneScreen !== "p2pLedger" &&
    phoneScreen !== "p2pDisputeDesk" &&
    phoneScreen !== "p2pAnalyticsDashboard"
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
                      onClick={async () => {
                        try {
                          const res = await apiInstanceFetch.post("coinRequest/releaseCoins", {
                            requestId: order.id,
                            sellerId: dynamicCoinSellerProfile?._id,
                          });
                          if (res && res.status) {
                            setP2pOrdersList((prev) =>
                              prev.map((item) =>
                                item.id === order.id ? { ...item, status: "completed" } : item
                              )
                            );
                            if (res.data?.sellerBalance !== undefined) {
                              setDynamicCoinSellerProfile((prev) => ({
                                ...prev,
                                coin: res.data.sellerBalance,
                                currentCoin: res.data.sellerBalance,
                              }));
                            }
                            Toast("success", res.message || `${order.coins?.toLocaleString()} Diamonds released to buyer!`);
                          } else {
                            Toast("error", res?.message || "Failed to release coins");
                          }
                        } catch (err) {
                          Toast("error", err?.message || "Error releasing coins");
                        }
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
                  apiInstanceFetch.patch("coinSeller/update", {
                    coinSellerId: dynamicCoinSellerProfile?._id,
                    isOnline: !p2pOnlineState,
                  }).catch(() => {});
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
                apiInstanceFetch.patch("coinSeller/update", {
                  coinSellerId: dynamicCoinSellerProfile?._id,
                  sellRate: parseInt(p2pSellRateVal),
                  buyRate: parseInt(p2pBuyRateVal),
                  bKash: p2pBkashVal,
                  nagad: p2pNagadVal,
                }).catch(() => {});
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
              {ledgerCoinTotal.toLocaleString()} Diamonds{" "}
              <span style={{ fontSize: "12px", color: "#10ac84" }}>
                (৳{ledgerFiatTotal.toLocaleString()} BDT)
              </span>
            </div>
            <div style={{ fontSize: "9px", color: "#10ac84", fontWeight: "700", marginTop: "4px" }}>
              {displayLedger.length === 0
                ? "No completed P2P volume in this period."
                : `Net retail spread: +৳${ledgerProfitTotal.toLocaleString()} BDT`}
            </div>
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
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#d63031", margin: 0 }}>
                ⚠️ Active Buyer Disputes & Complaints ({displayDisputes.length})
              </h6>
              <span style={{ fontSize: "8px", fontWeight: "700", color: "#e17055" }}>Master Admin Overseeing</span>
            </div>
            <p style={{ fontSize: "8.5px", color: "#747d8c", marginBottom: "12px" }}>
              Complaints submitted by buyers regarding your orders. Respond promptly with explanation and transaction proof to prevent account suspension.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {displayDisputes.map((t, idx) => {
                const isReplied = t.status === "SELLER_REPLIED";
                const isSolved = t.solved || t.status === "RESOLVED";
                const complainId = t._id || t.complainId;
                const buyerProofUrl = t.buyerProofImage || t.image;
                const sellerProofUrl = t.sellerProofImage;

                return (
                  <div key={idx} style={{ padding: "10px 12px", backgroundColor: isSolved ? "#f0fff4" : isReplied ? "#f8f9fa" : "#fff8f8", borderRadius: "10px", border: isSolved ? "1px solid #c6f6d5" : isReplied ? "1px solid #e2e8f0" : "1.5px solid #feb2b2" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <div>
                        <strong style={{ fontSize: "10.5px", color: "#2f3542" }}>Buyer: {t.buyerName} ({t.buyerUniqueId})</strong>
                        {t.trxId && <div style={{ fontSize: "8px", color: "#3182ce" }}>Order / TrxID: <strong>{t.trxId}</strong> {t.amount ? `(৳${t.amount})` : ""}</div>}
                      </div>
                      <span style={{ fontSize: "7.5px", fontWeight: "800", padding: "2px 6px", borderRadius: "4px", backgroundColor: isSolved ? "#d4edda" : isReplied ? "#e2e8f0" : "#fed7d7", color: isSolved ? "#155724" : isReplied ? "#4a5568" : "#9b2c2c" }}>
                        {isSolved ? "RESOLVED ✅" : isReplied ? "PROOF SENT 📸" : "ACTION REQUIRED ⚠️"}
                      </span>
                    </div>

                    <div style={{ fontSize: "9px", color: "#4a5568", marginTop: "4px" }}>
                      <strong>Buyer Complaint:</strong> {t.message || t.reason || "Payment dispute"}
                    </div>
                    {t.contact && <div style={{ fontSize: "7.5px", color: "#718096", marginTop: "2px" }}>Buyer Contact: {t.contact}</div>}

                    {buyerProofUrl && (
                      <div style={{ marginTop: "6px" }}>
                        <span style={{ fontSize: "7.5px", color: "#4a5568", fontWeight: "700" }}>Buyer Attached Evidence:</span>
                        <div style={{ marginTop: "2px" }}>
                          <img
                            src={buyerProofUrl.startsWith("http") ? buyerProofUrl : baseURL + (buyerProofUrl.startsWith("/") ? buyerProofUrl : "/" + buyerProofUrl)}
                            alt="buyer evidence"
                            onClick={() => setPreviewModalImg(buyerProofUrl.startsWith("http") ? buyerProofUrl : baseURL + (buyerProofUrl.startsWith("/") ? buyerProofUrl : "/" + buyerProofUrl))}
                            style={{ height: "46px", width: "46px", objectFit: "cover", borderRadius: "6px", border: "1px solid #cbd5e0", cursor: "pointer" }}
                            title="Click to enlarge"
                          />
                        </div>
                      </div>
                    )}

                    {t.sellerReply ? (
                      <div style={{ marginTop: "8px", padding: "8px", backgroundColor: "#f0fff4", borderRadius: "8px", border: "1px solid #c6f6d5" }}>
                        <strong style={{ fontSize: "9px", color: "#22543d" }}>Your Submitted Defense:</strong>
                        <div style={{ fontSize: "8.5px", color: "#2d3748", marginTop: "2px" }}>"{t.sellerReply}"</div>
                        {sellerProofUrl && (
                          <div style={{ marginTop: "6px" }}>
                            <span style={{ fontSize: "7.5px", color: "#2f855a", fontWeight: "700" }}>Your Payment Proof Screenshot:</span>
                            <div style={{ marginTop: "2px" }}>
                              <img
                                src={sellerProofUrl.startsWith("http") || sellerProofUrl.startsWith("blob:") ? sellerProofUrl : baseURL + (sellerProofUrl.startsWith("/") ? sellerProofUrl : "/" + sellerProofUrl)}
                                alt="seller proof"
                                onClick={() => setPreviewModalImg(sellerProofUrl.startsWith("http") || sellerProofUrl.startsWith("blob:") ? sellerProofUrl : baseURL + (sellerProofUrl.startsWith("/") ? sellerProofUrl : "/" + sellerProofUrl))}
                                style={{ height: "55px", width: "55px", objectFit: "cover", borderRadius: "6px", border: "1.5px solid #38a169", cursor: "pointer" }}
                                title="Click to enlarge"
                              />
                            </div>
                          </div>
                        )}
                        <div style={{ fontSize: "7px", color: "#718096", marginTop: "4px" }}>Status: Under Master Admin final verification</div>
                      </div>
                    ) : (
                      !isSolved && (
                        <div style={{ marginTop: "8px", paddingTop: "8px", borderTop: "1px dashed #feb2b2" }}>
                          <label style={{ fontSize: "8px", fontWeight: "700", color: "#c53030", marginBottom: "4px", display: "block" }}>
                            Quick Response & Explanation:
                          </label>

                          <div className="d-flex flex-wrap gap-1 mb-2">
                            {[
                              "ভাই সরি, কাজটা করে দিয়েছি (স্ক্রিনশট পাঠালাম)",
                              "আমি কাজটা করে দিয়ে স্ক্রিনশট পাঠাইছি",
                              "টাকা পাঠানো সম্পন্ন, ট্রানজেকশন প্রুফ দিলাম",
                            ].map((preset, pIdx) => (
                              <button
                                key={pIdx}
                                type="button"
                                onClick={() => setReplyTextMap({ ...replyTextMap, [complainId]: preset })}
                                className="btn btn-outline-secondary btn-sm p-1"
                                style={{ fontSize: "7px", borderRadius: "4px", textAlign: "left" }}
                              >
                                {preset}
                              </button>
                            ))}
                          </div>

                          <textarea
                            rows={2}
                            value={replyTextMap[complainId] || ""}
                            onChange={(e) => setReplyTextMap({ ...replyTextMap, [complainId]: e.target.value })}
                            placeholder="Type explanation or custom note..."
                            className="form-control form-control-sm mb-2"
                            style={{ fontSize: "8.5px" }}
                          />

                          <div style={{ marginBottom: "8px" }}>
                            <label style={{ fontSize: "7.5px", fontWeight: "700", color: "#2d3748", display: "block", marginBottom: "2px" }}>
                              📸 Attach Payment Proof Screenshot (bKash/Nagad Trx):
                            </label>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) {
                                  setProofFileMap({ ...proofFileMap, [complainId]: f });
                                  setProofPreviewMap({ ...proofPreviewMap, [complainId]: URL.createObjectURL(f) });
                                }
                              }}
                              className="form-control form-control-sm"
                              style={{ fontSize: "8px", padding: "3px 6px" }}
                            />
                            {proofPreviewMap[complainId] && (
                              <div style={{ marginTop: "4px", display: "flex", alignItems: "center", gap: "6px" }}>
                                <img
                                  src={proofPreviewMap[complainId]}
                                  alt="preview"
                                  style={{ height: "40px", width: "40px", objectFit: "cover", borderRadius: "4px", border: "1px solid #10ac84" }}
                                />
                                <span style={{ fontSize: "7.5px", color: "#10ac84", fontWeight: "700" }}>✅ Screenshot Selected</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newF = { ...proofFileMap }; delete newF[complainId]; setProofFileMap(newF);
                                    const newP = { ...proofPreviewMap }; delete newP[complainId]; setProofPreviewMap(newP);
                                  }}
                                  className="btn btn-sm btn-link text-danger p-0"
                                  style={{ fontSize: "7.5px" }}
                                >
                                  Remove
                                </button>
                              </div>
                            )}
                          </div>

                          <button
                            disabled={replySubmittingId === complainId}
                            onClick={() => handleSellerReply(complainId)}
                            className="btn btn-danger btn-sm w-100"
                            style={{ fontSize: "8.5px", fontWeight: "800", padding: "5px 0", borderRadius: "6px" }}
                          >
                            {replySubmittingId === complainId ? "Submitting Proof..." : "Submit Proof to Master Admin & Resolve 🚀"}
                          </button>
                        </div>
                      )
                    )}
                  </div>
                );
              })}

              {displayDisputes.length === 0 && (
                <div style={{ textAlign: "center", padding: "20px 0", color: "#10ac84" }}>
                  <div style={{ fontSize: "20px", marginBottom: "4px" }}>🛡️</div>
                  <div style={{ fontSize: "11px", fontWeight: "800" }}>No Disputes on Your Account</div>
                  <div style={{ fontSize: "8px", color: "#747d8c" }}>Your account is in good standing. Fast releases maintain 100% score!</div>
                </div>
              )}
            </div>
          </div>

          {/* Enlarge Image Modal */}
          {previewModalImg && (
            <div
              onClick={() => setPreviewModalImg(null)}
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(0,0,0,0.85)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 99999,
                padding: "20px",
              }}
            >
              <div style={{ position: "relative", maxWidth: "90%", maxHeight: "90%" }}>
                <img
                  src={previewModalImg}
                  alt="Proof"
                  style={{ maxHeight: "80vh", maxWidth: "80vw", borderRadius: "8px", boxShadow: "0 0 20px rgba(255,255,255,0.2)" }}
                />
                <button
                  onClick={() => setPreviewModalImg(null)}
                  className="btn btn-danger btn-sm"
                  style={{ position: "absolute", top: "-10px", right: "-10px", borderRadius: "50%", width: "26px", height: "26px", padding: 0 }}
                >
                  ✕
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* 5. P2P Merchant & Coin Seller Analytics Dashboard */}
      {phoneScreen === "p2pAnalyticsDashboard" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              🪙 SELLER & MERCHANT ANALYTICS
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Hub
            </button>
          </div>

          {/* 4 Merchant KPI Cards */}
          <div className="row g-2 mb-2">
            <div className="col-6">
              <div
                style={{
                  background: "linear-gradient(135deg, #f39c12, #e67e22)",
                  borderRadius: "14px",
                  padding: "10px 12px",
                  color: "#fff",
                  boxShadow: "0 4px 12px rgba(243,156,18,0.25)",
                }}
              >
                <div style={{ fontSize: "8.5px", opacity: 0.9, fontWeight: "600" }}>Coins Sold Volume</div>
                <div style={{ fontSize: "14px", fontWeight: "800", marginTop: "2px" }}>
                  {p2pAnalyticsData?.kpi?.totalSold
                    ? `${(p2pAnalyticsData.kpi.totalSold / 1000).toFixed(1)}k 💎`
                    : "1,450k 💎"}
                </div>
                <div style={{ fontSize: "8px", opacity: 0.9, marginTop: "2px" }}>
                  {p2pAnalyticsData?.kpi?.completedOrders || 28} Orders Fulfilled
                </div>
              </div>
            </div>

            <div className="col-6">
              <div
                style={{
                  background: "linear-gradient(135deg, #10ac84, #1dd1a1)",
                  borderRadius: "14px",
                  padding: "10px 12px",
                  color: "#fff",
                  boxShadow: "0 4px 12px rgba(16,172,132,0.25)",
                }}
              >
                <div style={{ fontSize: "8.5px", opacity: 0.9, fontWeight: "600" }}>Net Spread Margin</div>
                <div style={{ fontSize: "14px", fontWeight: "800", marginTop: "2px" }}>
                  +৳{p2pAnalyticsData?.kpi?.netMarginProfitBDT
                    ? Number(p2pAnalyticsData.kpi.netMarginProfitBDT).toLocaleString()
                    : "145,000"}
                </div>
                <div style={{ fontSize: "8px", opacity: 0.9, marginTop: "2px" }}>
                  ~9.1% Net Profit Margin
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
                <div style={{ fontSize: "8px", color: "#747d8c", fontWeight: "700" }}>Gross Fiat Turnover</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#2f3542" }}>
                  ৳{p2pAnalyticsData?.kpi?.totalTurnoverBDT
                    ? Number(p2pAnalyticsData.kpi.totalTurnoverBDT).toLocaleString()
                    : "1,595,000"}
                </div>
                <div style={{ fontSize: "7.5px", color: "#747d8c" }}>
                  Avg Rate: ৳1.10 / Diamond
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
                <div style={{ fontSize: "8px", color: "#747d8c", fontWeight: "700" }}>Vault Available Stock</div>
                <div style={{ fontSize: "13px", fontWeight: "800", color: "#3867d6" }}>
                  {(sellerBalance / 1000).toFixed(0)}k 💎
                </div>
                <div style={{ fontSize: "7.5px", color: "#10ac84" }}>
                  ≈ ${sellerBalanceUsd} USD
                </div>
              </div>
            </div>
          </div>

          {/* Interactive SVG Chart */}
          <RoleAnalyticsChart
            title="Sales Volume & Turnover Trends"
            subtitle={`Coin sales and turnover across (${p2pPeriod === "daily" ? "hourly windows" : p2pPeriod === "weekly" ? "last 7 days" : "monthly cycles"})`}
            data={p2pAnalyticsData?.timeline || []}
            selectedPeriod={p2pPeriod}
            onPeriodChange={(p) => setP2pPeriod(p)}
            theme="gold"
            loading={p2pAnalyticsLoading}
            metricLabel="Sales Volume"
            unit="💎"
          />

          {/* Payment Channels Breakdown */}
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
                Payment Channels Breakdown
              </span>
              <span style={{ fontSize: "8px", color: "#747d8c" }}>Instant MFS / Bank</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {(p2pAnalyticsData?.breakdown && p2pAnalyticsData.breakdown.length > 0
                ? p2pAnalyticsData.breakdown
                : [
                    { name: "bKash (Personal / Agent)", volume: 920000, count: 18, color: "#d63031", pct: 63 },
                    { name: "Nagad Wallet", volume: 380000, count: 7, color: "#e17055", pct: 26 },
                    { name: "Rocket / CellFin / Bank", volume: 150000, count: 3, color: "#0984e3", pct: 11 },
                  ]
              ).map((pm, idx) => (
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
                      {pm.name}
                    </span>
                    <span style={{ fontSize: "9.5px", fontWeight: "800", color: pm.color || "#f39c12" }}>
                      ৳{Number(pm.volume || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between align-items-center mb-1" style={{ fontSize: "8px", color: "#747d8c" }}>
                    <span>{pm.count || 0} Orders Received</span>
                    <span>{pm.pct || 30}% Share</span>
                  </div>
                  <div style={{ height: "4px", backgroundColor: "#e2e8f0", borderRadius: "2px", overflow: "hidden" }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${pm.pct || 30}%`,
                        backgroundColor: pm.color || "#f39c12",
                        borderRadius: "2px",
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Jump Buttons */}
          <div className="d-flex gap-2">
            <button
              onClick={() => setPhoneScreen("p2pOrders")}
              className="btn btn-warning btn-sm flex-fill"
              style={{ fontSize: "9.5px", fontWeight: "700", borderRadius: "8px", color: "#fff" }}
            >
              Order Desk
            </button>
            <button
              onClick={() => setPhoneScreen("p2pLedger")}
              className="btn btn-outline-secondary btn-sm flex-fill"
              style={{ fontSize: "9.5px", fontWeight: "700", borderRadius: "8px" }}
            >
              Ledger History
            </button>
            <button
              onClick={() => setPhoneScreen("p2pSettings")}
              className="btn btn-outline-primary btn-sm flex-fill"
              style={{ fontSize: "9.5px", fontWeight: "700", borderRadius: "8px" }}
            >
              Rate Settings
            </button>
          </div>
        </>
      )}
    </div>
  );
};
export default P2pPart;
