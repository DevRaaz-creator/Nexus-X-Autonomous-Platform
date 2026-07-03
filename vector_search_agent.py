import sqlite3
import math
import collections
import re

DB_FILE = "nexus_core.db"

def tokenize(text):
    """Clean and split text into normalized lowercase tokens."""
    return re.findall(r'\w+', text.lower())

def calculate_tfidf_vectors(documents):
    """Computes TF-IDF vector coordinates manually."""
    N = len(documents)
    df = collections.Counter()
    doc_tokens = []
    for doc in documents:
        tokens = set(tokenize(doc))
        df.update(tokens)
        doc_tokens.append(tokenize(doc))
        
    idf = {}
    for term, count in df.items():
        idf[term] = math.log(1 + (N / count))
        
    vectors = []
    for tokens in doc_tokens:
        tf = collections.Counter(tokens)
        vector = {}
        for term, count in tf.items():
            vector[term] = count * idf[term]
        vectors.append(vector)
        
    return vectors, idf

def cosine_similarity(v1, v2):
    """Calculates the mathematical cosine similarity between two sparse vector spaces."""
    dot_product = 0.0
    for term, val in v1.items():
        if term in v2:
            dot_product += val * v2[term]
            
    magnitude1 = math.sqrt(sum(val ** 2 for val in v1.values()))
    magnitude2 = math.sqrt(sum(val ** 2 for val in v2.values()))
    
    if magnitude1 == 0.0 or magnitude2 == 0.0:
        return 0.0
    return dot_product / (magnitude1 * magnitude2)

def execute_semantic_recommendation(user_query, top_n=3):
    print(f"🧠 INITIALIZING PREDICTIVE VECTOR SEARCH NODE...")
    print(f"🔍 Input User Query: '{user_query}'")
    
    try:
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()
        
        target_table = "competitor_intel"
        
        # Pull records using your specific verified column layouts
        cursor.execute(f"SELECT intel_id, competitor_name, observed_price FROM {target_table}")
        products = cursor.fetchall()
        
        if not products:
            print(f"❌ No items found in '{target_table}' database table to vectorize.")
            conn.close()
            return []
            
        corpus = [p[1] for p in products]
        product_vectors, idf_model = calculate_tfidf_vectors(corpus)
        
        query_tokens = tokenize(user_query)
        query_tf = collections.Counter(query_tokens)
        query_vector = {}
        for term, count in query_tf.items():
            if term in idf_model:
                query_vector[term] = count * idf_model[term]
                
        scored_recommendations = []
        seen_titles = set() # Track unique items to resolve duplication anomalies
        
        for i, p_vector in enumerate(product_vectors):
            similarity = cosine_similarity(query_vector, p_vector)
            title = products[i][1]
            
            # Skip if we already evaluated this exact phone model string
            if title in seen_titles:
                continue
                
            scored_recommendations.append({
                "id": products[i][0],
                "title": title,
                "price": products[i][2],
                "vector_similarity_score": round(similarity, 4)
            })
            seen_titles.add(title)
            
        scored_recommendations.sort(key=lambda x: x["vector_similarity_score"], reverse=True)
        filtered_results = [r for r in scored_recommendations if r["vector_similarity_score"] > 0]
        final_picks = filtered_results[:top_n]
        
        print("\n🎯 TOP UNIQUE SEMANTIC MATRIX MATCHES SYSTEM RESOLVED:")
        for idx, item in enumerate(final_picks):
            print(f" [{idx + 1}] Score: {item['vector_similarity_score']} -> {item['title']} (₹{item['price']})")
            
        conn.close()
        return final_picks
        
    except Exception as e:
        print(f"❌ Vector search matrix loop failure: {str(e)}")
        return []

if __name__ == "__main__":
    execute_semantic_recommendation("premium flagship pro")