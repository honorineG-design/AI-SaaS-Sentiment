import numpy as np
import json, os, random
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

random.seed(42)
np.random.seed(42)
os.makedirs('js', exist_ok=True)

positive = ['outstanding product','highly recommend','excellent service','great experience','very satisfied','love this','fantastic quality','worth every penny','best ever','amazing results','superb','perfect solution','brilliant','exceptional value','delighted with','game changer','absolutely love','exceeded expectations','top notch','five stars']
negative = ['terrible','waste of money','very disappointed','does not work','poor quality','broke immediately','worst purchase','horrible experience','regret buying','awful service','useless','very poor','not worth it','terrible support','complete failure','very frustrating','bad experience','cheap quality','never again','disgusting']
neutral = ['it is okay','average','does the job','nothing special','decent','not bad','works fine','fair enough','acceptable','middle of road','standard','mediocre','so so','ok for now','as expected','reasonable','adequate','passable','tolerable','fine']

def gen_review(words, label):
    n = random.randint(3, 6)
    selected = random.sample(words, min(n, len(words)))
    return '. '.join(s.capitalize() + (',' if random.random() < 0.3 else '') for s in selected) + '.'

texts = [gen_review(positive, 'pos') for _ in range(600)]
texts += [gen_review(negative, 'neg') for _ in range(300)]
texts += [gen_review(neutral, 'neu') for _ in range(300)]
labels = ['positive'] * 600 + ['negative'] * 300 + ['neutral'] * 300

X_train, X_test, y_train, y_test = train_test_split(texts, labels, test_size=0.2, random_state=42)

vec = TfidfVectorizer(max_features=2000, ngram_range=(1,2), stop_words='english')
Xv = vec.fit_transform(X_train)
Xt = vec.transform(X_test)

clf = LogisticRegression(max_iter=200, C=1.0, random_state=42)
clf.fit(Xv, y_train)

acc = accuracy_score(y_test, clf.predict(Xt))
print(f"Accuracy: {acc:.4f}")

vocab_list = [None] * len(vec.vocabulary_)
for word, idx in vec.vocabulary_.items():
    vocab_list[idx] = word

md = {
    "vocab": vocab_list,
    "idf": vec.idf_.tolist(),
    "classes": clf.classes_.tolist(),
    "coef": clf.coef_.tolist(),
    "intercept": clf.intercept_.tolist(),
    "accuracy": round(float(acc), 4),
    "saas_name": "SentimentAI",
    "saas_tagline": "AI-Powered Sentiment Analysis API",
    "saas_description": "Enterprise-grade text sentiment analysis. Classify customer feedback, reviews, and social media posts as Positive, Neutral, or Negative with state-of-the-art NLP.",
    "plans": [
        {"name": "Free", "price": "$0", "requests": 100, "features": ["100 API calls/month", "Basic sentiment analysis", "Community support", "REST API access"]},
        {"name": "Pro", "price": "$29", "requests": 10000, "features": ["10,000 API calls/month", "Batch processing", "Email support", "Usage analytics dashboard", "API key management"]},
        {"name": "Enterprise", "price": "$199", "requests": -1, "features": ["Unlimited API calls", "Custom model fine-tuning", "Dedicated support", "SLA guarantee (99.9%)", "On-premise deployment", "Advanced analytics"]}
    ]
}

with open('js/model_data.js', 'w') as f:
    f.write(f"const MODEL_DATA = {json.dumps(md)};\n")

print(f"Model exported. Vocab: {len(vocab_list)} terms, Classes: {clf.classes_.tolist()}")
