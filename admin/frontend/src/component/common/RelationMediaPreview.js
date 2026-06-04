import React, { useEffect, useMemo, useRef, useState } from "react";
import SVGA from "svgaplayerweb";
import {
  getMediaPreviewUrl,
  isSvgaMedia,
} from "../../util/relationMedia";

const baseWrapperStyle = {
  position: "relative",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  overflow: "hidden",
  backgroundColor: "rgba(255, 255, 255, 0.06)",
};

const imageStyle = {
  width: "100%",
  height: "100%",
  objectFit: "contain",
  display: "block",
};

const buttonStyle = {
  position: "absolute",
  right: 6,
  bottom: 6,
  minWidth: 28,
  height: 28,
  border: "none",
  borderRadius: 999,
  background: "rgba(0, 0, 0, 0.6)",
  color: "#fff",
  cursor: "pointer",
  fontSize: 11,
  padding: "0 10px",
};

const RelationMediaPreview = ({
  source,
  fallbackSrc,
  alt = "media preview",
  width = 70,
  height = 70,
  style,
  className,
  showControls = false,
  autoPlay = true,
}) => {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const previewUrl = useMemo(() => getMediaPreviewUrl(source), [source]);
  const isSvga = useMemo(() => isSvgaMedia(source), [source]);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setLoadError(false);
    setIsPlaying(autoPlay);

    if (!isSvga || !previewUrl || !containerRef.current) {
      return undefined;
    }

    let disposed = false;
    const container = containerRef.current;
    container.innerHTML = "";
    const handleLoadError = () => {
      if (disposed) return;
      setLoadError(true);
      playerRef.current = null;
      if (container) {
        container.innerHTML = "";
      }
    };

    try {
      const player = new SVGA.Player(container);
      const parser = new SVGA.Parser(container);
      playerRef.current = player;
      player.clearsAfterStop = false;

      parser.load(previewUrl, (videoItem) => {
        if (disposed) return;
        player.setVideoItem(videoItem);
        if (autoPlay) {
          player.startAnimation();
        }
      }, handleLoadError);
    } catch (error) {
      setLoadError(true);
    }

    return () => {
      disposed = true;
      if (playerRef.current) {
        try {
          playerRef.current.clear();
        } catch (error) {
          // Ignore renderer cleanup errors from third-party player.
        }
      }
      playerRef.current = null;
      if (container) {
        container.innerHTML = "";
      }
    };
  }, [autoPlay, isSvga, previewUrl]);

  const handleTogglePlayback = () => {
    if (!playerRef.current) return;

    if (isPlaying) {
      playerRef.current.pauseAnimation();
      setIsPlaying(false);
    } else {
      playerRef.current.startAnimation();
      setIsPlaying(true);
    }
  };

  if (!previewUrl) {
    return fallbackSrc ? (
      <img
        src={fallbackSrc}
        alt={alt}
        className={className}
        style={{ ...imageStyle, width, height, ...style }}
      />
    ) : null;
  }

  if (!isSvga || loadError) {
    return (
      <img
        src={loadError && fallbackSrc ? fallbackSrc : previewUrl}
        alt={alt}
        className={className}
        style={{ ...imageStyle, width, height, ...style }}
      />
    );
  }

  return (
    <div
      className={className}
      style={{ ...baseWrapperStyle, width, height, ...style }}
    >
      <div
        ref={containerRef}
        style={{ width: "100%", height: "100%" }}
      />
      {showControls && (
        <button type="button" style={buttonStyle} onClick={handleTogglePlayback}>
          {isPlaying ? "Pause" : "Play"}
        </button>
      )}
    </div>
  );
};

export default RelationMediaPreview;
