"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const userController_1 = require("../controllers/userController");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
router.put('/follow/:id', auth_1.protect, userController_1.followUser);
router.put('/unfollow/:id', auth_1.protect, userController_1.unfollowUser);
router.put('/block/:id', auth_1.protect, userController_1.blockUser);
router.put('/unblock/:id', auth_1.protect, userController_1.unblockUser);
exports.default = router;
