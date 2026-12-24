const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");

const router = express.Router();

router.post("/api/v1/public/data", (req, res) => {
    res.json({});
});

module.exports = router;
