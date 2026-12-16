import { Router, type IRouter } from "express";
import healthRouter from "./health";
import portfolioRouter from "./portfolio";
import { ensureSeeded } from "../data/seed";

const router: IRouter = Router();

void ensureSeeded();

router.use(healthRouter);
router.use(portfolioRouter);

export default router;
