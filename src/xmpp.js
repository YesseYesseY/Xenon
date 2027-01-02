const net = require("net");
const { XMLParser } = require("fast-xml-parser");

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

function xmppMessage(type, payload) {
    return `<message from="xmpp-admin@prod.ol.epicgames.com"><body>${JSON.stringify({
        "type": type,
        "payload": payload,
        "timestamp": new Date().toISOString()
    })}</body></message>`;
}

class XmppClient {
    /**
     * @param {net.Socket} socket 
     */
    constructor(socket, accountId) {
        this.socket = socket;
        this.accountId = accountId;
    }

    xmppFriendAdded(friendData) {
        this.socket.write(xmppMessage("com.epicgames.friends.core.apiobjects.Friend", friendData));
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
                    const accountId = iq["query"]["username"];
                    console.log(`XMPP Auth from ${accountId}`);
                    xmpp_clients[accountId] = new XmppClient(socket);
                    socket.write(xmppAuthSuccess())
                } else if (iq["ping"] !== undefined) {
                    console.log("Ping!")
                    socket.write(xmppPong());
                } else {
                    console.log(xmlStr);
                }
            } else if (xmlTags.includes("presence")) {

            } else {
                console.log(xmlStr);
            }
        });

        socket.on("close", () => {
            console.log("Client Disconnected!");
        });

        socket.on("error", () => {
        })
    })

    server.listen(5222, "127.0.0.1", () => {
        console.log("Xenon XMPP listening on port 5222!");
    });
}

module.exports = {xmpp_clients, startXmppServer};