const express = require('express'); // Importing express
const mongoose = require('mongoose'); // Importing mongoose for MongoDB
const bcrypt = require('bcryptjs'); // Importing bcrypt for password hashing
const bodyParser = require('body-parser'); // Importing body-parser to handle form data
const User = require('./models/user');
console.log('User model loaded:', User);
const Booking = require('./models/booking');
console.log('Booking model loaded:', Booking);


const session = require('express-session');
 


const app = express(); // Creating an express application
app.use(bodyParser.json()); // For handling JSON data
app.use(bodyParser.urlencoded({ extended: true })); // For handling form data
app.use(express.static('public'));

app.use(session({
  secret: 'your-secret-key', // Replace with a strong secret key
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // Set to true if using HTTPS
}));
 
const port = 3000;
app.listen(port, () => 
  console.log(`Server is running on http://localhost:${port}`)
);

mongoose.connect('mongodb://localhost:27017/mydatabase')
    .then(() => {
        console.log('Connected to MongoDB successfully');
    })
    .catch((err) => {
        console.error('Error connecting to MongoDB', err);
    });

    

    const userSchema = new mongoose.Schema({
      name: { type: String, required: true },
      gender: { type: String, required: true },
      address: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      password: { type: String, required: true },  // This should be hashed in real apps
    });
    
    
    
// Pre-save hook to hash the password before saving
userSchema.pre('save', async function (next) {
  const user = this;
  
  // Only hash the password if it has been modified (or is new)
  if (!user.isModified('password')) return next();

  try {
    // Generate salt and hash the password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
    next();
  } catch (error) {
    return next(error);
  }
});

 


app.post('/signup', (req, res) => {
  const newUser = new User({
    name: req.body.name,
    gender: req.body.gender,
    address: req.body.address,
    email: req.body.email,
    phone: req.body.phone,
    password: req.body.password,  // Ensure the password field matches the schema
  });

  newUser.save()
    .then(() => {
      res.redirect('login.html');
    })
    .catch((err) => {
      console.error('Error saving user:', err);
      res.status(500).send('Error saving user');
    });
});


//login route
 
app.post('/login', async (req, res) => {
  try {
    const { email, pass } = req.body;
    console.log(`Login attempt with email: ${email}`); // Log email for debugging

    const user = await User.findOne({ email });
    console.log(`User found: ${user}`); // Log user object to see if it exists

    if (!user) {
      return res.status(401).send('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(pass, user.password);
    console.log(`Password match: ${isMatch}`); // Log password match result
    if (!isMatch) {
      return res.status(401).send('Invalid email or password');
    }


    if (!req.session) {
      req.session = {};
  }

    req.session.userEmail = user.email;

    res.redirect('booking.html'); 
  } catch (error) {
    console.error('Error logging in:', error);
    res.status(500).send('Error logging in');
  }
});

//booking route

app.post('/booking', async (req, res) => {
  console.log("Booking attempt:", req.body);
  const { email, 'event-type': eventType, capacity, 'event-date': eventDate, 'event-time': eventTime, venue, message } = req.body;

  const enteredEmail = req.body.email;

  if (enteredEmail !== req.session.userEmail) {
    return res.status(400).send('Please enter the correct email associated with your account.');
  }

  

  try {
      // Create a new booking instance
      const booking = new Booking({
          email: enteredEmail,
          eventType: eventType,
          capacity: capacity,
          eventDate: eventDate,
          eventTime: eventTime,
          venue: venue,
          message: message,
      });

      // Save the booking to the database
      await booking.save();

      // Redirect or respond with success
      res.redirect('/home.html'); // Change this to your desired route
  } catch (error) {
      console.error('Error processing booking:', error);
      res.status(500).send('Error processing booking');
  }
});

 
// // Start the server on port 3000
// app.listen(5000, () => {
//   console.log('Server running on port 3000');
// });
