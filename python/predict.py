"""Predicción de una imagen usando la exportación Keras de Teachable Machine."""
import argparse
import numpy as np
from PIL import Image, ImageOps
from tensorflow.keras.models import load_model

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("image")
    parser.add_argument("--model", default="keras_model.h5")
    parser.add_argument("--labels", default="labels.txt")
    args = parser.parse_args()
    model = load_model(args.model, compile=False)
    with open(args.labels, encoding="utf-8") as file:
        labels = [line.strip() for line in file if line.strip()]
    image = ImageOps.fit(Image.open(args.image).convert("RGB"), (224, 224), Image.Resampling.LANCZOS)
    data = (np.asarray(image, dtype=np.float32) / 127.5) - 1
    prediction = model.predict(data[None, ...], verbose=0)[0]
    for label, probability in zip(labels, prediction):
        print(f"{label}: {probability * 100:.1f}%")
    print("Clase:", labels[int(np.argmax(prediction))])

if __name__ == "__main__":
    main()
