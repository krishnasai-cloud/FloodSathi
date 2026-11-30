"""Transparent offline keyword triage. Not a medical or certified AI system."""
import re

CRITICAL = re.compile(r"trapped|stranded|drown|breath|injur|bleed|baby|infant|elderly|pregnan|critical|unconscious|rescue", re.I)
HIGH = re.compile(r"medicine|medicin|insulin|water|food|shelter|power|road|blocked|wheelchair", re.I)

def detect_priority(description: str) -> str:
    if CRITICAL.search(description):
        return "Critical"
    if HIGH.search(description):
        return "High"
    return "Medium"

def detect_category(description: str) -> str:
    text = description.lower()
    rules = [
        (("road", "bridge", "street", "blocked", "damage"), "Road damage"),
        (("medicine", "medicin", "tablet", "insulin", "doctor"), "Medicine"),
        (("food", "water", "drink"), "Food & Water"),
        (("shelter", "camp", "stay"), "Shelter"),
    ]
    for words, category in rules:
        if any(word in text for word in words):
            return category
    return "Rescue"
