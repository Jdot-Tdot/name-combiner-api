const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = 3000;
const sqlite3 = require('sqlite3').verbose();

app.use(express.json())

/* SQLite Setup */
const dbPath = path.join(__dirname, 'name-api-database.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if(err) {console.log("Failed to connect to database",err); process.exit(1)}
    else console.log("Connected to database");
});

const name_making = (name1, name2) => {

    const combo1 = name1 + name2
    const combo2 = name2 + name1
    const combo3 = name1[0] + name2.slice(1)
    const combo4 = name2[0] + name1.slice(1)

    return [combo1, combo2, combo3, combo4]

};

db.serialize( () => {
db.run(`
    CREATE TABLE IF NOT EXISTS name_combine (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name1 TEXT NOT NULL,
      name2 TEXT NOT NULL,
      names TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);}
)

app.get("/api/combine", (req, res) => {
    // extract the query string params (name1, name2)
    const nameOne = req.name1//.toString().toLowerCase();
    const nameTwo = req.name2//.toString().toLowerCase();
    let score = 4.0

    var result = {
        name1:nameOne,
        name2:nameTwo,
        results:[]
    }
    // compute combinations (string manipulation)
    const object_results = name_making(nameOne, nameTwo).map((the_name, index), () => {
       return {id:index, name:the_name, goodness:Math.round(Math.random()*50)/10}
    })
    // create an array of results:
    //"results" : [{"id": 1, "name": "jobob", "goodness":0.1}]
    // probably could do a map funciton
    result.results.push(...object_results)


    // send back the response with the data
    const filePath = path.join(__dirname, "logs/output.log")
    fs.appendFile(filePath,`${Date().toString()} : names: ${nameOne}, ${nameTwo} - combining: whaterver - avgScore: ${score} \n`, (err)=> (console.log(err)))
    res.json(result)
});

// plural version of the noun, gets ALL of the entities per API conventions
app.get( "/api/names", (req, res) => {

    // retreive all the names from the name_combine table
    db.all("SELECT * FROM name_combinations ORDER BY created_at DESC", [], (err, rows) => {
        if(err) res.status(500).json({error: err.message})
            // send them back a json array if it is successful
        res.json(rows)
    })
})

// Create a name combination in the table
app.post("/api/names", (req, res) => {
    // extract the data from the req
    const name1 = 'john'
    const name2 = 'bob'
    const names = "['johnbob', 'other', 'otehr2']"

    // insert the new row into database
    db.run(`
        INSERT INTO name_combine (name1, name2, names) VALUES (?,?,?)
    `,
    [name1, name2, names],
    (err) => {err ? console.log("Had an error: ", err) : console.log("inserted rows")})
    res.sendStatus(200)
})

app.listen(PORT, ()=> {console.log(`Server started on http://localhost:${PORT} ...`)})