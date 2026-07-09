import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "./models.js";
import { getMyProfile } from "./services.js";

const { JWT_SECRET, TOKEN_EXPIRES_PERIOD, TOKEN_REFRESH_EXPIRES_PERIOD, FRONTEND_URL } = process.env;

const login = async (req, res) => {
	const { email, pwd, from: hubName } = req.body;
	try {
		// Step 1: Find user credentials in service-auth
		const userCredentials = await User.findOne({ email });
		if (!userCredentials || !(await bcrypt.compare(pwd, userCredentials.pwd))) {
			return res.status(401).json({
				success: false,
				message: "Invalid credentials",
				error: "Invalid email or password",
			});
		}

		// Step 2: Generate a thin JWT containing only the user's ID.
		const token = jwt.sign({ id: userCredentials.id }, JWT_SECRET, {
			expiresIn: TOKEN_EXPIRES_PERIOD || "1d",
		});

		const refreshToken = jwt.sign({ id: userCredentials.id, type: "refresh" }, JWT_SECRET, {
			expiresIn: TOKEN_REFRESH_EXPIRES_PERIOD || "7d",
		});

		// Step 3: Fetch user profile from service-system (via API Gateway) to include in the response body.
		// This uses the JWT we just minted so the gateway can set x-user-id and service-system can return /users/me/profile.
		const userProfile = await getMyProfile(token, hubName);
		if (!userProfile) {
			return res.status(401).json({
				success: false,
				message: "Failed to fetch user profile",
				error: "User profile not found",
			});
		}

		res.json({
			success: true,
			result: {
				token,
				refreshToken,
				user: userProfile,
			},
			message: "Login successful",
		});
	} catch (err) {
		res.status(500).json({
			success: false,
			message: "Login failed",
			error: err.message,
		});
	}
};

export { login };
