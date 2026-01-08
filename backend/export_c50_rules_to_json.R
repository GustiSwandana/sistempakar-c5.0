library(jsonlite)

model <- readRDS("c50_model_rules.rds")

# ambil raw rules (string)
raw <- model$rules
if (is.null(raw) || length(raw) == 0) {
  stop("Model tidak berisi rules. Pastikan control rules=TRUE")
}

# simpan raw untuk debug
writeLines(raw, "c50_rules_raw.txt")
cat("INFO: Raw rules disimpan ke c50_rules_raw.txt\n")

lines <- unlist(strsplit(raw, "\n"))

rules <- list()
current <- NULL
rule_id <- 0

for (ln in lines) {
  ln <- trimws(ln)
  if (ln == "") next

  # baris rule baru
  if (grepl("^conds=", ln)) {
    if (!is.null(current)) rules[[length(rules) + 1]] <- current
    rule_id <- rule_id + 1

    cls <- sub('.*class="([^"]+)".*', "\\1", ln)
    cover <- as.numeric(sub('.*cover="([^"]+)".*', "\\1", ln))
    ok <- as.numeric(sub('.*ok="([^"]+)".*', "\\1", ln))
    lift <- as.numeric(sub('.*lift="([^"]+)".*', "\\1", ln))

    current <- list(
      id = paste0("R", rule_id),
      if = list(),
      then = list(
        diagnosis = cls,
        cover = cover,
        ok = ok,
        lift = lift
      )
    )
    next
  }

  # kondisi
  if (grepl('^type="1"', ln)) {
    att <- sub('.*att="([^"]+)".*', "\\1", ln)
    val <- sub('.*val="([^"]+)".*', "\\1", ln)
    if (!is.null(current)) current$if[[att]] <- val
  }
}

if (!is.null(current)) rules[[length(rules) + 1]] <- current

if (length(rules) == 0) stop("Gagal parse rules")

# meta default
default_class <- sub('.*default="([^"]+)".*', "\\1", raw[1])

out <- list(
  meta = list(default = default_class),
  rules = rules
)

write_json(out, "c50_rules.json", pretty = TRUE, auto_unbox = TRUE)
cat("OK: rules JSON disimpan ke c50_rules.json\n")
