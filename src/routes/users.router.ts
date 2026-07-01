import { Router } from "express";
import { validate } from "../middleware/validate";
import { createUserController, listUsersController } from "../controllers/users.controller";
import { createUserSchema } from "../helper/users.validation";

export const usersRouter = Router();

usersRouter.get("/", listUsersController);
usersRouter.post("/", validate({ body: createUserSchema }), createUserController);
