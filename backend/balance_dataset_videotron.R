options(repos = c(CRAN="https://cloud.r-project.org"))

# install kalau belum ada
pkgs <- c("readr", "dplyr")
for (p in pkgs) if (!requireNamespace(p, quietly=TRUE)) install.packages(p)

library(readr)
library(dplyr)

set.seed(42)

infile  <- "dataset_videotron_150.csv"
outfile <- "dataset_videotron_150_balanced.csv"

df <- read_csv(infile, show_col_types = FALSE) |> as.data.frame()

# pastikan kolom diagnosis ada
stopifnot("diagnosis" %in% names(df))

# diagnosis sebagai faktor/karakter aman
df$diagnosis <- as.character(df$diagnosis)

# cek distribusi awal
cat("\nDistribusi awal:\n")
print(sort(table(df$diagnosis), decreasing=TRUE))

classes <- sort(unique(df$diagnosis))
k <- length(classes)
target_n <- 150

# target per class (dibagi rata). Sisa dibagi ke kelas yang paling sedikit dulu
base <- floor(target_n / k)
rem  <- target_n - base * k

counts <- table(df$diagnosis)
# urutkan kelas dari yang paling sedikit supaya sisa dibagi ke minoritas dulu
order_minor <- names(sort(counts, decreasing=FALSE))

target <- rep(base, k)
names(target) <- classes
if (rem > 0) {
  extra_classes <- order_minor[seq_len(rem)]
  target[extra_classes] <- target[extra_classes] + 1
}

cat("\nTarget per kelas:\n")
print(target)

# sampling per kelas
parts <- lapply(names(target), function(cls) {
  group <- df[df$diagnosis == cls, , drop=FALSE]
  n_now <- nrow(group)
  n_tar <- target[[cls]]

  if (n_now == 0) {
    stop(paste("Kelas", cls, "tidak punya data sama sekali. Tidak bisa di-balance otomatis."))
  }

  # upsample / downsample
  idx <- sample(seq_len(n_now), size = n_tar, replace = (n_now < n_tar))
  group[idx, , drop=FALSE]
})

balanced <- bind_rows(parts)

# acak urutan baris biar tidak berkelompok
balanced <- balanced[sample(seq_len(nrow(balanced))), , drop=FALSE]

# simpan
write_csv(balanced, outfile)

cat("\nOK: dataset balanced disimpan ke:", outfile, "\n")
cat("\nDistribusi setelah balancing:\n")
print(sort(table(balanced$diagnosis), decreasing=TRUE))
cat("\nTotal baris:", nrow(balanced), "\n")
