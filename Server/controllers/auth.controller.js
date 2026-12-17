const User = require("../models/user");
const bcrypt = require("bcryptjs");

const { OAuth2Client } = require("google-auth-library");

const googleClient = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID
);


async function register(req, res, next) {
    try {
        const { name, email, password } = req.body;

        if (!name || !email) {
            return res.status(400).json({
                success: false,
                message: "Name and email are required"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        if (!password || typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Password is required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long"
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        next(error);
    }
}


async function googleLogin(req, res, next) {
    try {
        const { token } = req.body;

        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Google token is required"
            });
        }

        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();

        const { sub, email, name, email_verified } = payload;


        const normalizedEmail = email.trim().toLowerCase();

        let user = await User.findOne({
            $or: [
                { googleId: sub },
                { email: normalizedEmail }
            ]
        });

        if (!user) {
            user = await User.create({
                name,
                email: normalizedEmail,
                googleId: sub
            });
        } else if (!user.googleId) {
            user.googleId = sub;
            await user.save();
        }

        if (!email || !email_verified) {
            return res.status(401).json({
                success: false,
                message: "Google email is not verified"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Google login successful",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

        

    } catch (error) {
        next(error);
    }
}


module.exports = {
    register,
    googleLogin
};