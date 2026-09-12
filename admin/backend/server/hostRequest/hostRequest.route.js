const express = require("express");
const route = express.Router();

const checkAccessWithSecretKey = require("../../checkAccess");

const HostRequestController = require("./hostRequest.controller");
const multer = require("multer");
const { storage } = require("../../util/multer");
const upload = multer({ storage });

//create host request by particular user
route.post(
    "/createRequest",
    checkAccessWithSecretKey({ allowAppKey: false }),
    upload.fields([{ name: "profileImage" }, { name: "document" }]),
    HostRequestController.createRequest
);

//accept or decline host request by admin
route.patch("/acceptOrDecline", checkAccessWithSecretKey({ allowAppKey: false }), HostRequestController.acceptOrDecline);

//get all requests
route.get("/index", checkAccessWithSecretKey({ allowAppKey: false }), HostRequestController.index);

//add agency - REQUIRES AUTHENTICATION (no static key allowed)
route.patch("/addAgency", checkAccessWithSecretKey({ allowAppKey: false }), HostRequestController.addAgency);

route.get("/requestGetByAgency", checkAccessWithSecretKey({ allowAppKey: false }), HostRequestController.getAgencyWise);

//host applications of one user (in-app Host Apply screen)
route.get("/myRequests", checkAccessWithSecretKey({ allowAppKey: false }), HostRequestController.myRequests);

//agency invites a user to become its host (by app user ID)
route.post("/invite", checkAccessWithSecretKey({ allowAppKey: false }), HostRequestController.invite);

//invited user accepts or declines the agency invitation
route.patch("/respondToInvite", checkAccessWithSecretKey({ allowAppKey: false }), HostRequestController.respondToInvite);

module.exports = route;
