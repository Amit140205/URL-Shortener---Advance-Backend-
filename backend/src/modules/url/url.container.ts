import { bloomFilterService } from "../../shared/services/bloom-filter/bloom-filter.service.js";
import { mutexLockService } from "../../shared/services/mutex-lock/mutex-lock.service.js";
import { authRepository } from "../auth/auth.container.js";
import { URLRepository } from "./url.repository.js";
import { URLService } from "./url.service.js";

export const urlRepository = new URLRepository();
export const urlService = new URLService(urlRepository, authRepository, bloomFilterService, mutexLockService);