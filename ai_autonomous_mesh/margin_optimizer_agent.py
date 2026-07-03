import sqlite3
import time
import random
import os

DB_FILE = "../nexus_core.db" if os.path.exists("../nexus_core.db") else "nexus_core.db"

def run_margin_optimization_loop():
    print("⚡ Starting Dynamic Unit-Economics Margin Optimization Agent Daemon...")
    while True:
        try:
            if not os.path.exists(DB_FILE):
                time.sleep(5)
                continue
                
            conn = sqlite3.connect(DB_FILE)
            cursor = conn.cursor()
            
            # Read an existing item from intel to run calculations on
            cursor.execute("SELECT competitor_name, observed_price FROM competitor_intel ORDER BY RANDOM() LIMIT 1")
            target = cursor.fetchone()
            
            if target:
                item_name, current_price = target[0], target[1]
                
                # Simulating autonomous corporate decisions based on stock/market flags
                scenarios = [
                    ("Competitor low stock constraints mapped", f"Raised dynamic system margin profile on {item_name} by 12% to maximize profit lines."),
                    ("Price protection threshold triggered", f"Applied 3% safety buffer adjustments onto {item_name} base asset indices.")
                ]
                trigger, action = random.choice(scenarios)
                
                cursor.execute('''
                    INSERT INTO autonomous_actions (agent_name, trigger_reason, action_executed)
                    VALUES (?, ?, ?)
                ''', ('MarginOptimizerAgent', trigger, action))
                
                conn.commit()
                print(f"📊 [Agent Execution] {trigger} -> Recorded decision safely.")
            
            conn.close()
        except Exception as e:
            print(f"❌ Worker iteration glitch: {str(e)}")
            
        # Loop every 15 seconds to stream background metrics smoothly
        time.sleep(15)

if __name__ == "__main__":
    run_margin_optimization_loop()