import { apiGateway } from "./apis.js";

export const getMyProfile = async (token, hubName) => {
	try {
		const { data } = await apiGateway.get(`/users/me/profile`, {
			params: { from: hubName },
			headers: { Authorization: `Bearer ${token}` },
		});
		return data.result;
	} catch (error) {
		console.error(
			"Failed to fetch user profile from service-system:",
			error.response ? error.response.data : error.message
		);
		return null;
	}
};
