const crypto = require("crypto");
const fs = require("fs");

const colors = {};
const icons = {};

// From 2.3, if you have any extra from future builds it crashes :)

for (let i = 1; i <= 21; i++) {
    colors[crypto.randomBytes(16).toString("hex")] = {
        "templateId": `HomebaseBannerColor:DefaultColor${i}`,
        "quantity": 1,
        "attributes": {}
    };
}

for (let i = 1; i <= 31; i++) {
    icons[crypto.randomBytes(16).toString("hex")] = {
        "templateId": `HomebaseBannerIcon:StandardBanner${i}`,
        "quantity": 1,
        "attributes": {}
    };
}

for (let i = 1; i <= 78; i++) {
    icons[crypto.randomBytes(16).toString("hex")] = {
        "templateId": `HomebaseBannerIcon:OtherBanner${i}`,
        "quantity": 1,
        "attributes": {}
    };
}

fs.writeFileSync("tools/out/bannercolor.json", JSON.stringify(colors, null, 4));
fs.writeFileSync("tools/out/bannericons.json", JSON.stringify(icons, null, 4));