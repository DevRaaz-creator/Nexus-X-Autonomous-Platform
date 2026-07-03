import sqlite3
import os

DB_FILE = "../nexus_core.db" if os.path.exists("../nexus_core.db") else "nexus_core.db"

def initialize_master_database():
    print(f"📡 Instantiating Master Data Vault Core at: {DB_FILE}")
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS customer_biometrics (
            customer_id TEXT PRIMARY KEY,
            facial_shape_vector TEXT NOT NULL, 
            pupillary_distance_mm REAL NOT NULL,
            skin_undertone TEXT,
            aesthetic_profile TEXT DEFAULT 'classic'
        );
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS competitor_intel (
            intel_id INTEGER PRIMARY KEY AUTOINCREMENT,
            competitor_name TEXT NOT NULL,
            target_item_sku TEXT NOT NULL,
            observed_price REAL NOT NULL,
            stock_status TEXT NOT NULL, 
            last_updated DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_behavior_vectors (
            session_id TEXT PRIMARY KEY,
            user_intent_score REAL NOT NULL, 
            interacted_categories TEXT, 
            predicted_next_action TEXT,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    ''')
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS autonomous_actions (
            action_id INTEGER PRIMARY KEY AUTOINCREMENT,
            agent_name TEXT NOT NULL, 
            trigger_reason TEXT NOT NULL, 
            action_executed TEXT NOT NULL, 
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    ''')
    
    cursor.execute("SELECT COUNT(*) FROM competitor_intel")
    if cursor.fetchone()[0] == 0:
        print("🌱 Seeding baseline mobile telemetry records into competitor_intel...")
        mock_devices = [
            ("Apple iPhone 11 Pro", "IPH11P", 144500, "in_stock"),
            ("Apple iPhone 7", "IPH7", 25748, "in_stock"),
            ("SAMSUNG Galaxy S10", "SAMS10", 92000, "in_stock"),
            ("SAMSUNG Metro", "SAMMET", 2849, "low_stock")
        ]
        for name, sku, price, stock in mock_devices:
            cursor.execute('''
                INSERT INTO competitor_intel (competitor_name, target_item_sku, observed_price, stock_status)
                VALUES (?, ?, ?, ?)
            ''', (name, sku, price, stock))
            
    conn.commit()
    conn.close()
    print("✅ Core Ledger Memory Core successfully built and synchronized.")

if __name__ == "__main__":
    initialize_master_database()