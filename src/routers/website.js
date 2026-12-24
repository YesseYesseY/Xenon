const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");

const router = express.Router();

router.get("/website", (req, res) => {
    res.sendFile(path.resolve("./Src/website/index.html"));
});

router.post("/website/create", (req, res) => {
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

module.exports = router;