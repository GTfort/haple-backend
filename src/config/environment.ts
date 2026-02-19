import dotenv from "dotenv";
import joi from "joi";

dotenv.config();

const envSchema = joi
  .object({
    NODE_ENV: joi
      .string()
      .valid("development", "production", "test")
      .default("development"),
    PORT: joi.number().default(3000),
    DATABASE_URL: joi.string().required(),
    JWT_SECRET: joi.string().min(32).required(),
    JWT_EXPIRES_IN: joi.string().default("7d"),
    BCRYPT_ROUNDS: joi.number().default(10),
    FRONTEND_URL: joi.string().uri().default("http://localhost:5173"),
  })
  .unknown();

const { error, value: envVars } = envSchema.validate(process.env);
if (error) {
  throw new Error(`Config validation error: ${error.message}`);
}

export const config = {
  env: envVars.NODE_ENV,
  port: envVars.PORT,
  databaseUrl: envVars.DATABASE_URL,
  jwt: {
    secret: envVars.JWT_SECRET,
    expiresIn: envVars.JWT_EXPIRES_IN,
  },
  bcryptRounds: envVars.BCRYPT_ROUNDS,
  frontendUrl: envVars.FRONTEND_URL,
};
