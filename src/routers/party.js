const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");

const router = express.Router();

router.get("/api/v1/:namespace/user/:accountId", (req, res) => {
    res.json("uwu"); // TODO
});

module.exports = router;