#![cfg(test)]
use super::*;
use soroban_sdk::{testutils::Address as _, Address, Env, String};

#[test]
fn test_reef_flow() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register_contract(None, ReefRestorationContract);
    let client = ReefRestorationContractClient::new(&env, &contract_id);

    let owner = Address::generate(&env);
    let donor = Address::generate(&env);
    let gps = String::from_str(&env, "9.30, 123.30");
    let species = String::from_str(&env, "Acropora");
    let photo = String::from_str(&env, "https://example.com/reef1.jpg");
    let target = 1000i128;

    // 1. Add project
    let id = client.add_project(&owner, &gps, &species, &photo, &target);
    assert_eq!(id, 1);

    // 2. Get project
    let project = client.get_project(&id);
    assert_eq!(project.id, 1);
    assert_eq!(project.target, 1000);
    assert_eq!(project.raised, 0);

    // 3. Donate
    // In tests with mock_all_auths, the transfer will be mocked or we just check the return value.
    // To actually test the transfer we'd need to register the token contract, but for now we verify the signature change.
    let raised = client.donate(&donor, &id, &500);
    assert_eq!(raised, 500);

    let updated_project = client.get_project(&id);
    assert_eq!(updated_project.raised, 500);

    // 4. Update photo
    let new_photo = String::from_str(&env, "https://example.com/reef1_grown.jpg");
    client.update_photo(&id, &new_photo);
    
    let final_project = client.get_project(&id);
    assert_eq!(final_project.photo_url, new_photo);

    // 5. List projects
    let projects = client.list_projects();
    assert_eq!(projects.len(), 1);
    assert_eq!(projects.get(0).unwrap().id, 1);
}
