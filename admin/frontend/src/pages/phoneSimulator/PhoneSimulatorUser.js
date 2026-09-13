import React, { useState, useEffect } from "react";
import { apiInstanceFetch } from "../../util/api";
import { baseURL } from "../../util/Config";

export const UserPart = ({
  phoneScreen,
  setPhoneScreen,
  Toast,
  user,
}) => {
  const [backpackTab, setBackpackTab] = useState("frames");
  const [equippedFrame, setEquippedFrame] = useState("Default");
  const [equippedRide, setEquippedRide] = useState("Default");
  const [stealthEnabled, setStealthEnabled] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);
  const [stealthIsVip, setStealthIsVip] = useState(false);
  const [stealthMessage, setStealthMessage] = useState("Buy a VIP premium package to use Stealth Mode");
  const [stealthLoading, setStealthLoading] = useState(false);
  const [claimedDays, setClaimedDays] = useState({ 1: true, 2: true, 3: false });
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [wheelResult, setWheelResult] = useState(null);
  const [wheelHistory, setWheelHistory] = useState([
    { id: 1, prize: "+50 Diamonds 💎", time: "03 Sep 2026, 11:30 AM" },
    { id: 2, prize: "3-Day VIP Avatar Frame 👑", time: "02 Sep 2026, 09:15 PM" },
  ]);

  // Dynamic Master Admin Data
  const [dynamicLevels, setDynamicLevels] = useState([]);
  const [dynamicFrames, setDynamicFrames] = useState([]);
  const [dynamicRides, setDynamicRides] = useState([]);
  const [dynamicBadges, setDynamicBadges] = useState([]);
  const [dynamicGifts, setDynamicGifts] = useState([]);
  const [dynamicRelationLevels, setDynamicRelationLevels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [equipBusyId, setEquipBusyId] = useState("");

  // ── Server-Backed Daily Rewards, Wheel & KYC ──────────────────────
  const [dailyRewardStatus, setDailyRewardStatus] = useState(null);
  const [kycData, setKycData] = useState(null);
  const [kycSubmitting, setKycSubmitting] = useState(false);
  const [kycForm, setKycForm] = useState({
    fullName: "",
    nationality: "Bangladesh",
    idType: "National ID (NID)",
    idNumber: "",
    phone: "",
    address: "Dhaka, Bangladesh",
  });

  const resolveUserId = () =>
    user?.userId?._id ||
    user?.userId ||
    user?.user?._id ||
    user?.user ||
    user?.id ||
    user?._id ||
    "";

  const handleEquipItem = async (item, kind) => {
    const userId = resolveUserId();
    if (!userId) {
      Toast("error", "No active user selected");
      return;
    }
    if (!item?._id) {
      Toast("error", "This item has no catalog id");
      return;
    }

    const type = kind === "ride" ? "svga" : "frame";
    const label = item.name || item._id;
    setEquipBusyId(String(item._id));

    try {
      const selectRes = await apiInstanceFetch.post("svga/select", {
        userId,
        Id: item._id,
        type,
        selectType: true,
      });

      if (selectRes && selectRes.status) {
        if (kind === "ride") setEquippedRide(label);
        else setEquippedFrame(label);
        Toast("success", `${label} equipped and synced to the app profile`);
        return;
      }

      const needsPurchase = /purchase/i.test(String(selectRes?.message || ""));
      if (!needsPurchase) {
        Toast("error", selectRes?.message || "Failed to equip item");
        return;
      }

      const purchaseRes = await apiInstanceFetch.post(`svga/purchase?type=${type}`, {
        userId,
        Id: item._id,
      });
      if (!purchaseRes || !purchaseRes.status) {
        Toast("error", purchaseRes?.message || "Purchase failed. Equip from the Android store after buying.");
        return;
      }

      const retry = await apiInstanceFetch.post("svga/select", {
        userId,
        Id: item._id,
        type,
        selectType: true,
      });
      if (retry && retry.status) {
        if (kind === "ride") setEquippedRide(label);
        else setEquippedFrame(label);
        Toast("success", `${label} purchased, equipped, and synced to the app profile`);
      } else {
        Toast("error", retry?.message || "Purchased but failed to equip");
      }
    } catch (err) {
      console.error("handleEquipItem error:", err);
      Toast("error", "Failed to communicate with server");
    } finally {
      setEquipBusyId("");
    }
  };

  useEffect(() => {
    // 1. Fetch Dynamic Wealth Levels from Master Admin
    apiInstanceFetch.get("level")
      .then((res) => {
        if (res && res.status && Array.isArray(res.level)) {
          setDynamicLevels(res.level);
        } else if (res && Array.isArray(res.data)) {
          setDynamicLevels(res.data);
        }
      })
      .catch(() => {});

    // 2. Fetch Dynamic Avatar Frames from Master Admin
    apiInstanceFetch.get("svga/all?type=frame")
      .then((res) => {
        if (res && res.status && Array.isArray(res.data)) {
          setDynamicFrames(res.data);
        }
      })
      .catch(() => {});

    // 3. Fetch Dynamic Entry Rides / SVGA from Master Admin
    apiInstanceFetch.get("svga/all?type=svga")
      .then((res) => {
        if (res && res.status && Array.isArray(res.data)) {
          setDynamicRides(res.data);
        }
      })
      .catch(() => {});

    // 4. Fetch Dynamic Badges from Master Admin
    apiInstanceFetch.get("badge/getBadges")
      .then((res) => {
        if (res && res.status && Array.isArray(res.badge)) {
          setDynamicBadges(res.badge);
        } else if (res && Array.isArray(res.data)) {
          setDynamicBadges(res.data);
        }
      })
      .catch(() => {});

    // 5. Fetch Dynamic Gifts from Master Admin
    apiInstanceFetch.get("gift")
      .then((res) => {
        if (res && res.status && Array.isArray(res.gift)) {
          setDynamicGifts(res.gift);
        }
      })
      .catch(() => {});

    // 6. Fetch Dynamic Relation / Guardian Levels from Master Admin
    apiInstanceFetch.get("relationLevel")
      .then((res) => {
        if (res && res.status && Array.isArray(res.data)) {
          setDynamicRelationLevels(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const fetchDailyRewardStatus = () => {
    const targetUserId = resolveUserId();
    if (!targetUserId) return;
    apiInstanceFetch.get(`dailyReward/status?userId=${targetUserId}`)
      .then((res) => {
        if (res && res.status) {
          setDailyRewardStatus(res);
        }
      })
      .catch(() => {});
  };

  const fetchKycStatus = () => {
    const targetUserId = resolveUserId();
    if (!targetUserId) return;
    apiInstanceFetch.get(`kyc/myKyc?userId=${targetUserId}`)
      .then((res) => {
        if (res && res.kyc) {
          setKycData(res.kyc);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchDailyRewardStatus();
    fetchKycStatus();
  }, [user]);

  const handleClaimDailyReward = () => {
    const targetUserId = resolveUserId();
    if (!targetUserId) return;
    apiInstanceFetch.post("dailyReward/claim", { userId: targetUserId })
      .then((res) => {
        if (res && res.status) {
          Toast("success", res.message || "Claimed reward!");
          fetchDailyRewardStatus();
        } else {
          Toast("info", res?.message || "Already claimed today");
        }
      })
      .catch(() => Toast("error", "Error claiming reward"));
  };

  const handleSpinWheel = () => {
    const targetUserId = resolveUserId();
    if (!targetUserId) return;
    setWheelSpinning(true);
    apiInstanceFetch.post("dailyReward/spinWheel", { userId: targetUserId })
      .then((res) => {
        if (res && res.status) {
          setWheelResult(res.prize);
          Toast("success", res.prize);
          setWheelHistory((prev) => [
            { id: Date.now(), prize: res.prize, time: "Just now" },
            ...prev,
          ]);
          fetchDailyRewardStatus();
        } else {
          Toast("error", res?.message || "Spin failed");
        }
      })
      .catch(() => Toast("error", "Error spinning wheel"))
      .finally(() => setWheelSpinning(false));
  };

  const handleSubmitKyc = () => {
    const targetUserId = resolveUserId();
    if (!targetUserId) return;
    if (!kycForm.fullName || !kycForm.idNumber) {
      Toast("warn", "Please enter full legal name and ID number");
      return;
    }
    setKycSubmitting(true);
    apiInstanceFetch.post("kyc/submit", {
      userId: targetUserId,
      ...kycForm,
    })
      .then((res) => {
        if (res && res.status) {
          Toast("success", "KYC submitted successfully! Master Admin will review.");
          fetchKycStatus();
        } else {
          Toast("error", res?.message || "Submission failed");
        }
      })
      .catch(() => Toast("error", "Error submitting KYC"))
      .finally(() => setKycSubmitting(false));
  };

  const [userDisputes, setUserDisputes] = useState([]);
  const [loadingDisputes, setLoadingDisputes] = useState(false);
  const [previewUserProofImg, setPreviewUserProofImg] = useState(null);

  const fetchUserDisputes = () => {
    const targetUserId = resolveUserId();
    if (!targetUserId) return;
    setLoadingDisputes(true);
    apiInstanceFetch
      .get(`complain/userList?userId=${targetUserId}`)
      .then((res) => {
        if (res && res.status && Array.isArray(res.complain)) {
          setUserDisputes(res.complain);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingDisputes(false));
  };

  useEffect(() => {
    if (phoneScreen === "userDisputes") {
      fetchUserDisputes();
    }
    if (phoneScreen === "userStealthMode") {
      loadStealthStatus();
    }
  }, [phoneScreen, user]);

  const loadStealthStatus = () => {
    const targetUserId = resolveUserId();
    if (!targetUserId) return;
    setStealthLoading(true);
    apiInstanceFetch
      .get(`stealth/status?userId=${encodeURIComponent(targetUserId)}`)
      .then((res) => {
        const data = res && res.data ? res.data : {};
        setStealthIsVip(Boolean(data.isVIP));
        setStealthEnabled(Boolean(data.isStealth));
        setHideBalance(Boolean(data.hideWallet));
        setStealthMessage(data.message || res?.message || "Buy a VIP premium package to use Stealth Mode");
      })
      .catch(() => {
        setStealthIsVip(false);
        setStealthEnabled(false);
        setHideBalance(false);
        setStealthMessage("Buy a VIP premium package to use Stealth Mode");
      })
      .finally(() => setStealthLoading(false));
  };

  const saveStealthSettings = (nextStealth, nextHideWallet) => {
    const targetUserId = resolveUserId();
    if (!targetUserId) return;
    if (!stealthIsVip) {
      setStealthEnabled(false);
      setHideBalance(false);
      Toast("error", "Buy a VIP premium package to use Stealth Mode");
      return;
    }
    setStealthLoading(true);
    apiInstanceFetch
      .patch("stealth/settings", {
        userId: targetUserId,
        isStealth: nextStealth,
        hideWallet: nextHideWallet,
      })
      .then((res) => {
        if (res && res.status && res.data) {
          setStealthIsVip(Boolean(res.data.isVIP));
          setStealthEnabled(Boolean(res.data.isStealth));
          setHideBalance(Boolean(res.data.hideWallet));
          setStealthMessage(res.data.message || res.message);
          Toast("success", res.message || "Stealth settings updated");
        } else {
          Toast("error", res?.message || "Buy a VIP premium package to use Stealth Mode");
          loadStealthStatus();
        }
      })
      .catch(() => {
        Toast("error", "Could not update Stealth Mode");
        loadStealthStatus();
      })
      .finally(() => setStealthLoading(false));
  };

  useEffect(() => {
    const frameRef = user?.avatarFrame?._id || user?.avatarFrame || "";
    const frameImage = user?.avatarFrameImage || "";
    if (dynamicFrames.length && (frameRef || frameImage)) {
      const match = dynamicFrames.find(
        (item) =>
          String(item._id) === String(frameRef) ||
          (frameImage && item.image === frameImage)
      );
      if (match) setEquippedFrame(match.name || match._id);
    }

    const rideRef = user?.liveJoinSvga?._id || user?.liveJoinSvga || "";
    if (dynamicRides.length && rideRef) {
      const match = dynamicRides.find((item) => String(item._id) === String(rideRef));
      if (match) setEquippedRide(match.name || match._id);
    }
  }, [user, dynamicFrames, dynamicRides]);

  const getMediaUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http://") || path.startsWith("https://")) return path;
    const cleanPath = path.replace(/\\/g, "/");
    return `${baseURL}/${cleanPath.startsWith("/") ? cleanPath.slice(1) : cleanPath}`;
  };

  if (
    phoneScreen !== "userBackpack" &&
    phoneScreen !== "userWealthLevel" &&
    phoneScreen !== "userDailyTasks" &&
    phoneScreen !== "userGuardianships" &&
    phoneScreen !== "userAchievementMedals" &&
    phoneScreen !== "userMiniGames" &&
    phoneScreen !== "userStealthMode" &&
    phoneScreen !== "userKycDesk" &&
    phoneScreen !== "userDisputes"
  ) {
    return null;
  }

  // No fallback - show real data or empty
  const displayFrames = dynamicFrames;

  const displayRides = dynamicRides;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {/* 1. User Backpack / Inventory (100% Dynamic from Master Admin) */}
      {phoneScreen === "userBackpack" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <div>
              <span style={{ fontSize: "13px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
                MY BACKPACK & INVENTORY
              </span>
              <div style={{ fontSize: "9px", color: "#747d8c" }}>
                Master Admin Store: {dynamicFrames.length} Frames • {dynamicRides.length} Rides • {dynamicGifts.length} Gifts
              </div>
            </div>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Profile
            </button>
          </div>

          <div
            className="d-flex gap-1"
            style={{ backgroundColor: "#ffffff", padding: "6px", borderRadius: "10px", border: "1px solid #f1f2f6" }}
          >
            {["frames", "rides", "vouchers"].map((tab) => (
              <button
                key={tab}
                onClick={() => setBackpackTab(tab)}
                className={`btn btn-sm flex-fill ${backpackTab === tab ? "btn-primary" : "btn-light"}`}
                style={{ fontSize: "10px", fontWeight: "700", textTransform: "capitalize", borderRadius: "6px" }}
              >
                {tab === "frames" ? `Avatar Frames (${displayFrames.length})` : tab === "rides" ? `Entry Rides (${displayRides.length})` : `Gift Vouchers (${dynamicGifts.length || 3})`}
              </button>
            ))}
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
            {backpackTab === "frames" && (
              <div className="row g-2">
                {displayFrames.map((item, idx) => {
                  const isCurrent = equippedFrame === (item.name || item._id);
                  return (
                    <div key={idx} className="col-4 text-center">
                      <div
                        style={{
                          padding: "12px 6px",
                          backgroundColor: isCurrent ? "#eef2ff" : "#f8f9fa",
                          borderRadius: "12px",
                          border: isCurrent ? "2px solid #6c5ce7" : "1px solid #f1f2f6",
                          transition: "all 0.2s ease",
                        }}
                      >
                        {item.image ? (
                          <img
                            src={getMediaUrl(item.image)}
                            alt={item.name}
                            style={{ width: "48px", height: "48px", objectFit: "contain", marginBottom: "4px" }}
                          />
                        ) : (
                          <div style={{ fontSize: "28px", marginBottom: "2px" }}>{item.icon || "👑"}</div>
                        )}
                        <div style={{ fontSize: "10px", fontWeight: "800", color: "#2f3542" }}>{item.name}</div>
                        <div style={{ fontSize: "8px", color: "#6c5ce7", fontWeight: "700" }}>{item.rarity || `${item.coin || 100} Coins`}</div>
                        <div style={{ fontSize: "7.5px", color: "#747d8c", marginBottom: "6px" }}>
                          {item.validity ? `Valid for ${item.validity} Days` : "Permanent VIP"}
                        </div>
                        <button
                          onClick={() => handleEquipItem(item, "frame")}
                          disabled={equipBusyId === String(item._id)}
                          className={`btn btn-sm w-100 ${isCurrent ? "btn-success" : "btn-outline-primary"}`}
                          style={{ fontSize: "8.5px", fontWeight: "700", padding: "3px 0", borderRadius: "6px" }}
                        >
                          {equipBusyId === String(item._id) ? "Saving…" : isCurrent ? "Equipped ✅" : "Equip"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {backpackTab === "rides" && (
              <div className="row g-2">
                {displayRides.map((item, idx) => {
                  const isCurrent = equippedRide === (item.name || item._id);
                  return (
                    <div key={idx} className="col-6 text-center">
                      <div
                        style={{
                          padding: "12px 8px",
                          backgroundColor: isCurrent ? "#eef2ff" : "#f8f9fa",
                          borderRadius: "12px",
                          border: isCurrent ? "2px solid #6c5ce7" : "1px solid #f1f2f6",
                          transition: "all 0.2s ease",
                        }}
                      >
                        {item.image ? (
                          <img
                            src={getMediaUrl(item.image)}
                            alt={item.name}
                            style={{ width: "52px", height: "52px", objectFit: "contain", marginBottom: "4px" }}
                          />
                        ) : (
                          <div style={{ fontSize: "32px", marginBottom: "2px" }}>{item.icon || "🏎️"}</div>
                        )}
                        <div style={{ fontSize: "11px", fontWeight: "800", color: "#2f3542" }}>{item.name}</div>
                        <div style={{ fontSize: "8.5px", color: "#747d8c", marginBottom: "2px" }}>
                          {item.validity ? `Expires in ${item.validity} days` : "Permanent VIP"}
                        </div>
                        <div style={{ fontSize: "8px", color: "#6c5ce7", marginBottom: "6px" }}>
                          {item.effect || `Animated SVGA Entry Effect (${item.coin || 500} Coins)`}
                        </div>
                        <button
                          onClick={() => handleEquipItem(item, "ride")}
                          disabled={equipBusyId === String(item._id)}
                          className={`btn btn-sm w-100 ${isCurrent ? "btn-success" : "btn-outline-primary"}`}
                          style={{ fontSize: "9px", fontWeight: "700", padding: "4px 0", borderRadius: "6px" }}
                        >
                          {equipBusyId === String(item._id) ? "Saving…" : isCurrent ? "Equipped ✅" : "Equip Ride"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {backpackTab === "vouchers" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {(dynamicGifts.length > 0 ? dynamicGifts.slice(0, 6) : [
                  { name: "10% Discount Voucher", coin: 100, image: "", type: 0 },
                  { name: "Free Lucky Box Ticket", coin: 250, image: "", type: 0 },
                  { name: "VIP Chat Bubble (3-Day)", coin: 500, image: "", type: 1 },
                ]).map((v, idx) => (
                  <div key={idx} style={{ padding: "10px 12px", backgroundColor: "#f8f9fa", borderRadius: "10px", border: "1px dashed #ffa801" }}>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <div className="d-flex align-items-center gap-2">
                        {v.image && (
                          <img src={getMediaUrl(v.image)} alt={v.name} style={{ width: "28px", height: "28px", objectFit: "contain" }} />
                        )}
                        <strong style={{ fontSize: "11px", color: "#2f3542" }}>{v.name}</strong>
                      </div>
                      <button
                        onClick={() => Toast("success", `${v.name} activated!`)}
                        className="btn btn-warning btn-sm"
                        style={{ fontSize: "8.5px", fontWeight: "700", padding: "3px 8px", borderRadius: "6px" }}
                      >
                        Use Now
                      </button>
                    </div>
                    <div style={{ fontSize: "9px", color: "#747d8c" }}>Worth {v.coin || 100} Diamonds • Master Admin Reward</div>
                    <div style={{ fontSize: "8px", color: "#e17055", marginTop: "2px" }}>Active in Inventory • 100% Redeemable</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* 2. User Wealth Level & Gifter Ranking (100% Dynamic from Master Admin) */}
      {phoneScreen === "userWealthLevel" && (() => {
        const userCoins = Number(user?.diamond || user?.totalCoin || user?.spentCoin || 24000);
        const sortedLevels = [...dynamicLevels].sort((a, b) => (a.coin || 0) - (b.coin || 0));
        const currentLvlObj = sortedLevels.filter((l) => (l.coin || 0) <= userCoins).pop() || sortedLevels[0] || { name: "Level 1 Bronze", coin: 0, level: 1 };
        const nextLvlObj = sortedLevels.find((l) => (l.coin || 0) > userCoins) || { name: "Max Level VIP", coin: userCoins + 50000, level: (currentLvlObj.level || 1) + 1 };
        const prevLvlCoin = currentLvlObj.coin || 0;
        const nextLvlCoin = nextLvlObj.coin || prevLvlCoin + 10000;
        const pct = Math.min(100, Math.max(10, Math.round(((userCoins - prevLvlCoin) / (nextLvlCoin - prevLvlCoin || 1)) * 100)));
        const leftCoins = Math.max(0, nextLvlCoin - userCoins);

        return (
          <>
            <div className="d-flex justify-content-between align-items-center mb-1">
              <div>
                <span style={{ fontSize: "13px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
                  WEALTH LEVEL & LEADERBOARD
                </span>
                <div style={{ fontSize: "9px", color: "#747d8c" }}>
                  Master Admin Database: {sortedLevels.length} Configured Level Slabs
                </div>
              </div>
              <button
                onClick={() => setPhoneScreen("grid")}
                className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
                style={{ fontSize: "11px", fontWeight: "700" }}
              >
                <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Profile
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
              <div className="d-flex justify-content-between align-items-center mb-2">
                <div className="d-flex align-items-center gap-2">
                  {currentLvlObj.image ? (
                    <img src={getMediaUrl(currentLvlObj.image)} alt={currentLvlObj.name} style={{ width: "40px", height: "40px", objectFit: "contain" }} />
                  ) : (
                    <div style={{ fontSize: "28px" }}>💎</div>
                  )}
                  <div>
                    <span style={{ fontSize: "9px", color: "#747d8c", fontWeight: "700" }}>Your Current Wealth Tier</span>
                    <div style={{ fontSize: "16px", fontWeight: "800", color: "#ffa801" }}>
                      {currentLvlObj.name || `Level ${currentLvlObj.level || 1}`}
                    </div>
                  </div>
                </div>
                <span
                  style={{
                    fontSize: "9px",
                    fontWeight: "700",
                    backgroundColor: "#fff3cd",
                    color: "#856404",
                    padding: "4px 10px",
                    borderRadius: "10px",
                  }}
                >
                  {userCoins.toLocaleString()} Diamonds Spent
                </span>
              </div>

              <div style={{ marginBottom: "10px" }}>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <span style={{ fontSize: "9px", color: "#747d8c" }}>
                    Next Tier: {nextLvlObj.name} ({userCoins.toLocaleString()} / {nextLvlCoin.toLocaleString()} Diamonds)
                  </span>
                  <span style={{ fontSize: "9px", fontWeight: "700", color: "#10ac84" }}>{pct}% ({leftCoins.toLocaleString()} left)</span>
                </div>
                <div style={{ width: "100%", height: "8px", backgroundColor: "#e9ecef", borderRadius: "4px", overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", backgroundColor: "#ffa801", transition: "width 0.3s ease" }}></div>
                </div>
              </div>
              <div style={{ fontSize: "8.5px", color: "#747d8c" }}>
                Spend {leftCoins.toLocaleString()} more diamonds to unlock <strong>{nextLvlObj.name} Special Avatar Ring & Glowing Room Entry</strong>!
              </div>
            </div>

            {/* All Levels List from Master Admin */}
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
                👑 Master Admin Wealth Level Slabs ({sortedLevels.length} Levels)
              </h6>
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "240px", overflowY: "auto" }}>
                {(sortedLevels.length > 0 ? sortedLevels : [
                  { name: "Level 1 Bronze", coin: 0, level: 1 },
                  { name: "Level 5 Silver", coin: 10000, level: 5 },
                  { name: "Level 10 Gold", coin: 50000, level: 10 },
                  { name: "Level 25 Diamond VIP", coin: 250000, level: 25 },
                  { name: "Level 50 Emperor", coin: 1000000, level: 50 },
                ]).map((lvl, idx) => {
                  const isReached = userCoins >= (lvl.coin || 0);
                  return (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "8px 10px",
                        backgroundColor: isReached ? "#eef2ff" : "#f8f9fa",
                        borderRadius: "8px",
                        border: isReached ? "1px solid #6c5ce7" : "1px solid #f1f2f6",
                      }}
                    >
                      <div className="d-flex align-items-center gap-2">
                        {lvl.image ? (
                          <img src={getMediaUrl(lvl.image)} alt={lvl.name} style={{ width: "24px", height: "24px", objectFit: "contain" }} />
                        ) : (
                          <span style={{ fontSize: "14px" }}>🎖️</span>
                        )}
                        <div>
                          <div style={{ fontSize: "10px", fontWeight: "800", color: "#2f3542" }}>{lvl.name}</div>
                          <div style={{ fontSize: "8px", color: "#747d8c" }}>Requires {(lvl.coin || 0).toLocaleString()} Diamonds</div>
                        </div>
                      </div>
                      <span
                        style={{
                          fontSize: "8px",
                          fontWeight: "700",
                          padding: "2px 6px",
                          borderRadius: "6px",
                          backgroundColor: isReached ? "#2ecc71" : "#e9ecef",
                          color: isReached ? "#fff" : "#6c757d",
                        }}
                      >
                        {isReached ? "UNLOCKED ✅" : "LOCKED"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        );
      })()}

      {/* 3. Daily Check-in & Free Tasks */}
      {phoneScreen === "userDailyTasks" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              DAILY CHECK-IN & FREE TASKS
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Profile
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
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", margin: 0 }}>
                📅 7-Day Login Streak
              </h6>
              <span style={{ fontSize: "7.5px", color: "#e17055", fontWeight: "700" }}>Resets tonight 12:00 AM</span>
            </div>

            <div className="row g-2 text-center mb-2">
              {(dailyRewardStatus?.ladder || [
                { day: 1, reward: 5, label: "5 💎" },
                { day: 2, reward: 10, label: "10 💎" },
                { day: 3, reward: 15, label: "15 💎" },
                { day: 4, reward: 25, label: "25 💎" },
                { day: 5, reward: 50, label: "50 💎" },
                { day: 6, reward: 100, label: "100 💎" },
                { day: 7, reward: 200, label: "200 💎 + Lucky Box" },
              ]).map((d, idx) => {
                const isClaimed = d.isClaimed;
                const isCurrent = d.isCurrent;

                return (
                  <div key={idx} className={d.day === 7 ? "col-12" : "col-4"}>
                    <div
                      style={{
                        padding: "8px 4px",
                        backgroundColor: isClaimed ? "#d4edda" : isCurrent ? "#fff3cd" : "#f8f9fa",
                        borderRadius: "8px",
                        border: isCurrent ? "1.5px solid #ffa801" : "1px solid #f1f2f6",
                      }}
                    >
                      <div style={{ fontSize: "8px", color: "#747d8c" }}>Day {d.day}</div>
                      <div style={{ fontSize: "9px", fontWeight: "800", color: "#2f3542" }}>+{d.reward} 💎</div>
                      {isCurrent && !dailyRewardStatus?.isClaimedToday ? (
                        <button
                          onClick={handleClaimDailyReward}
                          className="btn btn-warning btn-sm mt-1"
                          style={{ fontSize: "7.5px", fontWeight: "700", padding: "2px 6px", borderRadius: "6px" }}
                        >
                          Claim +{d.reward}
                        </button>
                      ) : (
                        <span style={{ fontSize: "7px", color: isClaimed ? "#155724" : "#747d8c", fontWeight: "700" }}>
                          {isClaimed ? "Claimed ✅" : isCurrent && dailyRewardStatus?.isClaimedToday ? "Done Today ✅" : "Locked"}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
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
              Free Daily User Tasks (03 Sep 2026)
            </h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {[
                { title: "Watch Live for 10 Mins", reward: "+5 Diamonds", done: true, progress: "10 / 10 mins (Completed)" },
                { title: "Send 3 Comments in Live", reward: "+3 Diamonds", done: true, progress: "3 / 3 comments (Completed)" },
                { title: "Share Live Stream to Friends", reward: "+10 Diamonds", done: false, progress: "0 / 1 shares" },
              ].map((t, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "8px 10px",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "8px",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "9.5px", fontWeight: "700", color: "#2f3542" }}>{t.title}</div>
                    <div style={{ fontSize: "7.5px", color: "#747d8c" }}>{t.progress}</div>
                  </div>
                  {t.done ? (
                    <button
                      onClick={() => Toast("success", `Claimed ${t.reward}!`)}
                      className="btn btn-success btn-sm"
                      style={{ fontSize: "8px", fontWeight: "700", padding: "3px 8px", borderRadius: "6px" }}
                    >
                      Claim {t.reward}
                    </button>
                  ) : (
                    <span style={{ fontSize: "8px", color: "#ffa801", fontWeight: "700" }}>In Progress</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 4. Guardian / Knight Seat System (Dynamic Relation Levels) */}
      {phoneScreen === "userGuardianships" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <div>
              <span style={{ fontSize: "13px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
                MY GUARDIANSHIPS & FAN CLUB
              </span>
              <div style={{ fontSize: "9px", color: "#747d8c" }}>
                Master Admin Privileges: {dynamicRelationLevels.length} Configured Guardian Levels
              </div>
            </div>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Profile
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
              🛡️ Active Host Guardianships
            </h6>
            <div style={{ padding: "12px", backgroundColor: "#f8f9fa", borderRadius: "10px", border: "1px solid #f1c40f", marginBottom: "10px" }}>
              <div className="d-flex justify-content-between align-items-center mb-1">
                <div>
                  <strong style={{ fontSize: "11px", color: "#2f3542" }}>Host: Sumaiya Live (101253)</strong>
                  <div style={{ fontSize: "8.5px", color: "#747d8c" }}>Golden Guardian Seat #1 • Knight Shield</div>
                </div>
                <span style={{ fontSize: "8px", fontWeight: "700", padding: "2px 6px", borderRadius: "6px", backgroundColor: "#fff3cd", color: "#856404" }}>
                  Active (22 Days Left • 25 Sep)
                </span>
              </div>
              <div style={{ fontSize: "8.5px", color: "#6c5ce7", marginTop: "4px" }}>
                ✨ Privileges: Room entry announcement banner, Golden Seat above viewers, Free daily roses, Mute immunity.
              </div>
            </div>

            <button
              onClick={() => Toast("info", "Guardian renewal desk: 10,000 Diamonds / 30 Days.")}
              className="btn btn-outline-warning btn-sm w-100"
              style={{ fontSize: "10px", fontWeight: "700", borderRadius: "8px" }}
            >
              Renew Guardianship (10,000 Diamonds / Month)
            </button>
          </div>
        </>
      )}

      {/* 5. Achievement Medals Showcase (Dynamic Badges from Master Admin) */}
      {phoneScreen === "userAchievementMedals" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <div>
              <span style={{ fontSize: "13px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
                ACHIEVEMENT MEDALS SHOWCASE
              </span>
              <div style={{ fontSize: "9px", color: "#747d8c" }}>
                Master Admin Badges: {dynamicBadges.length} Active System Badges
              </div>
            </div>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Profile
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
              Master Admin Badges & Unlocked Honors
            </h6>
            <div className="row g-2 text-center">
              {(dynamicBadges.length > 0 ? dynamicBadges : [
                { name: "First Recharge", icon: "🥇", desc: "Completed 1st coin purchase", unlocked: true },
                { name: "PK Booster", icon: "⚔️", desc: "Won 10 PK matches as gifter", unlocked: true },
                { name: "Loyal Fan", icon: "👑", desc: "Stayed in same room 30 days", unlocked: true },
                { name: "Millionaire", icon: "💎", desc: "Spent 1,000,000 diamonds total", unlocked: false },
              ]).map((m, idx) => (
                <div key={idx} className="col-6">
                  <div
                    style={{
                      padding: "12px 6px",
                      backgroundColor: "#f8f9fa",
                      borderRadius: "12px",
                      border: "1px solid #e9ecef",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    {m.image ? (
                      <img src={getMediaUrl(m.image)} alt={m.name} style={{ width: "38px", height: "38px", objectFit: "contain", marginBottom: "4px" }} />
                    ) : (
                      <div style={{ fontSize: "28px" }}>{m.icon || "🎖️"}</div>
                    )}
                    <div style={{ fontSize: "10px", fontWeight: "800", color: "#2f3542" }}>{m.name}</div>
                    <div style={{ fontSize: "8px", color: "#747d8c", marginTop: "2px" }}>{m.description || m.desc || "Master Admin Achievement"}</div>
                    <span
                      style={{
                        display: "inline-block",
                        marginTop: "6px",
                        fontSize: "7.5px",
                        fontWeight: "700",
                        padding: "2px 6px",
                        borderRadius: "6px",
                        backgroundColor: "#d4edda",
                        color: "#155724",
                      }}
                    >
                      ACTIVE / UNLOCKED ✅
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 6. Mini-Games & Lucky Center */}
      {phoneScreen === "userMiniGames" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              MINI-GAMES & LUCKY CENTER
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Profile
            </button>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "16px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
              border: "1px solid #f1f2f6",
              textAlign: "center",
            }}
          >
            <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", marginBottom: "6px" }}>
              🎰 Lucky Wheel of Diamonds
            </h6>
            <div style={{ fontSize: "8.5px", color: "#747d8c", marginBottom: "12px" }}>
              Spin with 10 Diamonds to win up to 1,000 Diamonds or VIP Rides!
            </div>

            <div
              style={{
                width: "110px",
                height: "110px",
                margin: "0 auto 12px",
                borderRadius: "50%",
                border: "4px solid #ffa801",
                backgroundColor: "#fff3cd",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "32px",
                animation: wheelSpinning ? "spin 0.4s infinite linear" : "none",
              }}
            >
              🎡
            </div>

            {wheelResult && (
              <div
                style={{
                  fontSize: "10.5px",
                  fontWeight: "800",
                  color: "#10ac84",
                  padding: "6px",
                  backgroundColor: "#d4edda",
                  borderRadius: "8px",
                  marginBottom: "10px",
                }}
              >
                🎉 {wheelResult}
              </div>
            )}

            <button
              disabled={wheelSpinning}
              onClick={handleSpinWheel}
              className="btn btn-warning btn-sm w-100"
              style={{ fontSize: "10.5px", fontWeight: "800", borderRadius: "8px" }}
            >
              {wheelSpinning ? "Spinning Wheel..." : "Spin Now (10 Diamonds)"}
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
              Recent Win History
            </h6>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {wheelHistory.map((item) => (
                <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 8px", backgroundColor: "#f8f9fa", borderRadius: "6px" }}>
                  <span style={{ fontSize: "9.5px", fontWeight: "700", color: "#10ac84" }}>{item.prize}</span>
                  <span style={{ fontSize: "7px", color: "#747d8c" }}>🕒 {item.time}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* 7. Stealth Mode & Privacy Controls */}
      {phoneScreen === "userStealthMode" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              STEALTH MODE & PRIVACY
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Profile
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
              VIP Privacy & Stealth Settings
            </h6>
            <div style={{ fontSize: "9px", color: stealthIsVip ? "#10ac84" : "#d63031", fontWeight: "700", marginBottom: "12px" }}>
              {stealthLoading ? "Loading stealth status..." : stealthMessage}
            </div>

            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <div style={{ fontSize: "10.5px", fontWeight: "700", color: "#2f3542" }}>Anonymous Live Entry</div>
                <div style={{ fontSize: "8px", color: "#747d8c" }}>Hide name when entering live rooms (Shown as "Mysterious VIP")</div>
              </div>
              <button
                onClick={() => saveStealthSettings(!stealthEnabled, hideBalance)}
                disabled={stealthLoading}
                className={`btn btn-sm ${stealthEnabled ? "btn-success" : "btn-secondary"}`}
                style={{ fontSize: "8.5px", fontWeight: "700", borderRadius: "20px", padding: "2px 10px" }}
              >
                {stealthEnabled ? "ON" : "OFF"}
              </button>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-2">
              <div>
                <div style={{ fontSize: "10.5px", fontWeight: "700", color: "#2f3542" }}>Hide Wallet Balance</div>
                <div style={{ fontSize: "8px", color: "#747d8c" }}>Hide diamond and coin balance from profile visitors</div>
              </div>
              <button
                onClick={() => saveStealthSettings(stealthEnabled, !hideBalance)}
                disabled={stealthLoading}
                className={`btn btn-sm ${hideBalance ? "btn-success" : "btn-secondary"}`}
                style={{ fontSize: "8.5px", fontWeight: "700", borderRadius: "20px", padding: "2px 10px" }}
              >
                {hideBalance ? "ON" : "OFF"}
              </button>
            </div>
          </div>
        </>
      )}

      {/* 8. KYC ID Verification Center */}
      {phoneScreen === "userKycDesk" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              KYC ID VERIFICATION
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Profile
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
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", margin: 0 }}>Identity Verification</h6>
                <span style={{ fontSize: "8px", color: "#747d8c" }}>Government-issued ID required for security</span>
              </div>
              <span
                className={`badge ${
                  kycData?.status === "APPROVED"
                    ? "bg-success"
                    : kycData?.status === "PENDING"
                    ? "bg-warning text-dark"
                    : kycData?.status === "REJECTED"
                    ? "bg-danger"
                    : "bg-secondary"
                }`}
                style={{ fontSize: "9px", padding: "4px 8px" }}
              >
                {kycData?.status === "APPROVED"
                  ? "VERIFIED ✅"
                  : kycData?.status === "PENDING"
                  ? "UNDER REVIEW ⏳"
                  : kycData?.status === "REJECTED"
                  ? "REJECTED ❌"
                  : "UNVERIFIED ⚠️"}
              </span>
            </div>

            {kycData?.status === "APPROVED" ? (
              <div style={{ textAlign: "center", padding: "16px 8px", backgroundColor: "#f0fff4", borderRadius: "10px", border: "1px solid #c6f6d5" }}>
                <div style={{ fontSize: "24px", marginBottom: "4px" }}>🛡️</div>
                <strong style={{ fontSize: "11px", color: "#22543d" }}>Account Fully Verified</strong>
                <div style={{ fontSize: "8.5px", color: "#4a5568", marginTop: "2px" }}>
                  Verified Name: {kycData.fullName} • ID: {kycData.idNumber}
                </div>
              </div>
            ) : (
              <div>
                <div style={{ marginBottom: "8px" }}>
                  <label style={{ fontSize: "8px", fontWeight: "700", color: "#747d8c" }}>Full Legal Name</label>
                  <input
                    type="text"
                    value={kycForm.fullName}
                    onChange={(e) => setKycForm({ ...kycForm, fullName: e.target.value })}
                    placeholder="As shown on Government ID"
                    className="form-control form-control-sm"
                    style={{ fontSize: "10px" }}
                  />
                </div>

                <div style={{ marginBottom: "8px" }}>
                  <label style={{ fontSize: "8px", fontWeight: "700", color: "#747d8c" }}>Document Type</label>
                  <select
                    value={kycForm.idType}
                    onChange={(e) => setKycForm({ ...kycForm, idType: e.target.value })}
                    className="form-select form-select-sm"
                    style={{ fontSize: "10px" }}
                  >
                    <option value="NATIONAL_ID">National ID (NID)</option>
                    <option value="PASSPORT">Passport</option>
                    <option value="DRIVING_LICENSE">Driving License</option>
                  </select>
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ fontSize: "8px", fontWeight: "700", color: "#747d8c" }}>ID / Passport Number</label>
                  <input
                    type="text"
                    value={kycForm.idNumber}
                    onChange={(e) => setKycForm({ ...kycForm, idNumber: e.target.value })}
                    placeholder="e.g. 19948274928"
                    className="form-control form-control-sm"
                    style={{ fontSize: "10px" }}
                  />
                </div>

                <button
                  disabled={kycSubmitting || kycData?.status === "PENDING"}
                  onClick={handleSubmitKyc}
                  className="btn btn-primary btn-sm w-100"
                  style={{ fontSize: "10px", fontWeight: "800", borderRadius: "8px" }}
                >
                  {kycSubmitting ? "Submitting..." : kycData?.status === "PENDING" ? "Under Master Admin Review" : "Submit KYC for Approval"}
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* 9. User Disputes & Complaint Tracker */}
      {phoneScreen === "userDisputes" && (
        <>
          <div className="d-flex justify-content-between align-items-center mb-1">
            <span style={{ fontSize: "12px", fontWeight: "800", color: "#2f3542", letterSpacing: "0.5px" }}>
              MY DISPUTES & COMPLAINTS
            </span>
            <button
              onClick={() => setPhoneScreen("grid")}
              className="btn btn-sm d-flex align-items-center gap-1 text-primary p-0 border-0 bg-none"
              style={{ fontSize: "11px", fontWeight: "700" }}
            >
              <i className="fas fa-chevron-left" style={{ fontSize: "9px" }}></i> Back to Profile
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
            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 style={{ fontSize: "12px", fontWeight: "800", color: "#d63031", margin: 0 }}>
                Active Tickets ({userDisputes.length})
              </h6>
              <button
                onClick={fetchUserDisputes}
                className="btn btn-sm btn-light p-1"
                style={{ fontSize: "8px", fontWeight: "700" }}
                title="Refresh"
              >
                🔄 Refresh
              </button>
            </div>
            <p style={{ fontSize: "8.5px", color: "#747d8c", marginBottom: "12px" }}>
              Track fraud reports and complaints you filed against Coin Sellers or Direct Sellers.
            </p>

            {loadingDisputes && (
              <div style={{ textAlign: "center", padding: "10px", fontSize: "10px", color: "#747d8c" }}>
                <i className="fas fa-spinner fa-spin me-1"></i> Loading tickets...
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {userDisputes.map((d, idx) => {
                const isSolved = d.solved || d.status === "RESOLVED";
                const isSellerReplied = d.status === "SELLER_REPLIED";
                const buyerImg = d.image ? (d.image.startsWith("http") ? d.image : baseURL + "/" + d.image) : null;
                const sellerImg = d.sellerProofImage ? (d.sellerProofImage.startsWith("http") ? d.sellerProofImage : baseURL + "/" + d.sellerProofImage) : null;

                return (
                  <div
                    key={idx}
                    style={{
                      padding: "10px 12px",
                      backgroundColor: isSolved ? "#f0fff4" : isSellerReplied ? "#eff6ff" : "#fff8f8",
                      borderRadius: "10px",
                      border: isSolved ? "1px solid #c6f6d5" : isSellerReplied ? "1px solid #bfdbfe" : "1.5px solid #feb2b2",
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <div>
                        <strong style={{ fontSize: "10px", color: "#2f3542" }}>
                          Dispute: {d.reason || d.message || "Payment Issue"}
                        </strong>
                        {d.sellerId && (
                          <div style={{ fontSize: "8px", color: "#718096" }}>
                            Seller: <span className="text-dark font-monospace fw-bold">{d.sellerId}</span>
                          </div>
                        )}
                        {d.trxId && (
                          <div style={{ fontSize: "8px", color: "#3182ce" }}>
                            TrxID: {d.trxId} {d.amount ? `(৳${d.amount})` : ""}
                          </div>
                        )}
                      </div>
                      <span
                        style={{
                          fontSize: "7.5px",
                          fontWeight: "800",
                          padding: "2px 6px",
                          borderRadius: "4px",
                          backgroundColor: isSolved ? "#d4edda" : isSellerReplied ? "#dbeafe" : "#fed7d7",
                          color: isSolved ? "#155724" : isSellerReplied ? "#1e40af" : "#9b2c2c",
                        }}
                      >
                        {isSolved ? "SOLVED ✅" : isSellerReplied ? "SELLER RESPONDED 📸" : "UNDER AUDIT ⏳"}
                      </span>
                    </div>

                    <div style={{ fontSize: "8.5px", color: "#4a5568", marginTop: "4px" }}>
                      <strong>Your Claim:</strong> {d.message}
                    </div>

                    {buyerImg && (
                      <div style={{ marginTop: "4px" }}>
                        <span style={{ fontSize: "7px", color: "#718096" }}>Your Screenshot:</span>
                        <div>
                          <img
                            src={buyerImg}
                            alt="my screenshot"
                            onClick={() => setPreviewUserProofImg(buyerImg)}
                            style={{ height: "42px", width: "42px", objectFit: "cover", borderRadius: "4px", cursor: "pointer" }}
                          />
                        </div>
                      </div>
                    )}

                    {/* SELLER RESPONSE */}
                    {d.sellerReply ? (
                      <div style={{ marginTop: "8px", padding: "6px 8px", backgroundColor: "#ffffff", borderRadius: "6px", border: "1px solid #bfdbfe" }}>
                        <strong style={{ fontSize: "8.5px", color: "#1e40af" }}>🏪 Seller's Defense & Response:</strong>
                        <div style={{ fontSize: "8.5px", color: "#2d3748", marginTop: "2px" }}>
                          "{d.sellerReply}"
                        </div>
                        {sellerImg && (
                          <div style={{ marginTop: "4px" }}>
                            <span style={{ fontSize: "7.5px", color: "#2563eb", fontWeight: "700" }}>
                              📸 Seller Uploaded Payment Proof:
                            </span>
                            <div style={{ marginTop: "2px" }}>
                              <img
                                src={sellerImg}
                                alt="seller proof"
                                onClick={() => setPreviewUserProofImg(sellerImg)}
                                style={{ height: "50px", width: "50px", objectFit: "cover", borderRadius: "4px", border: "1.5px solid #2563eb", cursor: "pointer" }}
                                title="Click to enlarge"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      !isSolved && (
                        <div style={{ marginTop: "6px", fontSize: "7.5px", color: "#e17055" }}>
                          ⏳ Waiting for seller to submit payment screenshot / explanation.
                        </div>
                      )
                    )}

                    <div style={{ fontSize: "7px", color: "#a0aec0", marginTop: "4px", textAlign: "right" }}>
                      📅 {d.time || "Recent"}
                    </div>
                  </div>
                );
              })}

              {!loadingDisputes && userDisputes.length === 0 && (
                <div style={{ textAlign: "center", padding: "20px 0", color: "#10ac84" }}>
                  <div style={{ fontSize: "20px", marginBottom: "4px" }}>🛡️</div>
                  <div style={{ fontSize: "11px", fontWeight: "800" }}>No Disputes Filed</div>
                  <div style={{ fontSize: "8px", color: "#747d8c" }}>
                    If an order is delayed or a seller does not fulfill coins, use "Report Seller" on their profile.
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Full Image Preview Modal */}
      {previewUserProofImg && (
        <div
          onClick={() => setPreviewUserProofImg(null)}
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
              src={previewUserProofImg}
              alt="Preview"
              style={{ maxHeight: "80vh", maxWidth: "80vw", borderRadius: "8px", boxShadow: "0 0 20px rgba(255,255,255,0.2)" }}
            />
            <button
              onClick={() => setPreviewUserProofImg(null)}
              className="btn btn-danger btn-sm"
              style={{ position: "absolute", top: "-10px", right: "-10px", borderRadius: "50%", width: "26px", height: "26px", padding: 0 }}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserPart;
