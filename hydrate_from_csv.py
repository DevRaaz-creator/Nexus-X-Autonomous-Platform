import sqlite3
import csv
import os

DB_FILE = "nexus_core.db"
CSV_FILE = "ai_autonomous_mesh/flipkart_mobiles.csv"

def load_csv_to_db():
    if not os.path.exists(CSV_FILE):
        alternative_path = "flipkart_mobiles.csv"
        if os.path.exists(alternative_path):
            current_csv = alternative_path
        else:
            print("❌ Could not locate a CSV file to parse.")
            return
    else:
        current_csv = CSV_FILE

    print(f"📖 Ingesting records from {current_csv}...")
    
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    
    try:
        with open(current_csv, mode='r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            headers = reader.fieldnames
            
            # Identify CSV columns dynamically
            brand_col = next((h for h in headers if 'brand' in h.lower()), None)
            model_col = next((h for h in headers if 'model' in h.lower() or 'name' in h.lower()), headers[0])
            price_col = next((h for h in headers if 'price' in h.lower() or 'selling' in h.lower()), None)
            
            count = 0
            for row in reader:
                # Combine Brand + Model for a descriptive name string
                brand = row.get(brand_col, "").strip()
                model = row.get(model_col, "").strip()
                full_name = f"{brand} {model}".strip() if brand else model
                
                # Dynamic price clean
                raw_price = row.get(price_col, "0") if price_col else "15999"
                price = "".join(ch for ch in raw_price if ch.isdigit() or ch == '.')
                
                cursor.execute("""
                    INSERT INTO competitor_intel 
                    (competitor_name, observed_price, target_item_sku, stock_status, last_updated) 
                    VALUES (?, ?, ?, ?, ?)
                """, (full_name, price, "NEXUS-SKU", "In Stock", "2026-06-28"))
                count += 1
                
        conn.commit()
        print(f"✨ Successfully committed {count} rows to 'competitor_intel' table!")
        
    except Exception as e:
        print(f"❌ Hydration transaction failed: {str(e)}")
    finally:
        conn.close()

if __name__ == "__main__":
    load_csv_to_db()