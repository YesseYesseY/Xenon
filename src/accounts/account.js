const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

class Account {
    constructor() {
        this.email = "";
        this.password = "";
        this.username = "";
        this.account_id = "";
    }

    /**
     * @returns {Account}
     */
    static fromJson(json) {
        return Object.assign(new Account(), json);
    }
 
    static new(email, password, username) {
        const account = new Account();
        account.email = email;
        account.password = password;
        account.username = username;
        account.account_id = crypto.randomBytes(16).toString("hex");
        return account;
    }

    save() {
        fs.writeFileSync(path.join(global.AccountsPath, `${this.username}.json`), JSON.stringify(this));
    }
}

module.exports = Account;