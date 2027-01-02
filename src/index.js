const express = require("express");
const path = require("path");
const { startXmppServer } = require("./xmpp");

function startServer() {
    const app = express();
    const port = 3551; // I don't wanna recompile my redirect with a new port
    
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    const buildRegex = /\+\+Fortnite\+Release-([a-zA-Z0-9.]+)-CL-([0-9]+)/;

    app.use((req, res, next) => {
        const userAgent = req.headers["user-agent"];
        if (userAgent === undefined) {
            return next();
        }

        const yes =  userAgent.match(buildRegex);
        
        if (yes !== null && yes.length == 3) {
            let season = Math.floor(yes[1]);
            if (isNaN(season)) {
                switch (yes[2]) { // TODO: This probably doesn't need to be a switch it can prob be done with  >= and <= but the only "Cert" version build I have is 2.3 rn.
                    case "3847564":
                        season = 2;
                        break;
                    default:
                        season = 1;
                        console.log("Couldn't get season number");
                        break;
                }
            }
            req.fortBuild = {
                "raw": yes[0],
                "version": yes[1],
                "cl": yes[2],
                "season": season
            };
        }

        // console.log(req.fortBuild);

        next();
    });
    
    app.use("/website", require("./routers/website"));
    app.use("/account", require("./routers/account"));
    app.use("/waitingroom", require("./routers/waitingroom"));
    app.use("/fortnite", require("./routers/fortnite"));
    app.use("/lightswitch", require("./routers/lightswitch"));
    app.use("/eulatracking", require("./routers/eulatracking"));
    app.use("/content", require("./routers/content"));
    app.use("/datarouter", require("./routers/datarouter"));
    app.use("/friends", require("./routers/friends"));
    app.use("/party", require("./routers/party"));
    app.use("/fortnite/api/cloudstorage", require("./routers/cloudstorage"));
    app.use("/fortnite/api/storefront", require("./routers/storefront"));
    app.use("/fortnite/api/game/v2/profile", require("./routers/profile"));
    app.use("/api/v1/events", require("./routers/events"));
    
    app.get("/images/:name", (req, res) => {
        res.sendFile(path.resolve(`./images/${req.params.name}`));
    });

    app.use((req, res, next) => {
        console.log(`[${req.method}] ${req.path}`);
    });
    
    app.listen(port, () => {
        console.log(`Xenon backend listening on port ${port}`);
        startXmppServer();
    });
}

function addCoolStuffs() {
    // https://stackoverflow.com/questions/563406/how-to-add-days-to-date
    Date.prototype.addDays = function(days) {
        const date = new Date(this.valueOf());
        date.setDate(date.getDate() + days);
        return date;
    }
}

addCoolStuffs();
startServer();