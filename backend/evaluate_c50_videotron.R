# ================================
# Evaluasi Akurasi C5.0 Videotron
# ================================

library(C50)
library(caret)
library(dplyr)

# 1. Load dataset
data <- read.csv("dataset_videotron_150_balanced.csv", stringsAsFactors = TRUE)

# pastikan target adalah factor
data$diagnosis <- as.factor(data$diagnosis)

# 2. Train-test split (80% train, 20% test)
set.seed(123)
idx <- createDataPartition(data$diagnosis, p = 0.8, list = FALSE)
train <- data[idx, ]
test  <- data[-idx, ]

# 3. Hapus kolom non-fitur
drop_cols <- c("id_kasus", "tanggal", "lokasi")
train_x <- train %>% select(-all_of(drop_cols), -diagnosis)
train_y <- train$diagnosis

test_x <- test %>% select(-all_of(drop_cols), -diagnosis)
test_y <- test$diagnosis

# 4. Train model C5.0
model <- C5.0(
  x = train_x,
  y = train_y,
  rules = TRUE,
  trials = 10
)

# 5. Prediksi data test
pred <- predict(model, test_x)

# 6. Confusion Matrix
cm <- confusionMatrix(pred, test_y)

print(cm)

# 7. Simpan hasil ke file
sink("hasil_confusion_matrix.txt")
print(cm)
sink()

# 8. Simpan model
saveRDS(model, "c50_model_evaluated.rds")

cat("OK: Evaluasi selesai\n")
cat("OK: Model disimpan ke c50_model_evaluated.rds\n")
cat("OK: Hasil confusion matrix disimpan ke hasil_confusion_matrix.txt\n")