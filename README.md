✦ Coral Stellar
  Verifiable reef restoration tracking and direct micro-donations on the Stellar blockchain.

  Problem
  Environmental donations often suffer from a severe lack of transparency and high administrative
  overhead. Donors—especially those making small micro-contributions—rarely see exactly how their
  funds are allocated or the tangible progress of the specific reef they intended to support. In the
  Philippines, where coral reefs are critical for biodiversity, coastal protection, and local
  livelihoods, there is a need for a trustless system that connects global donors
✦  directly to local restoration efforts with verifiable, on-chain proof of impact.

  How It Works
   1. Registry: Marine scientists and restoration teams register specific reef fragments with GPS
      coordinates, coral species, and a funding target.
   2. Gallery: Supporters browse a live "Impact Gallery" of active projects.
   3. Donate: A user chooses a project and enters an XLM amount. The app builds a Soroban transaction      that the user signs via Freighter.
   4. On-Chain Transfer: The smart contract handles the XLM transfer directly from the donor to the
      project owner's wallet while updating the project's "raised" counter on-chain.
   5. Track: Project owners can upload progress photos to the contract, allowing donors to see the
      reef grow over time.

  How It Uses Stellar
   * Soroban Smart Contracts: All core project logic (registry, donation state, and photo updates) is     managed by a contract, ensuring data is immutable and transparent.
   * Native XLM Payments: Leverages Stellar’s low-cost, near-instant settlement to enable meaningful
     global micro-donations that would be eaten by fees on other networks.
   * Token Interface Integration: The contract utilizes the Soroban Token Interface to securely
     handle XLM transfers directly between accounts within a single transaction.
   * On-Chain Metadata: Stores critical environmental data (GPS, species) directly in contract
     instance storage for permanent public record.

  Track
  Social Impact / DeFi & RWA

  Tech Stack
   - Framework: Next.js 16 + TypeScript + Tailwind CSS
   - Stellar SDK: @stellar/stellar-sdk v15
   - Network: testnet
   - Wallet: @stellar/freighter-api v6

  Setup & Run

    1 # 1. Clone the repository
    2 git clone <https://github.com/potpot46/project---Coral.git>
    3 cd StellarX-Workshop-PUP-May-2026-main
    4
    5 # 2. Install dependencies
    6 cd web
    7 npm install
    8
    9 # 3. Deploy the Smart Contract (Windows PowerShell)
   10 # From the root directory:
   11 .\scripts\deploy-reef.ps1
   12
   13 # 4. Configure Environment
   14 # The script above updates web/.env.local. Ensure it contains:
   15 # NEXT_PUBLIC_REEF_ID=your_deployed_contract_id
   16
   17 # 5. Run the development server
   18 npm run dev

  Network Details
   - Network: testnet
   - RPC URL: https://soroban-testnet.stellar.org
   - Contract IDs: (Run deploy-reef.ps1 to generate your own)
   - Asset issuers: Native XLM (Reference USDC Testnet:
     GBBD47IF6LWK7P7MDEVSCWR7DPUWV3NY3DTQEVFL4NAT4AQH3ZLLFLA5)

  Team
   - Alfredo Edrada III — @potpot46

  License
  MIT
