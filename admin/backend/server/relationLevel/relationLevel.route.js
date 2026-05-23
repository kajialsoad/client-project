const express = require("express");
const router = express.Router();
const RelationLevelController = require("./relationLevel.controller");
const checkAccessWithKey = require("../../checkAccess");

// GET levels by type (couple or friend)
router.get("/", checkAccessWithKey(), RelationLevelController.getLevels);

// POST create a level
router.post("/", checkAccessWithKey(), RelationLevelController.createLevel);

// PATCH update a level
router.patch("/:id", checkAccessWithKey(), RelationLevelController.updateLevel);

// DELETE a level
router.delete("/:id", checkAccessWithKey(), RelationLevelController.deleteLevel);

module.exports = router;
