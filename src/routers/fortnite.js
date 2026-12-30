const express = require("express");
const path = require("path");
const account_manager = require("../accounts/account_manager");
const builds_data = require("../../config/builds.json");

const router = express.Router();

router.post("/api/game/v2/tryPlayOnPlatform/account/:accountId", (req, res) => {
    res.send("true"); // 2.3 0x7752f0
});

// QueryGameAccess
router.get("/api/game/v2/enabled_features", (req, res) => {
    // 0x286fee0
    res.json([]); // Array of strings?
});

// QueryTheaterList - Required on old builds before BR became priority
router.get("/api/game/v2/world/info", (req, res) => {
    // /Script/FortniteGame.FortActiveTheaterInfo
    res.json({
        "Theaters": [],
        "Missions": [],
        "MissionAlerts": [],
    });
});

router.get("/api/receipts/v1/account/:accountId/receipts", (req, res) => {
    res.json([]); // TODO: Find where this is, i just guessed an array
});

// FindFriendSession
router.get("/api/matchmaking/session/findPlayer/:accountId", (req, res) => {
    res.json([]); // TODO idk
});

// GetUserPrivilege 
router.get("/api/versioncheck", (req, res) => {
    // "NO_UPDATE", "NOT_ENABLED", "SOFT_UPDATE", "HARD_UPDATE", 
    res.json({
        "type": "NO_UPDATE"
    })
});

// GetUserPrivilege 
router.get("/api/v2/versioncheck/:platform", (req, res) => {
    // "NO_UPDATE", "NOT_ENABLED", "SOFT_UPDATE", "HARD_UPDATE", "APP_REDIRECT"
    res.json({
        "type": "NO_UPDATE"
    })
});

// Returns /Script/ScheduledEvents.CalendarDownload
router.get("/api/calendar/v1/timeline", (req, res) => {
    const farInTheFuture = new Date(0xDFFFFFFFFFFF).toISOString();
    const farInThePast = new Date(0).toISOString();
    const now = new Date().toISOString();

    const events = [];
    
    if (req.fortBuild !== undefined) {
        let version = req.fortBuild.version;
        let season = req.fortBuild.season;

        if (builds_data.buildSpecific[version] !== undefined) {
            builds_data.buildSpecific[version].events.forEach(e => {
                events.push({
                    "EventType": e,
                    "ActiveUntil": farInTheFuture
                });
            });
        }

        if (builds_data.seasonSpecific[season] !== undefined) {
            builds_data.seasonSpecific[season].events.forEach(e => {
                events.push({
                    "EventType": e,
                    "ActiveUntil": farInTheFuture
                });
            });
        }
    }

    // Channels:
    //  - client-events
    //    - State Struct: /Script/FortniteGame.FortClientEventsState
    //  - client-matchmaking
    //    - State Struct: /Script/FortniteGame.FortMatchmakingEventsState

    // /Script/FortniteGame.FortClientEventsState
    // This ^ is what State: {} should return I'm 99% sure. 
    res.json({
        "CurrentTime": now,
        // NOTE: Added sometime between 2.3 and 10.40
        // "EventsTimeOffsetHrs": 0,
        // "CacheIntervalMins": 60,
        "Channels": {
            "client-events": {
                "CacheExpire": farInTheFuture,
                "States": [
                    {
                        "ValidFrom": farInThePast,
                        "ActiveEvents": events,
                        "State": {
                            // /Script/FortniteGame.FortRotationalContentEventsState
                            "ActiveStorefronts": [
                                "BRDailyStorefront",
                                "BRWeeklyStorefront"
                            ],
                            "ActiveEventFlags": [
                                // todo?
                            ],
                            "EventNamedWeights": {
                                // ???
                            },
                            "ExpirationTimes": [
                                // ???
                            ],

                            // /Script/FortniteGame.FortClientEventsState
                            "SeasonNumber": req.fortBuild.season,
                            "SeasonTemplateId": `AthenaSeason:AthenaSeason${req.fortBuild.season}`,
                            "MatchXpBonusPoints": 69.0, // Bonus XP Event, 1.0 = 1%, 5.0 = 5%.
                            "SeasonBegin": farInThePast,
                            "SeasonEnd": farInTheFuture,
                            "SeasonDisplayedEnd": farInTheFuture,
                            "WeeklyStoreEnd": farInTheFuture,
                            "StwEventStoreEnd": farInTheFuture,
                            "StwWeeklyStoreEnd": farInTheFuture
                        }
                    }
                ],
            },
            "client-matchmaking": {
                "CacheExpire": farInTheFuture,
                "States": [
                    {
                        "ValidFrom": farInThePast,
                        "ActiveEvents": [],
                        "State": {
                            // /Script/FortniteGame.FortMatchmakingEventsState
                            "Region": {
                                "XENON": {
                                    "bDuosEnabled": true,
                                    "bFiftyFiftyEnabled": true,
                                    "EventFlagsForcedOn": [],
                                    "EventFlagsForcedOff": []
                                }
                            }
                        }
                    }
                ],
            }
        }
    });
});

router.get("/api/game/v2/twitch/:accountId", (req, res) => {
    // 0x7854d0
    res.json([]);
});

// I wouldn't make my worst enemy try to reverse this...
router.get("/api/stats/accountId/:accountId/bulk/window/:windowId", (req, res) => {
    // FString::Printf(L"%s.%s.m0.p%d", StatName, "pc", playlistId);
    // [statName].pc.m0.p[playlistId]

    // Okay so all the stats are stored like "GameplayStat.BR.PlaceTop1"
    // But then it replaces all "." with "_"
    // Then it removes "GameplayStat_"
    // Why not just store it as PlaceTop1???

    // Also fun fact, I have no idea wher they cut off "GameplayStat."
    // Because when I found out they replace . with _ i decided hey what else kind of bs are they doing
    // and tried cutting off "GameplayStat." when it didn't work and it works.
    const statNames = [
        "BR_PlaceTop1",
        "BR_PlaceTop3",
        "BR_PlaceTop5",
        "BR_PlaceTop6",
        "BR_PlaceTop10",
        "BR_PlaceTop12",
        "BR_PlaceTop25",
        "BR_Kills",
        "BR_MatchesPlayed",
        "BR_MinutesPlayed",
    ];

    const ret = [];
    statNames.forEach(s => {
        ret.push({
            "name": `${s}.pc.m0.p2`, // Solo
            "value": 2
        }, {
            "name": `${s}.pc.m0.p10`, // Duo
            "value": 10
        }, {
            "name": `${s}.pc.m0.p9`, // Squads
            "value": 9
        });
    })

    ret.push({
        "name": "BR_LastModified.pc.m0.p2",
        "value": 1500984000 // Math.floor(new Date().valueOf() / 1000)
    }, {
        "name": "BR_LastModified.pc.m0.p10",
        "value": 1500984000 // Math.floor(new Date().valueOf() / 1000)
    }, {
        "name": "BR_LastModified.pc.m0.p9",
        "value": 1500984000 // Math.floor(new Date().valueOf() / 1000)
    });
    res.json(ret);
});

// NOTE: Leaderboard looks just as annoying as stats

module.exports = router;