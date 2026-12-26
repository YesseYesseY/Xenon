const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");
const { route } = require("./website");

const router = express.Router();

router.post("/api/game/v2/tryPlayOnPlatform/account/:accountId", (req, res) => {
    res.send("true"); // 2.3 0x7752f0
});

// QueryGameAccess
router.get("/api/game/v2/enabled_features", (req, res) => {
    // 0x286fee0
    res.json([]); // Array of strings?
});

router.get("/api/cloudstorage/user/:accountId", (req, res) => {
    res.json([]);
});

// EnumerateUserFilesUrl /api/cloudstorage/user/`id
//           UserFileUrl /api/cloudstorage/user/`id/`filename
//      WriteUserFileUrl /api/cloudstorage/user/`id/`filename
//   RequestUsageInfoUrl /api/cloudstorage/storage/`id/info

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
router.post("/api/game/v2/profile/:accountId/client/QueryProfile", (req, res) => {
    const profileId = req.params.profileId || "common_core";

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

// EnumerateFiles
router.get("/api/cloudstorage/system", (req, res) => {
    res.json([]);
});

// /Script/ScheduledEvents.CalendarDownload
router.get("/api/calendar/v1/timeline", (req, res) => {
    res.json({
        "CurrentTime": new Date().toISOString(),
        "EventsTimeOffsetHrs": 0,
        "CacheIntervalMins": 60,
        "Channels": {}
    });
});

router.get("/api/game/v2/twitch/:accountId", (req, res) => {
    // 0x7854d0
    res.json([]);
});

// This returns /Script/GameSubCatalog.CatalogDownload
// Based on searching for the string L"No RealMoney offers found (%d total offers)"
// and the same function calling FJsonObjectConverter::JsonAttributesToUStruct on that struct.
// I still need to look more into it.
router.get("/api/storefront/v2/catalog", (req, res) => {
    res.json({});
    /*
    res.json({
        "RefreshIntervalHrs": 24,
        "DailyPurchaseHrs": 24,
        "Expiration": new Date().addDays(1).toISOString(),
        "Storefronts": [
            {
                "Name": "StorefrontName",
                "CatalogEntries": [
                    {
                        "OfferId": "OfferId",
                        "DevName": "UwU",
                        "MetaInfo": [], // ???
                        "OfferType": 0, // I hope this is how they store enums
                        "Prices": [
                            {
                                "CurrencyType": 1,
                                "CurrencySubType": "",
                                "RegularPrice": 69420,
                                "FinalPrice": 69420,
                                "PriceTextOverride": "",
                                "SaleType": 0,
                                "SaleExpiration": new Date(0).toISOString()
                            }
                        ],
                        "DynamicBundleInfo": {
                            "BasePrice": 69420,
                            "CurrencyType": 1,
                            "CurrencySubType": "",
                            "DisplayType": 0,
                            "BundleItems": []
                        },
                        "DailyLimit": 100,
                        "WeeklyLimit": 200,
                        "MonthlyLimit": 300,
                        "Categories": [],
                        "CatalogGroup": "CatalogGroup",
                        "CatalogGroupPriority": 999,
                        "SortPriority": 999,
                        "Title": "Title",
                        "ShortDescription": "ShortDescription",
                        "Description": "Description",
                        "AppStoreId": [],
                        "MetaAssetInfo": {

                        },
                        "DisplayAssetPath": "",
                        "ItemGrants": [

                        ],
                        "Requirements": [],
                        "DenyItemTemplateIds": []
                    }
                ]
            }
        ]
    });
    */
});

module.exports = router;