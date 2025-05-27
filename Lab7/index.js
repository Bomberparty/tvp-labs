const express = require("express");
const path = require("path");
const cors = require("cors");
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Serve static files from the 'public' directory
app.use(express.static(path.join(__dirname, "public")));

// In-memory array to store books
let books = [
    {
        returnDate: "2023-10-01",
        holder: "Иванов И.И.",
        title: "JavaScript: Сильные стороны",
        publisher: "Питер",
        year: 2020,
        authors: ["Дуглас Крокфорд"],
    },
    {
        returnDate: "2023-10-15",
        holder: "Петрова А.А.",
        title: "Чистый код",
        publisher: "Манн, Иванов и Фербер",
        year: 2018,
        authors: ["Роберт Мартин"],
    },
];

// GET endpoint to retrieve all books
app.get("/api/books", (req, res) => {
    res.json(books);
});

// POST endpoint to add a new book
app.post("/api/books", (req, res) => {
    if (
        !req.body ||
        !req.body.title ||
        !req.body.holder ||
        !req.body.returnDate
    ) {
        return res.status(400).send("Missing required fields");
    }

    const newBook = {
        returnDate: req.body.returnDate,
        holder: req.body.holder,
        title: req.body.title,
        publisher: req.body.publisher || "",
        year: req.body.year ? parseInt(req.body.year) : null,
        authors: req.body.authors
            ? req.body.authors.split(",").map((a) => a.trim())
            : [],
    };

    books.push(newBook);
    res.json(newBook);
});

app.use(
    cors({
        origin: false,
    }),
);

// Start the server
app.listen(3000, () => {
    console.log("Server is running on http://localhost:3000");
});
