#![no_std]
use soroban_sdk::{contract, contracterror, contractimpl, contracttype, token, Env, String, Vec, Address, symbol_short};

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct ReefProject {
    pub id: u32,
    pub owner: Address,
    pub gps: String,
    pub species: String,
    pub photo_url: String,
    pub raised: i128,
    pub target: i128,
}

#[contracttype]
pub enum DataKey {
    Project(u32),
    ProjectIds,
    LastId,
}

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq, PartialOrd, Ord)]
#[repr(u32)]
pub enum Error {
    ProjectNotFound = 1,
    NotOwner = 2,
    InvalidAmount = 3,
}

#[contract]
pub struct ReefRestorationContract;

#[contractimpl]
impl ReefRestorationContract {
    /// Register a new reef restoration project.
    pub fn add_project(
        env: Env,
        owner: Address,
        gps: String,
        species: String,
        photo_url: String,
        target: i128,
    ) -> u32 {
        let mut ids = Self::list_project_ids(env.clone());
        let last_id: u32 = env.storage().instance().get(&DataKey::LastId).unwrap_or(0);
        let new_id = last_id + 1;

        let project = ReefProject {
            id: new_id,
            owner,
            gps,
            species,
            photo_url,
            raised: 0,
            target,
        };

        env.storage().instance().set(&DataKey::Project(new_id), &project);
        ids.push_back(new_id);
        env.storage().instance().set(&DataKey::ProjectIds, &ids);
        env.storage().instance().set(&DataKey::LastId, &new_id);
        env.storage().instance().extend_ttl(1000, 5000);

        new_id
    }

    /// Donate XLM to a project. Returns updated total raised.
    /// Integrated version: handles the XLM transfer via the Soroban Token Interface.
    pub fn donate(env: Env, donor: Address, id: u32, amount: i128) -> Result<i128, Error> {
        if amount <= 0 {
            return Err(Error::InvalidAmount);
        }

        donor.require_auth();

        let key = DataKey::Project(id);
        let mut project: ReefProject = env
            .storage()
            .instance()
            .get(&key)
            .ok_or(Error::ProjectNotFound)?;

        // Transfer XLM from donor to the hardcoded friend's wallet using the Native Asset Contract.
        // Testnet Native XLM contract: CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC
        let native_asset = Address::from_string(&String::from_str(&env, "CDLZFC3SYJYDZT7K67VZ75HPJVIEUVNIXF47ZG2FB2RMQQVU2HHGCYSC"));
        let token_client = token::Client::new(&env, &native_asset);
        
        // Redirecting all donations to the specified friend's wallet as requested.
        let destination = Address::from_string(&String::from_str(&env, "GC4QY2I4SAVSBUPCM2N45VRNKQD3ZFQ6IWVQ5KR7QCNXXUVDDZTEZV6T"));
        token_client.transfer(&donor, &destination, &amount);

        project.raised += amount;
        env.storage().instance().set(&key, &project);
        env.storage().instance().extend_ttl(1000, 5000);

        Ok(project.raised)
    }

    /// Update the photo for a project (Owner only).
    pub fn update_photo(env: Env, id: u32, new_photo_url: String) -> Result<(), Error> {
        let key = DataKey::Project(id);
        let mut project: ReefProject = env
            .storage()
            .instance()
            .get(&key)
            .ok_or(Error::ProjectNotFound)?;

        project.owner.require_auth();

        project.photo_url = new_photo_url;
        env.storage().instance().set(&key, &project);
        env.storage().instance().extend_ttl(1000, 5000);

        Ok(())
    }

    /// Get a single project's details.
    pub fn get_project(env: Env, id: u32) -> Result<ReefProject, Error> {
        env.storage()
            .instance()
            .get(&DataKey::Project(id))
            .ok_or(Error::ProjectNotFound)
    }

    /// List all registered project IDs.
    pub fn list_project_ids(env: Env) -> Vec<u32> {
        env.storage().instance().get(&DataKey::ProjectIds).unwrap_or(Vec::new(&env))
    }

    /// List all projects (for the gallery).
    pub fn list_projects(env: Env) -> Vec<ReefProject> {
        let ids = Self::list_project_ids(env.clone());
        let mut projects = Vec::new(&env);
        for id in ids {
            if let Some(project) = env.storage().instance().get::<DataKey, ReefProject>(&DataKey::Project(id)) {
                projects.push_back(project);
            }
        }
        projects
    }
}

mod test;
