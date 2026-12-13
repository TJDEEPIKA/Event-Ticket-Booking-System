import { loginAdmin, loginUser, registerUser, serializeUser } from '../services/authService.js';

export async function register(request, response) {
  const result = await registerUser(request.body);
  response.status(201).json(result);
}

export async function login(request, response) {
  const result = await loginUser(request.body);
  response.status(200).json(result);
}

export async function adminLogin(request, response) {
  const result = await loginAdmin(request.body);
  response.status(200).json(result);
}

export function currentUser(request, response) {
  response.status(200).json({ user: serializeUser(request.user) });
}
