const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");
const { xmpp_clients } = require("../xmpp");

const router = express.Router();

// ReadFriendsList
router.get("/api/public/friends/:accountId", (req, res) => {
    const account = account_manager.getFromId(req.params.accountId);
    if (account === undefined) {
        return res.status(404).send();
    }

    return res.json(Object.values(account.friends));
});

router.get("/api/public/blocklist/:accountId", (req, res) => {
    const account = account_manager.getFromId(req.params.accountId);
    if (account === undefined) {
        return res.status(404).send();
    }

    res.json({
        "blockedUsers": account.blockList
    });
});

router.get("/api/v1/:accountId/settings", (req, res) => {
    res.json({
        "acceptInvites": "yes" // This is a string but idk what it's supposed to be
    });
});

router.post("/api/public/friends/:accountId/:friendId", (req, res) => {
    const accountId = req.params.accountId;
    const friendId = req.params.friendId;
    
    const myAccount = account_manager.getFromId(accountId);
    const friendAccount = account_manager.getFromId(friendId);
    
    if (myAccount === undefined || friendAccount === undefined) {
        return res.status(404).send();
    }

    if (myAccount.friends[friendId] !== undefined) {
        myAccount.friends[friendId].status = "ACCEPTED";
        friendAccount.friends[accountId].status = "ACCEPTED";
        myAccount.save();
        friendAccount.save();
    } else {
        myAccount.friends[friendId] = {
            "accountId": friendId,
            "direction": "OUTBOUND",
            "status": "PENDING",
            "connections": [],
            "created": new Date().toISOString()
        };
        friendAccount.friends[accountId] = {
            "accountId": accountId,
            "direction": "INBOUND",
            "status": "PENDING",
            "connections": [],
            "created": new Date().toISOString()
        };
        myAccount.save();
        friendAccount.save();
    }

    const myClient = xmpp_clients[accountId];
    const friendClient = xmpp_clients[friendId];
    if (myClient !== undefined) {
        myClient.xmppFriendAdded(myAccount.friends[friendId]);
    }

    if (friendClient !== undefined) {
        friendClient.xmppFriendAdded(friendAccount.friends[accountId]);
    }
    
    res.status(203).send();
});

router.delete("/api/public/friends/:accountId/:friendId", (req, res) => {
    const accountId = req.params.accountId;
    const friendId = req.params.friendId;

    const account = account_manager.getFromId(accountId);
    const friendAccount = account_manager.getFromId(friendId);

    if (account === undefined || friendAccount === undefined) {
        return res.status(404).send();
    }

    let reason = "DELETED";

    const friendData = account.friends[friendId];
    if (friendData !== undefined) {
        if (friendData.status === "PENDING") {
            if (friendData.direction === "OUTBOUND") {
                reason = "ABORTED";
            } else {
                reason = "REJECTED";
            }
        }
    }

    delete account.friends[friendId];
    delete friendAccount.friends[accountId];
    account.save();
    friendAccount.save();

    // I don't think it's needed to send to your own xmpp
    const xmppClient = xmpp_clients[friendId];
    if (xmppClient !== undefined) {
        xmppClient.xmppFriendRemoved(accountId, reason);
    }

    res.status(203).send();
});

// I think adding friends is handled in XMPP so I can't do that rn ;-;

module.exports = router;
