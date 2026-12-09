require('dotenv').config();

const app = require('./app');

const PORT = process.env.PORT || 3000;

// Start the Express server.
const server = app.listen(PORT, () => {
    console.log(`Nomi server is running on port ${PORT}`);
});

module.exports = server;
