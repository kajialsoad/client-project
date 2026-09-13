import React, { useEffect, useRef, useState, lazy, Suspense } from "react";
import PhonePanelSkeleton from "../component/phone/PhonePanelSkeleton";
import { baseURL, key } from "../util/Config";

const PhoneSimulator = lazy(() => import("./PhoneSimulator"));

const cacheKey = (id) => `phone-panel-profile:${id}`;

const readCache = (id) => {
  try {
    const raw = sessionStorage.getItem(cacheKey(id));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeCache = (id, data) => {
  try {
    sessionStorage.setItem(cacheKey(id), JSON.stringify(data));
  } catch {
    /* ignore quota errors */
  }
};

const normalizeUser = (data) => ({
  ...data,
  id: data.id || data._id,
  _id: data._id || data.id,
  role: data.roleType,
  roleType: data.roleType,
});

/**
 * Public Android WebView entry for role portals (Agency / Host / CM / Sub Admin
 * / BD / Direct Seller / Coin Seller) Phone Simulator.
 * URL: /phone-panel?id=<accountId>
 */
const PublicPhonePanel = () => {
  const params = new URLSearchParams(window.location.search);
  const rawId = params.get("id") || "";
  const id = rawId.trim().replace(/\/+$/, "");
  const role = (params.get("role") || "").trim();
  const previewName = params.get("name") || "";
  const previewUid = params.get("uid") || "";
  const previewImg = params.get("img") || "";
  const isMongoObjectId = /^[a-fA-F0-9]{24}$/.test(String(id || ""));

  const [user, setUser] = useState(() => (isMongoObjectId ? readCache(id) : null));
  const [loading, setLoading] = useState(() => !user);
  const [error, setError] = useState("");
  const hadCacheRef = useRef(!!user);

  useEffect(() => {
    if (!id || id === "null" || id === "undefined" || !isMongoObjectId) {
      setError("No account ID was provided in the link.");
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const roleQuery = role ? `&role=${encodeURIComponent(role)}` : "";
    fetch(`${baseURL}managementAccount/phone/${id}?key=${encodeURIComponent(key)}${roleQuery}`, {
      headers: { key },
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then((res) => {
        if (res?.status && res.data) {
          const next = normalizeUser(res.data);
          // Drop stale cache if a previous Agency session was stored under this id.
          const cached = readCache(id);
          if (
            cached?.roleType &&
            next.roleType &&
            cached.roleType !== next.roleType
          ) {
            try {
              sessionStorage.removeItem(cacheKey(id));
            } catch {
              /* ignore */
            }
          }
          writeCache(id, next);
          setUser(next);
          setError("");
        } else if (!hadCacheRef.current) {
          setError(res?.message || res?.error || "This account could not be found.");
        }
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        if (!hadCacheRef.current) {
          setError("Could not load your profile. Please check your connection and try again.");
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [id, isMongoObjectId, role]);

  if (!id || id === "null" || id === "undefined" || !isMongoObjectId) {
    return (
      <div role="alert" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#1a1a2e", color: "#fff", padding: 24, textAlign: "center" }}>
        <p style={{ margin: 0 }}>No account ID was provided in the link.</p>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div role="alert" style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#1a1a2e", color: "#fff", padding: 24, textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>⚠️</div>
        <h2 style={{ fontSize: 18, margin: "0 0 8px" }}>Profile unavailable</h2>
        <p style={{ fontSize: 13, opacity: 0.75, margin: 0, maxWidth: 320 }}>{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{ marginTop: 20, padding: "10px 22px", borderRadius: 22, border: "none", background: "#3867d6", color: "#fff", fontWeight: 600, fontSize: 13, cursor: "pointer" }}
        >
          Retry
        </button>
      </div>
    );
  }

  if (!user) {
    return (
      <PhonePanelSkeleton
        name={previewName}
        uniqueId={previewUid}
        image={previewImg}
      />
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#1a1a2e", padding: loading ? "20px 0 0" : "20px 0" }}>
      <Suspense
        fallback={
          <PhonePanelSkeleton
            name={user.name}
            uniqueId={user.uniqueId}
            image={user.image}
          />
        }
      >
        <PhoneSimulator
          user={user}
          embedded
          skipProfileRefetch
          onBack={() => {
            try {
              if (window.Android && window.Android.showToast) {
                window.Android.showToast("");
              }
            } catch (e) {
              /* ignore */
            }
          }}
          onUpdateUser={(u) => {
            const next = normalizeUser(u);
            writeCache(id, next);
            setUser(next);
          }}
        />
      </Suspense>
    </div>
  );
};

export default PublicPhonePanel;
