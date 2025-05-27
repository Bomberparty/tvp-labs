const express = require('express');
const { Sequelize, DataTypes } = require('sequelize');
const cors = require('cors');
require('dotenv').config();
const app = express();

app.use(
    cors({
        origin: false,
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


// Database connection to MSSQL Server
const sequelize = new Sequelize(process.env.DB_NAME, process.env.DB_USER, process.env.DB_PASSWORD, {
  host: process.env.DB_HOST,
  dialect: 'mssql',
  dialectModule: require('tedious'),
});

// Define the Book model
const Book = sequelize.define('Book', {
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
    type: DataTypes.JSON,
    allowNull: false,
  },
}, {
  timestamps: false, // Disable createdAt and updatedAt fields
});

// Sync the database (creates the table if it doesn't exist)
sequelize.sync()
  .then(() => console.log('Database synced successfully'))
  .catch(err => console.error('Error syncing database:', err));

// Express configuration
app.set('view engine', 'pug');
app.use(express.static('public')); // Serve static files from 'public' directory
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Route to render the initial page
app.get('/', (req, res) => {
  res.render('index');
});

// CRUD Routes

// GET: Retrieve all books
app.get('/api/books', async (req, res) => {
  try {
    const books = await Book.findAll();
    res.json(books);
  } catch (err) {
    console.error('Error fetching books:', err);
    res.status(500).send('Server error');
  }
});

// POST: Create a new book
app.post('/api/books', async (req, res) => {
  try {
    const { returnDate, holder, title, publisher, year, authors } = req.body;
    const authorArray = typeof authors === 'string' ? authors.split(',').map(a => a.trim()) : authors;
    const newBook = await Book.create({
      returnDate,
      holder,
      title,
      publisher: publisher || null,
      year: year ? parseInt(year) : null,
      authors: authorArray,
    });
    res.json(newBook);
  } catch (err) {
    console.error('Error creating book:', err);
    res.status(400).send('Bad request');
  }
});

// PUT: Update an existing book
app.put('/api/books/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { returnDate, holder, title, publisher, year, authors } = req.body;
    const book = await Book.findByPk(id);
    if (!book) {
      return res.status(404).send('Book not found');
    }
    const authorArray = typeof authors === 'string' ? authors.split(',').map(a => a.trim()) : authors;
    await book.update({
      returnDate,
      holder,
      title,
      publisher: publisher || null,
      year: year ? parseInt(year) : null,
      authors: authorArray,
    });
    res.json(book);
  } catch (err) {
    console.error('Error updating book:', err);
    res.status(400).send('Bad request');
  }
});

// DELETE: Remove a book
app.delete('/api/books/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const book = await Book.findByPk(id);
    if (!book) {
      return res.status(404).send('Book not found');
    }
    await book.destroy();
    res.sendStatus(204); // No Content
  } catch (err) {
    console.error('Error deleting book:', err);
    res.status(500).send('Server error');
  }
});

// Start the server
app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});