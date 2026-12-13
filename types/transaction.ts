
// Defines the expected structure of our internal transaction test data.
export interface Transaction {

    // Username of the person sending the payment.
    sender: string;

    // Username of the person receiving the payment.
    recipient: string;

    // Payment amount represented in integer cents.
    amount: number;

    // Description associated with the payment.
    description: string;

}
