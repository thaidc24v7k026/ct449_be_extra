const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const config = require('./app/config');
const contactRouter = require('./app/routes/contact.route');
const authRouter = require('./app/routes/auth.route');
const authenticate = require('./app/middlewares/auth.middleware');

const ApiError = require('./app/api-error');

const app = express();

app.use(
  cors({
    origin: config.app.corsOrigin,
    credentials: true,
  }),
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(cookieParser());

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to contact book application.' });
});

app.use('/api/auth', authRouter);
app.use('/api/contacts', authenticate, contactRouter);

app.use((req, res, next) => {
  return next(new ApiError(404, 'Resource not found'));
});

app.use((err, req, res, next) => {
  return res.status(err.statusCode || 500).json({
    message: err.message || 'Internal Server Error',
  });
});

module.exports = app;
