const https = require('https');
const fs = require('fs');
const express = require('express');
const path = require('path');

const PORT = 3389;

const app = express();

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, x-api-key");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  next();
});

//app.use('/app', express.static('app', {"maxAge": 86400000}));
app.use('/app', express.static('app'));

//app.use('/static', express.static('static'));

function single_page_app(req, res){
    res.sendFile("app/index.html", { root: path.join(__dirname) });
}

app.use(/\/app\/vm.*/, single_page_app);


try {
    const options = {
        key: fs.readFileSync('/etc/ssl/private/apache-selfsigned.key'),
        cert: fs.readFileSync('/etc/ssl/certs/apache-selfsigned.crt')
    };
    https.createServer(options, app).listen(PORT, () => {
        console.log('HTTPS server running on port 3389');
    });
}
catch (e) {
    console.error("Error starting HTTPS server:", e);
}
