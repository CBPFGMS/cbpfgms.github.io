import { z } from "zod";

// ********************
// DATA SCHEMAS
// ********************

export const dataObjectSchema = z.object({});

// ********************
// MASTER TABLES SCHEMAS
// ********************

// ********************
// TYPES
// ********************

export type DataObject = z.infer<typeof dataObjectSchema>;
