const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");

const router = express.Router();

router.get("/:gameId/download/:accountId", (req, res) => {
    res.status(203).send(); // TODO
});

module.exports = router;
