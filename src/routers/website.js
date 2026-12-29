const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");

const router = express.Router();

router.get("/", (req, res) => {
    res.sendFile(path.resolve("./src/website/index.html"));
});

router.post("/create", (req, res) => {
    const email = req.body.email;
    const password = req.body.password;
    const username = req.body.username;
    
    if (email.length < 3)
        return res.send("Invalid E-Mail");

    if (password.length < 3)
        return res.send("Invalid Password");
    
    if (username.length < 3)
        return res.send("Invalid Username");

    const account = account_manager.createAccount(email, password, username);
    if (account === undefined)
        return res.send("Failed to create account");

    res.send("Created account!");
});

router.get("/admin", (req, res) => {
    const email = req.query.email;
    const password = req.query.password;

    const account = account_manager.getFromEmail(email);
    if (account === undefined) {
        return res.status(403).send();
    }
    
    if (password !== account.password)
        return res.status(403).send("Invalid Password");
    
    res.sendFile(path.resolve("./src/website/admin.html"));
});

router.get("/reset", (req, res) => {
    const email = req.query.email;
    const password = req.query.password;
    
    const account = account_manager.getFromEmail(email);
    if (account === undefined) {
        return res.status(403).send();
    }
    
    if (password !== account.password)
        return res.status(403).send("Invalid Password");

    account.reset();
    account.save();
    res.status(200).send();
});

module.exports = router;