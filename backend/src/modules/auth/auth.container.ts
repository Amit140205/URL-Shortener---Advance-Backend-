import { AuthRepository } from "./auth.repository.js";
import { AuthService } from "./auth.service.js";

export const authRepository = new AuthRepository();
export const authService = new AuthService(authRepository);