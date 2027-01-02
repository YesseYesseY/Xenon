const net = require("net");
const { XMLParser } = require("fast-xml-parser");
const account_manager = require("./accounts/account_manager");

function escapeXml(str) {
    return str.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot").replaceAll("'", "&apos;");    
}

function jidToAccountId(jid) {
    jid = jid || "";
    const atIdx = jid.indexOf("@");
    if (atIdx === -1) {
        return undefined;
    }

    return jid.substring(0, atIdx);
}

function xmppStartStream() {
    return '<?xml version="1.0"?><stream:stream from="prod.ol.epicgames.com" version="1.0" xmlns="jabber:client" xmlns:stream="http://etherx.jabber.org/streams">'
}

function xmppFeatures() {
    return "<stream:features/>";
}

function xmppAuthSuccess() {
    return '<iq type="result" id="_xmpp_auth1"/>';
}

function xmppPong() {
    return '<iq type="result"><ping xmlns="urn:xmpp:ping"/></iq>'; // Ping in the center of iq so it skips to PingStrophe
}

function xmppMessage(type, payload, from) {
    from = from || "xmpp-admin@prod.ol.epicgames.com";
    return `<message from="${from}"><body>${JSON.stringify({
        "type": type,
        "payload": payload,
        "timestamp": new Date().toISOString()
    })}</body></message>`;
}

class XmppClient {
    /**
     * @param {net.Socket} socket 
     */
    constructor(socket, xml) {
        this.socket = socket;

        const query = xml["iq"]["query"];
        this.accountId = query["username"];
        this.account = account_manager.getFromId(this.accountId);

        this.resource = query["resource"];

        console.log(`New XMPP Client "${this.account.username}"`);
    }

    xmppFriendAdded(friendData) {
        this.socket.write(xmppMessage("com.epicgames.friends.core.apiobjects.Friend", friendData));
    }

    xmppFriendRemoved(accountId, reason) {
        this.socket.write(xmppMessage("com.epicgames.friends.core.apiobjects.FriendRemoval", {
            "accountId": accountId,
            "reason": reason // "REJECTED", "DELETED", "ABORTED", 
        }));
    }

    getJID(domainPrefix) {
        domainPrefix = domainPrefix || "";
        return `${this.accountId}@${domainPrefix}prod.ol.epicgames.com/${this.resource}`;
    }

    xmppPresence(from, presenceData) {
        const show = presenceData["show"] === undefined ? "" : `<show>${presenceData["show"]}</show>`;
        this.socket.write(`<presence from="${from}">${show}<status>${presenceData["status"]}</status></presence>`);
    }

    xmppPresenceOffline(from) {
        this.socket.write(`<presence from="${from}" type="unavailable"/>`);
    }

    xmppPrivateMessage(from, body) {
        this.socket.write(`<message from="${from}" to="${this.getJID()}" type="chat"><body>${escapeXml(body)}</body></message>`);
    }
}

/**
 * @type {Object.<string, XmppClient>}
 */
const xmpp_clients = {};

function startXmppServer() {
    const xmlParser = new XMLParser({
        ignoreAttributes: false
    })

    // TODO:
    //  - Doesn't work on builds with libjingle instead of libstrophe

    const server = net.createServer((socket) => {
        console.log("Client Connected!");

        socket.on("data", (data) => {
            const xmlStr = data.toString();
            const xml = xmlParser.parse(xmlStr);
            const xmlTags = Object.keys(xml);

            if (xmlTags.includes("stream:stream")) {
                socket.write(xmppStartStream());
                socket.write(xmppFeatures());
            } else if (xmlTags.includes("iq")) {
                const iq = xml["iq"];
                const iqId = iq["@_id"];
                
                if (iqId === "_xmpp_auth1") {
                    socket.xmppClient = new XmppClient(socket, xml);;
                    xmpp_clients[socket.xmppClient.accountId] = socket.xmppClient;
                    socket.write(xmppAuthSuccess())
                } else if (iq["ping"] !== undefined) {
                    console.log("Ping!")
                    socket.write(xmppPong());
                } else {
                    console.log(xmlStr);
                }
            } else if (xmlTags.includes("presence")) {
                const xmppClient = socket.xmppClient;
                const friendIds = Object.keys(socket.xmppClient.account.friends);
                friendIds.forEach(friendId => {
                    const friendXmppClient = xmpp_clients[friendId];
                    if (friendXmppClient === undefined) {
                        return;
                    }
                    friendXmppClient.xmppPresence(xmppClient.getJID(), xml["presence"]);
                });
            } else if (xmlTags.includes("message")) {
                const messages = Array.isArray(xml["message"]) ? xml["message"] : [xml["message"]];
                messages.forEach(message => {
                    const messageType = message["@_type"];

                    const myJid = socket.xmppClient.getJID();
                    const toId = jidToAccountId(message["@_to"]);
                    const toXmppClient = xmpp_clients[toId];
                    if (messageType === "chat") {
                        if (toXmppClient !== undefined) {
                            toXmppClient.xmppPrivateMessage(myJid, message["body"]);
                        }
                    } else {
                        const body = message["body"];
                        try {
                            const bodyJson = JSON.parse(body);
                            const type = bodyJson.type;

                            toXmppClient.socket.write(xmppMessage(type, bodyJson.payload, myJid));
                        } catch (error) {
                            console.log(error);
                            console.log(xml);
                        }
                    }
                })
            } else {
                console.log(xmlStr);
            }
        });

        socket.on("close", () => {
            console.log("Client Disconnected!");

            const xmppClient = socket.xmppClient;
            delete xmppClient[xmppClient];

            const friendIds = Object.keys(socket.xmppClient.account.friends);
            friendIds.forEach(friendId => {
                const friendXmppClient = xmpp_clients[friendId];
                if (friendXmppClient === undefined) {
                    return;
                }
                friendXmppClient.xmppPresenceOffline(xmppClient.getJID());
            });
        });

        socket.on("error", () => {});
    })

    server.listen(5222, "127.0.0.1", () => {
        console.log("Xenon XMPP listening on port 5222!");
    });
}

module.exports = {xmpp_clients, startXmppServer};