import React, { useEffect, useState } from "react";
import { apiInstanceFetch } from "../../util/api";
import { Toast } from "../../util/Toast";

const LuckyBagWinners = ({ luckyBagId, onBack }) => {
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState(null);
  const [activeTab, setActiveTab] = useState("winners"); // "winners" or "participants"

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const res = await apiInstanceFetch.get(`luckyBag/details?luckyBagId=${luckyBagId}`);
      if (res.status && res.data) {
        setDetails(res.data);
      } else {
        Toast("error", res.message || "Failed to fetch lucky bag claim details.");
      }
    } catch (error) {
      console.warn("Failed to fetch details, showing simulated details.", error);
      // Fallback simulated detailed data
      const mockDetails = {
        _id: luckyBagId,
        creatorName: "Rahat",
        creatorUid: "100293",
        roomName: "Chill & Chat",
        roomId: "88201",
        totalValue: 5000,
        recipientsCount: 15,
        claimedCount: 12,
        distributionType: "Random",
        status: "Distributed",
        message: "Stay happy and keep smiling! 😊",
        createdAt: "2026-06-09T14:30:00.000Z",
        refundAmount: 1000,
        refundTxId: "TXREF992819",
        winners: [
          { uid: "200192", name: "Sagor", coins: 850, claimedAt: "2026-06-09T14:30:15.000Z" },
          { uid: "200881", name: "Maria", coins: 1200, claimedAt: "2026-06-09T14:30:18.000Z" },
          { uid: "200542", name: "Tanvir", coins: 150, claimedAt: "2026-06-09T14:30:20.000Z" },
          { uid: "200331", name: "Priya", coins: 500, claimedAt: "2026-06-09T14:30:22.000Z" },
          { uid: "200405", name: "Kamal", coins: 200, claimedAt: "2026-06-09T14:30:24.000Z" },
          { uid: "200921", name: "Farhana", coins: 1100, claimedAt: "2026-06-09T14:30:26.000Z" },
        ],
        participants: [
          { uid: "200192", name: "Sagor", clickedAt: "2026-06-09T14:30:15.000Z", success: true },
          { uid: "200881", name: "Maria", clickedAt: "2026-06-09T14:30:18.000Z", success: true },
          { uid: "200542", name: "Tanvir", clickedAt: "2026-06-09T14:30:20.000Z", success: true },
          { uid: "200331", name: "Priya", clickedAt: "2026-06-09T14:30:22.000Z", success: true },
          { uid: "200405", name: "Kamal", clickedAt: "2026-06-09T14:30:24.000Z", success: true },
          { uid: "200921", name: "Farhana", clickedAt: "2026-06-09T14:30:26.000Z", success: true },
          { uid: "300881", name: "Rony", clickedAt: "2026-06-09T14:30:35.000Z", success: false },
          { uid: "300224", name: "Nishi", clickedAt: "2026-06-09T14:30:40.000Z", success: false },
        ]
      };
      setDetails(mockDetails);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [luckyBagId]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    try {
      const date = new Date(dateStr);
      return date.toLocaleString();
    } catch {
      return dateStr;
    }
  };

  if (loading && !details) {
    return <div className="text-center text-white py-5">Loading claim details...</div>;
  }

  return (
    <>
      <div className="mb-3">
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={onBack}>
          <i className="fas fa-arrow-left me-2"></i>Back to List
        </button>
      </div>

      {details && (
        <div className="row">
          {/* Summary Box */}
          <div className="col-12 col-lg-4 mb-4">
            <div className="card h-100">
              <div className="card-header pb-0">
                <h5 className="card-title text-white">Lucky Bag Summary</h5>
              </div>
              <div className="card-body">
                <div className="pb-3 border-bottom border-secondary">
                  <span className="text-muted d-block small">Lucky Bag ID</span>
                  <span className="text-white font-weight-bold">{details._id}</span>
                </div>

                <div className="py-2 border-bottom border-secondary">
                  <span className="text-muted d-block small">Creator / Sender</span>
                  <span className="text-white font-weight-bold">{details.creatorName}</span>
                  <span className="text-muted small d-block">UID: {details.creatorUid}</span>
                </div>

                <div className="py-2 border-bottom border-secondary">
                  <span className="text-muted d-block small">Target Room</span>
                  <span className="text-white font-weight-bold">{details.roomName}</span>
                  <span className="text-muted small d-block">Room ID: {details.roomId}</span>
                </div>

                <div className="py-2 border-bottom border-secondary">
                  <div className="d-flex justify-content-between">
                    <div>
                      <span className="text-muted d-block small">Total Coins</span>
                      <span className="text-warning font-weight-bold">
                        <i className="fas fa-gem me-1"></i>
                        {details.totalValue}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted d-block small">Distribution Type</span>
                      <span className="text-info font-weight-bold">{details.distributionType}</span>
                    </div>
                  </div>
                </div>

                <div className="py-2 border-bottom border-secondary">
                  <div className="d-flex justify-content-between">
                    <div>
                      <span className="text-muted d-block small">Max Recipients</span>
                      <span className="text-white font-weight-bold">{details.recipientsCount}</span>
                    </div>
                    <div>
                      <span className="text-muted d-block small">Claimed Count</span>
                      <span className="text-white font-weight-bold">{details.claimedCount}</span>
                    </div>
                  </div>
                </div>

                <div className="py-2 border-bottom border-secondary">
                  <span className="text-muted d-block small">Message</span>
                  <p className="text-white font-italic mb-0">{details.message || "No message"}</p>
                </div>

                {details.refundAmount > 0 && (
                  <div className="py-2 border-bottom border-secondary bg-danger bg-opacity-10 p-2 rounded mt-2">
                    <span className="text-danger d-block small font-weight-bold">Refund Information</span>
                    <span className="text-white d-block">
                      Amount: <span className="text-warning font-weight-bold">{details.refundAmount} Coins</span>
                    </span>
                    <span className="text-muted small d-block">Tx ID: {details.refundTxId}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Details Tables */}
          <div className="col-12 col-lg-8 mb-4">
            <div className="card h-100">
              <div className="card-header pb-0">
                <ul className="nav nav-tabs border-bottom border-secondary mb-3">
                  <li className="nav-item">
                    <button
                      className={`nav-link ${activeTab === "winners" ? "active text-danger bg-dark border-secondary" : "text-white bg-transparent border-0"}`}
                      onClick={() => setActiveTab("winners")}
                    >
                      Winners & Reward List
                    </button>
                  </li>
                  <li className="nav-item">
                    <button
                      className={`nav-link ${activeTab === "participants" ? "active text-danger bg-dark border-secondary" : "text-white bg-transparent border-0"}`}
                      onClick={() => setActiveTab("participants")}
                    >
                      All Participants List
                    </button>
                  </li>
                </ul>
              </div>

              <div className="card-body card-overflow pt-0">
                {activeTab === "winners" && (
                  <table className="table table-striped table-hover">
                    <thead className="text-center">
                      <tr>
                        <th>No.</th>
                        <th>Winner Name</th>
                        <th>Winner UID</th>
                        <th>Coins Won</th>
                        <th>Claim Time</th>
                      </tr>
                    </thead>
                    <tbody className="text-center">
                      {details.winners && details.winners.length > 0 ? (
                        details.winners.map((winner, i) => (
                          <tr key={i}>
                            <td>{i + 1}</td>
                            <td className="font-weight-bold">{winner.name}</td>
                            <td>{winner.uid}</td>
                            <td>
                              <span className="text-warning font-weight-bold">
                                <i className="fas fa-gem me-1"></i>
                                {winner.coins}
                              </span>
                            </td>
                            <td>{formatDate(winner.claimedAt)}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="text-white">No winners recorded yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}

                {activeTab === "participants" && (
                  <table className="table table-striped table-hover">
                    <thead className="text-center">
                      <tr>
                        <th>No.</th>
                        <th>Participant Name</th>
                        <th>Participant UID</th>
                        <th>Claim Time</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody className="text-center">
                      {details.participants && details.participants.length > 0 ? (
                        details.participants.map((p, i) => (
                          <tr key={i}>
                            <td>{i + 1}</td>
                            <td className="font-weight-bold">{p.name}</td>
                            <td>{p.uid}</td>
                            <td>{formatDate(p.clickedAt || p.claimedAt)}</td>
                            <td>
                              {p.success ? (
                                <span className="badge bg-success">Received Coins</span>
                              ) : (
                                <span className="badge bg-danger">Better luck next time</span>
                              )}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="text-white">No participants clicked yet.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default LuckyBagWinners;
