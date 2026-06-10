import React, { useState } from "react";
import { Link } from "react-router-dom";

// subcomponents
import LuckyBagSettings from "../component/table/LuckyBagSettings";
import LuckyBagHistory from "../component/table/LuckyBagHistory";
import LuckyBagWinners from "../component/table/LuckyBagWinners";
import LuckyBagBannerCustomization from "../component/table/LuckyBagBannerCustomization";

const LuckyBag = () => {
  // State for active tab: "settings", "history", or "banner"
  const [activeTab, setActiveTab] = useState("settings");
  
  // State for selected lucky bag ID to show winners/details inline
  const [selectedLuckyBagId, setSelectedLuckyBagId] = useState(null);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedLuckyBagId(null); // Clear selected item when changing tab
  };

  return (
    <>
      <div className="page-title">
        <div className="row">
          <div className="col-12 col-md-6 order-md-1 order-last">
            <h3 className="mb-3 text-white">Lucky Bag Management</h3>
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
                  Lucky Bag
                </li>
              </ol>
            </nav>
          </div>
        </div>
      </div>

      {/* Show horizontal tab bar if not in details view */}
      {!selectedLuckyBagId && (
        <div className="row mb-3">
          <div className="col-12">
            <div>
              <button
                type="button"
                className={`btn btn-sm m-2 ${activeTab === "settings" ? "btn-success" : "disabledBtn"}`}
                onClick={() => handleTabChange("settings")}
              >
                <span>Settings</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm m-2 ${activeTab === "history" ? "btn-success" : "disabledBtn"}`}
                onClick={() => handleTabChange("history")}
              >
                <span>History Logs</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm m-2 ${activeTab === "banner" ? "btn-success" : "disabledBtn"}`}
                onClick={() => handleTabChange("banner")}
              >
                <span>Global Banner</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Render selected view */}
      <div className="row">
        <div className="col-12">
          {selectedLuckyBagId ? (
            <LuckyBagWinners
              luckyBagId={selectedLuckyBagId}
              onBack={() => setSelectedLuckyBagId(null)}
            />
          ) : (
            <>
              {activeTab === "settings" && <LuckyBagSettings />}
              {activeTab === "history" && (
                <LuckyBagHistory onViewDetails={(id) => setSelectedLuckyBagId(id)} />
              )}
              {activeTab === "banner" && <LuckyBagBannerCustomization />}
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default LuckyBag;
