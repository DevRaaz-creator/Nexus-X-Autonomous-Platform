import pandas as pd
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
import time

class VisualRetrievalAgent:
    def __init__(self):
        print("🤖 [Vision Agent] Initializing visual vector memory planes...")
        self.load_multimodal_catalog()

    def load_multimodal_catalog(self):
        np.random.seed(42)
        self.products_df = pd.DataFrame([
            {"product_id": "AMZN_CLTH_01", "title": "Premium Slim-Fit Charcoal Blazer", "category": "Apparel", "price": 4500},
            {"product_id": "AMZN_CLTH_02", "title": "Midnight Navy Custom Tuxedo Jacket", "category": "Apparel", "price": 6800},
            {"product_id": "AMZN_CLTH_03", "title": "Relaxed Khaki Linen Summer Blazer", "category": "Apparel", "price": 3200},
            {"product_id": "AMZN_ELEC_01", "title": "Quantum Pro Wireless Headphones", "category": "Electronics", "price": 14999},
            {"product_id": "AMZN_ELEC_02", "title": "Ergonomic Mechanical RGB Keyboard", "category": "Electronics", "price": 5500}
        ])
        raw_embeddings = np.random.randn(5, 128)
        norms = np.linalg.norm(raw_embeddings, axis=1, keepdims=True)
        self.visual_embeddings = raw_embeddings / norms

    def execute_spatial_lookup(self, anchor_product_id: str, max_matches: int = 3):
        start_time = time.time()
        product_ids = self.products_df["product_id"].tolist()
        if anchor_product_id not in product_ids:
            return {"status": "ERROR", "message": f"Product Node {anchor_product_id} out of bounds."}
            
        target_idx = product_ids.index(anchor_product_id)
        target_vector = self.visual_embeddings[target_idx].reshape(1, -1)
        similarity_scores = cosine_similarity(target_vector, self.visual_embeddings)[0]
        
        compiled_candidates = []
        for idx, score in enumerate(similarity_scores):
            if idx == target_idx:
                continue
            item_data = self.products_df.iloc[idx].to_dict()
            item_data["visual_similarity_score"] = float(score)
            compiled_candidates.append(item_data)
            
        sorted_candidates = sorted(compiled_candidates, key=lambda x: x["visual_similarity_score"], reverse=True)
        latency = (time.time() - start_time) * 1000
        return {
            "compute_latency_ms": round(latency, 4),
            "matches": sorted_candidates[:max_matches]
        }
