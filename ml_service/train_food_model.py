import os
import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow.keras.applications import ResNet50, EfficientNetB0
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.models import Model
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from sklearn.model_selection import train_test_split
import matplotlib.pyplot as plt
import joblib
from sklearn.preprocessing import LabelEncoder

# Configuration
IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 20
LEARNING_RATE = 0.0001
MODEL_TYPE = 'efficientnet'  # 'resnet' or 'efficientnet'
DATA_DIR = 'data/indian_food_oil'
MODEL_SAVE_PATH = 'food_oil_model.h5'
ENCODER_SAVE_PATH = 'label_encoders/food_encoder.joblib'

# Create data generators with augmentation
train_datagen = ImageDataGenerator(
    rescale=1./255,
    rotation_range=20,
    width_shift_range=0.2,
    height_shift_range=0.2,
    shear_range=0.2,
    zoom_range=0.2,
    horizontal_flip=True,
    fill_mode='nearest',
    validation_split=0.2
)

# Load and prepare data
def load_data(data_dir):
    # This assumes a directory structure:
    # data_dir/
    #   food1/
    #     low/
    #     medium/
    #     high/
    #   food2/
    #     low/
    #     ...
    
    # Get all image paths and labels
    image_paths = []
    labels = []
    
    for food_dir in os.listdir(data_dir):
        food_path = os.path.join(data_dir, food_dir)
        if not os.path.isdir(food_path):
            continue
            
        for oil_level in ['low', 'medium', 'high']:
            oil_dir = os.path.join(food_path, oil_level)
            if not os.path.exists(oil_dir):
                continue
                
            for img_name in os.listdir(oil_dir):
                if img_name.lower().endswith(('.png', '.jpg', '.jpeg')):
                    image_paths.append(os.path.join(oil_dir, img_name))
                    labels.append(f"{food_dir}_{oil_level}")
    
    return image_paths, labels

# Prepare data
try:
    image_paths, labels = load_data(DATA_DIR)
    
    # Encode labels
    le = LabelEncoder()
    y = le.fit_transform(labels)
    
    # Save the encoder
    os.makedirs(os.path.dirname(ENCODER_SAVE_PATH), exist_ok=True)
    joblib.dump(le, ENCODER_SAVE_PATH)
    
    # Split data
    X_train, X_val, y_train, y_val = train_test_split(
        image_paths, y, test_size=0.2, random_state=42, stratify=y
    )
    
    # Create data generators
    train_generator = train_datagen.flow_from_dataframe(
        pd.DataFrame({'filename': X_train, 'class': y_train}),
        x_col='filename',
        y_col='class',
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='raw',
        shuffle=True
    )
    
    val_generator = train_datagen.flow_from_dataframe(
        pd.DataFrame({'filename': X_val, 'class': y_val}),
        x_col='filename',
        y_col='class',
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='raw',
        shuffle=False
    )
    
    # Create model
    if MODEL_TYPE == 'resnet':
        base_model = ResNet50(
            weights='imagenet',
            include_top=False,
            input_shape=(IMG_SIZE[0], IMG_SIZE[1], 3)
        )
    else:  # efficientnet
        base_model = EfficientNetB0(
            weights='imagenet',
            include_top=False,
            input_shape=(IMG_SIZE[0], IMG_SIZE[1], 3)
        )
    
    # Freeze base model layers
    for layer in base_model.layers:
        layer.trainable = False
    
    # Add custom head
    x = base_model.output
    x = GlobalAveragePooling2D()(x)
    x = Dense(512, activation='relu')(x)
    x = Dropout(0.5)(x)
    predictions = Dense(len(le.classes_), activation='softmax')(x)
    
    model = Model(inputs=base_model.input, outputs=predictions)
    
    # Compile model
    model.compile(
        optimizer=Adam(learning_rate=LEARNING_RATE),
        loss='sparse_categorical_crossentropy',
        metrics=['accuracy']
    )
    
    # Train model
    history = model.fit(
        train_generator,
        epochs=EPOCHS,
        validation_data=val_generator,
        callbacks=[
            tf.keras.callbacks.EarlyStopping(patience=5, restore_best_weights=True),
            tf.keras.callbacks.ModelCheckpoint(
                MODEL_SAVE_PATH,
                save_best_only=True,
                monitor='val_accuracy',
                mode='max'
            )
        ]
    )
    
    # Plot training history
    plt.figure(figsize=(12, 4))
    
    plt.subplot(1, 2, 1)
    plt.plot(history.history['accuracy'], label='Training Accuracy')
    plt.plot(history.history['val_accuracy'], label='Validation Accuracy')
    plt.title('Model Accuracy')
    plt.xlabel('Epoch')
    plt.ylabel('Accuracy')
    plt.legend()
    
    plt.subplot(1, 2, 2)
    plt.plot(history.history['loss'], label='Training Loss')
    plt.plot(history.history['val_loss'], label='Validation Loss')
    plt.title('Model Loss')
    plt.xlabel('Epoch')
    plt.ylabel('Loss')
    plt.legend()
    
    plt.tight_layout()
    plt.savefig('training_history.png')
    
    print(f"Model training complete. Model saved to {MODEL_SAVE_PATH}")
    
except Exception as e:
    print(f"An error occurred: {str(e)}")
    raise e
