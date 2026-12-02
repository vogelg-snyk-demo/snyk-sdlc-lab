// Intentionally vulnerable demo app for the Snyk SDLC lab. Never deploy or run it.
const express = require('express');
const { exec } = require('child_process');
const _ = require('lodash');

const app = express();
app.use(express.json());

// Stand-in database so the SQL injection pattern is visible to Snyk Code.
const db = { query: (sql, cb) => cb(null, [{ sql }]) };

app.get('/user', (req, res) => {
  // SQL injection: user input is concatenated into the query.
  const sql = "SELECT * FROM users WHERE name = '" + req.query.name + "'";
  db.query(sql, (err, rows) => res.json(rows));
});

app.get('/ping', (req, res) => {
  // Command injection: user input is passed to a shell.
  exec('ping -c 1 ' + req.query.host, (err, stdout) => res.send(stdout));
});

app.get('/hello', (req, res) => {
  // Reflected cross-site scripting: user input is written into HTML.
  res.send('<h1>Hello ' + req.query.name + '</h1>');
});

app.post('/merge', (req, res) => {
  // lodash 4.17.15 has known prototype pollution issues.
  res.json(_.merge({}, req.body));
});

app.listen(3000);

app.get('/lookup', (req, res) => {
  require('child_process').exec('nslookup ' + req.query.host, (err, out) => res.send(out));
});
