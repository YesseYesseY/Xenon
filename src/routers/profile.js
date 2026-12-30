const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");
const banner_icons = require("../../tools/out/bannericons.json");
const banner_colors = require("../../tools/out/bannercolor.json");

const router = express.Router();

function fullProfileUpdate(account, profileId, req) {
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
    const profile = account.profiles[profileId];
    if (profile !== undefined) {
        attributes = profile.attributes;
    }

    if (profileId === "athena") {
        attributes.season_num = req.fortBuild.season; // I don't understand why this is needed, it does a check that's basically "if (season_num == UFortSeasonalEventManager::CurrentSeason())" like what?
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

function statModified(name, value) {
    return {
        "changeType": "statModified",
        "name": name,
        "value": value
    };
}

// Body: {  homebaseBannerIconId: "StandardBanner1", homebaseBannerColorId: "DefaultColor1" }
function setBattleRoyaleBanner(profileId, account, body) {
    account.setAttribute(profileId, "banner_color", body.homebaseBannerColorId);
    account.setAttribute(profileId, "banner_icon", body.homebaseBannerIconId);
    account.incrementRevision(profileId);
    account.save();

    return [
        statModified("banner_color", body.homebaseBannerColorId),
        statModified("banner_icon", body.homebaseBannerIconId)
    ];
}

// Body: { "newPlatform": "EpicPC" }
function setMtxPlatform(profileId, account, body) {
    account.setAttribute(profileId, "current_mtx_platform", body.newPlatform);
    account.incrementRevision(profileId);
    account.save();

    return [statModified("current_mtx_platform", body.newPlatform)]
}

// Body: {  slotName: 'Pickaxe', itemToSlot: 'f56a3eefe2afd2e2736e1244d00472e2', indexWithinSlot: 0 }
function equipBattleRoyaleCustomization(profileId, account, body) {
    let statName = "";
    let useIndex = false;
    switch (body.slotName) {
        case "Dance":
            useIndex = true;
        case "Glider":
        case "Pickaxe":
        case "Character":
        case "Backpack":
        case "SkyDiveContrail":
        case "LoadingScreen":
            statName = `favorite_${body.slotName.toLowerCase()}`;
            break;
        default:
            console.log(`EquipBattleRoyaleCustomization Invalid Type: ${body.slotName}`);
            return [];
    }
    if (useIndex) {
        account.setAttributeIndex(profileId, statName, body.indexWithinSlot, body.itemToSlot);
    } else {
        account.setAttribute(profileId, statName, body.itemToSlot);
    }
    account.incrementRevision(profileId);
    account.save();

    return [statModified(statName, account.getAttribute(profileId, statName))];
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

    const baseRevision = account.getRevision(profileId);

    let profileChanges = [];

    switch (req.params.thing) {
        case "SetMtxPlatform":
            profileChanges = setMtxPlatform(profileId, account, req.body);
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
            profileChanges = setBattleRoyaleBanner(profileId, account, req.body);
            break;
        case "EquipBattleRoyaleCustomization":
            profileChanges = equipBattleRoyaleCustomization(profileId, account, req.body);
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
            profileChanges.push(fullProfileUpdate(account, profileId, req));
            break;
    }

    res.json({
        "ProfileRevision": account.getRevision(profileId),
        "ProfileId": profileId,
        "ProfileChangesBaseRevision": baseRevision,
        "ProfileChanges": profileChanges,
        // "LockExpiration": ,
        "Notifications": [],
        "ProfileCommandRevision": 1,
        "ResponseVersion": 1,
        "ServerTime": new Date().toISOString(),
        "MultiUpdate": []
    });
});

module.exports = router;