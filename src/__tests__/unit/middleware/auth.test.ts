import { Request, Response, NextFunction } from 'express';
import { protect } from '../../../middleware/auth';

describe('Auth Middleware', () => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let nextFunction: NextFunction;

    beforeEach(() => {
        mockRequest = {};
        mockResponse = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
        nextFunction = jest.fn();
    });

    describe('protect middleware', () => {
        it('should call next() if user is authenticated', () => {
            (mockRequest as any).isAuthenticated = jest.fn().mockReturnValue(true);

            protect(mockRequest as Request, mockResponse as Response, nextFunction);

            expect((mockRequest as any).isAuthenticated).toHaveBeenCalled();
            expect(nextFunction).toHaveBeenCalled();
            expect(mockResponse.status).not.toHaveBeenCalled();
            expect(mockResponse.json).not.toHaveBeenCalled();
        });

        it('should return 401 if user is not authenticated', () => {
            (mockRequest as any).isAuthenticated = jest.fn().mockReturnValue(false);

            protect(mockRequest as Request, mockResponse as Response, nextFunction);

            expect((mockRequest as any).isAuthenticated).toHaveBeenCalled();
            expect(nextFunction).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Not authorized, please login',
            });
        });

        it('should return 401 if isAuthenticated is undefined', () => {
            (mockRequest as any).isAuthenticated = undefined;

            protect(mockRequest as Request, mockResponse as Response, nextFunction);

            expect(nextFunction).not.toHaveBeenCalled();
            expect(mockResponse.status).toHaveBeenCalledWith(401);
            expect(mockResponse.json).toHaveBeenCalledWith({
                message: 'Not authorized, please login',
            });
        });
    });
});
