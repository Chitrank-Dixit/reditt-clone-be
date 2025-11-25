"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMe = exports.googleCallback = exports.googleAuth = exports.logout = exports.login = exports.signup = void 0;
const passport_1 = __importDefault(require("passport"));
const User_1 = __importDefault(require("../models/User"));
const searchService_1 = require("../services/searchService");
const signup = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { username, email, password } = req.body;
    try {
        const userExists = yield User_1.default.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }
        const user = yield User_1.default.create({ username, email, password });
        yield (0, searchService_1.indexUser)(user);
        req.login(user, (err) => {
            if (err) {
                return res.status(500).json({ message: err.message });
            }
            res.status(201).json(user);
        });
    }
    catch (error) {
        res.status(500).json({ message: error.message });
    }
});
exports.signup = signup;
const login = (req, res, next) => {
    passport_1.default.authenticate('local', (err, user, info) => {
        if (err)
            return next(err);
        if (!user)
            return res.status(400).json({ message: info.message });
        req.login(user, (err) => {
            if (err)
                return next(err);
            res.json(user);
        });
    })(req, res, next);
};
exports.login = login;
const logout = (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }
        res.json({ message: 'Logged out successfully' });
    });
};
exports.logout = logout;
exports.googleAuth = passport_1.default.authenticate('google', { scope: ['profile', 'email'] });
const googleCallback = (req, res, next) => {
    passport_1.default.authenticate('google', { failureRedirect: '/login' }, (err, user) => __awaiter(void 0, void 0, void 0, function* () {
        if (err)
            return next(err);
        if (!user)
            return res.redirect('/login');
        yield (0, searchService_1.indexUser)(user); // Ensure user is indexed (idempotent-ish)
        req.login(user, (err) => {
            if (err)
                return next(err);
            res.redirect('http://localhost:3000'); // Redirect to frontend
        });
    }))(req, res, next);
};
exports.googleCallback = googleCallback;
const getMe = (req, res) => {
    res.json(req.user);
};
exports.getMe = getMe;
