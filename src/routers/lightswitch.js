const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");

const router = express.Router();

router.get("/api/service/bulk/status", (req, res) => {
    // 0x28390c0
    res.json([{
        "allowedActions": [], // I think this is a string array?
        "serviceInstanceId": "fortnite",
        "maintenanceURI": "",
        "message": "Hello! :D",
        // "timeToShutdownInMs": "",
        "status": "UP", // "UP", "DOWN", "RESTRICTED"
    }]);
});

module.exports = router;
