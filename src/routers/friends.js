const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");

const router = express.Router();

// ReadFriendsList
router.get("/api/public/friends/:accountId", (req, res) => {
    res.json([]);
   // res.json([
   //     {
   //         "accountId": "9746de5f494627621811face3822d256",
   //         "direction": "idkman_direction",
   //         "status": "idkman_status",
   //         "connections": [
   //             {
   //                 "name": "idkman_name",
   //                 "id": "idkman_id",
   //                 "source": "idkman_source"
   //             }
   //         ]
   //     },
   //     {
   //         "accountId": "lawl",
   //         "direction": "idkman_direction",
   //         "status": "idkman_status",
   //         "connections": [
   //             {
   //                 "name": "idkman_name",
   //                 "id": "idkman_id",
   //                 "source": "idkman_source"
   //             }
   //         ]
   //     }
   // ]);
});

router.get("/api/public/blocklist/:accountId", (req, res) => {
    res.json([]);
});

module.exports = router;
