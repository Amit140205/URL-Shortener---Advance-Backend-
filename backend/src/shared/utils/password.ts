import bcrypt from "bcrypt";
import { env } from "../../config/env.config.js";
import { measureExecution } from "./measureExecution.js";

const saltRounds = env.SALT_ROUNDS;

export const hashPassword = async (password: string): Promise<string> => {
    return measureExecution(
        "HASH_PASSWORD",
        () => {
            return bcrypt.hash(password, saltRounds);
        }
    );

    // return await bcrypt.hash(password, saltRounds);
};

export const comparePassword = async (password: string, hashedPassword: string): Promise<boolean> => {
    return measureExecution(
        "COMPARE_PASSWORD",
        () => {
            return bcrypt.compare(password, hashedPassword);
        }
    );
    // return await bcrypt.compare(password, hashedPassword);
};