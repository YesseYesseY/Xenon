const fs = require("fs");
const path = require("path");
const Account = require("./account");

let data_path = process.env.APPDATA;
if (data_path === undefined)
    data_path = path.resolve("./Data");
else
    data_path = path.join(data_path, "Xenon");

if (!fs.existsSync(data_path))
    fs.mkdirSync(data_path);

const account_path = path.join(data_path, "Accounts");
if (!fs.existsSync(account_path))
    fs.mkdirSync(account_path);

global.DataPath = data_path;
global.AccountsPath = account_path;

class AccountManager {
    constructor() {
        this.accounts = [];

        const files = fs.readdirSync(global.AccountsPath);

        files.forEach((f) => {
            const account = Account.fromJson(JSON.parse(fs.readFileSync(path.join(global.AccountsPath, f))));
            this.accounts.push(account);
            console.log(`Loaded account "${account.username}"`);
        });
    }

    canCreateAccount(email, username) {
        for (let i = 0; i < this.accounts.length; i++) {
            if (this.accounts[i].email === email)
                return false;

            if (this.accounts[i].username === username)
                return false;
        }
        return true;
    }

    createAccount(email, password, username) {
        email = email.toLowerCase();
        
        if (!this.canCreateAccount(email, username))
            return undefined;

        const account = Account.new(email, password, username);
        this.accounts.push(account);
        account.save();
        
        console.log(`Created account "${account.username}"`);
        return account;
    }

    getFromEmail(email) {
        email = email.toLowerCase();

        for (let i = 0; i < this.accounts.length; i++) {
            if (this.accounts[i].email === email)
                return this.accounts[i];
        }
        return undefined;
    }
    
    getFromName(name) {
        for (let i = 0; i < this.accounts.length; i++) {
            if (this.accounts[i].username === name)
                return this.accounts[i];
        }
        return undefined;
    }
    
    getFromId(account_id) {
        for (let i = 0; i < this.accounts.length; i++) {
            if (this.accounts[i].account_id === account_id)
                return this.accounts[i];
        }
        return undefined;
    }
}

module.exports = new AccountManager();