const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");
const banner_icons = require("../../tools/out/bannericons.json");
const banner_colors = require("../../tools/out/bannercolor.json");

const router = express.Router();

function fullProfileUpdate(account, profileId) {
    let items = {};

    // profile0 got changed to common_core somewhere between 3.2 and 3.5
    if (profileId === "common_core" || profileId === "profile0") {
        Object.assign(items, banner_icons, banner_colors);
    } else {
        const profile = account.profiles[profileId];
        if (profile !== undefined) {
            items = profile.items;
        }
    }

    let attributes = {};
    if (profileId === "athena") {
        attributes.level = 69;

        // No prefix on these apparently, wouldn't know that without SetBattleRoyaleBanner body
        attributes.banner_color = "DefaultColor17";
        attributes.banner_icon = "StandardBanner9";

        // These are not like banners, they're the id of the item. Thanks to EquipBattleRoyaleCustomization body
        // attributes.favorite_pickaxe = "f56a3eefe2afd2e2736e1244d00472e2";
        
    }

    return {
        "changeType": "fullProfileUpdate",
        "profile": {
            // 0x2b959a0
            "version": "yes",
            "wipeNumber": 1,
            "stats": {
                "attributes": attributes
            },
            "items": items
        }
    }
}

// /Script/McpProfileSys.ProfileUpdateSingle
router.post("/:accountId/client/:thing", (req, res) => {
    const profileId = req.query.profileId || "common_core";
    const account = account_manager.getFromId(req.params.accountId);
    if (account === undefined) {
        return res.status(403).send();
    }

    // Profile Changes from 0x2b977c0 and 0x2b989c0 (2.3)
    //  - fullProfileUpdate
    //  - itemAdded
    //  - itemRemoved
    //  - itemAttrChanged
    //  - itemQuantityChanged
    //  - statModified

    const profileChanges = [];

    switch (req.params.thing) {
        case "SetMtxPlatform":
            // Body: { "newPlatform": "EpicPC" }
            break;
        case "MarkItemSeen":
            // Body: { "itemIds": [ "61c78cbcd9cd42fe9743e87f52abd108", "6d445ac865d6da1a53309ecf69599c6b" ] }
            break;
        case "ClientQuestLogin":
            // Body: {}
            break;
        case "IncrementNamedCounterStat":
            // Body: { "counterName": "SubGameSelectCount_Athena" }
            break;
        case "SetBattleRoyaleBanner":
            // Body: {  homebaseBannerIconId: 'StandardBanner1', homebaseBannerColorId: 'DefaultColor1' }
            break;
        case "EquipBattleRoyaleCustomization":
            // Body: {  slotName: 'Pickaxe', itemToSlot: 'f56a3eefe2afd2e2736e1244d00472e2', indexWithinSlot: 0 }
            break;
        default:
            console.log(`Unknown profile thing: ${req.params.thing}`)
            console.log("-BODY-");
            console.log(req.body)
            console.log("------");
            console.log("-QUERY-");
            console.log(req.query)
            console.log("-------");
        case "QueryProfile":
            profileChanges.push(fullProfileUpdate(account, profileId));
            break;
    }

    res.json({
        "ProfileRevision": 1,
        "ProfileId": profileId,
        "ProfileChangesBaseRevision": 1,
        "ProfileChanges": [fullProfileUpdate(account, profileId)],
        // "LockExpiration": ,
        "Notifications": [],
        "ProfileCommandRevision": 1,
        "ResponseVersion": 1,
        "ServerTime": new Date().toISOString(),
        "MultiUpdate": []
    });
});

module.exports = router;