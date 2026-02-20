const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Define the user schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  gender: { type: String, required: true },
  address: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  password: { type: String, required: true } // This will store the hashed password
});

// Pre-save hook to hash the password before saving
userSchema.pre('save', async function (next) {
  const user = this;
  
  // Only hash the password if it's new or has been modified
  if (!user.isModified('password')) return next();

  try {
    // Generate a salt
    const salt = await bcrypt.genSalt(10);
    // Hash the password using the salt
    user.password = await bcrypt.hash(user.password, salt);
    next(); // Proceed to save the user
  } catch (error) {
    return next(error); // Handle errors during hashing
  }
});

// Export the User model
module.exports = mongoose.model('User', userSchema);
