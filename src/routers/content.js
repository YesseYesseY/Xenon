const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");
const cms_config = require("../../config/cms.json");

const router = express.Router();

const CMSRet = {
    "lastModified": new Date().toISOString(),
    // "_images_": []
    
    // Found from /Script/FortniteUI.FortSubGameSelectBase:GetShortDescription
    // Season 2 text from https://youtu.be/VHi46UzqH4E?t=62
    // Notes:
    //  - "message" can have a "messagetype" string field, on season 2 the only thing this can be is empty or "sale"
    //  - "saveTheWorldUnowned" got added either 2.4 or 2.5
    "subgameselectdata": {
        "saveTheWorld": {
            "platformoverrides": [],
            "message": {
                "title": "Co-op PvE",
                "body": "Cooperative PvE storm-fighting adventure!"
            }
        },
        "saveTheWorldUnowned": {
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
        },
        "creative": {
            "platformoverrides": [],
            "message": {
                // "title": "NEW - Build Your Own Island!",
                // "messagetype": "sale",
                // "body": "Your Island. Your Friends. Your Rules.\n\nBuy the Battle Pass and get early access to your island in Creative!"

                // "title": "New Featured Islands!",
                // "messagetype": "sale",

                "title": "Build Your Own Island!", // This is just a guess
                "body": "Your Island. Your Friends. Your Rules.\n\nDiscover new ways to play Fortnite, play community made mini games with friends and build your dream island."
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

    // Found by looking for other uses of "EpicCMSUIFramework"
    // No idea what it does
    "survivalmessage": {
        "overrideablemessage": {
            "platformoverrides": [],
            "message": {
                "title": "Survival Message Title",
                "body": "Survival Message Body"
            }
        }
    },

    // Found by looking for other uses of "EpicCMSUIFramework"
    "playlistimages": {
        "images": [
            // {
            //     "playlistname": "",
            //     "image": "http://127.0.0.1:3551/images/yes_256.png"
            // }
        ]
    },

    "emergencynotice": {
        "news": {
            "region_messages": [],
            "platform_messages": [],
            "messages": []
        }
    }
};

// News
cms_config.news.global.forEach(thing => {
    CMSRet.battleRoyaleNews.news.messages.push(thing);
});

cms_config.news.region.forEach(thing => {
    CMSRet.battleRoyaleNews.news.region_messages.push({
        "region": thing.region,
        "message": {
            "title": thing.title,
            "body": thing.body,
            "image": thing.image,
        }
    });
});

cms_config.news.platform.forEach(thing => {
    CMSRet.battleRoyaleNews.news.platform_messages.push({
        "platform": thing.platform,
        "message": {
            "title": thing.title,
            "body": thing.body,
            "image": thing.image,
        }
    });
});

// SubGameSelect
if (cms_config.gameSelect.br.custom) {
    CMSRet.subgameselectdata.battleRoyale.message.title = cms_config.gameSelect.br.title;
    CMSRet.subgameselectdata.battleRoyale.message.body = cms_config.gameSelect.br.body;
    if (cms_config.gameSelect.br.sale) {
        CMSRet.subgameselectdata.battleRoyale.message.messagetype = "sale";
    }
}

if (cms_config.gameSelect.stw.custom) {
    CMSRet.subgameselectdata.saveTheWorld.message.title = cms_config.gameSelect.stw.title;
    CMSRet.subgameselectdata.saveTheWorld.message.body = cms_config.gameSelect.stw.body;
    CMSRet.subgameselectdata.saveTheWorldUnowned.message.title = cms_config.gameSelect.stw.title;
    CMSRet.subgameselectdata.saveTheWorldUnowned.message.body = cms_config.gameSelect.stw.body;
    if (cms_config.gameSelect.stw.sale) {
        CMSRet.subgameselectdata.saveTheWorld.message.messagetype = "sale";
        CMSRet.subgameselectdata.saveTheWorldUnowned.message.messagetype = "sale";
    }
}

if (cms_config.gameSelect.creative.custom) {
    CMSRet.subgameselectdata.creative.message.title = cms_config.gameSelect.creative.title;
    CMSRet.subgameselectdata.creative.message.body = cms_config.gameSelect.creative.body;
    if (cms_config.gameSelect.creative.sale) {
        CMSRet.subgameselectdata.creative.message.messagetype = "sale";
    }
}

// Idk why you'd want this, I hate it.
// Found by searching for MOTD strings on 4.1 because 2.3 had nothing
if (cms_config.loginMessage.enabled) {
    CMSRet.loginMessage = {
        "loginmessage": {
            "message": {
                "title": cms_config.loginMessage.title,
                "body": cms_config.loginMessage.body,
            }
        }
    };
}

// Emergency Notice
if (cms_config.emergencyNotice.enabled) {
    cms_config.emergencyNotice.global.forEach(thing => {
        CMSRet.emergencynotice.news.messages.push(thing);
    });

    cms_config.emergencyNotice.region.forEach(thing => {
        CMSRet.emergencynotice.news.region_messages.push({
            "region": thing.region,
            "message": {
                "title": thing.title,
                "body": thing.body
            }
        });
    });

    cms_config.emergencyNotice.platform.forEach(thing => {
        CMSRet.emergencynotice.news.platform_messages.push({
            "platform": thing.platform,
            "message": {
                "title": thing.title,
                "body": thing.body
            }
        });
    });
}

// ReadFromURL?
router.get("/api/pages/fortnite-game", (req, res) => {
    res.json(CMSRet);
});

module.exports = router;
