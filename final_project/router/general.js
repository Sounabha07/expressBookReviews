const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";


public_users.post("/register", (req,res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({message: "Unable to register user. Username and password are required"});
  }
  if (isValid(username)) {
    return res.status(409).json({message: "User already exists!"});
  }

  users.push({"username": username, "password": password});
  return res.status(200).json({message: "User successfully registered. Now you can login"});
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {
  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).json(books[isbn]);
  }
  return res.status(404).json({message: `Book with ISBN ${isbn} not found`});
 });

// Get book details based on author
public_users.get('/author/:author',function (req, res) {
  const author = req.params.author;
  let result = {};
  Object.keys(books).forEach((isbn) => {
    if (books[isbn].author === author) {
      result[isbn] = books[isbn];
    }
  });
  if (Object.keys(result).length > 0) {
    return res.status(200).json(result);
  }
  return res.status(404).json({message: `No books found by author ${author}`});
});

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
  const title = req.params.title;
  let result = {};
  Object.keys(books).forEach((isbn) => {
    if (books[isbn].title === title) {
      result[isbn] = books[isbn];
    }
  });
  if (Object.keys(result).length > 0) {
    return res.status(200).json(result);
  }
  return res.status(404).json({message: `No books found with title ${title}`});
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).json(books[isbn].reviews);
  }
  return res.status(404).json({message: `Book with ISBN ${isbn} not found`});
});

// Task 10: Get all books using async/await with Axios
const getAllBooks = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    const allBooks = response.data;
    if (!allBooks || Object.keys(allBooks).length === 0) {
      console.log("No books found");
      return null;
    }
    console.log("All books:", allBooks);
    return allBooks;
  } catch (error) {
    console.error("Error fetching books:", error.message);
    return null;
  }
};

// Task 11: Get book details based on ISBN using Promises with Axios
const getBookByISBN = (isbn) => {
  return axios.get(`${BASE_URL}/isbn/${encodeURIComponent(isbn)}`)
    .then((response) => {
      console.log(`Book with ISBN ${isbn}:`, response.data);
      return response.data;
    })
    .catch((error) => {
      if (error.response && error.response.status === 404) {
        console.error(`Book with ISBN ${isbn} not found`);
      } else {
        console.error(`Error fetching book with ISBN ${isbn}:`, error.message);
      }
      return null;
    });
};

// Task 12: Get book details based on author using Promises with Axios
const getBooksByAuthor = (author) => {
  return axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`)
    .then((response) => {
      console.log(`Books by author ${author}:`, response.data);
      return response.data;
    })
    .catch((error) => {
      if (error.response && error.response.status === 404) {
        console.error(`No books found by author ${author}`);
      } else {
        console.error(`Error fetching books by author ${author}:`, error.message);
      }
      return null;
    });
};

// Task 13: Get book details based on title using Promises with Axios
const getBooksByTitle = (title) => {
  return axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`)
    .then((response) => {
      console.log(`Books with title ${title}:`, response.data);
      return response.data;
    })
    .catch((error) => {
      if (error.response && error.response.status === 404) {
        console.error(`No books found with title ${title}`);
      } else {
        console.error(`Error fetching books with title ${title}:`, error.message);
      }
      return null;
    });
};

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
