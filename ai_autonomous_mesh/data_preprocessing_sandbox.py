import time
import csv
import os
import json
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, r2_score

print("="*60)
print("🚀 ENTERPRISE DATA SCIENCE PREPROCESSING & MODELING PIPELINE")
print("="*60)

# =====================================================================
# TASK 1: CLEANING THE SMARTPHONE DATASET (flipkart_mobiles.csv)
# =====================================================================
mobile_file = "flipkart_mobiles.csv"

if os.path.exists(mobile_file):
    print(f"\n📱 Processing specialized mobile file: '{mobile_file}'")
    df_mob = pd.read_csv(mobile_file)
    
    # Feature Engineering: Identify device class
    def detect_device_class(row):
        storage = str(row.get('Storage', '')).lower().strip()
        if 'mb' in storage or 'kb' in storage or storage in ['', 'nan']:
            return 'Feature Phone'
        return 'Smartphone'
        
    df_mob['Device_Class'] = df_mob.apply(detect_device_class, axis=1)
    
    # Isolate smartphones, impute missing ratings using median
    smartphones_df = df_mob[df_mob['Device_Class'] == 'Smartphone'].copy()
    median_mob_rating = smartphones_df['Rating'].median()
    smartphones_df['Rating'] = smartphones_df['Rating'].fillna(median_mob_rating)
    
    smartphones_df[['Brand', 'Model', 'Color', 'Memory', 'Storage', 'Rating', 'Selling Price']].to_csv("cleaned_smartphones_matrix.csv", index=False)
    print(f"   |--> Extracted {smartphones_df.shape[0]} clean smartphones into 'cleaned_smartphones_matrix.csv'")
else:
    print(f"⚠️ Warning: '{mobile_file}' not found.")

# =====================================================================
# TASK 2: CLEANING THE MASTER GENERAL CATALOG (flipkart_master.csv)
# =====================================================================
master_file = "flipkart_master.csv"

if os.path.exists(master_file):
    print(f"\n🗂️ Processing massive master catalog: '{master_file}'")
    df_master = pd.read_csv(master_file)
    print(f"   |--> Loaded {df_master.shape[0]} catalog rows.")
    
    # 1. Clear out rows missing crucial price values (Row drop strategy)
    df_master = df_master.dropna(subset=['discounted_price', 'retail_price'])
    print(f"   |--> Dropped records with missing values in price columns. Remaining: {df_master.shape[0]} rows.")
    
    # 2. Defuse the Ratings Mirage: Replace string warnings with data scientist neutral markers
    df_master['overall_rating'] = df_master['overall_rating'].astype(str).str.lower().str.strip()
    df_master['overall_rating'] = df_master['overall_rating'].replace(['no rating available', 'nan', ''], np.nan)
    df_master['overall_rating'] = pd.to_numeric(df_master['overall_rating'], errors='coerce')
    
    # Calculate the true benchmark mean of products that actually received scores
    true_catalog_mean = round(df_master['overall_rating'].mean(), 2)
    print(f"   |--> Calculated true organic catalog rating mean: {true_catalog_mean} ⭐")
    
    # Impute the missing 90.7% blocks with the true organic catalog average
    df_master['overall_rating'] = df_master['overall_rating'].fillna(true_catalog_mean)
    print(f"   |--> Successfully imputed 'No rating available' string anomalies with mean.")
    
    # 3. Clean and isolate output structures
    master_clean_columns = [
        'uniq_id', 'product_name', 'product_category_tree', 
        'retail_price', 'discounted_price', 'overall_rating', 'brand'
    ]
    df_master_clean = df_master[master_clean_columns].copy()
    df_master_clean['brand'] = df_master_clean['brand'].fillna('Unbranded/Generic')
    
    output_master_file = "cleaned_master_catalog_matrix.csv"
    df_master_clean.to_csv(output_master_file, index=False)
    print(f"✨ Success! Saved production catalog matrix to '{output_master_file}'")
    print(f"📉 Final Analytical Dimensions: {df_master_clean.shape[0]} rows, {df_master_clean.shape[1]} features.")
else:
    print(f"⚠️ Warning: '{master_file}' not found.")

# =====================================================================
# TASK 3: ADVANCED PRICING MODELING (DATA SCIENCE PREDICTIVE LAYER)
# =====================================================================
print("\n🤖 Step 4: Training Pricing Prediction Machine Learning Model...")

if os.path.exists("cleaned_smartphones_matrix.csv"):
    ml_df = pd.read_csv("cleaned_smartphones_matrix.csv")
    
    # Isolate core baseline components securely
    ml_df = ml_df.dropna(subset=['Brand', 'Storage', 'Rating', 'Selling Price'])
    
    X = ml_df[['Brand', 'Storage', 'Rating']]
    y = ml_df['Selling Price']
    
    # Convert categorical specs safely to sparse metric vectors
    X_encoded = pd.get_dummies(X, drop_first=True)
    
    # Segment data loops safely using random states
    X_train, X_test, y_train, y_test = train_test_split(X_encoded, y, test_size=0.2, random_state=42)
    
    print("   |--> Fitting Random Forest Regressor tree estimators...")
    rf_model = RandomForestRegressor(n_estimators=100, random_state=42)
    rf_model.fit(X_train, y_train)
    
    # Run predictions against the test matrix split array
    y_pred = rf_model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)
    
    print("-" * 50)
    print(f"📈 PREDICTIVE MODEL METRICS EVALUATED:")
    print(f"   |--> Mean Absolute Error (MAE): ₹{round(mae, 2)}")
    print(f"   |--> Model Variance Fit Score (R²): {round(r2, 4)} ({round(r2 * 100, 2)}% Accuracy)")
    print("-" * 50)
    
    # Extract feature significance allocations
    importances = rf_model.feature_importances_
    feature_names = X_encoded.columns
    feature_imp_df = pd.DataFrame({'Feature': feature_names, 'Importance': importances})
    top_features = feature_imp_df.sort_values(by='Importance', ascending=False).head(3)
    
    print("🎯 Top Pricing Driving Factors:")
    for idx, row in top_features.iterrows():
        print(f"   |--> {row['Feature']}: {round(row['Importance'] * 100, 2)}% variance contribution")
    print("="*60)
else:
    print("⚠️ Error: Missing training target matrices for modeling section execution.")