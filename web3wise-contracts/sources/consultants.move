module web3wise_admin::consultants {
    // === Imports ===
    use std::signer;
    use std::string::{Self, String};
    use std::option;

    use aptos_framework::aptos_account;
    use aptos_framework::event;
    use aptos_framework::object::{Self, Object};
    use aptos_framework::table::{Self, Table};
    use aptos_framework::timestamp;
    
    use aptos_token_objects::collection;
    use aptos_token_objects::token;

    // === Errors ===
    const E_INSUFFICIENT_FUNDS: u64 = 1;
    const E_CONSULTANT_NOT_FOUND: u64 = 2;
    const E_REGISTRY_NOT_PUBLISHED: u64 = 3;
    const E_ALREADY_REGISTERED: u64 = 4;
    const E_INVALID_SESSION_TIME: u64 = 5;

    // === Structs ===

    public struct ConsultantProfile has store, drop, copy {
        name: String,
        expertise: vector<String>,
        rate: u64,
        profile_image_url: String,
        payout_address: address,
    }

    /// The central registry, which also holds a reference to our collection.
    public struct ConsultantRegistry has key {
        profiles: Table<address, ConsultantProfile>,
        collection_object: Object<collection::Collection>,
    }
    
    // === Events ===
    
    #[event]
    public struct RegisterEvent has drop, store {
        consultant_address: address,
        name: String,
        rate: u64,
    }

    // === Constants ===
    
    const COLLECTION_NAME: vector<u8> = b"Web3Wise Session Passes";
    const COLLECTION_DESCRIPTION: vector<u8> = b"NFTs for Web3Wise consultation sessions.";
    const COLLECTION_URI: vector<u8> = b"https://web3wise.com/collection";
    const TOKEN_URI: vector<u8> = b"https://i.imgur.com/C1yB4Go.png";

    /// Default booking rate in octas (1 APT = 10^8 octas).
    /// For demo purposes we assume 1 APT = $100, so $2 == 0.02 APT == 2_000_000 octas.
    const DEFAULT_RATE_OCTAS: u64 = 2_000_000;

    // === Module Initializer ===
    
    fun init_module(sender: &signer) {
        let collection_constructor_ref = collection::create_unlimited_collection(
            sender,
            string::utf8(COLLECTION_DESCRIPTION),
            string::utf8(COLLECTION_NAME),
            option::none(),
            string::utf8(COLLECTION_URI),
        );

        let collection_object = object::object_from_constructor_ref<collection::Collection>(&collection_constructor_ref);

        move_to(sender, ConsultantRegistry {
            profiles: table::new(),
            collection_object,
        });
    }

    // === Public Entry Functions ===

    public entry fun register_consultant(
        sender: &signer,
        name: String,
        expertise: vector<String>,
        _rate: u64,
        profile_image_url: String,
    ) acquires ConsultantRegistry {
        let consultant_address = signer::address_of(sender);
        let registry = borrow_global_mut<ConsultantRegistry>(@web3wise_admin);
        assert!(!table::contains(&registry.profiles, consultant_address), E_ALREADY_REGISTERED);

        // Enforce default $2-equivalent rate for all registrations
        let enforced_rate = DEFAULT_RATE_OCTAS;

        table::add(&mut registry.profiles, consultant_address, ConsultantProfile {
            name, expertise, rate: enforced_rate, profile_image_url, payout_address: consultant_address,
        });

        // Emit event directly
        event::emit(RegisterEvent { consultant_address, name, rate: enforced_rate });
    }
    
    public entry fun book_session(
        client: &signer,
        consultant_address: address,
        session_time: u64,
    ) acquires ConsultantRegistry {
        assert!(timestamp::now_seconds() < session_time, E_INVALID_SESSION_TIME);
        
        let registry = borrow_global_mut<ConsultantRegistry>(@web3wise_admin);
        assert!(table::contains(&registry.profiles, consultant_address), E_CONSULTANT_NOT_FOUND);
        let consultant_profile = table::borrow(&registry.profiles, consultant_address);
        
        aptos_account::transfer(client, consultant_profile.payout_address, consultant_profile.rate);
        
        let token_name = consultant_profile.name;
        string::append_utf8(&mut token_name, b" Session Pass");

        let token_constructor_ref = token::create_named_token(
            client,
            string::utf8(COLLECTION_NAME),
            string::utf8(b"Session Pass Description"),
            token_name,
            option::none(),
            string::utf8(TOKEN_URI),
        );
        
        let token_object = object::object_from_constructor_ref<token::Token>(&token_constructor_ref);
        object::transfer(client, token_object, signer::address_of(client));
    }

    public entry fun complete_session(client: &signer, token_object: Object<token::Token>) {
        // For now, we'll just transfer the token back to the contract address
        // In a real implementation, you might want to implement proper burning
        object::transfer(client, token_object, @web3wise_admin);
    }

    // === View Functions ===
    
    #[view]
    public fun get_consultant_profile(consultant_address: address): ConsultantProfile acquires ConsultantRegistry {
        let registry = borrow_global<ConsultantRegistry>(@web3wise_admin);
        assert!(table::contains(&registry.profiles, consultant_address), E_CONSULTANT_NOT_FOUND);
        *table::borrow(&registry.profiles, consultant_address)
    }

    #[view]
    public fun is_consultant_registered(consultant_address: address): bool acquires ConsultantRegistry {
        let registry = borrow_global<ConsultantRegistry>(@web3wise_admin);
        table::contains(&registry.profiles, consultant_address)
    }
}