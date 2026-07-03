import sqlite3
import json
import pandas as pd

db_name = "nexus_core.db"

def run_behavioral_analysis():
    print("="*60)
    print("📊 NEXUS-X // AUTOMATED BEHAVIORAL INTELLIGENCE CORE")
    print("="*60)
    
    # Establish connection to the local database vault
    conn = sqlite3.connect(db_name)
    
    # 1. Read the user vectors table into a pandas DataFrame
    query = "SELECT * FROM user_behavior_vectors"
    df_users = pd.read_sql_query(query, conn)
    
    # 2. Read the autonomous actions ledger
    df_actions = pd.read_sql_query("SELECT * FROM autonomous_actions", conn)
    
    conn.close()
    
    if df_users.empty:
        print("⚠️ Vault is currently empty. Please run user_simulation_engine.py first.")
        return

    print(f"📈 Total Simulated User Sessions Parsed: {df_users.shape[0]}")
    
    # Parse the nested JSON data out of the interacted_categories column
    parsed_interactions = []
    for idx, row in df_users.iterrows():
        try:
            product_info = json.loads(row['interacted_categories'])
            product_info['predicted_next_action'] = row['predicted_next_action']
            product_info['user_intent_score'] = row['user_intent_score']
            parsed_interactions.append(product_info)
        except Exception:
            continue
            
    df_analytics = pd.DataFrame(parsed_interactions)
    
    print("\n⚡ PROFILE SEGMENTATION ANALYSIS")
    print("-" * 40)
    profile_counts = df_analytics['simulated_profile'].value_counts()
    for profile, count in profile_counts.items():
        avg_intent = df_analytics[df_analytics['simulated_profile'] == profile]['user_intent_score'].mean()
        print(f"   |--> {profile}: {count} active sessions (Avg Intent Score: {round(avg_intent, 2)})")

    print("\n🛒 CONVERSION & FUNNEL VELOCITY")
    print("-" * 40)
    action_counts = df_analytics['predicted_next_action'].value_counts()
    total_actions = len(df_analytics)
    for action, count in action_counts.items():
        percentage = (count / total_actions) * 100
        print(f"   |--> Action [{action}]: {count} occurrences ({round(percentage, 2)}%)")

    print("\n💥 MARKET FRICTION DETECTION (Top Abandoned Brands)")
    print("-" * 40)
    abandoned_df = df_analytics[df_analytics['predicted_next_action'] == 'abandoned_cart']
    if not abandoned_df.empty:
        top_abandoned_brands = abandoned_df['target_brand'].value_counts().head(3)
        for brand, count in top_abandoned_brands.items():
            print(f"   |--> Friction Point: Brand [{brand}] left in cart {count} times.")
    else:
        print("   |--> No cart abandonment friction points detected.")

    print("\n🤖 PILLED SYSTEM OVERRIDES EXECUTION LEDGER")
    print("-" * 40)
    print(f"   |--> Autonomous Agent Adjustments Deployed: {df_actions.shape[0]} self-optimized actions.")
    if not df_actions.empty:
        latest_action = df_actions.iloc[-1]
        print(f"   |--> Latest Intervention: Triggered by '{latest_action['agent_name']}'")
        print(f"        Reason: {latest_action['trigger_reason']}")
        print(f"        Execution: {latest_action['action_executed']}")
    print("="*60)

if __name__ == "__main__":
    run_behavioral_analysis()