const express = require("express");
const store_data = require("../../config/store.json");

const router = express.Router();

const catalog_ret = {
    "RefreshIntervalHrs": 24,
    "DailyPurchaseHrs": 24,
    "Expiration": new Date().addDays(1).toISOString(),
    "Storefronts": []
};

function itemsToEntries(items) {
    const ret = [];
    items.forEach(i => {
        ret.push({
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
                "BasePrice": 0,
                "CurrencyType": 0,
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
    return ret;
}

function addStorefront(name, items) {
    catalog_ret.Storefronts.push({
        "Name": name,
        "CatalogEntries": itemsToEntries(items)
    });
}

addStorefront("BRDailyStorefront", store_data.daily);
addStorefront("BRWeeklyStorefront", store_data.weekly);

// This returns /Script/GameSubCatalog.CatalogDownload
// Based on searching for the string L"No RealMoney offers found (%d total offers)"
// and the same function calling FJsonObjectConverter::JsonAttributesToUStruct on that struct.

// From /Game/Athena/UI/Frontend/AthenaDirectAcquisitionScreen.AthenaDirectAcquisitionScreen_C
// StorefrontNames:
//  - BRWeeklyStorefront
//  - BRDailyStorefront

// Works on all builds except 2.3 :D
router.get("/v2/catalog", (req, res) => {
    res.json(catalog_ret);
});

module.exports = router;
