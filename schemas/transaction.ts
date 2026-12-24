// Defines the minimum transaction response contract used by the API tests.
// Zod validates the response at runtime and provides the matching TypeScript type.
import { z } from 'zod';

// Defines the minimum expected structure of a transaction
// returned by the application's transaction API.
export const transactionSchema = z.object({

    // Unique transaction identifier.
    id: z.string().min(1),

    // Amount must be a positive integer representing cents.
    amount: z.number().int().positive(),

    // Transaction description.
    description: z.string(),

    // Identifiers of the transaction participants.
    senderId: z.string().min(1),
    receiverId: z.string().min(1),

    // Current transaction status.
    status: z.string().min(1)

});

// Models the API envelope that contains a successfully returned transaction.
export const transactionResponseSchema = z.object({
    transaction: transactionSchema
});

// Derive a TypeScript type from the runtime schema.
export type ApiTransaction = z.infer<typeof transactionSchema>;
