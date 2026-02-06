import { z } from 'zod';

export const isoDateString = z.string().describe('ISO 8601 datetime string');

export const emailString = z.string().email().describe('Email address');

export const cursorString = z.string().describe('Pagination cursor from previous response');
