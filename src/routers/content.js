const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");
const cms_config = require("../../config/cms.json");

const router = express.Router();

// ReadFromURL?
router.get("/api/pages/fortnite-game", (req, res) => {

    const ret = {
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
                "messages": [],
                "region_messages": [],
                "platform_messages": []
            }
        },
    };
    
    // News
    cms_config.news.global.forEach(thing => {
        ret.battleRoyaleNews.news.messages.push(thing);
    });

    cms_config.news.region.forEach(thing => {
        ret.battleRoyaleNews.news.region_messages.push({
            "region": thing.region,
            "message": {
                "title": thing.title,
                "body": thing.body,
                "image": thing.image,
            }
        });
    });

    cms_config.news.platform.forEach(thing => {
        ret.battleRoyaleNews.news.platform_messages.push({
            "platform": thing.platform,
            "message": {
                "title": thing.title,
                "body": thing.body,
                "image": thing.image,
            }
        });
    });

    // Idk why you'd want this, I hate it.
    // Found by searching for MOTD strings on 4.1 because 2.3 had nothing
    if (cms_config.loginMessage.enabled) {
        ret.loginMessage = {
            "loginmessage": {
                "message": {
                    "title": cms_config.loginMessage.title,
                    "body": cms_config.loginMessage.body,
                }
            }
        };
    }

    res.json(ret);
});

module.exports = router;
