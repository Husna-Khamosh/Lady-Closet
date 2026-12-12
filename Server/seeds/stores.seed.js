require("dotenv").config();

const mongoose = require("mongoose");
const Store = require("../models/Store");
const User = require("../models/User");
const connectDB = require("../config/db");

const fs = require("fs");
const path = require("path");