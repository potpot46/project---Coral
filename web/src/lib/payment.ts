import {
  TransactionBuilder,
  Operation,
  Asset,
  BASE_FEE,
  Transaction,
} from '@stellar/stellar-sdk';
import { server, horizonServer, NETWORK_PASSPHRASE, USDC_ISSUER } from './stellar';

export type AssetCode = 'XLM' | 'USDC';

/** Build an unsigned classic payment transaction and return its XDR. */
export async function buildPaymentXDR(
  sender: string,
  destination: string,
  amount: string,
  assetCode: AssetCode,
): Promise<string> {
  const asset =
    assetCode === 'XLM' ? Asset.native() : new Asset('USDC', USDC_ISSUER);

  // Always load the account fresh so we have the current sequence number.
  const account = await server.getAccount(sender);

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(Operation.payment({ destination, asset, amount }))
    .setTimeout(180)
    .build();

  return tx.toXDR();
}

/** Submit a Freighter-signed XDR. Returns the transaction hash. */
export async function submitSignedXDR(signedXdr: string): Promise<string> {
  const tx = TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE) as Transaction;
  
  // If the transaction has Soroban data, it's safer to try Horizon first for mixed transactions,
  // or use RPC if it's a pure Soroban tx. However, Horizon supports both.
  try {
    const res = await horizonServer.submitTransaction(tx);
    return res.hash;
  } catch (e: any) {
    // Horizon errors are often nested in e.response.data
    const errorData = e.response?.data?.extras?.result_codes || e.message;
    throw new Error(`Submit rejected: ${JSON.stringify(errorData)}`);
  }
}

/**
 * Poll until the transaction reaches finality.
 * If submitted via Horizon, this might not be needed if not using {async: true},
 * but we keep it for robustness.
 */
export async function pollTransaction(hash: string): Promise<void> {
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    try {
      // We can check either Horizon or RPC. RPC is usually faster for Soroban events.
      const res = await server.getTransaction(hash);
      if (res.status !== 'NOT_FOUND') {
        if (res.status === 'SUCCESS') return;
        throw new Error(`Transaction ${res.status}`);
      }
    } catch (e) {
      // If RPC fails, check Horizon as backup
      const hRes = await horizonServer.getTransaction(hash);
      if (hRes) return; 
    }
  }
  throw new Error('Transaction timed out after 60s');
}
