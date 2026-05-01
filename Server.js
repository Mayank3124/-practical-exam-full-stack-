// server.js

const http = require("http");
const fs = require("fs");
const os = require("os");

const PORT = 3000;
const LOG_FILE = "visitors.log";
const BACKUP_FILE = "backup.log";

// Helper: Send JSON response
function sendJSON(res, statusCode, data) {
    res.writeHead(statusCode, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data, null, 2));
}

// Helper: Send text response
function sendText(res, statusCode, data) {
    res.writeHead(statusCode, { "Content-Type": "text/plain" });
    res.end(data);
}

const server = http.createServer((req, res) => {
    const { method, url } = req;

    // ROUTE 1: GET /updateUser
    if (method === "GET" && url === "/updateUser") {
        const timestamp = new Date().toISOString() + "\n";

        fs.appendFile(LOG_FILE, timestamp, (err) => {
            if (err) {
                return sendJSON(res, 500, { error: "Failed to write log" });
            }
            sendJSON(res, 200, { message: "Visitor logged", time: timestamp });
        });
    }

    // ROUTE 2: GET /savelog
    else if (method === "GET" && url === "/savelog") {
        fs.readFile(LOG_FILE, "utf-8", (err, data) => {
            if (err) {
                return sendJSON(res, 500, { error: "Failed to read log" });
            }
            sendText(res, 200, data);
        });
    }

    // ROUTE 3: POST /backup
    else if (method === "POST" && url === "/backup") {
        fs.readFile(LOG_FILE, "utf-8", (err, data) => {
            if (err) {
                return sendJSON(res, 500, { error: "Failed to read log" });
            }

            fs.writeFile(BACKUP_FILE, data, (err) => {
                if (err) {
                    return sendJSON(res, 500, { error: "Backup failed" });
                }
                sendJSON(res, 200, { message: "Backup created successfully" });
            });
        });
    }

    // ROUTE 4: GET /clearlog
    else if (method === "GET" && url === "/clearlog") {
        fs.writeFile(LOG_FILE, "", (err) => {
            if (err) {
                return sendJSON(res, 500, { error: "Failed to clear log" });
            }
            sendJSON(res, 200, { message: "Log cleared" });
        });
    }

    // ROUTE 5: GET /serverinfo
    else if (method === "GET" && url === "/serverinfo") {
        const info = {
            hostname: os.hostname(),
            platform: os.platform(),
            architecture: os.arch(),
            cpuCores: os.cpus().length,
            totalMemory: os.totalmem(),
            freeMemory: os.freemem(),
            uptime: os.uptime()
        };

        sendJSON(res, 200, info);
    }

    // DEFAULT ROUTE
    else {
        sendJSON(res, 404, { error: "Route not found" });
    }
});

// Start server
server.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
});
