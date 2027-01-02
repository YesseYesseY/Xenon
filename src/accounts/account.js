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
        this.profiles = {};
        this.friends = {};
        this.blockList = [];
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
        account.reset();

        return account;
    }

    save() {
        fs.writeFileSync(path.join(global.AccountsPath, `${this.account_id}.json`), JSON.stringify(this));
    }

    reset() {
        this.profiles = {};

        const danceMoves = this.addItem("athena", "AthenaDance:EID_DanceMoves", 1);
        const defaultPickaxe = this.addItem("athena", "AthenaPickaxe:DefaultPickaxe", 1);
        const defaultGlider = this.addItem("athena", "AthenaGlider:DefaultGlider", 1);

        this.setAttribute("athena", "favorite_glider", defaultGlider);
        this.setAttribute("athena", "favorite_pickaxe", defaultPickaxe);
        this.setAttribute("athena", "favorite_character", "");
        this.setAttribute("athena", "favorite_hat", "");
        this.setAttribute("athena", "favorite_backpack", "");
        this.setAttribute("athena", "favorite_loadingscreen", "");
        this.setAttribute("athena", "favorite_battlebus", "");
        this.setAttribute("athena", "favorite_dance", [danceMoves, "", "", "", "", ""]);
        this.setAttribute("athena", "favorite_victorypose", "");
        this.setAttribute("athena", "banner_color", "DefaultColor1");
        this.setAttribute("athena", "banner_icon", "StandardBanner1");
        
        this.setAttribute("athena", "level", 1);
        this.setAttribute("athena", "xp", 0);
        this.setAttribute("athena", "accountLevel", 1); // WHY ARE YOU NOT SNAKE CASE BUT EVERYTHING ELSE IS ?????
        this.setAttribute("athena", "book_level", 1);
        this.setAttribute("athena", "book_xp", 0);
        this.setAttribute("athena", "book_purchased", false);

        // /Script/FortniteGame.FortAthenaSeasonStats
        this.setAttribute("athena", "season", {
            "NumWins": 69,
            "NumHighBracket": 34,
            "NumLowBracket": 35
        });

        this.setAttribute("common_core", "mfa_enabled", true);
    }

    getProfile(profileId) {
        if (this.profiles[profileId] === undefined) {
            this.profiles[profileId] = {
                "items": {},
                "attributes": {},
                "revision": 0
            };
        }
        return this.profiles[profileId];
    }

    addItem(profileId, templateId, quantity, attributes) {
        attributes = attributes || {};
        quantity = quantity || 1;

        const id = randomId();
        this.getProfile(profileId).items[id] = {
            "templateId": templateId,
            "quantity": quantity,
            "attributes": attributes
        }

        return id;
    }

    setAttribute(profileId, name, value) {
        this.getProfile(profileId).attributes[name] = value;
    }
    
    setAttributeIndex(profileId, name, index, value) {
        this.getProfile(profileId).attributes[name][index] = value;
    }
    
    getAttribute(profileId, name) {
        return this.getProfile(profileId).attributes[name];
    }

    incrementRevision(profileId) {
        this.getProfile(profileId).revision++;
    }
    
    getRevision(profileId) {
        return this.getProfile(profileId).revision;
    }
}

module.exports = Account;