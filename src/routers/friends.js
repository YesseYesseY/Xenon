const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");

const router = express.Router();

// ReadFriendsList
router.get("/api/public/friends/:accountId", (req, res) => {
    const ret = [];
    account_manager.accounts.forEach(a => {
        ret.push({
            "accountId": "74d70a71519c3d909765a705d449405e",
            "direction": "INBOUND", // OUTBOUND, INBOUND
            "status": "ACCEPTED", // ACCEPTED, PENDING
            "connections": [
                // {
                //     "name": "idkman_name",
                //     "id": "idkman_id",
                //     "source": "idkman_source"
                // }
            ]
        })
    });
    res.json(ret);
});

router.get("/api/public/blocklist/:accountId", (req, res) => {
    res.json({
        "blockedUsers": [
            // String array
        ]
    });
});

router.get("/api/v1/:accountId/settings", (req, res) => {
    res.json({
        "acceptInvites": "yes" // This is a string but idk what it's supposed to be
    });
});

// I think adding friends is handled in XMPP so I can't do that rn ;-;

module.exports = router;
