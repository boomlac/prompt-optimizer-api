import type { RequestHandler } from "express";
import { createUser, listUsers } from "../services/users.service";

export const listUsersController: RequestHandler = async (req, res, next) => {
  try {
    const users = await listUsers();
    res.status(200).json({
      success: true,
      data: users,
      meta: {
        requestId: req.requestId ?? "unknown",
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
};

export const createUserController: RequestHandler = async (req, res, next) => {
  try {
    const user = await createUser(req.body);
    res.status(201).json({
      success: true,
      data: user,
      meta: {
        requestId: req.requestId ?? "unknown",
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    next(error);
  }
};
