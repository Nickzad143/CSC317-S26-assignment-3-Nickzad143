// Name: Esmatullah Nickzad
// Student ID: 924713254
// GitHub: https://github.com/Nickzad143

const express = require("express"); // import express framework
const path = require("path");      // import path module

const app = express();        // create server
app.use(express.static(path.join(__dirname, "public")));// server static files form public folder

app.get("/", (req, res) => { // handle homepage request
  res.sendFile(path.join(__dirname, "public", "index.html")); // send index.html file
});

app.listen(4000, () => { // start server on port 4000
console.log("Server running: http://localhost:4000"); // show server link
});