import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { baseURL } from "../util/Config";

const APK_URL = "https://admin.luplive.com/storage/luplive.apk";
const FALLBACK_IMAGE = "https://admin.luplive.com/storage/male.png";

const isInAppBrowser = () =>
  /FBAN|FBAV|Instagram|WhatsApp|Line|Twitter|Messenger|MicroMessenger/i.test(
    navigator.userAgent || ""
  );

const firstQuery = (params, keys) => {
  for (const key of keys) {
    const value = params.get(key);
    if (value) return value;
  }
  return "";
};

const InviteLanding = () => {
  const { code: pathCode, roomId: pathRoomId } = useParams();
  const search = useMemo(() => new URLSearchParams(window.location.search), []);
  const pathParts = (window.location.pathname || "").split("/").filter(Boolean);
  const roomFromPath = pathRoomId || (pathParts.includes("room")
    ? pathParts[pathParts.indexOf("room") + 1] || ""
    : "");

  const roomId = firstQuery(search, ["roomId", "room", "contentId"]) || roomFromPath;
  const roomType = firstQuery(search, ["type"]) || "voice_room";
  const refCode =
    firstQuery(search, ["ref", "code"]) ||
    (pathCode && pathCode !== "room" ? pathCode : "");
  const passedTitle = firstQuery(search, ["title"]);
  const passedHost = firstQuery(search, ["host"]);
  const passedImage = firstQuery(search, ["image"]);

  const [title, setTitle] = useState(passedTitle || "LupLive Room");
  const [host, setHost] = useState(passedHost || "LupLive Host");
  const [image, setImage] = useState(passedImage || FALLBACK_IMAGE);
  const [resolvedRoomId, setResolvedRoomId] = useState(roomId);
  const [resolvedType, setResolvedType] = useState(roomType);
  const [live, setLive] = useState(true);
  const [statusText, setStatusText] = useState("Opening LupLive…");

  const schemeUrl = `luplive://room?roomId=${encodeURIComponent(
    resolvedRoomId || ""
  )}&type=${encodeURIComponent(resolvedType || "voice_room")}&code=${encodeURIComponent(
    refCode || ""
  )}`;
  const intentUrl = `intent://room?roomId=${encodeURIComponent(
    resolvedRoomId || ""
  )}&type=${encodeURIComponent(resolvedType || "voice_room")}&code=${encodeURIComponent(
    refCode || ""
  )}#Intent;scheme=luplive;package=com.live.luplive;end;`;

  const openApp = useCallback(() => {
    window.location.href = intentUrl;
    window.setTimeout(() => {
      window.location.href = schemeUrl;
    }, 700);
  }, [intentUrl, schemeUrl]);

  useEffect(() => {
    let cancelled = false;
    const apiRoot = baseURL.endsWith("/") ? baseURL : `${baseURL}/`;
    const params = new URLSearchParams();
    if (refCode) params.set("code", refCode);
    if (roomId) params.set("roomId", roomId);
    fetch(`${apiRoot}invite/resolve/room?${params.toString()}`)
      .then((res) => res.json())
      .then((body) => {
        if (cancelled || !body) return;
        if (body.isLive) {
          setLive(true);
          setResolvedRoomId(body.roomId || roomId);
          setResolvedType(body.roomType || roomType);
          setTitle(body.liveUser?.roomName || passedTitle || "LupLive Room");
          setHost(body.hostName || passedHost || "Host");
          setImage(body.liveUser?.roomImage || body.liveUser?.image || passedImage || FALLBACK_IMAGE);
          setStatusText("Tap below to join this live room");
        } else {
          setLive(false);
          setStatusText(body.message || "This live room has ended");
        }
      })
      .catch(() => {
        if (!cancelled) setStatusText("Tap below to open LupLive");
      });
    return () => {
      cancelled = true;
    };
  }, [passedHost, passedImage, passedTitle, refCode, roomId, roomType]);

  useEffect(() => {
    if (!resolvedRoomId || !live || isInAppBrowser()) return undefined;
    const timer = window.setTimeout(openApp, 400);
    return () => window.clearTimeout(timer);
  }, [live, openApp, resolvedRoomId]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(180deg, #101016 0%, #1a162b 100%)",
        color: "#fff",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 16px",
        textAlign: "center",
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      }}
    >
      <div
        style={{
          background: "rgba(255,255,255,0.06)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 24,
          padding: "32px 24px",
          width: "100%",
          maxWidth: 380,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            background: "rgba(255,75,110,0.15)",
            border: "1px solid rgba(255,75,110,0.3)",
            padding: "6px 14px",
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 700,
            color: "#ff4b6e",
            letterSpacing: 1,
            marginBottom: 20,
          }}
        >
          {live ? "● LIVE ROOM" : "ROOM OFFLINE"}
        </div>
        <img
          src={image}
          alt={host}
          onError={(event) => {
            event.currentTarget.src = FALLBACK_IMAGE;
          }}
          style={{
            width: 100,
            height: 100,
            borderRadius: "50%",
            objectFit: "cover",
            border: "3px solid #ff4b6e",
            marginBottom: 16,
          }}
        />
        <h1 style={{ fontSize: 20, fontWeight: 800, margin: "0 0 6px" }}>{title}</h1>
        <div style={{ fontSize: 14, color: "#a0a0b2", marginBottom: 24 }}>
          Host: <strong>{host}</strong>
        </div>
        <p style={{ fontSize: 13, color: "#c8c8d8", marginBottom: 16 }}>{statusText}</p>
        <button
          type="button"
          onClick={openApp}
          style={{
            display: "block",
            width: "100%",
            background: "linear-gradient(135deg, #ff4b6e 0%, #ff2d55 100%)",
            color: "#fff",
            fontWeight: 700,
            fontSize: 16,
            padding: 16,
            borderRadius: 30,
            border: "none",
            cursor: "pointer",
            marginBottom: 12,
          }}
        >
          Open in LupLive App
        </button>
        <a
          href={APK_URL}
          style={{
            display: "block",
            width: "100%",
            background: "rgba(255,255,255,0.08)",
            color: "#fff",
            textDecoration: "none",
            fontWeight: 600,
            fontSize: 14,
            padding: 13,
            borderRadius: 30,
            border: "1px solid rgba(255,255,255,0.15)",
            boxSizing: "border-box",
          }}
        >
          Download LupLive APK
        </a>
      </div>
    </div>
  );
};

export default InviteLanding;
