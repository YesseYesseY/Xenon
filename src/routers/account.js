const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");

const router = express.Router();

router.post("/api/oauth/token", (req, res) => {
    const token_type = req.body.token_type || "";
    const grant_type = req.body.grant_type || "";

    if (grant_type === "client_credentials") {
        res.json({
            "access_token": "accesstoken",
            "expires_in": 86400,
            "expires_at": new Date().addDays(1).toISOString(),
            "token_type": "bearer",
            "client_id": "ec684b8c687f479fadea3cb2ad83f5c6",
            "client_service": "fortnite"
            // TODO? additionalInformation
        });
    } else if (grant_type == "password") {
        const username = req.body.username || "";
        const password = req.body.password || "";

        const account = account_manager.getFromEmail(username);
        if (account === undefined || account.password !== password) {
            return res.status(403).send();
        }
        
        res.json({
            "access_token": account.account_id,
            "expires_in": 86400,
            "expires_at": new Date().addDays(1).toISOString(),
            "token_type": "bearer",
            "refresh_token": "refreshtoken",
            "refresh_expires": 86400,
            "refresh_expires_at": new Date().addDays(1).toISOString(),
            "account_id": account.account_id,
            "client_id": "ec684b8c687f479fadea3cb2ad83f5c6",
            "client_service": "fortnite",
            // TODO? additionalInformation
        });
    } else {
        console.log(req.body);
    }
});

router.get("/api/public/account/:accountId/externalAuths", (req, res) => {
    res.json([]);
});

router.get("/api/public/account/:accountId", (req, res) => {
    const accountId = req.params.accountId;
    const account = account_manager.getFromId(accountId);
    if (account === undefined)
        return res.status(404).send();

    res.json({
        // 0x2898a40
        "id": accountId,
        "lastLogin": new Date().toISOString(),
        "headless": false,

        // UOnlineAccountCommon::ProcessUserLogin
        "displayName": account.username,
        "email": account.email
    });
});

router.get("/api/epicdomains/ssodomains", (req, res) => {
    // I think this is unused? 0x28799d0
    res.status(204).send();
});

router.delete("/api/oauth/sessions/kill", (req, res) => {
    // L"Kill auth sessions request complete. url=%s code=%d response=%s"
    res.json({
        // "Client": ???
    });
});

// VerifyAuth
router.get("/api/oauth/verify", (req, res) => {
    // res.json({
    //     "client_id": "ec684b8c687f479fadea3cb2ad83f5c6",
    //     "client_service": "fortnite",
    //     "account_id"
    // });
});

// QueryUserInfo
router.get("/api/public/account", (req, res) => {
    const accountIds = Array.isArray(req.query.accountId) ? req.query.accountId : [req.query.accountId];

    // 0x27dbc70
    const ret = [];
    accountIds.forEach(id => {
        const account = account_manager.getFromId(id);
        if (account === undefined) {
            return;
        }

        ret.push({
            "id": account.account_id,
            "displayName": account.username,
            "externalAuths": [],

        });
    });

    res.json(ret);
});

// QueryUserIdFromDisplayName
router.get("/api/public/account/displayName/:name", (req, res) => {
    const account = account_manager.getFromName(req.params.name);
    if (account === undefined) {
        return res.status(404).send();
    }
    
    res.json({
        "id": account.account_id
    });
});

module.exports = router;