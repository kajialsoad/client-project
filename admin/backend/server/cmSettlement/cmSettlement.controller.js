const CMSettlement = require("./cmSettlement.model");

// Get all settlements (optionally filtered by CM or status)
exports.getSettlements = async (req, res) => {
  try {
    const query = {};
    
    if (req.query.countryManagerId) {
      query.countryManager = req.query.countryManagerId;
    }
    
    if (req.query.status) {
      query.status = req.query.status;
    }

    const settlements = await CMSettlement.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(req.query.limit) || 50);

    return res.json({
      status: true,
      data: settlements,
    });
  } catch (error) {
    console.error("cmSettlement.getSettlements error:", error);
    return res.status(500).json({
      status: false,
      message: error.message || "Failed to fetch settlements",
    });
  }
};

// Create a new settlement request
exports.createSettlement = async (req, res) => {
  try {
    const { settlementId, seller, request, bKashAccount, countryManagerId } = req.body;

    if (!settlementId || !seller || !request) {
      return res.status(400).json({
        status: false,
        message: "settlementId, seller, and request are required",
      });
    }

    // Check if settlement ID already exists
    const existing = await CMSettlement.findOne({ settlementId });
    if (existing) {
      return res.status(409).json({
        status: false,
        message: "Settlement ID already exists",
      });
    }

    const settlement = await CMSettlement.create({
      settlementId,
      seller,
      request,
      bKashAccount: bKashAccount || "",
      countryManager: countryManagerId || null,
      status: "Pending CM Approval",
    });

    return res.status(201).json({
      status: true,
      message: "Settlement request created",
      data: settlement,
    });
  } catch (error) {
    console.error("cmSettlement.createSettlement error:", error);
    return res.status(500).json({
      status: false,
      message: error.message || "Failed to create settlement",
    });
  }
};

// Update settlement status (approve/escalate/reject)
exports.updateSettlementStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, approvedBy, notes } = req.body;

    if (!id) {
      return res.status(400).json({
        status: false,
        message: "Settlement ID is required",
      });
    }

    const validStatuses = [
      "Pending CM Approval",
      "Approved by Country Manager ✅",
      "Escalated to Master Admin ⚠️",
      "Rejected",
    ];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        status: false,
        message: "Invalid status",
      });
    }

    const updateData = { status };

    if (status === "Approved by Country Manager ✅") {
      updateData.approvedAt = new Date();
      if (approvedBy) updateData.approvedBy = approvedBy;
    }

    if (notes) {
      updateData.notes = notes;
    }

    const settlement = await CMSettlement.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );

    if (!settlement) {
      return res.status(404).json({
        status: false,
        message: "Settlement not found",
      });
    }

    return res.json({
      status: true,
      message: `Settlement ${status === "Approved by Country Manager ✅" ? "approved" : status === "Escalated to Master Admin ⚠️" ? "escalated" : "updated"}`,
      data: settlement,
    });
  } catch (error) {
    console.error("cmSettlement.updateSettlementStatus error:", error);
    return res.status(500).json({
      status: false,
      message: error.message || "Failed to update settlement",
    });
  }
};

// Delete a settlement (admin only)
exports.deleteSettlement = async (req, res) => {
  try {
    const { id } = req.params;

    const settlement = await CMSettlement.findByIdAndDelete(id);

    if (!settlement) {
      return res.status(404).json({
        status: false,
        message: "Settlement not found",
      });
    }

    return res.json({
      status: true,
      message: "Settlement deleted",
    });
  } catch (error) {
    console.error("cmSettlement.deleteSettlement error:", error);
    return res.status(500).json({
      status: false,
      message: error.message || "Failed to delete settlement",
    });
  }
};
