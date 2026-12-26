const express = require("express");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const router = express.Router();

const hotfix_path = path.resolve("./hotfix");
const system_return = [];

const files = fs.readdirSync(hotfix_path);

files.forEach((f) => {
    const filePath = path.join(hotfix_path, f);
    const fileContent = fs.readFileSync(filePath);

    system_return.push({
        // I have no idea what hash "hash" is using but existence of "hash256" makes me just guess sha1
        "hash": crypto.createHash("sha1").update(fileContent).digest("hex"),
        "hash256": crypto.createHash("sha256").update(fileContent).digest("hex"),
        "uniqueFilename": f,
        "filename": f,
        "length": fileContent.length,
        "URL": ""
    })
});

// EnumerateFiles
router.get("/system", (req, res) => {
    // I don't get why they sometimes internally wrap the return values around an object, like this endpoint
    // This wraps the return around "{\"files\":" and "}" but idk they probably have a valid reason
    res.json(system_return);
});

router.get("/system/:fileName", (req, res) => {
    const filePath = path.join(hotfix_path, req.params.fileName);
    if (!fs.existsSync(filePath)) {
        return res.status(404).send();
    }

    res.sendFile(filePath);
});

router.get("/user/:accountId", (req, res) => {
    res.json([]);
});

module.exports = router;
