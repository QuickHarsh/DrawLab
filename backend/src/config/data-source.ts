import "reflect-metadata";
import { DataSource } from "typeorm";
import { Whiteboard } from "../entities/Whiteboard";
import dotenv from "dotenv";

dotenv.config();

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5433"),
    username: process.env.DB_USERNAME || "drawlab",
    password: process.env.DB_PASSWORD || "drawlab_password",
    database: process.env.DB_NAME || "drawlab",
    synchronize: true, // Auto-create tables (dev only)
    logging: false,
    entities: [Whiteboard],
    migrations: [],
    subscribers: [],
});
