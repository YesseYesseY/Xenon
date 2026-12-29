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

// L"[UFortMcpProfileCommonCore::OnNewDataEncryptionKeyAdded] Bad string passed into callback: %s"
// FString::ParseIntoArray() gets called and expects atleast 1 L':'
// part1:part2
// part1 = GUID
// part2 = Key

// part 1 is just parsed by FGuid::Parse
// on part2 it calls a function that can be simplified to "std::floor(part2.Len() * 0.75)" but the function ignores any L'=' signs at the end of the string. So base64 decode?

// Keys from https://github.com/dippyshere/fortnite-aes-archive/blob/master/archive/readme.md
router.get("/v2/keychain", (req, res) => {
    res.json([
        "94AB24604D6F33B1BDF1B4911CABA3FC:wTiTw4sMgeu0urbGqsQlT9oJBr3nj5KYuRly0hIe1Bg=", // 5.21 Grill Sergeant
        "4A8216304A1A18CB9583BC8CFF99EE26:QF3nHCFt1vhELoU4q1VKTmpxnk20c2iAiBEBzlbzQAY=", // 5.40 Grill Sergeant
        "7FA4F2374FFE075000BC209360056A5A:nywIiZlIL8AIMkwCZfrYoAkpHM3zCwddhfszh++6ejI=", // 6.00 Maximilian
        "D50ABA0F48BD66E4044616BDC40F4AD6:GNzmjA0ytPrD6J//HSbVF0qypflabpJ3guKTdX4ZStE=", // 6.00 Para-Provisions
        "E45BD1CD4B6669367E57AFB5DC2B4478:EXfrtfslMES/Z2M/wWCEYeQoWzI1GTRaElXhaHBw8YM=", // 6.01 Dark Bomber
        "D8FDE5644FE474C7C3D476AA18426FEB:orzs/Wp9XxE5vpybtd0tOxX6hrMyZZheFZusAw1c+6A=", // 6.01 Dark Bag
        "1609BAEA4AD6B664847EB5AACEAAD2AF:m2Yg+p6NDPR/POAPoG7bUCPabLTxGc/h8nrOEIwDx7k=", // 6.10 Sanctum
        "D82BF0194AE18598B8B08491E2256E16:3ENJiAAhBVgbroE9WbkjWK5YqL8vzJ0sFKhadRKcQjk=", // 6.20 Bunnymoon
        "0690C12E471B0A42CD02549ADA662D64:Ntgy1QBz7O7CswgzsqOYwoMahjG3hGmk6/Qh4/rs+dM=", // 6.30 Nara
        "2301C91045828DBFCDD966BE1AFE22F7:zS44RFNKoS6+WDSfin7CebOMjLH763+OGG5wjTrCosc=", // 6.30 Tender Defender
        "308F587F46CB50450DCA9B9CFD50E120:2nvyeGrxnqL5SJjMPag1d9YiiXfdGYVkL/WJqWYnC2A=", // 6.31 Mothmando
        // I don't have anything past 6.31 installed rn so TODO
    ]);
});

module.exports = router;
