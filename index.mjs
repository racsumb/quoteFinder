import express from 'express';
import mysql from 'mysql2/promise';

const app = express();

// Set up Express to use EJS and serve static files from the public folder
app.set("view engine", "ejs");
app.use(express.static("public"));

// 1. Setting up database connection pool
const pool = mysql.createPool({
    host: "x71wqc4m22j8e3ql.cbetxkdyhwsb.us-east-1.rds.amazonaws.com",
    user: "g8jk99mgknzf971w",
    password: "ktfty3h8uvuxniio",
    database: "btydvrc48t56yv9c",
    connectionLimit: 10,
    waitForConnections: true
});

// Database test route
app.get("/dbTest", async (req, res) => {
    try {
        let sql = "SELECT CURDATE()";
        const [rows] = await pool.query(sql);
        res.send(rows);
    } catch (err) {
        console.error("Database connection failed:", err);
        res.send("Database connection failed. Check your console for details.");
    }
}); // /dbTest

// Home Route
app.get('/', async (req, res) => {
    try {
        // fetch authors for the dropdown (alphabetical order by last name)
        const authorSql = "SELECT authorId, firstName, lastName FROM q_authors ORDER BY lastName";
        const [authors] = await pool.query(authorSql);

        // fetch distinct categories for the dropdown (alphabetical order)
        const categorySql = "SELECT DISTINCT category FROM q_quotes ORDER BY category";
        const [categories] = await pool.query(categorySql);

        // render the index view and pass the database data into it
        res.render("index", { authors: authors, categories: categories });
    } catch (err) {
        console.error(err);
        res.send("Error loading the home page.");
    }
});

// Keyword route
app.get('/searchByKeyword', async (req, res) => {
    try {
        let keyword = req.query.keyword;
        let sql = `SELECT quote, authorId, firstName, lastName 
                   FROM q_quotes 
                   NATURAL JOIN q_authors 
                   WHERE quote LIKE ?`;
        let sqlParams = [`%${keyword}%`];
        
        const [rows] = await pool.query(sql, sqlParams);
        res.render("results", { quotes: rows, title: "Keyword Search Results" });
    } catch (err) {
        console.error(err);
        res.send("Error processing keyword search.");
    }
});

// Author Route
app.get('/searchByAuthor', async (req, res) => {
    try {
        let userAuthorId = req.query.authorId;
        let sql = `SELECT quote, authorId, firstName, lastName 
                   FROM q_quotes 
                   NATURAL JOIN q_authors 
                   WHERE authorId = ?`;
        let sqlParams = [userAuthorId];
        
        const [rows] = await pool.query(sql, sqlParams);
        res.render("results", { quotes: rows, title: "Author Search Results" });
    } catch (err) {
        console.error(err);
        res.send("Error processing author search.");
    }
});

// Category route
app.get('/searchByCategory', async (req, res) => {
    try {
        let category = req.query.category;
        let sql = `SELECT quote, authorId, firstName, lastName 
                   FROM q_quotes 
                   NATURAL JOIN q_authors 
                   WHERE category = ?`;
        let sqlParams = [category];
        
        const [rows] = await pool.query(sql, sqlParams);
        res.render("results", { quotes: rows, title: "Category Search Results" });
    } catch (err) {
        console.error(err);
        res.send("Error processing category search.");
    }
});

// Likes Route
app.get('/searchByLikes', async (req, res) => {
    try {
        let minLikes = parseInt(req.query.minLikes);
        let maxLikes = parseInt(req.query.maxLikes);

        let sql = `SELECT quote, authorId, firstName, lastName, likes 
                   FROM q_quotes 
                   NATURAL JOIN q_authors 
                   WHERE likes BETWEEN ? AND ?
                   ORDER BY likes DESC`;
        
        let sqlParams = [minLikes, maxLikes];
        
        const [rows] = await pool.query(sql, sqlParams);
        res.render("results", { quotes: rows, title: `Quotes with ${minLikes} - ${maxLikes} Likes` });
    } catch (err) {
        console.error(err);
        res.send("Error processing likes search.");
    }
});


// Modal
app.get('/api/author/:id', async (req, res) => {
    try {
        let authorId = req.params.id;
        let sql = `SELECT * FROM q_authors WHERE authorId = ?`;
        
        const [rows] = await pool.query(sql, [authorId]);
        res.send(rows);
    } catch (err) {
        console.error(err);
        res.send({ error: "Could not fetch author data" });
    }
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Quote Finder server is running on port ${PORT}`);
});