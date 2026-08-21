"""
AlgoScape Python Commerce Engine - Intent Extraction (Zero API Key Needed)
"""
import re

from datetime import datetime, UTC
from .models import UserIntent

def extract_intent(query: str) -> UserIntent:
    """
    Extracts structured shopping intent deterministically from natural language
    without relying on any external API key.
    """
    q_lower = query.lower()

    # 1. Budget extraction
    budget_max = 5000.0
    match_k = re.search(r'(?:under|below|less than|within|budget of)?\s*(?:rs\.?|inr|₹)?\s*(\d+(?:\.\d+)?)\s*k\b', q_lower)
    match_num = re.search(r'(?:under|below|less than|within|budget of)?\s*(?:rs\.?|inr|₹)?\s*(\d{1,3}(?:,\d{3})+|\d{3,6})\b', q_lower)

    if match_k:
        budget_max = float(match_k.group(1)) * 1000.0
    elif match_num:
        budget_max = float(match_num.group(1).replace(',', ''))
    elif 'laptop' in q_lower or 'programming' in q_lower:
        budget_max = 70000.0
    elif 'monitor' in q_lower or 'tablet' in q_lower:
        budget_max = 30000.0
    elif 'espresso' in q_lower or 'coffee' in q_lower:
        budget_max = 15000.0
    elif 'shoe' in q_lower or 'running' in q_lower:
        budget_max = 5000.0
    elif 'headphone' in q_lower or 'audio' in q_lower:
        budget_max = 5000.0

    # 2. Category & Subcategory Detection
    category = 'Electronics'
    subcategory = 'Headphones'

    if any(w in q_lower for w in ['laptop', 'coding', 'programming', 'macbook', 'computer']):
        category = 'Electronics'
        subcategory = 'Laptops'
    elif any(w in q_lower for w in ['headphone', 'earbud', 'audio', 'anc', 'earphone']):
        category = 'Electronics'
        subcategory = 'Headphones'
    elif any(w in q_lower for w in ['shoe', 'running', 'sneaker', 'marathon', 'gym', 'fitness']):
        category = 'Fitness & Sports'
        subcategory = 'Running Shoes'
    elif any(w in q_lower for w in ['coffee', 'espresso', 'latte', 'kettle', 'purifier', 'kitchen', 'lamp']):
        category = 'Home & Kitchen'
        subcategory = 'Espresso Makers' if ('coffee' in q_lower or 'espresso' in q_lower) else 'Air Purifiers'
    elif any(w in q_lower for w in ['gaming', 'mouse', 'keyboard', 'switch', 'esports']):
        category = 'Gaming'
        subcategory = 'Mechanical Keyboards' if 'keyboard' in q_lower else 'Gaming Mice'
    elif any(w in q_lower for w in ['tablet', 'stylus', 'study', 'e-reader', 'kindle', 'book']):
        category = 'Education & Study'
        subcategory = 'Tablets'
    elif any(w in q_lower for w in ['backpack', 'luggage', 'travel', 'cabin', 'duffel']):
        category = 'Travel & Luggage'
        subcategory = 'Backpacks'
    elif any(w in q_lower for w in ['wallet', 'magsafe', 'card', 'dock', 'cable']):
        category = 'Accessories'
        subcategory = 'Wallets'
    elif any(w in q_lower for w in ['trimmer', 'beard', 'grooming', 'skincare', 'serum']):
        category = 'Beauty & Grooming'
        subcategory = 'Beard Trimmers'

    # 3. Purpose Extraction
    purpose = 'General Shopping'
    if any(w in q_lower for w in ['travel', 'flight', 'commute']):
        purpose = 'Travel'
    elif any(w in q_lower for w in ['programming', 'coding', 'developer', 'software']):
        purpose = 'Software Development & College'
    elif any(w in q_lower for w in ['running', 'marathon', 'beginner']):
        purpose = 'Daily Road Running'
    elif any(w in q_lower for w in ['coffee', 'barista', 'espresso']):
        purpose = 'Artisanal Home Coffee Brewing'
    elif any(w in q_lower for w in ['study', 'notes', 'reading']):
        purpose = 'Academic Study & Digital Note Taking'
    elif any(w in q_lower for w in ['gaming', 'fps', 'esports']):
        purpose = 'Competitive Gaming'

    # 4. Priorities
    priorities = []
    if 'noise' in q_lower or 'anc' in q_lower:
        priorities.append('Noise cancellation')
    if 'battery' in q_lower or 'long' in q_lower:
        priorities.append('Endurance battery life')
    if any(w in q_lower for w in ['portable', 'foldable', 'lightweight', 'compact']):
        priorities.append('Portability & compact form')
    if any(w in q_lower for w in ['cushion', 'comfort', 'foam']):
        priorities.append('High cushioning & joint protection')
    if any(w in q_lower for w in ['fast', 'quick', 'speed']):
        priorities.append('Rapid performance / charging')
    if any(w in q_lower for w in ['affordable', 'budget', 'value']):
        priorities.append('High value-for-money')
    if any(w in q_lower for w in ['waterproof', 'sweat']):
        priorities.append('Water resistance')

    if not priorities:
        priorities = ['High build quality', 'Value for money', 'Reliable merchant fulfillment']

    return UserIntent(
        rawQuery=query,
        category=category,
        subcategory=subcategory,
        purpose=purpose,
        budgetMax=budget_max,
        priorities=priorities,
        constraints=[
            f"Price must be within ₹{budget_max:,.0f}",
            "Must have verified 4.0+ rating",
            "In-stock inventory with active merchant warranty"
        ],
        preferredAttributes=['Durable build', 'High energy efficiency', 'Verified positive sentiment'],
        urgency='Medium',
        extractedAt=datetime.now(UTC).isoformat(),
        
        isAiExtracted=True
    )
