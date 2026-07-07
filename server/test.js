const http = require("http");

http.createServer((req, res) => {
  res.writeHead(200, {
    "Content-Type": "text/html"
  });

  res.end("<h1>Node Server Working</h1>");
}).listen(8000, () => {
  console.log("Running on 8000");
});