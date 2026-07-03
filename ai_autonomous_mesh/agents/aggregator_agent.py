import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import time

class CrossPlatformAggregatorAgent:
    def __init__(self):
        print("🤖 [Aggregator Agent] Connecting dynamic marketplace indexing registries...")
        self.load_competitor_market_feeds()

    def load_competitor_market_feeds(self):
        self.market_registry = pd.DataFrame([
            {"store": "Amazon Global", "item_title": "Premium Slim-Fit Charcoal Blazer", "price": 4500, "instock": True},
            {"store": "Flipkart Retail", "item_title": "Men Solid Slim-Fit Formal Blazer (Charcoal)", "price": 4199, "instock": True},
            {"store": "Myntra Luxury", "item_title": "Charcoal Grey Slim Fit Premium Blazer", "price": 4350, "instock": True}
        ])

    def resolve_optimal_market_deal(self, internal_product_title: str):
        start_time = time.time()
        competitor_titles = self.market_registry["item_title"].tolist()
        text_corpus = [internal_product_title] + competitor_titles
        
        vectorizer = TfidfVectorizer(stop_words='english')
        tfidf_matrix = vectorizer.fit_transform(text_corpus)
        match_scores = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:]).flatten()
        
        valid_matches = [idx for idx, score in enumerate(match_scores) if score >= 0.40]
        if not valid_matches:
            return {"status": "NULL_MATCH", "best_deal": None}
            
        matched_offers = self.market_registry.iloc[valid_matches].copy()
        optimized_offers = matched_offers.sort_values(by="price", ascending=True)
        prime_deal = optimized_offers.iloc[0].to_dict()
        latency = (time.time() - start_time) * 1000
        
        return {
            "compute_latency_ms": round(latency, 4),
            "best_deal": {
                "platform": prime_deal["store"],
                "listed_title": prime_deal["item_title"],
                "target_price": prime_deal["price"]
            }
        }
