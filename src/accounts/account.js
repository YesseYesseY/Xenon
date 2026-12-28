const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

function randomId() {
    return crypto.randomBytes(16).toString("hex");
}

class Account {
    constructor() {
        this.email = "";
        this.password = "";
        this.username = "";
        this.account_id = "";
        this.profiles = {
            "athena": {
                "items": {

                }
            }
        }
    }

    static fromJson(json) {
        const ret = new Account();
        Object.assign(ret, json);
        return ret;
    }
 
    static new(email, password, username) {
        const account = new Account();
        account.email = email;
        account.password = password;
        account.username = username;
        account.account_id = randomId();

        account.addItem("athena", "AthenaDance:EID_DanceMoves", 1);
        account.addItem("athena", "AthenaPickaxe:DefaultPickaxe", 1);
        account.addItem("athena", "AthenaGlider:DefaultGlider", 1);
        account.addItem("athena", "AthenaCharacter:CID_001_Athena_Commando_F_Default", 1);
        account.addItem("athena", "AthenaCharacter:CID_002_Athena_Commando_F_Default", 1);
        account.addItem("athena", "AthenaCharacter:CID_003_Athena_Commando_F_Default", 1);
        account.addItem("athena", "AthenaCharacter:CID_004_Athena_Commando_F_Default", 1);
        account.addItem("athena", "AthenaCharacter:CID_005_Athena_Commando_M_Default", 1);
        account.addItem("athena", "AthenaCharacter:CID_006_Athena_Commando_M_Default", 1);
        account.addItem("athena", "AthenaCharacter:CID_007_Athena_Commando_M_Default", 1);
        account.addItem("athena", "AthenaCharacter:CID_008_Athena_Commando_M_Default", 1);

        return account;
    }

    save() {
        fs.writeFileSync(path.join(global.AccountsPath, `${this.account_id}.json`), JSON.stringify(this));
    }

    addItem(profileId, templateId, quantity, attributes) {
        attributes = attributes || {};
        quantity = quantity || 1;

        this.profiles[profileId].items[randomId()] = {
            "templateId": templateId,
            "quantity": quantity,
            "attributes": attributes
        }
    }
}

module.exports = Account;