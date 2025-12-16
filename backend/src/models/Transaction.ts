export interface Transaction {
  id?: number;
  user_id: number;
  amount_cents: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed';
  payment_method: string;
  stripe_payment_intent_id?: string;
  created_at?: string;
}

export interface TransactionCreate extends Omit<Transaction, 'id' | 'created_at'> {}

export interface TransactionResponse extends Omit<Transaction, 'user_id'> {
  user: {
    id: number;
    name: string;
  };
}
