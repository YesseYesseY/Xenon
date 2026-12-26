const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");

const router = express.Router();

// ReadFromURL?
router.get("/api/pages/fortnite-game", (req, res) => {
    res.json({
        "lastModified": new Date().toISOString(),
        // "_images_": []

        // Found from /Script/FortniteUI.FortSubGameSelectBase:GetShortDescription
        // Season 2 text from https://youtu.be/VHi46UzqH4E?t=62
        // Notes:
        //  - "message" can have a "messagetype" string field, on season 2 the only thing this can be is empty or "sale"
        "subgameselectdata": {
            "saveTheWorld": {
                "platformoverrides": [],
                "message": {
                    "title": "Co-op PvE",
                    "body": "Cooperative PvE storm-fighting adventure!"
                }
            },
            "battleRoyale": {
                "platformoverrides": [],
                "message": {
                    "title": "100 Player PvP",
                    "body": "100 Player PvP Battle Royale.\n\nPvE progress does not affect Battle Royale."
                }
            }
        },

        // Found from /Script/FortniteUI.CMSContext:GetLatestNews
        "battleRoyaleNews": {
            "news": {
                "messages": [
                    {
                        "title": "News Title!",
                        "body": "This is a News Message!",
                        "image": "http://127.0.0.1:3551/images/yes_256.png"
                    }
                ],
                "region_messages": [
                    {
                        "region": "NA",
                        "message": {
                            "title": "Region News Title!",
                            "body": "This is a News Message that can only be seen in region NA!",
                            "image": "http://127.0.0.1:3551/images/yes_256.png"
                        }
                    }
                ],
                "platform_messages": [
                    {
                        "platform": "Windows",
                        "message": {
                            "title": "Platform News Title!",
                            "body": "This is a News Message that can only be seen on platform Windows!",
                            "image": "http://127.0.0.1:3551/images/yes_256.png"
                        }
                    }
                ]
            }
        }
    });
});

module.exports = router;
