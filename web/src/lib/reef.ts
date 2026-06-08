import {
  Contract,
  TransactionBuilder,
  BASE_FEE,
  Account,
  rpc,
  nativeToScVal,
  scValToNative,
  Operation,
  Asset,
  Memo,
} from '@stellar/stellar-sdk';
import { server, NETWORK_PASSPHRASE, REEF_ID } from './stellar';

const READ_SOURCE = 'GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5';

export interface ReefProject {
  id: number;
  owner: string;
  gps: string;
  species: string;
  photo_url: string;
  raised: number;
  target: number;
}

export async function listProjects(): Promise<ReefProject[]> {
  if (!REEF_ID) return [];
  const contract = new Contract(REEF_ID);
  const source = new Account(READ_SOURCE, '0');

  const tx = new TransactionBuilder(source, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call('list_projects'))
    .setTimeout(180)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(sim) || !sim.result) {
    return [];
  }

  const projects = scValToNative(sim.result.retval) as any[];
  return projects.map((p) => ({
    id: p.id,
    owner: p.owner,
    gps: p.gps,
    species: p.species,
    photo_url: p.photo_url,
    raised: Number(p.raised) / 10_000_000,
    target: Number(p.target) / 10_000_000,
  }));
}

export async function getProject(id: number): Promise<ReefProject> {
  const contract = new Contract(REEF_ID);
  const source = new Account(READ_SOURCE, '0');

  const tx = new TransactionBuilder(source, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(contract.call('get_project', nativeToScVal(id, { type: 'u32' })))
    .setTimeout(180)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(sim) || !sim.result) {
    throw new Error('Project not found');
  }

  const p = scValToNative(sim.result.retval);
  return {
    id: p.id,
    owner: p.owner,
    gps: p.gps,
    species: p.species,
    photo_url: p.photo_url,
    raised: Number(p.raised) / 10_000_000,
    target: Number(p.target) / 10_000_000,
  };
}

export async function buildAddProjectXDR(
  owner: string,
  gps: string,
  species: string,
  photo_url: string,
  target: number,
): Promise<string> {
  console.log('DEBUG: REEF_ID is:', REEF_ID);
  if (!REEF_ID) throw new Error('REEF_ID is not defined in environment.');
  const contract = new Contract(REEF_ID);
  const account = await server.getAccount(owner);

  const stroopsTarget = BigInt(Math.trunc(target * 10_000_000));

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      contract.call(
        'add_project',
        nativeToScVal(owner, { type: 'address' }),
        nativeToScVal(gps, { type: 'string' }),
        nativeToScVal(species, { type: 'string' }),
        nativeToScVal(photo_url, { type: 'string' }),
        nativeToScVal(stroopsTarget, { type: 'i128' }),
      ),
    )
    .setTimeout(180)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(sim)) {
    throw new Error('Simulation failed - check if your account has enough XLM for fees.');
  }

  return rpc.assembleTransaction(tx, sim).build().toXDR();
}

export async function buildDonateXDR(
  sender: string,
  projectId: number,
  amount: number,
): Promise<string> {
  const contract = new Contract(REEF_ID);
  const account = await server.getAccount(sender);

  // XLM has 7 decimals in Soroban state, so we multiply by 10^7 for the contract counter.
  const stroops = BigInt(Math.trunc(amount * 10_000_000));
  
  console.warn(`NOTE: Freighter will only show a small gas fee in the popup.`);
  console.warn(`The ${amount} XLM donation will be deducted directly by the contract.`);
  console.log(`DEBUG: Donating ${amount} XLM (${stroops} stroops) to project ${projectId}`);

  // Build a transaction with exactly ONE operation (the contract call).
  // This is mandatory for compatibility with most Soroban RPC environments.
  // Note: Soroban transactions do NOT support Memos during simulation.
  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      contract.call(
        'donate',
        nativeToScVal(sender, { type: 'address' }),
        nativeToScVal(projectId, { type: 'u32' }),
        nativeToScVal(stroops, { type: 'i128' }),
      ),
    )
    .setTimeout(180)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(sim)) {
    console.error('Simulation Error:', sim);
    const errorMsg = (sim as any).error || sim.result?.error;
    if (errorMsg) {
       throw new Error(`Simulation failed: ${errorMsg}`);
    }
    throw new Error('Simulation failed - contribution rejected by contract.');
  }

  return rpc.assembleTransaction(tx, sim).build().toXDR();
}

export async function buildUpdatePhotoXDR(
  owner: string,
  projectId: number,
  newPhotoUrl: string,
): Promise<string> {
  const contract = new Contract(REEF_ID);
  const account = await server.getAccount(owner);

  const tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  })
    .addOperation(
      contract.call(
        'update_photo',
        nativeToScVal(projectId, { type: 'u32' }),
        nativeToScVal(newPhotoUrl, { type: 'string' }),
      ),
    )
    .setTimeout(180)
    .build();

  const sim = await server.simulateTransaction(tx);
  if (!rpc.Api.isSimulationSuccess(sim)) {
    throw new Error('Simulation failed - are you the project owner?');
  }

  return rpc.assembleTransaction(tx, sim).build().toXDR();
}
