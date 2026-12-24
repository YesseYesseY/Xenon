const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");

const router = express.Router();

router.get("/api/waitingroom", (req, res) => {
    res.status(204).send();
});

module.exports = router;