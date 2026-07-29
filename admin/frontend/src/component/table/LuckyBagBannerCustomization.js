import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import usePermission from "../../util/usePermission";
import { apiInstanceFetch } from "../../util/api";
import { Toast } from "../../util/Toast";
import { baseURL } from "../../util/Config";

// Default placeholder sounds/images
import noImage from "../../assets/images/noImage.png";

const initialForm = {
  bannerDuration: 20, // seconds the banner is shown
  minCoinsForBroadcast: 1000, // min lucky bag coins for global banner
  textTemplate: "{senderName} sent a {totalCoins} Coins Lucky Bag! Go >",
};

const LuckyBagBannerCustomization = () => {
  const { canEdit } = usePermission("admin/luckybag");
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // File states
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState("");
  const [audioFile, setAudioFile] = useState(null);
  const [audioPreview, setAudioPreview] = useState("");
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioElement, setAudioElement] = useState(null);

  const fetchBannerConfig = async () => {
    setLoading(true);
    try {
      const res = await apiInstanceFetch.get("luckyBag/banner/get");
      if (res.status && res.data) {
        setForm({
          bannerDuration: res.data.bannerDuration ?? 20,
          minCoinsForBroadcast: res.data.minCoinsForBroadcast ?? 1000,
          textTemplate: res.data.textTemplate ?? "{senderName} sent a {totalCoins} Coins Lucky Bag! Go >",
        });
        if (res.data.bannerUrl) {
          setBannerPreview(res.data.bannerUrl.startsWith("http") ? res.data.bannerUrl : baseURL + res.data.bannerUrl);
        }
        if (res.data.audioUrl) {
          const absoluteAudioUrl = res.data.audioUrl.startsWith("http") ? res.data.audioUrl : baseURL + res.data.audioUrl;
          setAudioPreview(absoluteAudioUrl);
          setAudioElement(new Audio(absoluteAudioUrl));
        }
      }
    } catch (error) {
      console.warn("Failed to fetch banner config, using initial states", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBannerConfig();
    return () => {
      if (audioElement) {
        audioElement.pause();
      }
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleBannerFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setBannerFile(file);
      setBannerPreview(URL.createObjectURL(file));
      setErrors((prev) => ({ ...prev, bannerFile: "" }));
    }
  };

  const handleAudioFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAudioFile(file);
      const url = URL.createObjectURL(file);
      setAudioPreview(url);
      
      if (audioElement) {
        audioElement.pause();
      }
      const newAudio = new Audio(url);
      setAudioElement(newAudio);
      setAudioPlaying(false);
      setErrors((prev) => ({ ...prev, audioFile: "" }));
    }
  };

  const togglePlayAudio = () => {
    if (!audioElement) return;
    if (audioPlaying) {
      audioElement.pause();
      setAudioPlaying(false);
    } else {
      audioElement.play();
      setAudioPlaying(true);
      audioElement.onended = () => {
        setAudioPlaying(false);
      };
    }
  };

  const validate = () => {
    const nextErrors = {};
    const duration = Number(form.bannerDuration);
    const minCoins = Number(form.minCoinsForBroadcast);

    if (form.bannerDuration === "" || Number.isNaN(duration) || duration < 5 || duration > 120) {
      nextErrors.bannerDuration = "Duration must be between 5 and 120 seconds.";
    }

    if (form.minCoinsForBroadcast === "" || Number.isNaN(minCoins) || minCoins < 0) {
      nextErrors.minCoinsForBroadcast = "Valid minimum coins is required (0 = disabled).";
    }

    if (!form.textTemplate.trim()) {
      nextErrors.textTemplate = "Template text is required.";
    } else if (!form.textTemplate.includes("{senderName}") || !form.textTemplate.includes("{totalCoins}")) {
      nextErrors.textTemplate = "Template must include tags {senderName} and {totalCoins}.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const formData = new FormData();
    formData.append("bannerDuration", Number(form.bannerDuration));
    formData.append("minCoinsForBroadcast", Number(form.minCoinsForBroadcast));
    formData.append("textTemplate", form.textTemplate);
    if (bannerFile) {
      formData.append("banner", bannerFile);
    }
    if (audioFile) {
      formData.append("audio", audioFile);
    }

    try {
      const res = await axios.post("luckyBag/banner/update", formData);
      if (res.data.status) {
        Toast("success", "Banner configuration updated successfully!");
        fetchBannerConfig();
      } else {
        Toast("error", res.data.message || "Failed to update banner configuration.");
      }
    } catch (error) {
      Toast("error", error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="page-title">
        <div className="row">
          <div className="col-12 col-md-6 order-md-1 order-last">
            <h3 className="mb-3 text-white">Global Broadcast Banner Customization</h3>
          </div>
          <div className="col-12 col-md-6 order-md-2 order-first">
            <nav aria-label="breadcrumb" className="breadcrumb-header float-start float-lg-end">
              <ol className="breadcrumb">
                <li className="breadcrumb-item">
                  <Link to="/admin/dashboard" className="text-danger">
                    Dashboard
                  </Link>
                </li>
                <li className="breadcrumb-item active" aria-current="page">
                  Banner Customization
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </div>

      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header pb-0">
              <h5 className="card-title text-white">Customization Form</h5>
            </div>

            <div className="card-body">
              {loading && <div className="text-center text-white py-3">Saving banner configurations...</div>}

              <form onSubmit={handleSubmit} className="mt-3">
                <div className="row">
                  {/* Banner Duration */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white">Banner Display Duration (Seconds)</label>
                    <input
                      type="number"
                      name="bannerDuration"
                      className="form-control"
                      value={form.bannerDuration}
                      onChange={handleChange}
                      disabled={!canEdit}
                      min="5"
                      max="120"
                    />
                    <small className="text-muted d-block mt-1">
                      Time range: 5 to 120 seconds.
                    </small>
                    {errors.bannerDuration && <span className="text-red">{errors.bannerDuration}</span>}
                  </div>

                  {/* Min Coins for Global Broadcast */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white">Min Coins for Global Broadcast</label>
                    <input
                      type="number"
                      name="minCoinsForBroadcast"
                      className="form-control"
                      value={form.minCoinsForBroadcast}
                      onChange={handleChange}
                      disabled={!canEdit}
                      min="0"
                    />
                    <small className="text-muted d-block mt-1">
                      Lucky Bag total must be at or above this amount to show global banner. Set 0 to disable.
                    </small>
                    {errors.minCoinsForBroadcast && (
                      <span className="text-red">{errors.minCoinsForBroadcast}</span>
                    )}
                  </div>
                </div>

                <div className="row mt-3">
                  {/* Dynamic Text Template */}
                  <div className="col-12 mb-3">
                    <label className="form-label text-white">Dynamic Text Template</label>
                    <input
                      type="text"
                      name="textTemplate"
                      className="form-control"
                      value={form.textTemplate}
                      onChange={handleChange}
                      disabled={!canEdit}
                    />
                    <small className="text-muted d-block mt-1">
                      Must contain placeholders: <strong>{"{senderName}"}</strong> and <strong>{"{totalCoins}"}</strong>
                    </small>
                    {errors.textTemplate && <span className="text-red">{errors.textTemplate}</span>}
                  </div>
                </div>

                <div className="row mt-3">
                  {/* Banner SVGA / Image Uploader */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white">Upload Banner Template (Image or SVGA)</label>
                    <input
                      type="file"
                      className="form-control"
                      accept="image/*,.svga,.webp,.webm,.mov,.mp4,video/webm,video/mp4,video/quicktime"
                      onChange={handleBannerFileChange}
                      disabled={!canEdit}
                    />
                    <div className="mt-3">
                      <span className="text-muted d-block small mb-2">Banner Preview:</span>
                      {((bannerPreview && bannerPreview.toLowerCase().split('?')[0].endsWith(".svga")) || 
                        (bannerFile && bannerFile.name.toLowerCase().endsWith(".svga"))) ? (
                        <div
                          style={{
                            height: "100px",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "center",
                            alignItems: "center",
                            border: "1px dashed #ff5a3f",
                            padding: "10px",
                            borderRadius: "8px",
                            backgroundColor: "#1a1a1a",
                            color: "#ff5a3f",
                          }}
                        >
                          <i className="fas fa-file-video fa-2x mb-2"></i>
                          <span style={{ fontSize: "12px", fontWeight: "bold" }}>SVGA Animation File</span>
                          <span className="text-muted small text-truncate" style={{ fontSize: "10px", maxWidth: "100%" }}>
                            {bannerFile ? bannerFile.name : (bannerPreview.split('/').pop() || "Loaded SVGA")}
                          </span>
                        </div>
                      ) : (
                        <img
                          src={bannerPreview || noImage}
                          alt="Banner Preview"
                          style={{
                            maxHeight: "100px",
                            maxWidth: "100%",
                            border: "1px dashed rgba(255,255,255,0.2)",
                            padding: "5px",
                            borderRadius: "8px",
                            backgroundColor: "#1a1a1a",
                          }}
                        />
                      )}
                    </div>
                  </div>

                  {/* Sound Effect Uploader */}
                  <div className="col-md-6 mb-3">
                    <label className="form-label text-white">Upload Alert Sound Effect (MP3/WAV)</label>
                    <input
                      type="file"
                      className="form-control"
                      accept="audio/mpeg,audio/wav,audio/mp3"
                      onChange={handleAudioFileChange}
                      disabled={!canEdit}
                    />
                    <div className="mt-3">
                      <span className="text-muted d-block small mb-2">Sound Preview:</span>
                      {audioPreview ? (
                        <button
                          type="button"
                          className="btn btn-outline-info btn-round px-4 d-flex align-items-center"
                          onClick={togglePlayAudio}
                        >
                          <i className={`fas ${audioPlaying ? "fa-pause" : "fa-play"} me-2`}></i>
                          {audioPlaying ? "Pause Audio" : "Play Sound"}
                        </button>
                      ) : (
                        <span className="text-muted small">No sound file uploaded yet.</span>
                      )}
                    </div>
                  </div>
                </div>

                {canEdit && (
                  <div className="d-flex justify-content-end mt-4">
                    <button type="submit" className="btn btn-danger btn-round px-4">
                      Save Banner Configuration
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default LuckyBagBannerCustomization;
