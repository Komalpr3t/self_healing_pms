const http = require("http");
const { createController } = require("./controller");

const PORT = process.env.PORT || 5000;
const handler = createController();

const server = http.createServer(handler);

server.listen(PORT, () => {
    console.log(`Self-healing controller running on port ${PORT}`);
});
