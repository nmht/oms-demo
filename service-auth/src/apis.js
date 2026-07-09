import axios from "axios";

const { API_GATEWAY_URL } = process.env;

export const apiGateway = axios.create({
	baseURL: API_GATEWAY_URL || "http://localhost:8080",
	timeout: 5000,
});
