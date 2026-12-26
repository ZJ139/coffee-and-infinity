import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = load_digits(return_X_y=True)
indices = np.arange(len(y))
pool, test = train_test_split(
    indices, test_size=0.20, stratify=y, random_state=42
)
train, valid = train_test_split(
    pool, test_size=0.25, stratify=y[pool], random_state=42
)
print("训练、验证、测试", len(train), len(valid), len(test))
models = {
    "多数类": DummyClassifier(strategy="most_frequent"),
    "逻辑回归": make_pipeline(
        StandardScaler(), LogisticRegression(max_iter=2000)
    ),
    "PCA 后逻辑回归": make_pipeline(
        StandardScaler(), PCA(n_components=0.99, svd_solver="full"),
        LogisticRegression(max_iter=2000)
    ),
}
for name, model in models.items():
    model.fit(X[train], y[train])
    pred = model.predict(X[valid])
    correct = (pred == y[valid]).sum()
    score = f1_score(y[valid], pred, average="macro")
    print(name, correct, "/", len(valid), "宏平均 F1", round(score, 4))
