const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");
const builds_data = require("../../config/builds.json");
const store_data = require("../../config/store.json");

const router = express.Router();

router.post("/api/game/v2/tryPlayOnPlatform/account/:accountId", (req, res) => {
    res.send("true"); // 2.3 0x7752f0
});

// QueryGameAccess
router.get("/api/game/v2/enabled_features", (req, res) => {
    // 0x286fee0
    res.json([]); // Array of strings?
});

// QueryTheaterList - Required on old builds before BR became priority
router.get("/api/game/v2/world/info", (req, res) => {
    // /Script/FortniteGame.FortActiveTheaterInfo
    res.json({
        "Theaters": [],
        "Missions": [],
        "MissionAlerts": [],
    });
});

// /Script/McpProfileSys.ProfileUpdateSingle
router.post("/api/game/v2/profile/:accountId/client/:thing", (req, res) => {
    const profileId = req.params.profileId || "common_core";

    console.log(req.params.thing);
    console.log(req.query);

    res.json({
        "ProfileRevision": 1,
        "ProfileId": profileId,
        "ProfileChangesBaseRevision": 1,
        "ProfileChanges": [
            {
                "changeType": "fullProfileUpdate",
                "profile": {
                    // 0x2b959a0
                    "version": "yes",
                    "wipeNumber": 1,
                    "stats": {
                        "attributes": {
                            // TODO
                        }
                    },
                    "items": {

                    }
                }
            }
        ],
        // "LockExpiration": ,
        "Notifications": [],
        "ProfileCommandRevision": 1,
        "ResponseVersion": 1,
        "ServerTime": new Date().toISOString(),
        "MultiUpdate": []
    });
});

router.get("/api/receipts/v1/account/:accountId/receipts", (req, res) => {
    res.json([]); // TODO: Find where this is, i just guessed an array
});

// FindFriendSession
router.get("/api/matchmaking/session/findPlayer/:accountId", (req, res) => {
    res.json([]); // TODO idk
});

// GetUserPrivilege 
router.get("/api/versioncheck", (req, res) => {
    // "NO_UPDATE", "NOT_ENABLED", "SOFT_UPDATE", "HARD_UPDATE", 
    res.json({
        "type": "NO_UPDATE"
    })
});

// GetUserPrivilege 
router.get("/api/v2/versioncheck/:platform", (req, res) => {
    // "NO_UPDATE", "NOT_ENABLED", "SOFT_UPDATE", "HARD_UPDATE", "APP_REDIRECT"
    res.json({
        "type": "NO_UPDATE"
    })
});

// Returns /Script/ScheduledEvents.CalendarDownload
router.get("/api/calendar/v1/timeline", (req, res) => {
    const farInTheFuture = new Date(0xDFFFFFFFFFFF).toISOString();
    const farInThePast = new Date(0).toISOString();
    const now = new Date().toISOString();

    const events = [];
    
    if (req.fortBuild !== undefined) {
        let version = req.fortBuild.version;
        let season = undefined;
        if (version === "Cert") {
            version = req.fortBuild.cl;
        } else {
            season = Math.floor(version);
        }

        if (builds_data.buildSpecific[version] !== undefined) {
            builds_data.buildSpecific[version].events.forEach(e => {
                events.push({
                    "EventType": e,
                    "ActiveUntil": farInTheFuture
                });
            });
        }

        if (builds_data.seasonSpecific[season] !== undefined) {
            builds_data.seasonSpecific[season].events.forEach(e => {
                events.push({
                    "EventType": e,
                    "ActiveUntil": farInTheFuture
                });
            });
        }
    }

    // Channels:
    //  - client-events
    //  - client-matchmaking    
    res.json({
        "CurrentTime": now,
        // NOTE: Added sometime between 2.3 and 10.40
        // "EventsTimeOffsetHrs": 0,
        // "CacheIntervalMins": 60,
        "Channels": {
            "client-events": {
                "CacheExpire": farInTheFuture,
                "States": [
                    {
                        "ValidFrom": farInThePast,
                        "ActiveEvents": events,
                        "State": {} // ???
                    }
                ],
            },
            "client-matchmaking": {
                "CacheExpire": farInTheFuture,
                "States": [
                    {
                        "ValidFrom": farInThePast,
                        "ActiveEvents": [],
                        "State": {} // ???
                    }
                ],
            }
        }
    });
});

router.get("/api/game/v2/twitch/:accountId", (req, res) => {
    // 0x7854d0
    res.json([]);
});

// This returns /Script/GameSubCatalog.CatalogDownload
// Based on searching for the string L"No RealMoney offers found (%d total offers)"
// and the same function calling FJsonObjectConverter::JsonAttributesToUStruct on that struct.

// From /Game/Athena/UI/Frontend/AthenaDirectAcquisitionScreen.AthenaDirectAcquisitionScreen_C
// StorefrontNames:
//  - BRWeeklyStorefront
//  - BRDailyStorefront

// Works on all builds except 2.3 :D
router.get("/api/storefront/v2/catalog", (req, res) => {
    const dailyItems = [];
    store_data.daily.forEach(i => {
        dailyItems.push({
            "OfferId": "OfferId",
            "DevName": "UwU",
            "MetaInfo": [], // ???
            "OfferType": 0, // I hope this is how they store enums
            "Prices": [
                {
                    "CurrencyType": 1,
                    "CurrencySubType": "",
                    "RegularPrice": i.price,
                    "FinalPrice": i.price,
                    "PriceTextOverride": "",
                    "SaleType": 0,
                    "SaleExpiration": new Date(0).toISOString()
                }
            ],
            "DynamicBundleInfo": {
                "BasePrice": i.price,
                "CurrencyType": 1,
                "CurrencySubType": "",
                "DisplayType": 0,
                "BundleItems": []
            },
            "DailyLimit": 100,
            "WeeklyLimit": 200,
            "MonthlyLimit": 300,
            "Categories": [],
            "CatalogGroup": "",
            "CatalogGroupPriority": 0,
            "SortPriority": 0,
            "Title": "",
            "ShortDescription": "",
            "Description": "",
            "AppStoreId": [],
            "MetaAssetInfo": {
                "StructName": "",
                "Payload": {}
            },
            "DisplayAssetPath": "",
            "ItemGrants": [
                {
                    "TemplateId": i.item,
                    "Quantity": i.quantity,
                    "Attributes": {}
                }
            ],
            "Requirements": [],
            "DenyItemTemplateIds": []
        });
    });

    const weeklyItems = [];
    store_data.weekly.forEach(i => {
        weeklyItems.push({
            "OfferId": "OfferId",
            "DevName": "UwU",
            "MetaInfo": [], // ???
            "OfferType": 0, // I hope this is how they store enums
            "Prices": [
                {
                    "CurrencyType": 1,
                    "CurrencySubType": "",
                    "RegularPrice": i.price,
                    "FinalPrice": i.price,
                    "PriceTextOverride": "",
                    "SaleType": 0,
                    "SaleExpiration": new Date(0).toISOString()
                }
            ],
            "DynamicBundleInfo": {
                "BasePrice": i.price,
                "CurrencyType": 1,
                "CurrencySubType": "",
                "DisplayType": 0,
                "BundleItems": []
            },
            "DailyLimit": 100,
            "WeeklyLimit": 200,
            "MonthlyLimit": 300,
            "Categories": [],
            "CatalogGroup": "",
            "CatalogGroupPriority": 0,
            "SortPriority": 0,
            "Title": "",
            "ShortDescription": "",
            "Description": "",
            "AppStoreId": [],
            "MetaAssetInfo": {
                "StructName": "",
                "Payload": {}
            },
            "DisplayAssetPath": "",
            "ItemGrants": [
                {
                    "TemplateId": i.item,
                    "Quantity": i.quantity,
                    "Attributes": {}
                }
            ],
            "Requirements": [],
            "DenyItemTemplateIds": []
        });
    });

    res.json({
        "RefreshIntervalHrs": 24,
        "DailyPurchaseHrs": 24,
        "Expiration": new Date().addDays(1).toISOString(),
        "Storefronts": [
            {
                "Name": "BRDailyStorefront",
                "CatalogEntries": dailyItems
            },
            {
                "Name": "BRWeeklyStorefront",
                "CatalogEntries": weeklyItems
            }
        ]
    });
});

module.exports = router;