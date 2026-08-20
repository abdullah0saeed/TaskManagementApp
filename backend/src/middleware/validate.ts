import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';

export const validateRequest = (schema: AnyZodObject) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Parse body, query, and params
      const parsed = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      // Replace with validated data
      req.body = parsed.body;
      req.query = parsed.query;
      req.params = parsed.params;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        // Format zod error messages
        const errorDetails = error.errors.map((err) => ({
          field: err.path.slice(1).join('.'), // Remove the "body" / "query" prefix
          message: err.message,
        }));
        res.status(400).json({
          status: 'error',
          message: 'Validation failed',
          errors: errorDetails,
        });
        return;
      }
      res.status(500).json({ status: 'error', message: 'Internal server error during validation' });
    }
  };
};
