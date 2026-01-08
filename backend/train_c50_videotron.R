options(repos = c(CRAN="https://cloud.r-project.org"))

# install kalau belum ada
pkgs <- c("C50", "readr", "dplyr")
for (p in pkgs) if (!requireNamespace(p, quietly=TRUE)) install.packages(p)

library(C50)
library(readr)
library(dplyr)

set.seed(42)

# === BACA DATASET BALANCED ===
df <- read_csv("dataset_videotron_150_balanced.csv", show_col_types = FALSE) |> 
  as.data.frame()

# === DROP KOLOM NON-FEATURE ===
drop_cols <- c("id_kasus", "tanggal", "lokasi", "jenis_controller")
drop_cols <- drop_cols[drop_cols %in% names(df)]
df <- df |> select(-all_of(drop_cols))

# === PASTIKAN FORMAT ===
df$diagnosis <- as.factor(df$diagnosis)

feature_cols <- setdiff(names(df), "diagnosis")
for (c in feature_cols) {
  df[[c]] <- as.factor(df[[c]])  # YA / TIDAK
}

# === CEK DISTRIBUSI ===
cat("\nDistribusi diagnosis (setelah balancing):\n")
print(table(df$diagnosis))

# === CONTROL RULES ===
ctrl <- C5.0Control(
  rules = TRUE,
  winnow = TRUE,
  minCases = 2,   # biar rules tidak terlalu dangkal
  CF = 0.15
)

# === TRAIN MODEL ===
model <- C5.0(
  x = df[, feature_cols],
  y = df$diagnosis,
  trials = 20,
  control = ctrl
)

# === SIMPAN MODEL ===
saveRDS(model, "c50_model_rules.rds")
cat("\nOK: model disimpan ke c50_model_rules.rds\n")
