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
          if (res.data.length > 0 && equippedFrame === "Default") {
            setEquippedFrame(res.data[0].name || res.data[0]._id);
          }
        }
      })
      .catch(() => {});

    // 3. Fetch Dynamic Entry Rides / SVGA from Master Admin
    apiInstanceFetch.get("svga/all?type=svga")
      .then((res) => {
        if (res && res.status && Array.isArray(res.data)) {
          setDynamicRides(res.data);
          if (res.data.length > 0 && equippedRide === "Default") {
            setEquippedRide(res.data[0].name || res.data[0]._id);
          }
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
    phoneScreen !== "userStealthMode"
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
                          onClick={() => {
                            setEquippedFrame(item.name || item._id);
                            Toast("success", `${item.name} frame equipped!`);
                          }}
                          className={`btn btn-sm w-100 ${isCurrent ? "btn-success" : "btn-outline-primary"}`}
                          style={{ fontSize: "8.5px", fontWeight: "700", padding: "3px 0", borderRadius: "6px" }}
                        >
                          {isCurrent ? "Equipped ✅" : "Equip"}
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
                          onClick={() => {
                            setEquippedRide(item.name || item._id);
                            Toast("success", `${item.name} entry ride equipped!`);
                          }}
                          className={`btn btn-sm w-100 ${isCurrent ? "btn-success" : "btn-outline-primary"}`}
                          style={{ fontSize: "9px", fontWeight: "700", padding: "4px 0", borderRadius: "6px" }}
                        >
                          {isCurrent ? "Equipped ✅" : "Equip Ride"}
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
              {[
                { day: 1, reward: "5 💎", claimed: claimedDays[1], date: "01 Sep" },
                { day: 2, reward: "10 💎", claimed: claimedDays[2], date: "02 Sep" },
                { day: 3, reward: "15 💎", claimed: claimedDays[3], date: "Today (03 Sep)" },
                { day: 4, reward: "25 💎", claimed: false, date: "04 Sep" },
                { day: 5, reward: "50 💎", claimed: false, date: "05 Sep" },
                { day: 6, reward: "100 💎", claimed: false, date: "06 Sep" },
                { day: 7, reward: "🎁 Lucky Box + 200 💎", claimed: false, date: "07 Sep" },
              ].map((d, idx) => (
                <div key={idx} className={d.day === 7 ? "col-12" : "col-4"}>
                  <div
                    style={{
                      padding: "8px 4px",
                      backgroundColor: d.claimed ? "#d4edda" : d.day === 3 ? "#fff3cd" : "#f8f9fa",
                      borderRadius: "8px",
                      border: d.day === 3 ? "1.5px solid #ffa801" : "1px solid #f1f2f6",
                    }}
                  >
                    <div style={{ fontSize: "8px", color: "#747d8c" }}>Day {d.day} ({d.date})</div>
                    <div style={{ fontSize: "9px", fontWeight: "800", color: "#2f3542" }}>{d.reward}</div>
                    {d.day === 3 && !d.claimed ? (
                      <button
                        onClick={() => {
                          setClaimedDays({ ...claimedDays, 3: true });
                          Toast("success", "Day 3 reward (15 Diamonds) claimed!");
                        }}
                        className="btn btn-warning btn-sm mt-1"
                        style={{ fontSize: "7.5px", fontWeight: "700", padding: "2px 6px", borderRadius: "6px" }}
                      >
                        Claim
                      </button>
                    ) : (
                      <span style={{ fontSize: "7px", color: d.claimed ? "#155724" : "#747d8c", fontWeight: "700" }}>
                        {d.claimed ? "Claimed ✅" : "Locked"}
                      </span>
                    )}
                  </div>
                </div>
              ))}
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
              onClick={() => {
                setWheelSpinning(true);
                setWheelResult(null);
                setTimeout(() => {
                  setWheelSpinning(false);
                  const prizes = ["Won +50 Diamonds! 💎", "Won +200 Diamonds! 💎", "Won 3-Day VIP Avatar Frame! 👑", "Won +100 Diamonds! 💎"];
                  const won = prizes[Math.floor(Math.random() * prizes.length)];
                  setWheelResult(won);
                  setWheelHistory([
                    { id: Date.now(), prize: won, time: "03 Sep 2026, Just now" },
                    ...wheelHistory,
                  ]);
                  Toast("success", won);
                }, 1200);
              }}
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

            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <div style={{ fontSize: "10.5px", fontWeight: "700", color: "#2f3542" }}>Anonymous Live Entry</div>
                <div style={{ fontSize: "8px", color: "#747d8c" }}>Hide name when entering live rooms (Shown as "Mysterious VIP")</div>
              </div>
              <button
                onClick={() => {
                  setStealthEnabled(!stealthEnabled);
                  Toast("info", stealthEnabled ? "Anonymous entry disabled." : "Anonymous entry enabled!");
                }}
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
                onClick={() => {
                  setHideBalance(!hideBalance);
                  Toast("info", hideBalance ? "Balance visible." : "Balance hidden on profile!");
                }}
                className={`btn btn-sm ${hideBalance ? "btn-success" : "btn-secondary"}`}
                style={{ fontSize: "8.5px", fontWeight: "700", borderRadius: "20px", padding: "2px 10px" }}
              >
                {hideBalance ? "ON" : "OFF"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default UserPart;
