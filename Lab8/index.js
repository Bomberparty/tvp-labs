const express = require("express");
const { Sequelize, DataTypes } = require("sequelize");
const cors = require("cors");
require("dotenv").config();
const app = express();

// Настройка CORS
app.use(
    cors({
        origin: "http://localhost:3000",
        optionsSuccessStatus: 200,
    }),
);

app.use(function (req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET, PUT, POST");
  res.header(
      "Access-Control-Allow-Headers",
      "Origin, X-Requested-With, Content-Type, Accept",
  );
  next();
});

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: "mssql",
        dialectModule: require("tedious"),
    },
);

const Book = sequelize.define(
    "Book",
    {
        returnDate: {
            type: DataTypes.DATE,
            allowNull: false,
        },
        holder: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        title: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        publisher: {
            type: DataTypes.STRING,
            allowNull: true,
        },
        year: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        authors: {
            type: DataTypes.STRING, 
            allowNull: false,
        },
    },
    {
        timestamps: false,
    },
);

sequelize
    .sync()
    .then(() => console.log("Database synced successfully"))
    .catch((err) => console.error("Error syncing database:", err));

app.set("view engine", "pug");
app.use(express.static("public")); 
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.render("index");
});

app.get("/api/books", async (req, res) => {
    try {
        const books = await Book.findAll();
        const parsedBooks = books.map((book) => ({
            ...book.toJSON(),
            authors: JSON.parse(book.authors), // Парсим строку в массив
        }));
        res.json(parsedBooks);
    } catch (err) {
        console.error("Error fetching books:", err);
        res.status(500).json({ error: "Server error", details: err.message });
    }
});

app.post("/api/books", async (req, res) => {
    try {
        const { returnDate, holder, title, publisher, year, authors } =
            req.body;
        const authorArray =
            typeof authors === "string"
                ? authors.split(",").map((a) => a.trim())
                : authors;
        const newBook = await Book.create({
            returnDate,
            holder,
            title,
            publisher: publisher || null,
            year: year ? parseInt(year) : null,
            authors: JSON.stringify(authorArray), 
        });
        res.json({
            ...newBook.toJSON(),
            authors: JSON.parse(newBook.authors), 
        });
    } catch (err) {
        console.error("Error creating book:", err);
        res.status(400).json({ error: "Bad request", details: err.message });
    }
});

app.put("/api/books/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { returnDate, holder, title, publisher, year, authors } =
            req.body;
        const book = await Book.findByPk(id);
        if (!book) {
            return res.status(404).json({ error: "Book not found" });
        }
        const authorArray =
            typeof authors === "string"
                ? authors.split(",").map((a) => a.trim())
                : authors;
        await book.update({
            returnDate,
            holder,
            title,
            publisher: publisher || null,
            year: year ? parseInt(year) : null,
            authors: JSON.stringify(authorArray),
        });
        res.json({
            ...book.toJSON(),
            authors: JSON.parse(book.authors),
        });
    } catch (err) {
        console.error("Error updating book:", err);
        res.status(400).json({ error: "Bad request", details: err.message });
    }
});

app.delete("/api/books/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const book = await Book.findByPk(id);
        if (!book) {
            return res.status(404).json(null);
        }
        await book.destroy();
        res.sendStatus(204);
    } catch (err) {
        console.error("Error deleting book:", err);
        res.status(500).json({ error: "Server error", details: err.message });
    }
});

app.listen(3000, () => {
    console.log("Server is running on http://localhost:3000");
});
