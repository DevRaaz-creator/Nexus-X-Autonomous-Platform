import sqlite3
import json
import random
import os

DB_FILE = "../nexus_core.db" if os.path.exists("../nexus_core.db") else "nexus_core.db"

def seed_simulation_vectors():
    print(f"🧬 Initializing User Simulation Engine Core against: {DB_FILE}")
    if not os.path.exists(DB_FILE):
        print("🛑 Missing core database infrastructure file. Aborting loop.")
        return
        
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    
    # Clean the old table states to run a perfect 1,000 row hydration check
    cursor.execute("DELETE FROM user_behavior_vectors")
    
    profiles = ["Premium Tech Explorer", "Value Deal Hunter", "Enterprise Hardware Fleet"]
    brands = ["SAMSUNG", "APPLE", "REALME"]
    actions = ["viewed_details", "placed_order", "abandoned_cart"]
    
    print("⚡ Building 1,000 active customer interaction nodes dynamically...")
    for i in range(1000):
        session_id = f"NEXUS_VEC_{10000 + i}"
        intent_score = round(random.uniform(0.15, 0.98), 2)
        
        payload = {
            "simulated_profile": random.choice(profiles),
            "target_brand": random.choice(brands)
        }
        
        cursor.execute('''
            INSERT INTO user_behavior_vectors (session_id, user_intent_score, interacted_categories, predicted_next_action)
            VALUES (?, ?, ?, ?)
        ''', (session_id, intent_score, json.dumps(payload), random.choice(actions)))
        
    conn.commit()
    conn.close()
    print("🚀 1,000 high-dimensional session tracking points locked and loaded.")

if __name__ == "__main__":
    seed_simulation_vectors()