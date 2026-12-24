const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");

const router = express.Router();

router.get("/api/shared/agreements/:key", (req, res) => {
    res.json({
        // "body": WHAT ARE YOU
        // "title": WHAT ARE YOU
        "createdTimestamp": new Date().toISOString(),
        "wasDeclined": false,
        "HasResponse": true,
        "key": "good question",
        // "version": WHAT ARE YOU
        "locale": "uwuish"
    });
});

module.exports = router;
